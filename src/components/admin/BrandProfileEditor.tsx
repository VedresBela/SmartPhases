import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, Loader2, Instagram, Facebook, Linkedin, X, Globe } from 'lucide-react';
import { BrandKit } from '../../types';
import { db } from '../../firebase/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { callAIBackend } from '../../utils/aiUtils';
import TextareaAutosize from 'react-textarea-autosize';
import { STYLE_MATRIX } from '../../constants/styleQuestionnaire';
import { motion, AnimatePresence } from 'motion/react';
import { useBlocker } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

const PRESET_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#06b6d4', '#f97316', '#14b8a6', '#6366f1',
];

export const BrandProfileEditor = ({ 
  brandKit, 
  userId,
  onClose, 
  onSave 
}: { 
  brandKit: BrandKit, 
  userId: string,
  onClose: () => void,
  onSave: () => void
}) => {
  const [newBrandKitData, setNewBrandKitData] = useState<Partial<BrandKit>>(brandKit);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingPlatform, setGeneratingPlatform] = useState<string | null>(null);
  const [visibleStyles, setVisibleStyles] = useState<string[]>([]);
  const [showConfirmClose, setShowConfirmClose] = useState(false);

  const hasChanges = useMemo(() => {
    // Compare only relevant fields to avoid brittle JSON.stringify
    const fieldsToCompare: (keyof BrandKit)[] = [
      'name', 'tone', 'address', 'color', 'targetAudience', 'customInstructions',
      'igConnected', 'liConnected', 'fbConnected', 'wpConnected',
      'igEmojiIntensity', 'igHashtagStrategy', 'igLineLength',
      'liTone', 'liFormat', 'liLength',
      'fbTone', 'fbEmojis', 'fbEngagement',
      'wpStyle', 'wpSeo', 'wpParagraphLength'
    ];

    return fieldsToCompare.some(field => {
      const val1 = brandKit[field];
      const val2 = newBrandKitData[field];
      
      if (Array.isArray(val1) && Array.isArray(val2)) {
        return JSON.stringify(val1) !== JSON.stringify(val2);
      }
      
      return val1 !== val2;
    });
  }, [newBrandKitData, brandKit]);

  // Block navigation if there are unsaved changes
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasChanges && currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (blocker.state === "blocked") {
      setShowConfirmClose(true);
    }
  }, [blocker.state]);

  // Warn on browser tab close
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasChanges]);

  useEffect(() => {
    if (brandKit.styleRatios) {
      const sortedStyles = Object.entries(brandKit.styleRatios)
        .sort(([, a], [, b]) => (b as number) - (a as number))
        .map(([style]) => style);
      setVisibleStyles(sortedStyles.slice(0, 5));
    }
  }, [brandKit]);

  const handleRegenerateFromRatios = async () => {
    if (!newBrandKitData.styleRatios || Object.keys(newBrandKitData.styleRatios).length === 0) {
      toast.error('Nincsenek beállítva stílusarányok!');
      return;
    }

    setIsGenerating(true);
    try {
      const ratios = newBrandKitData.styleRatios;
      const topStyles = Object.entries(ratios)
        .sort(([, a], [, b]) => (b as number) - (a as number))
        .slice(0, 7)
        .map(([style]) => style);

      const prompt = `
        Feladat: Hozz létre egy komplex, arány-alapú brand profil az alábbi adatok alapján.
        
        STÍLUS ARÁNYOK:
        ${Object.entries(ratios).map(([name, pct]) => `- ${name}: ${pct}%`).join('\n')}
        
        TOP 7 DOMINÁNS STÍLUS:
        ${topStyles.join(', ')}
        
        A PDF-ben definiált stílusok jellemzői (Szerkezet és Forma):
        ${topStyles.map(style => `- ${style}: ${STYLE_MATRIX[style as keyof typeof STYLE_MATRIX]?.structure} ${STYLE_MATRIX[style as keyof typeof STYLE_MATRIX]?.form}`).join('\n')}
        
        TOVÁBBI BEÁLLÍTÁSOK (Ezeket KÖTELEZŐ figyelembe venni a generálás során):
        - Hangnem: ${newBrandKitData.tone || 'Nincs megadva'}
        - Megszólítás: ${newBrandKitData.address || 'Nincs megadva'}
        - Célközönség: ${newBrandKitData.targetAudience || 'Nincs megadva'}
        - Tiltott szavak: ${newBrandKitData.forbiddenWords?.join(', ') || 'Nincsenek'}
        - Egyedi utasítások: ${newBrandKitData.customInstructions || 'Nincsenek'}

        KÉRLEK GENERÁLD LE AZ ALÁBBI STRUKTÚRÁBAN (Magyarul):
        1. ÖSSZEFOGLALÓ (EXECUTIVE SUMMARY): 3-5 mondat a stílus lényegéről.
        2. TOP 7 SZEREPÉNEK LEÍRÁSA: Mindegyik top stílus szerepe a kommunikációban.
        3. KOMBINÁLT STÍLUSLEÍRÁS: Hangnem, tónus, mondatszerkezet, ritmus keveredése.
        4. SZERKEZETI IRÁNYELVEK: Mondathossz, bekezdés struktúra.
        5. NYELVI ÉS TÓNUSBELI IRÁNYELVEK: Megszólítás, formalitás, érzelmi intenzitás, humor/racionalitás arány.
        6. BRAND KOMMUNIKÁCIÓS IRÁNYELVEK: Brand hangja, mit kerüljünk, milyen érzetet keltsünk. (A tiltott szavakat itt is említsd meg!)
        7. MINTA SZÖVEG: 100-150 szavas példa szöveg, ami TÖKÉLETESEN tükrözi a fenti beállításokat (hangnem, megszólítás, célközönség, tiltott szavak elkerülése).
      `;

      const response = await callAIBackend({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: "Te egy professzionális brand-építési és marketing szakértő vagy. A feladatod, hogy a megadott stílusarányok és beállítások alapján készíts egy átfogó, komplex brand profilt. Válaszolj tiszta JSON formátumban.",
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              executiveSummary: { type: "STRING" },
              topStylesDescription: { type: "STRING" },
              combinedDescription: { type: "STRING" },
              structuralGuidelines: { type: "STRING" },
              linguisticGuidelines: { type: "STRING" },
              brandGuidelines: { type: "STRING" },
              sampleText: { type: "STRING" }
            },
            required: ["executiveSummary", "topStylesDescription", "combinedDescription", "structuralGuidelines", "linguisticGuidelines", "brandGuidelines", "sampleText"]
          }
        }
      });

      const text = response.data.text || '{}';
      const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
      const result = JSON.parse(cleanText);
      
      setNewBrandKitData(prev => ({
        ...prev,
        topStyles: topStyles,
        executiveSummary: result.executiveSummary,
        combinedDescription: result.combinedDescription,
        structuralGuidelines: result.structuralGuidelines,
        linguisticGuidelines: result.linguisticGuidelines,
        brandGuidelines: result.brandGuidelines,
        sampleText: result.sampleText,
      }));
      
      toast.success('Brand profil sikeresen újragenerálva!');
    } catch (error) {
      console.error('AI Generation Error:', error);
      toast.error('Hiba történt az újragenerálás során.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegeneratePlatformText = async (platform: string) => {
    setGeneratingPlatform(platform);
    try {
      let platformSettings = '';
      if (platform === 'instagram') {
        platformSettings = `
          - Emoji Intenzitás: ${newBrandKitData.igEmojiIntensity || 'Nincs'}
          - Hashtag Stratégia: ${newBrandKitData.igHashtagStrategy || 'Normál'}
          - Szöveghossz: ${newBrandKitData.igLineLength || 'Közepes'}
        `;
      } else if (platform === 'linkedin') {
        platformSettings = `
          - Hangnem: ${newBrandKitData.liTone || 'Professzionális'}
          - Formázás: ${newBrandKitData.liFormat || 'Sima szöveg'}
          - Szöveghossz: ${newBrandKitData.liLength || 'Közepes'}
        `;
      } else if (platform === 'facebook') {
        platformSettings = `
          - Hangnem: ${newBrandKitData.fbTone || 'Barátságos'}
          - Emoji Használat: ${newBrandKitData.fbEmojis || 'Visszafogott'}
          - Interakció ösztönzés: ${newBrandKitData.fbEngagement || 'Kérdéssel zárul'}
        `;
      } else if (platform === 'wordpress') {
        platformSettings = `
          - Stílus: ${newBrandKitData.wpStyle || 'Blog'}
          - SEO Fókusz: ${newBrandKitData.wpSeo || 'Alap'}
          - Bekezdés hossz: ${newBrandKitData.wpParagraphLength || 'Közepes'}
        `;
      }

      const prompt = `
        Feladat: Írj egy rövid (kb. 50-100 szavas) minta posztot/szöveget a megadott brand profil és platform specifikus beállítások alapján.
        A szöveg témája legyen egy általános bemutatkozás vagy értékajánlat.
        
        ALAP STÍLUSPROFIL:
        - Hangnem: ${newBrandKitData.tone || 'Nincs megadva'}
        - Megszólítás: ${newBrandKitData.address || 'Nincs megadva'}
        - Célközönség: ${newBrandKitData.targetAudience || 'Nincs megadva'}
        - Tiltott szavak: ${newBrandKitData.forbiddenWords?.join(', ') || 'Nincsenek'}
        - Összefoglaló: ${newBrandKitData.executiveSummary || 'Nincs megadva'}
        
        PLATFORM: ${platform.toUpperCase()}
        PLATFORM SPECIFIKUS BEÁLLÍTÁSOK:
        ${platformSettings}
        
        KÉRLEK GENERÁLD LE A SZÖVEGET (JSON formátumban, egyetlen "text" mezővel):
        {
          "text": "A generált minta szöveg ide kerül..."
        }
      `;

      const response = await callAIBackend({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          systemInstruction: "Te egy SmartPhases Stúdió nevű ügynökség professzionális social media és tartalommarketing szakértője vagy. A feladatod, hogy a megadott paraméterek alapján platform-specifikus, minőségi magyar nyelvű tartalmat generálj. A kimenetnek szigorúan követnie kell a választott platform elvárásait.",
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              text: { type: "STRING" }
            },
            required: ["text"]
          }
        }
      });

      const text = response.data.text || '{}';
      const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
      const result = JSON.parse(cleanText);
      
      const fieldName = `${platform === 'instagram' ? 'ig' : platform === 'linkedin' ? 'li' : platform === 'facebook' ? 'fb' : 'wp'}SampleText`;
      setNewBrandKitData(prev => ({
        ...prev,
        [fieldName]: result.text
      }));
      
      toast.success(`${platform} szöveg újragenerálva!`);
    } catch (error) {
      console.error('AI Generation Error:', error);
      toast.error('Hiba történt a generálás során.');
    } finally {
      setGeneratingPlatform(null);
    }
  };

  const handleConnectPlatform = (platform: 'instagram' | 'linkedin' | 'facebook' | 'wordpress') => {
    const fieldName = `${platform === 'instagram' ? 'ig' : platform === 'linkedin' ? 'li' : platform === 'facebook' ? 'fb' : 'wp'}Connected`;
    setNewBrandKitData(prev => ({
      ...prev,
      [fieldName]: !prev[fieldName as keyof BrandKit]
    }));
  };

  const handleSaveBrandKit = async () => {
    try {
      const kitRef = doc(db, 'users', userId, 'brandKits', brandKit.id);
      await setDoc(kitRef, { ...newBrandKitData }, { merge: true });
      toast.success('Profil frissítve!');
      // If navigation was blocked, we should reset it before calling onSave/onClose
      if (blocker.state === "blocked") {
        blocker.proceed();
      }
      onSave();
    } catch (error) {
      console.error("Error saving brand kit:", error);
      toast.error('Hiba a mentés során');
    }
  };

  const attemptClose = () => {
    if (hasChanges) {
      setShowConfirmClose(true);
    } else {
      onClose();
    }
  };

  const executeClose = () => {
    setShowConfirmClose(false);
    if (blocker.state === "blocked") {
      blocker.proceed();
    }
    onClose();
  };

  const cancelClose = () => {
    setShowConfirmClose(false);
    if (blocker.state === "blocked") {
      blocker.reset();
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0F2E48]/50 flex items-center justify-center p-4 z-50">
      <div className="bg-card p-6 rounded-2xl w-full max-w-6xl h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center mb-6 shrink-0">
          <h2 className="text-xl font-black">Profil szerkesztése</h2>
          <button onClick={attemptClose}><X className="w-6 h-6" /></button>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 h-full">
            {/* Left Column */}
            <div className="lg:col-span-4 space-y-8 lg:overflow-y-auto lg:pr-4 custom-scrollbar pb-6">
              <div className="space-y-2">
                <div className="space-y-3 mb-4">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Platformok státusza</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'fb', label: 'Facebook', connected: newBrandKitData.fbConnected },
                      { id: 'ig', label: 'Instagram', connected: newBrandKitData.igConnected },
                      { id: 'li', label: 'LinkedIn', connected: newBrandKitData.liConnected },
                      { id: 'wp', label: 'WordPress', connected: newBrandKitData.wpConnected },
                    ].map((p) => (
                      <div key={p.id} className="flex items-center gap-2 text-xs font-bold">
                        <div className={`w-2 h-2 rounded-full ${p.connected ? 'bg-green-500' : 'bg-red-500'}`} />
                        <span className={p.connected ? 'text-foreground' : 'text-muted-foreground'}>{p.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Profil neve</label>
                <input 
                  type="text"
                  value={newBrandKitData.name || ''}
                  onChange={(e) => setNewBrandKitData({...newBrandKitData, name: e.target.value})}
                  placeholder="Pl. Fő Márka"
                  className="glass-input w-full font-bold"
                />
              </div>

              <div className="space-y-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black uppercase tracking-wider text-primary">Stílusarányok</h3>
                  {newBrandKitData.styleRatios && Object.keys(newBrandKitData.styleRatios).length > 0 && (
                    <button
                      onClick={handleRegenerateFromRatios}
                      disabled={isGenerating}
                      className="bg-primary/10 text-primary px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-primary/20 transition-all flex items-center gap-2"
                    >
                      {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      Újragenerálás
                    </button>
                  )}
                </div>
                
                <div className="bg-card p-4 rounded-2xl border border-border shadow-sm">
                  {visibleStyles.length > 0 ? (
                    <div className="space-y-4">
                      {visibleStyles.map((style) => {
                        const ratio = newBrandKitData.styleRatios?.[style] || 0;
                        return (
                        <div key={style} className="space-y-1 relative group">
                          <div className="flex justify-between items-center text-xs font-bold">
                            <div className="flex items-center gap-2">
                              <span>{style}</span>
                              <button
                                onClick={() => {
                                  setVisibleStyles(prev => prev.filter(s => s !== style));
                                  setNewBrandKitData(prev => {
                                    const newRatios = { ...prev.styleRatios };
                                    delete newRatios[style];
                                    return { ...prev, styleRatios: newRatios };
                                  });
                                }}
                                className="text-muted-foreground hover:text-destructive transition-colors"
                                title="Stílus törlése"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                            <span>{ratio}%</span>
                          </div>
                          <div className="relative w-full h-2 bg-slate-200 dark:bg-zinc-700 rounded-full overflow-hidden">
                            <div 
                              className="absolute top-0 left-0 h-full bg-amber-400 rounded-full"
                              style={{ width: `${ratio}%` }}
                            />
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={ratio}
                              onChange={(e) => {
                                const newRatio = parseInt(e.target.value);
                                setNewBrandKitData(prev => ({
                                  ...prev,
                                  styleRatios: { ...prev.styleRatios, [style]: newRatio }
                                }));
                              }}
                              className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
                            />
                          </div>
                          <div 
                            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-amber-400 rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.15)] pointer-events-none transition-transform group-hover:scale-110 group-active:scale-95 group-active:border-[3px]"
                            style={{ left: `calc(${ratio}% - 8px)` }}
                          />
                        </div>
                      )})}
                      
                      {Object.keys(STYLE_MATRIX).filter(s => !visibleStyles.includes(s)).length > 0 && (
                        <div className="pt-2">
                          <Select
                            value=""
                            onValueChange={(val) => {
                              if (val) {
                                setVisibleStyles([...visibleStyles, val]);
                                if (newBrandKitData.styleRatios?.[val] === undefined) {
                                  setNewBrandKitData(prev => ({
                                    ...prev,
                                    styleRatios: { ...prev.styleRatios, [val]: 0 }
                                  }));
                                }
                              }
                            }}
                          >
                            <SelectTrigger className="glass-select w-full text-muted-foreground border-none bg-muted/50 rounded-xl h-11">
                              <SelectValue placeholder="További stílusok hozzáadása..." />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.keys(STYLE_MATRIX)
                                .filter(s => !visibleStyles.includes(s))
                                .map(style => (
                                  <SelectItem key={style} value={style}>{style}</SelectItem>
                                ))
                              }
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">Nincsenek stílusarányok beállítva.</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Szín kiválasztása</label>
                <div className="grid grid-cols-5 gap-2">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color}
                      onClick={() => setNewBrandKitData({...newBrandKitData, color})}
                      className={`aspect-square rounded-xl border-2 transition-all ${
                        newBrandKitData.color === color ? 'border-foreground scale-110 shadow-lg' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <input 
                    type="color"
                    value={newBrandKitData.color || '#000000'}
                    onChange={(e) => setNewBrandKitData({...newBrandKitData, color: e.target.value})}
                    className="w-8 h-8 rounded-lg border border-border cursor-pointer"
                  />
                  <span className="text-xs font-mono text-muted-foreground uppercase">{newBrandKitData.color}</span>
                </div>
              </div>

              <div className="bg-card p-6 rounded-3xl border border-border space-y-6 shadow-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Hogyan írjon az AI?</label>
                    <Select 
                      value={newBrandKitData.tone || 'Egyes szám első személyben ír'}
                      onValueChange={(val) => setNewBrandKitData({...newBrandKitData, tone: val})}
                    >
                      <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11">
                        <SelectValue placeholder="Válassz tónust" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Egyes szám első személyben ír">Én formában (Egyes szám első személy)</SelectItem>
                        <SelectItem value="Többes szám első személyben ír">Mi formában (Többes szám első személy)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Hogyan szólítsa meg az olvasót?</label>
                    <Select 
                      value={newBrandKitData.address || 'tegező'}
                      onValueChange={(val) => setNewBrandKitData({...newBrandKitData, address: val})}
                    >
                      <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11">
                        <SelectValue placeholder="Válassz megszólítást" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tegező">Tegezve (közvetlen)</SelectItem>
                        <SelectItem value="magázó">Magázva (tisztelettudó)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Célközönség</label>
                  <input 
                    type="text"
                    value={newBrandKitData.targetAudience || ''}
                    onChange={(e) => setNewBrandKitData({...newBrandKitData, targetAudience: e.target.value})}
                    placeholder="Pl. 25-40 éves vállalkozók"
                    className="glass-input w-full font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Tiltott szavak (vesszővel elválasztva)</label>
                  <input 
                    type="text"
                    value={newBrandKitData.forbiddenWords?.join(', ') || ''}
                    onChange={(e) => setNewBrandKitData({
                      ...newBrandKitData, 
                      forbiddenWords: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '')
                    })}
                    placeholder="Pl. olcsó, akció, ingyen"
                    className="glass-input w-full font-bold"
                  />
                </div>
                
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleRegenerateFromRatios}
                    disabled={isGenerating}
                    className="w-full bg-primary text-primary-foreground px-4 py-3 rounded-xl text-sm font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    Profil Szövegek Újragenerálása
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-8 relative flex flex-col h-full overflow-hidden">
              {isGenerating && (
                <div className="absolute inset-0 z-10 bg-card/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl border border-border">
                  <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                  <h3 className="text-lg font-bold text-foreground text-center px-4">
                    Brand profil generálása folyamatban...
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 text-center max-w-md px-4">
                    Az AI éppen elemzi a megadott beállításokat és létrehozza a komplex írási profilt. Ez eltarthat néhány másodpercig.
                  </p>
                </div>
              )}
              
              <div className="flex-1 overflow-y-auto space-y-8 lg:pr-4 custom-scrollbar pb-6">
                {newBrandKitData.sampleText && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Minta Szöveg</label>
                    <div className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-foreground whitespace-pre-wrap shadow-sm">
                      {newBrandKitData.sampleText}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Egyedi utasítások</label>
                  <TextareaAutosize 
                    value={newBrandKitData.customInstructions || ''}
                    onChange={(e) => setNewBrandKitData({...newBrandKitData, customInstructions: e.target.value})}
                    placeholder="Pl. Használj sok emojit, kerüljük a szakkifejezéseket..."
                    minRows={3}
                    className="glass-input w-full font-bold resize-none"
                  />
                </div>

                <div className="space-y-4 pt-4 border-t border-border">
                  <h3 className="text-sm font-black uppercase tracking-wider text-primary">Platform Specifikus Beállítások</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Instagram */}
                    <div className="space-y-3 p-4 bg-card rounded-2xl border border-border flex flex-col shadow-sm">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm flex items-center gap-2"><Instagram className="w-4 h-4" /> Instagram</h4>
                        <button
                          onClick={() => handleConnectPlatform('instagram')}
                          className={`text-xs px-3 py-1.5 rounded-full font-bold transition-colors ${newBrandKitData.igConnected ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-primary/10 text-primary hover:bg-primary/20'}`}
                        >
                          {newBrandKitData.igConnected ? 'Kapcsolódva' : 'Összekapcsolás'}
                        </button>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">Emoji Intenzitás</label>
                        <Select
                          value={newBrandKitData.igEmojiIntensity || "none"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              igEmojiIntensity: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz intenzitást" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Nincs</SelectItem>
                            <SelectItem value="low">Alacsony</SelectItem>
                            <SelectItem value="high">Magas</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">Hashtag Stratégia</label>
                        <Select
                          value={newBrandKitData.igHashtagStrategy || "standard"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              igHashtagStrategy: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz stratégiát" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Nincs</SelectItem>
                            <SelectItem value="minimal">Minimális</SelectItem>
                            <SelectItem value="standard">Normál</SelectItem>
                            <SelectItem value="aggressive">Agresszív</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">Szöveghossz</label>
                        <Select
                          value={newBrandKitData.igLineLength || "medium"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              igLineLength: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz hosszt" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="short">
                              Rövid (1-2 mondat)
                            </SelectItem>
                            <SelectItem value="medium">
                              Közepes (1 bekezdés)
                            </SelectItem>
                            <SelectItem value="long">
                              Hosszú (több bekezdés)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="mt-auto pt-4 space-y-2">
                        <button
                          onClick={() => handleRegeneratePlatformText('instagram')}
                          disabled={generatingPlatform === 'instagram'}
                          className="w-full bg-primary/10 text-primary px-3 py-2 rounded-lg text-xs font-bold hover:bg-primary/20 transition-all flex items-center justify-center gap-2"
                        >
                          {generatingPlatform === 'instagram' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                          Platform szöveg újragenerálása
                        </button>
                        {newBrandKitData.igSampleText && (
                          <div className="glass-input w-full text-xs text-muted-foreground italic">
                            {newBrandKitData.igSampleText}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* LinkedIn */}
                    <div className="space-y-3 p-4 bg-card rounded-2xl border border-border flex flex-col shadow-sm">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm flex items-center gap-2"><Linkedin className="w-4 h-4" /> LinkedIn</h4>
                        <button
                          onClick={() => handleConnectPlatform('linkedin')}
                          className={`text-xs px-3 py-1.5 rounded-full font-bold transition-colors ${newBrandKitData.liConnected ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-primary/10 text-primary hover:bg-primary/20'}`}
                        >
                          {newBrandKitData.liConnected ? 'Kapcsolódva' : 'Összekapcsolás'}
                        </button>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">A poszt stílusa</label>
                        <Select
                          value={newBrandKitData.liTone || "professional"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              liTone: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz stílust" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="professional">
                              Szakmai és komoly
                            </SelectItem>
                            <SelectItem value="educational">
                              Tanító és segítőkész
                            </SelectItem>
                            <SelectItem value="thought-leader">
                              Szakértői vélemény
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">
                          Hogyan nézzen ki a szöveg?
                        </label>
                        <Select
                          value={newBrandKitData.liFormat || "plain"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              liFormat: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz formátumot" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="plain">Sima szöveg</SelectItem>
                            <SelectItem value="bulleted">
                              Felsorolásokkal tagolt
                            </SelectItem>
                            <SelectItem value="emoji-structured">
                              Emojikkal díszített
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">Szöveghossz</label>
                        <Select
                          value={newBrandKitData.liLength || "medium"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              liLength: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz hosszt" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="short">Rövid</SelectItem>
                            <SelectItem value="medium">Közepes</SelectItem>
                            <SelectItem value="long">
                              Hosszú (cikk szerű)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="mt-auto pt-4 space-y-2">
                        <button
                          onClick={() => handleRegeneratePlatformText('linkedin')}
                          disabled={generatingPlatform === 'linkedin'}
                          className="w-full bg-primary/10 text-primary px-3 py-2 rounded-lg text-xs font-bold hover:bg-primary/20 transition-all flex items-center justify-center gap-2"
                        >
                          {generatingPlatform === 'linkedin' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                          Platform szöveg újragenerálása
                        </button>
                        {newBrandKitData.liSampleText && (
                          <div className="glass-input w-full text-xs text-muted-foreground italic">
                            {newBrandKitData.liSampleText}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Facebook */}
                    <div className="space-y-3 p-4 bg-card rounded-2xl border border-border flex flex-col shadow-sm">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm flex items-center gap-2"><Facebook className="w-4 h-4" /> Facebook</h4>
                        <button
                          onClick={() => handleConnectPlatform('facebook')}
                          className={`text-xs px-3 py-1.5 rounded-full font-bold transition-colors ${newBrandKitData.fbConnected ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-primary/10 text-primary hover:bg-primary/20'}`}
                        >
                          {newBrandKitData.fbConnected ? 'Kapcsolódva' : 'Összekapcsolás'}
                        </button>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">A poszt stílusa</label>
                        <Select
                          value={newBrandKitData.fbTone || "friendly"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              fbTone: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz stílust" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="friendly">
                              Barátságos és közvetlen
                            </SelectItem>
                            <SelectItem value="community">
                              Közösségépítő
                            </SelectItem>
                            <SelectItem value="sales">
                              Vásárlásra ösztönző
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">Emoji Használat</label>
                        <Select
                          value={newBrandKitData.fbEmojis || "limited"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              fbEmojis: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz gyakoriságot" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Nincs</SelectItem>
                            <SelectItem value="limited">Visszafogott</SelectItem>
                            <SelectItem value="frequent">Gyakori</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">
                          Mi legyen a poszt végén?
                        </label>
                        <Select
                          value={newBrandKitData.fbEngagement || "question"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              fbEngagement: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz lezárást" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="question">
                              Egy kérdés az olvasóhoz
                            </SelectItem>
                            <SelectItem value="cta">
                              Kattintásra ösztönzés
                            </SelectItem>
                            <SelectItem value="none">
                              Nincs külön kérés
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="mt-auto pt-4 space-y-2">
                        <button
                          onClick={() => handleRegeneratePlatformText('facebook')}
                          disabled={generatingPlatform === 'facebook'}
                          className="w-full bg-primary/10 text-primary px-3 py-2 rounded-lg text-xs font-bold hover:bg-primary/20 transition-all flex items-center justify-center gap-2"
                        >
                          {generatingPlatform === 'facebook' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                          Platform szöveg újragenerálása
                        </button>
                        {newBrandKitData.fbSampleText && (
                          <div className="glass-input w-full text-xs text-muted-foreground italic">
                            {newBrandKitData.fbSampleText}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* WordPress */}
                    <div className="space-y-3 p-4 bg-card rounded-2xl border border-border flex flex-col shadow-sm">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm flex items-center gap-2"><Globe className="w-4 h-4" /> WordPress</h4>
                        <button
                          onClick={() => handleConnectPlatform('wordpress')}
                          className={`text-xs px-3 py-1.5 rounded-full font-bold transition-colors ${newBrandKitData.wpConnected ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' : 'bg-primary/10 text-primary hover:bg-primary/20'}`}
                        >
                          {newBrandKitData.wpConnected ? 'Kapcsolódva' : 'Összekapcsolás'}
                        </button>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">A cikk típusa</label>
                        <Select
                          value={newBrandKitData.wpStyle || "blog"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              wpStyle: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz típust" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="blog">
                              Könnyed blogbejegyzés
                            </SelectItem>
                            <SelectItem value="corporate">
                              Hivatalos vállalati cikk
                            </SelectItem>
                            <SelectItem value="article">
                              Szakmai és alapos írás
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">SEO Fókusz</label>
                        <Select
                          value={newBrandKitData.wpSeo || "basic"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              wpSeo: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz fókuszt" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="basic">Alap</SelectItem>
                            <SelectItem value="strong">
                              Erős (kulcsszavakkal tűzdelt)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground">Bekezdés hossz</label>
                        <Select
                          value={newBrandKitData.wpParagraphLength || "short"}
                          onValueChange={(val) =>
                            setNewBrandKitData({
                              ...newBrandKitData,
                              wpParagraphLength: val as any,
                            })
                          }
                        >
                          <SelectTrigger className="glass-select w-full border-none bg-muted/50 rounded-xl h-11 text-left">
                            <SelectValue placeholder="Válassz hosszt" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="short">
                              Rövid (könnyen olvasható)
                            </SelectItem>
                            <SelectItem value="long">Hosszú (részletes)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="mt-auto pt-4 space-y-2">
                        <button
                          onClick={() => handleRegeneratePlatformText('wordpress')}
                          disabled={generatingPlatform === 'wordpress'}
                          className="w-full bg-primary/10 text-primary px-3 py-2 rounded-lg text-xs font-bold hover:bg-primary/20 transition-all flex items-center justify-center gap-2"
                        >
                          {generatingPlatform === 'wordpress' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                          Platform szöveg újragenerálása
                        </button>
                        {newBrandKitData.wpSampleText && (
                          <div className="glass-input w-full text-xs text-muted-foreground italic">
                            {newBrandKitData.wpSampleText}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4 pt-4 border-t border-border">
                  <h3 className="text-sm font-black uppercase tracking-wider text-primary">Komplex Profil Beállítások</h3>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Összefoglaló (Executive Summary)</label>
                    <TextareaAutosize 
                      value={newBrandKitData.executiveSummary || ''}
                      onChange={(e) => setNewBrandKitData({...newBrandKitData, executiveSummary: e.target.value})}
                      minRows={3}
                      className="glass-input w-full resize-none"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Kombinált Stílusleírás</label>
                    <TextareaAutosize 
                      value={newBrandKitData.combinedDescription || ''}
                      onChange={(e) => setNewBrandKitData({...newBrandKitData, combinedDescription: e.target.value})}
                      minRows={4}
                      className="glass-input w-full resize-none"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Szerkezeti Irányelvek</label>
                    <TextareaAutosize 
                      value={newBrandKitData.structuralGuidelines || ''}
                      onChange={(e) => setNewBrandKitData({...newBrandKitData, structuralGuidelines: e.target.value})}
                      minRows={3}
                      className="glass-input w-full resize-none"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Nyelvi Irányelvek</label>
                    <TextareaAutosize 
                      value={newBrandKitData.linguisticGuidelines || ''}
                      onChange={(e) => setNewBrandKitData({...newBrandKitData, linguisticGuidelines: e.target.value})}
                      minRows={3}
                      className="glass-input w-full resize-none"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Brand Irányelvek</label>
                    <TextareaAutosize 
                      value={newBrandKitData.brandGuidelines || ''}
                      onChange={(e) => setNewBrandKitData({...newBrandKitData, brandGuidelines: e.target.value})}
                      minRows={3}
                      className="glass-input w-full resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        <div className="p-6 border-t border-border bg-muted/30 shrink-0 flex gap-3">
          <button 
            onClick={handleSaveBrandKit}
            className="flex-1 bg-primary text-primary-foreground font-black py-4 rounded-2xl shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            Mentés
          </button>
          <button 
            onClick={attemptClose}
            className="px-6 bg-muted text-muted-foreground font-bold py-4 rounded-2xl hover:bg-accent transition-all"
          >
            Mégse
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showConfirmClose && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={cancelClose} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="relative w-full max-w-sm bg-card rounded-[32px] p-6 text-center space-y-4">
              <h3 className="text-xl font-black">Biztosan bezárod?</h3>
              <p className="text-sm text-muted-foreground">A nem mentett változtatások elvesznek.</p>
              <div className="flex gap-3">
                <button onClick={cancelClose} className="flex-1 bg-muted py-3 rounded-xl font-bold">Mégse</button>
                <button onClick={executeClose} className="flex-1 bg-destructive text-destructive-foreground py-3 rounded-xl font-bold">Bezárás</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
