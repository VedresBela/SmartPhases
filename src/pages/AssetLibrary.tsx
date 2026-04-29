import React, { useState, useEffect, useRef } from 'react';
import { Image as ImageIcon, Folder, Upload, Plus, ChevronDown, Video, MoreVertical, Trash2, MoveRight, Loader2, X, ZoomIn } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { motion, AnimatePresence } from 'motion/react';
import { useBrandKits } from '../BrandKitContext';
import { db, auth, storage } from '../firebase/firebase';
import { collection, doc, getDocs, addDoc, deleteDoc, updateDoc, query, orderBy, serverTimestamp, limit } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { toast } from 'react-hot-toast';
import { ImageModal } from '../components/ImageModal';

interface MediaFolder {
  id: string;
  name: string;
  isDefault?: boolean;
}

interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video';
  folderId: string;
  createdAt: any;
}

const DEFAULT_FOLDERS: MediaFolder[] = [
  { id: 'all', name: 'Minden fájl', isDefault: true },
  { id: 'ai_generated', name: 'AI Generált Képek', isDefault: true },
  { id: 'logos', name: 'Logók', isDefault: true }
];

export default function AssetLibraryPage() {
  const { activeBrandKit, brandKits, activeBrandKitId, setActiveBrandKitId } = useBrandKits();
  const [folders, setFolders] = useState<MediaFolder[]>(DEFAULT_FOLDERS);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [isNewFolderModalOpen, setIsNewFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Move Modal State
  const [itemToMove, setItemToMove] = useState<MediaItem | null>(null);
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  
  // Zoom Modal State
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  const fetchAssets = async () => {
    if (!auth.currentUser || !activeBrandKit) {
      setFolders(DEFAULT_FOLDERS);
      setMedia([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const userId = auth.currentUser.uid;
    const brandId = activeBrandKit.id;

    try {
      // Fetch custom folders
      const foldersRef = collection(db, 'users', userId, 'brandKits', brandId, 'folders');
      const qFolders = query(foldersRef, orderBy('createdAt', 'asc'), limit(50));
      const foldersSnapshot = await getDocs(qFolders);
      const customFolders = foldersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MediaFolder));
      setFolders([...DEFAULT_FOLDERS, ...customFolders]);

      // Fetch media
      const mediaRef = collection(db, 'users', userId, 'brandKits', brandId, 'media');
      const qMedia = query(mediaRef, orderBy('createdAt', 'desc'), limit(150));
      const mediaSnapshot = await getDocs(qMedia);
      const mediaItems = mediaSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MediaItem));
      setMedia(mediaItems);
    } catch (error: any) {
      handleFirestoreError(error, OperationType.GET, `users/${userId}/brandKits/${brandId}/assets`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [activeBrandKit]);

  const handleCreateFolder = async () => {
    if (!newFolderName.trim() || !auth.currentUser || !activeBrandKit) return;
    
    try {
      const userId = auth.currentUser.uid;
      const brandId = activeBrandKit.id;
      await addDoc(collection(db, 'users', userId, 'brandKits', brandId, 'folders'), {
        name: newFolderName.trim(),
        brandId: brandId,
        isDefault: false,
        createdAt: serverTimestamp()
      });
      setNewFolderName('');
      setIsNewFolderModalOpen(false);
      toast.success('Mappa létrehozva');
      fetchAssets();
    } catch (error) {
      console.error("Error creating folder:", error);
      toast.error('Hiba történt a mappa létrehozásakor');
    }
  };

  const handleDeleteFolder = async (folderId: string) => {
    if (!auth.currentUser || !activeBrandKit) return;
    if (DEFAULT_FOLDERS.some(f => f.id === folderId)) return; // Don't delete default folders

    if (!window.confirm('Biztosan törlöd ezt a mappát? A benne lévő fájlok nem törlődnek, de átkerülnek a "Minden fájl" nézetbe.')) return;

    try {
      const userId = auth.currentUser.uid;
      const brandId = activeBrandKit.id;
      
      // Update media items in this folder to have no specific folder (or 'all')
      const itemsInFolder = media.filter(m => m.folderId === folderId);
      for (const item of itemsInFolder) {
        await updateDoc(doc(db, 'users', userId, 'brandKits', brandId, 'media', item.id), {
          folderId: 'all'
        });
      }

      await deleteDoc(doc(db, 'users', userId, 'brandKits', brandId, 'folders', folderId));
      if (activeFolderId === folderId) setActiveFolderId('all');
      toast.success('Mappa törölve');
    } catch (error) {
      console.error("Error deleting folder:", error);
      toast.error('Hiba történt a mappa törlésekor');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !auth.currentUser || !activeBrandKit) return;

    const file = files[0];
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');

    if (!isVideo && !isImage) {
      toast.error('Csak kép és videó formátumok támogatottak.');
      return;
    }

    // 100MB limit for videos, 10MB for images
    const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(`A fájl mérete túl nagy. Maximum ${isVideo ? '100MB' : '10MB'} engedélyezett.`);
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const userId = auth.currentUser.uid;
      const brandId = activeBrandKit.id;
      const targetFolderId = activeFolderId === 'all' ? 'all' : activeFolderId;
      
      // Create a unique filename
      const fileExtension = file.name.split('.').pop();
      const uniqueFileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExtension}`;
      const storagePath = `users/${userId}/brandKits/${brandId}/${uniqueFileName}`;
      
      const storageRef = ref(storage, storagePath);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on('state_changed', 
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(progress);
        }, 
        (error) => {
          console.error("Upload error:", error);
          toast.error('Hiba történt a feltöltés során. Kérlek ellenőrizd a fájl méretét és a hálózati kapcsolatot.');
          setUploading(false);
        }, 
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          
          await addDoc(collection(db, 'users', userId, 'brandKits', brandId, 'media'), {
            name: file.name,
            url: downloadURL,
            type: isVideo ? 'video' : 'image',
            folderId: targetFolderId,
            brandId: brandId,
            storagePath: storagePath, // Save path for deletion
            createdAt: serverTimestamp()
          });

          toast.success('Fájl sikeresen feltöltve a Firebase Storage-ba!');
          setUploading(false);
          setUploadProgress(0);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      );

    } catch (error) {
      console.error("Error initiating upload:", error);
      toast.error('Hiba történt a feltöltés előkészítésekor.');
      setUploading(false);
    }
  };

  const handleDeleteMedia = async (item: MediaItem & { storagePath?: string }) => {
    if (!auth.currentUser || !activeBrandKit) return;
    if (!window.confirm('Biztosan törlöd ezt a fájlt? A művelet nem vonható vissza.')) return;

    try {
      const userId = auth.currentUser.uid;
      const brandId = activeBrandKit.id;

      // Delete from Storage if path exists
      if (item.storagePath) {
        const storageRef = ref(storage, item.storagePath);
        try {
          await deleteObject(storageRef);
        } catch (storageError) {
          console.error("Error deleting from storage:", storageError);
          // Continue to delete from Firestore even if storage deletion fails (e.g., file already gone)
        }
      }

      // Delete from Firestore
      await deleteDoc(doc(db, 'users', userId, 'brandKits', brandId, 'media', item.id));
      toast.success('Fájl törölve');
    } catch (error) {
      console.error("Error deleting media:", error);
      toast.error('Hiba történt a fájl törlésekor');
    }
  };

  const handleMoveMedia = async (targetFolderId: string) => {
    if (!itemToMove || !auth.currentUser || !activeBrandKit) return;

    try {
      const userId = auth.currentUser.uid;
      const brandId = activeBrandKit.id;
      
      await updateDoc(doc(db, 'users', userId, 'brandKits', brandId, 'media', itemToMove.id), {
        folderId: targetFolderId
      });

      toast.success('Fájl áthelyezve');
      setIsMoveModalOpen(false);
      setItemToMove(null);
    } catch (error) {
      console.error("Error moving media:", error);
      toast.error('Hiba történt az áthelyezéskor');
    }
  };

  const filteredMedia = media.filter(item => {
    if (activeFolderId === 'all') return true;
    return item.folderId === activeFolderId;
  });

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 h-full flex flex-col">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 mt-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] text-primary opacity-60">
            <div className="w-12 h-[2px] bg-primary rounded-full" />
            Files
          </div>
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
            Média<br />
            <span className="text-primary">Könyvtár</span>
          </h1>
          <p className="text-base font-medium max-w-xl leading-relaxed opacity-70 mt-4">
            Kezeld a {activeBrandKit ? activeBrandKit.name : 'kiválasztott brand'} képeit és videóit egyetlen professzionális felületen.
          </p>
        </div>
        <div className="flex items-center gap-4 self-start lg:self-end">
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*,video/*" 
            onChange={handleFileUpload}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading || !activeBrandKit}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-primary/20 flex items-center gap-3 disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="tabular-nums">{Math.round(uploadProgress)}%</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Feltöltés
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 flex-1 min-h-0">
        <div className="lg:col-span-1 space-y-6 overflow-y-auto custom-scrollbar pr-2">
          <div className="glass-card border-white/20 rounded-[32px] p-6 shadow-xl">
            <div className="mb-8">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3 px-2">Kiválasztott Brand</h3>
              <Select
                value={activeBrandKitId || ""}
                onValueChange={(val) => setActiveBrandKitId(val)}
              >
                <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
                  <SelectValue placeholder="Válassz brandet..." />
                </SelectTrigger>
                <SelectContent>
                  {brandKits.map((kit) => (
                    <SelectItem key={kit.id} value={kit.id}>
                      {kit.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4 px-2">Mappák</h3>
            <div className="space-y-2">
              {folders.map(folder => (
                <div key={folder.id} className="flex items-center group gap-1">
                  <button 
                    onClick={() => setActiveFolderId(folder.id)}
                    className={`flex-1 flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
                      activeFolderId === folder.id 
                        ? 'bg-primary/20 text-primary border border-primary/20 shadow-inner' 
                        : 'hover:bg-white/10 text-muted-foreground hover:text-foreground border border-transparent'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${activeFolderId === folder.id ? 'bg-primary/20' : 'bg-white/5'}`}>
                      {folder.id === 'ai_generated' ? <ImageIcon className="w-4 h-4" /> : <Folder className="w-4 h-4" />}
                    </div>
                    <span className="truncate text-left text-sm">{folder.name}</span>
                  </button>
                  {!folder.isDefault && (
                    <button 
                      onClick={() => handleDeleteFolder(folder.id)}
                      className="p-2.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button 
              onClick={() => setIsNewFolderModalOpen(true)}
              disabled={!activeBrandKit}
              className="w-full flex items-center justify-center gap-2 px-4 py-4 mt-6 text-muted-foreground hover:text-primary rounded-2xl font-black transition-all border border-dashed border-white/20 hover:border-primary/50 hover:bg-primary/5 disabled:opacity-50 text-sm"
            >
              <Plus className="w-4 h-4" />
              Új mappa
            </button>
          </div>
        </div>

        <div className={`lg:col-span-3 glass-card border-white/20 rounded-[40px] p-8 shadow-2xl min-h-[500px] flex flex-col relative overflow-hidden ${filteredMedia.length === 0 ? 'items-center justify-center text-center' : ''}`}>
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
          
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6 w-full">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton h-48 rounded-[24px]" />
              ))}
            </div>
          ) : filteredMedia.length === 0 ? (
            <div className="col-span-full py-24 px-8 border-2 border-dashed border-primary/20 rounded-[48px] text-center text-muted-foreground glass-card flex flex-col items-center justify-center gap-6 w-full max-w-2xl mx-auto">
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-2 shadow-inner">
                <Folder className="w-12 h-12 text-primary/60" />
              </div>
              <h2 className="text-2xl font-black text-foreground tracking-tight">A könyvtár üres</h2>
              <p className="text-sm font-medium mb-4 max-w-md">
                Tölts fel képeket, videókat vagy logókat, hogy később könnyedén felhasználhasd őket a posztjaidhoz.
              </p>
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={!activeBrandKit}
                className="glass-btn-primary px-8"
              >
                <Upload className="w-5 h-5" />
                Első fájl feltöltése
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-6 relative z-10">
              {filteredMedia.map(item => (
                <div 
                  key={item.id} 
                  className="group relative aspect-square rounded-3xl border border-white/10 overflow-hidden bg-white/5 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all duration-300 cursor-zoom-in"
                  onClick={() => {
                    if (item.type === 'image') {
                      setZoomedImage(item.url);
                    }
                  }}
                >
                  {item.type === 'video' ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <Video className="w-12 h-12 text-muted-foreground/30" />
                    </div>
                  ) : (
                    <img src={item.url} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  )}
                  
                  {/* Overlay */}
                  <div className="absolute inset-x-0 bottom-0 top-1/2 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <div className="flex justify-end gap-2 mb-2" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => {
                          setItemToMove(item);
                          setIsMoveModalOpen(true);
                        }}
                        className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all backdrop-blur-md border border-white/10"
                        title="Áthelyezés"
                      >
                        <MoveRight className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteMedia(item)}
                        className="p-2 bg-red-500/20 hover:bg-red-500/40 rounded-xl text-red-100 transition-all backdrop-blur-md border border-red-500/20"
                        title="Törlés"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-white text-xs font-black truncate uppercase tracking-widest drop-shadow-md">
                      {item.name}
                    </div>
                  </div>
                  
                  {/* Zoom Hint */}
                  {item.type === 'image' && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <div className="bg-black/50 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                        <ZoomIn className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* New Folder Modal (Custom) */}
      <AnimatePresence>
        {isNewFolderModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsNewFolderModalOpen(false)}
              className="absolute inset-0 bg-background/60 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md glass-card !bg-card p-2 rounded-[40px] shadow-2xl overflow-hidden border-white/10"
            >
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black tracking-tight">Új mappa</h2>
                  <button onClick={() => setIsNewFolderModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
                    <X className="w-6 h-6 text-muted-foreground" />
                  </button>
                </div>
                
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-2">Mappa neve</label>
                  <input 
                    type="text"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    placeholder="Pl. Nyári kampány képek"
                    className="glass-input w-full"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCreateFolder();
                    }}
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setIsNewFolderModalOpen(false)} 
                    className="flex-1 px-4 py-4 rounded-2xl font-black text-muted-foreground bg-white/5 hover:bg-white/10 transition-all border border-white/10"
                  >
                    Mégse
                  </button>
                  <button 
                    onClick={handleCreateFolder} 
                    className="glass-btn-primary"
                  >
                    Létrehozás
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Move Media Modal (Custom) */}
      <AnimatePresence>
        {isMoveModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMoveModalOpen(false)}
              className="absolute inset-0 bg-background/60 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md glass-card !bg-card p-2 rounded-[40px] shadow-2xl overflow-hidden border-white/10"
            >
              <div className="p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black tracking-tight">Áthelyezés</h2>
                  <button onClick={() => setIsMoveModalOpen(false)} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
                    <X className="w-6 h-6 text-muted-foreground" />
                  </button>
                </div>

                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {folders.map(folder => (
                    <button
                      key={folder.id}
                      onClick={() => handleMoveMedia(folder.id)}
                      disabled={folder.id === itemToMove?.folderId}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all border ${
                        folder.id === itemToMove?.folderId
                          ? 'bg-primary/5 border-primary/20 opacity-50 cursor-not-allowed'
                          : 'bg-white/5 border-white/5 hover:bg-white/10 group'
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${folder.id === itemToMove?.folderId ? 'bg-primary/20' : 'bg-white/10 group-hover:bg-primary/10'}`}>
                        {folder.id === 'ai_generated' ? <ImageIcon className="w-4 h-4" /> : <Folder className="w-4 h-4" />}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-sm">{folder.name}</span>
                        {folder.id === itemToMove?.folderId && (
                          <span className="text-[10px] font-black uppercase text-primary/60 tracking-tighter">Jelenlegi tartózkodási hely</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                <button 
                  onClick={() => setIsMoveModalOpen(false)} 
                  className="w-full px-4 py-4 rounded-2xl font-black text-muted-foreground bg-white/5 hover:bg-white/10 transition-all border border-white/10 mt-4"
                >
                  Bezárás
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <ImageModal 
        isOpen={!!zoomedImage}
        onClose={() => setZoomedImage(null)}
        imageUrl={zoomedImage || ''}
      />
    </div>
  );
}
