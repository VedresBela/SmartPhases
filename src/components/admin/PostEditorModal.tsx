import React, { useState } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { X, Save, CheckCircle, AlertCircle, Image as ImageIcon, Search, Globe, Instagram, Facebook, Linkedin, Layout, FileText, Loader2 } from 'lucide-react';
import { Modal } from '../Modal';
import { db } from '../../firebase/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import DOMPurify from 'dompurify';

interface PostEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: any;
  onUpdate: () => void;
}

export function PostEditorModal({ isOpen, onClose, report, onUpdate }: PostEditorModalProps) {
  const [content, setContent] = useState(report.content || '');
  const [image, setImage] = useState(report.image || null);
  const [activeRightTab, setActiveRightTab] = useState<'image' | 'research'>('image');
  const [isSaving, setIsSaving] = useState(false);
  const [isFixing, setIsFixing] = useState(false);

  const handleSave = async () => {
    if (!report.itemPath) {
      toast.error('Nincs meg a poszt elérési útja!');
      return;
    }

    setIsSaving(true);
    try {
      const postRef = doc(db, report.itemPath);
      await updateDoc(postRef, {
        content: content,
        image: image,
        updatedAt: serverTimestamp()
      });
      toast.success('Poszt sikeresen mentve!');
      onUpdate();
    } catch (error) {
      console.error('Error updating post:', error);
      toast.error('Hiba történt a mentés során.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFixBug = async () => {
    setIsFixing(true);
    try {
      const bugRef = doc(db, 'bugReports', report.id);
      await updateDoc(bugRef, {
        status: 'fixed',
        resolvedAt: new Date().toISOString(),
        developerNotes: 'Javítva az admin szerkesztő által.',
        content: content,
        image: image
      });
      
      if (report.itemPath) {
        const postRef = doc(db, report.itemPath);
        await updateDoc(postRef, {
          content: content,
          image: image,
          updatedAt: serverTimestamp()
        });
      }

      toast.success('Hiba javítottnak jelölve!');
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error fixing bug:', error);
      toast.error('Hiba történt a hiba lezárása során.');
    } finally {
      setIsFixing(false);
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform?.toLowerCase()) {
      case 'facebook': return <Facebook className="w-5 h-5 text-[#1877F2]" />;
      case 'instagram': return <Instagram className="w-5 h-5 text-[#E4405F]" />;
      case 'linkedin': return <Linkedin className="w-5 h-5 text-[#0A66C2]" />;
      case 'wordpress': return <Globe className="w-5 h-5 text-[#21759B]" />;
      default: return <Layout className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const parsedResearch = report.researchContent ? report.researchContent : '';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tartalom Szerkesztése"
      maxWidth="6xl"
    >
      <div className="flex flex-col h-full max-h-[85vh] overflow-hidden">
        {/* Bug Info Header */}
        <div className="px-8 py-4 bg-orange-500/5 border-b border-orange-500/10 shrink-0">
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-orange-600 dark:text-orange-400">Bejelentett hiba leírása</p>
                <p className="text-sm font-medium text-foreground/80">{report.description || report.errorDescription || "Nincs leírás"}</p>
              </div>
            </div>
            
            {report.developerNotes && (
              <div className="flex items-start gap-3 ml-8 pl-4 border-l-2 border-primary/20">
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">Fejlesztői Megjegyzés</p>
                  <p className="text-sm font-medium text-foreground/80">{report.developerNotes}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="space-y-8">
            {/* Platform & Title */}
            <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-2xl border border-border shadow-sm">
              <div className="p-3 bg-background rounded-xl shadow-sm">
                {getPlatformIcon(report.platform)}
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Célplatform</p>
                <h4 className="text-sm font-bold capitalize">{report.platform || "Ismeretlen platform"}</h4>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column: Text Editor */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                    Poszt szövege
                  </label>
                </div>
                <div className="quill-editor-container bg-card border border-border rounded-2xl overflow-hidden shadow-sm h-[500px]">
                  <ReactQuill
                    theme="snow"
                    value={content}
                    onChange={setContent}
                    className="h-full"
                  />
                </div>
              </div>

              {/* Right Column: Image or Research */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                    {activeRightTab === 'image' ? 'Bejegyzés képe' : 'Fényező / Kutatás'}
                  </label>
                  <div className="flex items-center gap-1 p-1 bg-muted rounded-xl border border-border">
                    <button
                      onClick={() => setActiveRightTab('image')}
                      className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
                        activeRightTab === 'image'
                          ? 'bg-background shadow-sm text-primary'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Kép
                    </button>
                    <button
                      onClick={() => setActiveRightTab('research')}
                      className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
                        activeRightTab === 'research'
                          ? 'bg-background shadow-sm text-primary'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Kutatás
                    </button>
                  </div>
                </div>

                <div className="h-[500px]">
                  {activeRightTab === 'image' ? (
                    <div className="h-full bg-muted/30 rounded-2xl border-2 border-dashed border-border overflow-hidden flex items-center justify-center relative group">
                      {image ? (
                        <img 
                          src={image} 
                          alt="Post media" 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-2 opacity-30 text-muted-foreground">
                          <ImageIcon className="w-12 h-12" />
                          <p className="text-[10px] font-black uppercase tracking-widest">Nincs kép csatolva</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-full bg-muted/30 rounded-2xl p-6 border border-border overflow-y-auto custom-scrollbar">
                      {parsedResearch ? (
                        <div 
                          className="text-sm text-foreground leading-relaxed prose prose-sm max-w-none prose-p:text-muted-foreground prose-strong:text-foreground prose-headings:text-foreground"
                          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(parsedResearch) }}
                        />
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-3 opacity-30">
                          <Search className="w-10 h-10" />
                          <p className="text-[10px] font-black uppercase tracking-widest">Nincs kutatási adat</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-8 py-6 border-t border-border shrink-0 bg-background/50 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-muted-foreground">
               <FileText className="w-3.5 h-3.5" />
               <span className="text-[9px] font-bold tracking-tight opacity-50 break-all">{report.itemPath || "Ismeretlen path"}</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-8 py-3 rounded-2xl border border-border text-[10px] font-black uppercase tracking-widest hover:bg-muted transition-all active:scale-95"
              >
                Mégse
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving || !report.itemPath}
                className="px-8 py-3 rounded-2xl bg-secondary text-secondary-foreground border border-border/10 text-[10px] font-black uppercase tracking-widest hover:opacity-90 transition-all flex items-center gap-2 shadow-sm disabled:opacity-50 active:scale-95"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Csak Mentés
              </button>
              <button
                onClick={handleFixBug}
                disabled={isFixing}
                className="px-10 py-3 rounded-2xl bg-green-500 text-white text-[10px] font-black uppercase tracking-widest hover:bg-green-600 transition-all flex items-center gap-2 shadow-xl shadow-green-500/20 active:scale-95"
              >
                {isFixing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                Javított & Lezárás
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
