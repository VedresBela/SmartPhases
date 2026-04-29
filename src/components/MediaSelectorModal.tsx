import React, { useState, useEffect } from 'react';
import { Image as ImageIcon, Folder, Loader2, X, Search, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, auth } from '../firebase/firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { useBrandKits } from '../BrandKitContext';

interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video';
  folderId: string;
  createdAt: any;
}

interface MediaFolder {
  id: string;
  name: string;
  isDefault?: boolean;
}

const DEFAULT_FOLDERS: MediaFolder[] = [
  { id: 'all', name: 'Minden fájl', isDefault: true },
  { id: 'ai_generated', name: 'AI Generált Képek', isDefault: true },
  { id: 'logos', name: 'Logók', isDefault: true }
];

interface MediaSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (urls: string[]) => void;
  multiple?: boolean;
  initialSelected?: string[];
}

export const MediaSelectorModal: React.FC<MediaSelectorModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  multiple = false,
  initialSelected = []
}) => {
  const { activeBrandKit } = useBrandKits();
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [folders, setFolders] = useState<MediaFolder[]>(DEFAULT_FOLDERS);
  const [activeFolderId, setActiveFolderId] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUrls, setSelectedUrls] = useState<string[]>(initialSelected);

  useEffect(() => {
    if (!auth.currentUser || !activeBrandKit || !isOpen) return;

    const fetchMediaData = async () => {
      setLoading(true);
      const userId = auth.currentUser!.uid;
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
        
        // Filter for images only as per most social platforms' usual requirements for this flow
        setMedia(mediaItems.filter(m => m.type === 'image'));
      } catch (error) {
        console.error("Error fetching media for selector:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMediaData();
  }, [activeBrandKit, isOpen]);

  const toggleSelect = (url: string) => {
    if (multiple) {
      if (selectedUrls.includes(url)) {
        setSelectedUrls(prev => prev.filter(u => u !== url));
      } else {
        setSelectedUrls(prev => [...prev, url]);
      }
    } else {
      setSelectedUrls([url]);
    }
  };

  const handleConfirm = () => {
    onSelect(selectedUrls);
    onClose();
  };

  const filteredMedia = media.filter(item => {
    const matchesFolder = activeFolderId === 'all' || item.folderId === activeFolderId;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/80 backdrop-blur-md"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-5xl h-[85vh] glass-card !bg-card rounded-[40px] shadow-2xl flex flex-col overflow-hidden border border-white/10"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center text-primary">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-black tracking-tight">Média Könyvtár</h2>
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest opacity-60">Válassz képeket a tartalomhoz</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-xl transition-colors"
              >
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>

            <div className="flex flex-1 min-h-0">
              {/* Sidebar: Folders */}
              <div className="w-64 border-r border-white/5 p-6 overflow-y-auto hidden md:block shrink-0">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-4 px-2">Mappák</h3>
                <div className="space-y-1">
                  {folders.map(folder => (
                    <button 
                      key={folder.id}
                      onClick={() => setActiveFolderId(folder.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all text-sm ${
                        activeFolderId === folder.id 
                          ? 'bg-primary/20 text-primary border border-primary/20' 
                          : 'hover:bg-white/5 text-muted-foreground hover:text-foreground border border-transparent'
                      }`}
                    >
                      <Folder className="w-4 h-4 shrink-0" />
                      <span className="truncate">{folder.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Main: Content */}
              <div className="flex-1 flex flex-col min-h-0 bg-muted/20">
                {/* Search / Filter bar */}
                <div className="p-4 border-b border-white/5">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input 
                      type="text"
                      placeholder="Keresés a fájlok között..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-muted/50 border border-white/5 rounded-xl text-sm focus:ring-1 focus:ring-primary/40 outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Grid */}
                <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
                  {loading ? (
                    <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground">
                      <Loader2 className="w-8 h-8 animate-spin" />
                      <p className="text-sm font-bold uppercase tracking-widest">Betöltés...</p>
                    </div>
                  ) : filteredMedia.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground opacity-50">
                      <ImageIcon className="w-12 h-12" />
                      <p className="text-sm font-bold uppercase tracking-widest">Nincs találat</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                      {filteredMedia.map(item => {
                        const isSelected = selectedUrls.includes(item.url);
                        return (
                          <div 
                            key={item.id}
                            onClick={() => toggleSelect(item.url)}
                            className={`group relative aspect-square rounded-2xl overflow-hidden cursor-pointer border-2 transition-all ${
                              isSelected 
                                ? 'border-primary shadow-lg shadow-primary/20 scale-[0.98]' 
                                : 'border-white/10 hover:border-white/30'
                            }`}
                          >
                            <img 
                              src={item.url} 
                              alt={item.name} 
                              className={`w-full h-full object-cover transition-transform duration-500 ${isSelected ? 'scale-110 opacity-70' : 'group-hover:scale-110'}`}
                            />
                            
                            {isSelected && (
                              <div className="absolute inset-0 flex items-center justify-center bg-primary/20">
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="bg-primary text-white rounded-full p-1.5 shadow-xl"
                                >
                                  <CheckCircle className="w-6 h-6" />
                                </motion.div>
                              </div>
                            )}

                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                              <p className="text-[10px] text-white font-black uppercase truncate tracking-widest">{item.name}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Footer Selection Summary */}
                <div className="p-6 border-t border-white/5 bg-background flex items-center justify-between shrink-0">
                  <div className="text-sm font-bold">
                    {selectedUrls.length > 0 ? (
                      <span className="text-primary">{selectedUrls.length} elem kiválasztva</span>
                    ) : (
                      <span className="text-muted-foreground">Nincs kiválasztva elem</span>
                    )}
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={onClose}
                      className="px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest bg-muted hover:bg-muted/80 text-muted-foreground transition-all"
                    >
                      Mégse
                    </button>
                    <button 
                      onClick={handleConfirm}
                      disabled={selectedUrls.length === 0}
                      className="px-8 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest bg-primary text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-primary/20 active:scale-95"
                    >
                      Kiválasztás
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
