import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Check, Edit3, Trash2, Sparkles, Loader2, ClipboardList, Eye, Globe, BookOpen, Search, Image as ImageIcon, Instagram, Facebook, Linkedin, X, Save, AlertTriangle } from 'lucide-react';
import { BrandKit } from '../types';
import { BrandProfileCard } from '../components/BrandProfileCard';
import { useBrandKits } from '../BrandKitContext';
import { auth, db } from '../firebase/firebase';
import { doc, collection, addDoc, setDoc } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { callAIBackend } from '../utils/aiUtils';
import { StyleProfileDisplay } from '../components/StyleProfileDisplay';
import { CreateProfileWizard } from '../components/CreateProfileWizard';
import { STYLE_PROFILES, STYLE_MATRIX } from '../constants/styleQuestionnaire';
import TextareaAutosize from 'react-textarea-autosize';
import { useBlocker } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const PRESET_COLORS = [
  '#60A5FA', // blue-400 (informational highlight)
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
  '#f97316', // orange-500
  '#14b8a6', // teal-500
  '#A78BFA', // violet-400 (AI highlight)
];

export default function BrandProfilesPage() {
  const { brandKits, activeBrandKitId, setActiveBrandKitId, deleteBrandKit } = useBrandKits();
  const [view, setView] = useState<'list' | 'edit' | 'questionnaire' | 'display' | 'create'>('list');
  const [editingBrandKit, setEditingBrandKit] = useState<BrandKit | null>(null);
  const [displayBrandKit, setDisplayBrandKit] = useState<BrandKit | null>(null);
  const [newBrandKitData, setNewBrandKitData] = useState<Partial<BrandKit>>({
    name: '',
    tone: 'professzionális',
    address: 'tegező',
    color: '#3b82f6',
    forbiddenWords: [],
  });
  const [initialBrandKitData, setInitialBrandKitData] = useState<Partial<BrandKit>>({});
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const [visibleStyles, setVisibleStyles] = useState<string[]>([]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingPlatform, setGeneratingPlatform] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const filteredBrandKits = useMemo(() => {
    return brandKits.filter(kit => 
      kit.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kit.tone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      kit.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [brandKits, searchQuery]);

  const hasChanges = useMemo(() => {
    if (view !== 'edit' || !editingBrandKit) return false;
    
    // Compare only relevant fields to avoid brittle JSON.stringify
    const fieldsToCompare: (keyof BrandKit)[] = [
      'name', 'tone', 'address', 'color', 'targetAudience', 'customInstructions', 'forbiddenWords',
      'igConnected', 'liConnected', 'fbConnected', 'wpConnected',
      'igEmojiIntensity', 'igHashtagStrategy', 'igLineLength',
      'liTone', 'liFormat', 'liLength',
      'fbTone', 'fbEmojis', 'fbEngagement',
      'wpStyle', 'wpSeo', 'wpParagraphLength',
      'executiveSummary', 'combinedDescription', 'structuralGuidelines', 'linguisticGuidelines', 'brandGuidelines'
    ];

    return fieldsToCompare.some(field => {
      const val1 = initialBrandKitData[field];
      const val2 = newBrandKitData[field];
      
      if (Array.isArray(val1) && Array.isArray(val2)) {
        return JSON.stringify(val1) !== JSON.stringify(val2);
      }
      
      return val1 !== val2;
    });
  }, [view, newBrandKitData, initialBrandKitData, editingBrandKit]);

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
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const attemptClose = () => {
    if (view === 'edit' && JSON.stringify(newBrandKitData) !== JSON.stringify(initialBrandKitData)) {
      setShowConfirmClose(true);
    } else {
      executeClose();
    }
  };

  const executeClose = () => {
    setShowConfirmClose(false);
    if (blocker.state === "blocked") {
      blocker.proceed();
    }
    setView('list');
    setEditingBrandKit(null);
    setDisplayBrandKit(null);
  };

  const cancelClose = () => {
    setShowConfirmClose(false);
    if (blocker.state === "blocked") {
      blocker.reset();
    }
  };

  const handleClose = () => {
    attemptClose();
  };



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
      
      const updatedData = {
        topStyles: topStyles,
        executiveSummary: result.executiveSummary,
        combinedDescription: result.combinedDescription,
        structuralGuidelines: result.structuralGuidelines,
        linguisticGuidelines: result.linguisticGuidelines,
        brandGuidelines: result.brandGuidelines,
        sampleText: result.sampleText,
      };
      
      setNewBrandKitData(prev => ({
        ...prev,
        ...updatedData
      }));
      
      // Regenerate platform specific texts
      const platforms = ['instagram', 'linkedin', 'facebook', 'wordpress'] as const;
      for (const platform of platforms) {
        await handleRegeneratePlatformText(platform, updatedData);
      }
      
      toast.success('Brand profil és platform szövegek sikeresen újragenerálva!');
    } catch (error) {
      console.error('AI Generation Error:', error);
      toast.error('Hiba történt az újragenerálás során.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConnectPlatform = (platform: 'instagram' | 'linkedin' | 'facebook' | 'wordpress') => {
    // Placeholder for Pathfix integration
    // TODO: Implement Pathfix authentication here
    // Example: window.open(`https://pathfix.com/auth/${platform}?client_id=...`, '_blank');
    toast.success(`${platform === 'instagram' ? 'Instagram' : platform === 'linkedin' ? 'LinkedIn' : platform === 'facebook' ? 'Facebook' : 'WordPress'} összekapcsolása hamarosan elérhető lesz (Pathfix).`);
    
    // For testing purposes, we toggle the connection status
    const fieldName = `${platform === 'instagram' ? 'ig' : platform === 'linkedin' ? 'li' : platform === 'facebook' ? 'fb' : 'wp'}Connected`;
    setNewBrandKitData(prev => ({
      ...prev,
      [fieldName]: !prev[fieldName as keyof BrandKit]
    }));
  };

  const handleRegeneratePlatformText = async (platform: 'instagram' | 'linkedin' | 'facebook' | 'wordpress', dataToUse?: Partial<BrandKit>) => {
    setGeneratingPlatform(platform);
    try {
      const currentData = dataToUse ? { ...newBrandKitData, ...dataToUse } : newBrandKitData;
      
      let platformSettings = '';
      if (platform === 'instagram') {
        platformSettings = `
          - Emoji Intenzitás: ${currentData.igEmojiIntensity || 'Nincs'}
          - Hashtag Stratégia: ${currentData.igHashtagStrategy || 'Normál'}
          - Szöveghossz: ${currentData.igLineLength || 'Közepes'}
        `;
      } else if (platform === 'linkedin') {
        platformSettings = `
          - Hangnem: ${currentData.liTone || 'Professzionális'}
          - Formázás: ${currentData.liFormat || 'Sima szöveg'}
          - Szöveghossz: ${currentData.liLength || 'Közepes'}
        `;
      } else if (platform === 'facebook') {
        platformSettings = `
          - Hangnem: ${currentData.fbTone || 'Barátságos'}
          - Emoji Használat: ${currentData.fbEmojis || 'Visszafogott'}
          - Interakció ösztönzés: ${currentData.fbEngagement || 'Kérdéssel zárul'}
        `;
      } else if (platform === 'wordpress') {
        platformSettings = `
          - Stílus: ${currentData.wpStyle || 'Blog'}
          - SEO Fókusz: ${currentData.wpSeo || 'Alap'}
          - Bekezdés hossz: ${currentData.wpParagraphLength || 'Közepes'}
        `;
      }

      const prompt = `
        Feladat: Írj egy rövid (kb. 50-100 szavas) minta posztot/szöveget a megadott brand profil és platform specifikus beállítások alapján.
        A szöveg témája legyen egy általános bemutatkozás vagy értékajánlat.
        
        ALAP STÍLUSPROFIL:
        - Hangnem: ${currentData.tone || 'Nincs megadva'}
        - Megszólítás: ${currentData.address || 'Nincs megadva'}
        - Célközönség: ${currentData.targetAudience || 'Nincs megadva'}
        - Tiltott szavak: ${currentData.forbiddenWords?.join(', ') || 'Nincsenek'}
        - Összefoglaló: ${currentData.executiveSummary || 'Nincs megadva'}
        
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
      toast.success('Platform minta szöveg sikeresen generálva!');
    } catch (error) {
      console.error('Error generating platform text:', error);
      toast.error('Hiba történt a generálás során.');
    } finally {
      setGeneratingPlatform(null);
    }
  };

  const isBrandKitValid = !!newBrandKitData.name?.trim() && 
                         !!newBrandKitData.tone?.trim() && 
                         !!newBrandKitData.address?.trim() && 
                         !!newBrandKitData.targetAudience?.trim();

  const handleSaveBrandKit = async (shouldClose = true) => {
    const user = auth.currentUser;
    if (!user) return;

    // Validation check already done by disabled button, but safe to keep
    if (!newBrandKitData.name?.trim()) {
      toast.error('A profil nevének megadása kötelező!');
      return;
    }

    setIsGenerating(true);
    try {
      // Apply default values for platform specific settings and essential brand info
      const dataWithDefaults = {
        ...newBrandKitData,
        tone: newBrandKitData.tone || 'professzionális',
        address: newBrandKitData.address || 'tegező',
        targetAudience: newBrandKitData.targetAudience || 'Általános szakmai közönség',
        igEmojiIntensity: newBrandKitData.igEmojiIntensity || 'none',
        igHashtagStrategy: newBrandKitData.igHashtagStrategy || 'standard',
        igLineLength: newBrandKitData.igLineLength || 'medium',
        liTone: newBrandKitData.liTone || 'professional',
        liFormat: newBrandKitData.liFormat || 'plain',
        liLength: newBrandKitData.liLength || 'medium',
        fbTone: newBrandKitData.fbTone || 'friendly',
        fbEmojis: newBrandKitData.fbEmojis || 'limited',
        fbEngagement: newBrandKitData.fbEngagement || 'question',
        wpStyle: newBrandKitData.wpStyle || 'blog',
        wpSeo: newBrandKitData.wpSeo || 'basic',
        wpParagraphLength: newBrandKitData.wpParagraphLength || 'short',
      };

      // Remove undefined values
      const dataToSave = Object.fromEntries(
        Object.entries(dataWithDefaults).filter(([_, v]) => v !== undefined)
      );

      // Clean up styleRatios to remove empty keys
      if (dataToSave.styleRatios) {
        const cleanRatios = Object.fromEntries(
          Object.entries(dataToSave.styleRatios).filter(([k]) => k.trim() !== '')
        );
        dataToSave.styleRatios = cleanRatios;
      }

      console.log('Saving Brand Kit Data:', dataToSave);

      let savedId = editingBrandKit?.id;

      if (editingBrandKit) {
        const kitRef = doc(db, 'users', user.uid, 'brandKits', editingBrandKit.id);
        await setDoc(kitRef, {
          ...dataToSave,
          id: editingBrandKit.id,
          updatedAt: Date.now()
        }, { merge: true });
        toast.success('Profil sikeresen frissítve!');
      } else {
        const id = Math.random().toString(36).substring(2, 15);
        savedId = id;
        const kitRef = doc(db, 'users', user.uid, 'brandKits', id);
        await setDoc(kitRef, {
          ...dataToSave,
          id,
          createdAt: Date.now()
        });
        await setActiveBrandKitId(id);
        toast.success('Új profil elmentve!');
      }
      
      // Update local state to reflect saved state
      if (!shouldClose) {
        setInitialBrandKitData({ ...dataWithDefaults } as BrandKit);
        if (!editingBrandKit) {
          setEditingBrandKit({ ...dataToSave, id: savedId } as BrandKit);
        }
      } else {
        if (blocker.state === "blocked") {
          blocker.proceed();
        }
        executeClose();
      }
    } catch (error) {
      console.error("Error saving brand kit:", error);
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/brandKits`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuestionnaireComplete = (complexData: any) => {
    const newData = {
      ...newBrandKitData,
      ...complexData,
      name: newBrandKitData.name || 'Új Brand profil'
    };
    setNewBrandKitData(newData);
    setInitialBrandKitData(newData);
    setView('edit');
  };

  if (!mounted) return null;

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 h-full flex flex-col">
      {view === 'list' ? (
        <>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 mt-4">
            <div className="space-y-4">
              <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] text-primary opacity-60">
                <div className="w-12 h-[2px] bg-primary rounded-full" />
                Identity
              </div>
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
                Brand<br />
                <span className="text-primary">Profilok</span>
              </h1>
              <p className="text-base font-medium max-w-xl leading-relaxed opacity-70 mt-4">
                Kezeld a különböző márkádhoz tartozó írási stílusokat és beállításokat egy professzionális környezetben.
              </p>
            </div>
            <button 
              onClick={() => setView('create')}
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-primary/20 flex items-center gap-2 self-start lg:self-end"
            >
              <Plus className="w-4 h-4" />
              Új Profil
            </button>
          </div>

          <div className="relative shrink-0">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Keress a profilok között név vagy stílus alapján..." 
              className="w-full bg-card/60 backdrop-blur-md border border-border rounded-2xl py-4 pl-12 pr-4 text-foreground font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none shadow-sm"
            />
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pb-6 px-1">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBrandKits.map(kit => (
                <BrandProfileCard
                  key={kit.id}
                  id={kit.id}
                  name={kit.name}
                  color={kit.color}
                  tone={kit.tone}
                  address={kit.address}
                  isActive={activeBrandKitId === kit.id}
                  hasStyleRatios={!!kit.styleRatios}
                  onClick={() => setActiveBrandKitId(kit.id)}
                  onView={(e) => {
                    e.stopPropagation();
                    setDisplayBrandKit(kit);
                    setView('display');
                  }}
                  onEdit={(e) => {
                    e.stopPropagation();
                    const dataWithDefaults = {
                      ...kit,
                      tone: kit.tone || 'professzionális',
                      address: kit.address || 'tegező',
                      targetAudience: kit.targetAudience || 'Általános szakmai közönség',
                    };
                    setEditingBrandKit(kit);
                    setNewBrandKitData(dataWithDefaults);
                    setInitialBrandKitData(dataWithDefaults);
                    
                    if (kit.styleRatios) {
                      const sortedStyles = Object.entries(kit.styleRatios)
                        .sort(([, a], [, b]) => (b as number) - (a as number))
                        .map(([style]) => style);
                      setVisibleStyles(sortedStyles.slice(0, 5));
                    } else {
                      setVisibleStyles([]);
                    }
                    
                    setView('edit');
                  }}
                  onDelete={(e) => {
                    e.stopPropagation();
                    deleteBrandKit(kit.id);
                  }}
                />
              ))}

              {filteredBrandKits.length === 0 && searchQuery && (
                <div className="col-span-full py-24 px-8 border-2 border-dashed border-primary/20 rounded-[48px] text-center text-muted-foreground glass-card flex flex-col items-center justify-center gap-6 w-full max-w-2xl mx-auto">
                  <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-2 shadow-inner">
                    <BookOpen className="w-12 h-12 text-primary/60" />
                  </div>
                  <h3 className="text-2xl font-black text-foreground tracking-tight">Nincsenek találatok</h3>
                  <p className="text-sm font-medium mb-4 max-w-md">
                    A keresési feltételeknek nem felel meg egyetlen profil sem.
                  </p>
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="glass-btn-primary px-8"
                  >
                    Vissza az összeshez
                  </button>
                </div>
              )}

              {filteredBrandKits.length === 0 && !searchQuery && (
                <button 
                  onClick={() => setView('create')}
                  className="col-span-full py-24 px-8 border-2 border-dashed border-primary/20 rounded-[48px] text-center text-primary glass-card flex flex-col items-center justify-center gap-6 w-full max-w-2xl mx-auto hover:border-primary/50 transition-all group"
                >
                  <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-2 shadow-inner group-hover:scale-110 transition-transform">
                    <Plus className="w-12 h-12" />
                  </div>
                  <h3 className="text-2xl font-black text-foreground tracking-tight">Nincsenek profiljaid</h3>
                  <p className="text-muted-foreground text-sm font-medium mb-4 max-w-md">
                    Hogyan írjon az AI? Tanítsd meg neki a stílusod egy Brand Profil létrehozásával.
                  </p>
                  <div className="glass-btn-primary px-8">
                    Profil Létrehozása
                  </div>
                </button>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="w-full h-full glass-card rounded-[32px] overflow-hidden border-white/20 flex flex-col transition-all duration-500">
          {view !== 'create' && (
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5 backdrop-blur-md shrink-0 sticky top-0 z-20">
              <h2 className="text-xl font-black text-foreground">
                {view === 'edit' ? (editingBrandKit ? 'Profil szerkesztése' : 'Új brand profil') :
                 view === 'questionnaire' ? 'Stílus Kérdőív' : 'Brand profil Részletei'}
              </h2>
              <div className="flex items-center gap-3">
                {view === 'edit' && (
                  <button 
                    onClick={() => handleSaveBrandKit(false)}
                    disabled={!isBrandKitValid || isGenerating}
                    className="glass-btn-primary py-2 px-4 text-xs flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                    Gyors Mentés
                  </button>
                )}
                <button 
                  onClick={handleClose}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Plus className="w-6 h-6 rotate-45 text-muted-foreground" />
                </button>
              </div>
            </div>
          )}

          <div className={`flex-1 overflow-y-auto ${view === 'create' ? 'p-0' : 'p-6'} space-y-4 custom-scrollbar ${view === 'edit' ? 'lg:overflow-hidden lg:p-0' : ''}`}>
             {view === 'create' && (
                <CreateProfileWizard 
                  onComplete={(data) => {
                    setNewBrandKitData(data);
                    setInitialBrandKitData(data);
                    
                    if (data.styleRatios) {
                      const sortedStyles = Object.entries(data.styleRatios)
                        .sort(([, a], [, b]) => (b as number) - (a as number))
                        .map(([style]) => style);
                      setVisibleStyles(sortedStyles.slice(0, 5));
                    } else {
                      setVisibleStyles([]);
                    }
                    
                    setView('edit');
                  }}
                  onCancel={() => setView('list')}
                />
              )}

              {view === 'display' && displayBrandKit && (
                <div className="space-y-8">
                  <StyleProfileDisplay brandKit={displayBrandKit} />
                  <div className="pt-6 border-t border-border flex justify-end">
                    <button 
                      onClick={() => setView('list')}
                      className="px-8 py-3 bg-transparent border border-border text-foreground font-bold rounded-xl hover:bg-muted transition-all"
                    >
                      Vissza a listához
                    </button>
                  </div>
                </div>
              )}

              {view === 'edit' && (
                <div className="flex flex-col h-full overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="flex-1 overflow-y-auto custom-scrollbar p-6 lg:p-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 h-full">
                      {/* Left Column */}
                      <div className="lg:col-span-4 space-y-8 lg:overflow-y-auto lg:pr-4 custom-scrollbar pb-6">
                        <div className="space-y-4">
                          <div className="space-y-3 mb-4 glass-card p-4 rounded-2xl border-white/5 bg-white/5">
                            <label className="text-xs font-black text-primary uppercase tracking-widest">Platformok státusza</label>
                            <div className="grid grid-cols-2 gap-2">
                              {[
                                { id: 'fb', label: 'Facebook', connected: newBrandKitData.fbConnected },
                                { id: 'ig', label: 'Instagram', connected: newBrandKitData.igConnected },
                                { id: 'li', label: 'LinkedIn', connected: newBrandKitData.liConnected },
                                { id: 'wp', label: 'WordPress', connected: newBrandKitData.wpConnected },
                              ].map((p) => (
                                <div key={p.id} className="flex items-center gap-2 text-xs font-bold bg-white/5 p-2 rounded-lg border border-white/5">
                                  <div className={`w-2 h-2 rounded-full shadow-[0_0_8px] ${p.connected ? 'bg-green-500 shadow-green-500/50' : 'bg-red-500 shadow-red-500/50'}`} />
                                  <span className={p.connected ? 'text-foreground' : 'text-muted-foreground opacity-60'}>{p.label}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="glass-label">Profil neve</label>
                            <input 
                              type="text"
                              value={newBrandKitData.name}
                              onChange={(e) => setNewBrandKitData({...newBrandKitData, name: e.target.value})}
                              placeholder="Pl. Fő Márka"
                              className="glass-input w-full"
                            />
                          </div>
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
                          
                          <div className="glass-card p-4 rounded-3xl border-white/10 shadow-lg relative overflow-hidden group/ratios">
                                    <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover/ratios:opacity-100 transition-opacity pointer-events-none" />
                            {visibleStyles.length > 0 ? (
                              <div className="space-y-5">
                                {visibleStyles.map((style) => {
                                  const ratio = newBrandKitData.styleRatios?.[style] || 0;
                                  return (
                                  <div key={style} className="space-y-2 relative group">
                                    <div className="flex justify-between items-center text-xs font-bold">
                                      <div className="flex items-center gap-2">
                                        <span className="text-foreground tracking-tight">{style}</span>
                                        <button
                                          onClick={() => {
                                            setVisibleStyles(prev => prev.filter(s => s !== style));
                                            setNewBrandKitData(prev => {
                                              const newRatios = { ...prev.styleRatios };
                                              delete newRatios[style];
                                              return { ...prev, styleRatios: newRatios };
                                            });
                                          }}
                                          className="text-muted-foreground hover:text-destructive transition-colors p-1 hover:bg-destructive/10 rounded-md"
                                          title="Stílus törlése"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      </div>
                                      <span className="bg-primary/10 px-2 py-0.5 rounded text-primary">{ratio}%</span>
                                    </div>
                                    <div className="relative w-full h-1.5 bg-[#0F2E48]/5 dark:bg-white/5 rounded-full overflow-hidden">
                                      <div 
                                        className="absolute top-0 left-0 h-full bg-primary transition-all duration-300 rounded-full shadow-[0_0_8px_rgba(var(--primary),0.4)]"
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
                                        className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer z-20"
                                      />
                                    </div>
                                  </div>
                                )})}
                                
                                {Object.keys(STYLE_MATRIX).filter(s => !visibleStyles.includes(s)).length > 0 && (
                                  <div className="pt-2">
                                    <Select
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
                                      value=""
                                    >
                                      <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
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
                              <p className="text-sm text-muted-foreground text-center py-4 opacity-50 italic">Nincsenek stílusarányok beállítva.</p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="glass-label">Szín kiválasztása</label>
                          <div className="grid grid-cols-5 gap-2">
                            {PRESET_COLORS.map(color => (
                              <button
                                key={color}
                                onClick={() => setNewBrandKitData({...newBrandKitData, color})}
                                className={`aspect-square rounded-xl border-2 transition-all ${
                                  newBrandKitData.color === color ? 'border-foreground scale-110 shadow-sm' : 'border-transparent hover:scale-105'
                                }`}
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <input 
                              type="color"
                              value={newBrandKitData.color}
                              onChange={(e) => setNewBrandKitData({...newBrandKitData, color: e.target.value})}
                              className="w-8 h-8 rounded-lg border border-border cursor-pointer"
                            />
                            <span className="text-xs font-mono text-muted-foreground uppercase">{newBrandKitData.color}</span>
                          </div>
                        </div>

                        <div className="glass-card p-6 rounded-[32px] border-white/5 space-y-6 shadow-xl relative overflow-hidden">
                          <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/5 blur-3xl rounded-full" />
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="glass-label">Nyelvtani személy</label>
                              <Select 
                                value={newBrandKitData.tone || ""}
                                onValueChange={(val) => setNewBrandKitData({...newBrandKitData, tone: val})}
                                defaultValue="Egyes szám első személyben ír"
                              >
                                <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
                                  <SelectValue placeholder="Válassz..." />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Egyes szám első személyben ír">Egyes szám első személyben ír</SelectItem>
                                  <SelectItem value="Többes szám első személyben ír">Többes szám első személyben ír</SelectItem>
                                  {!['Egyes szám első személyben ír', 'Többes szám első személyben ír'].includes(newBrandKitData.tone || '') && newBrandKitData.tone && (
                                    <SelectItem value={newBrandKitData.tone}>{newBrandKitData.tone}</SelectItem>
                                  )}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <label className="glass-label">Megszólítás</label>
                              <Select 
                                value={newBrandKitData.address || ""}
                                onValueChange={(val) => setNewBrandKitData({...newBrandKitData, address: val})}
                                defaultValue="tegező"
                              >
                                <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
                                  <SelectValue placeholder="Válassz..." />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="tegező">Tegező</SelectItem>
                                  <SelectItem value="magázó">Magázó</SelectItem>
                                  {!['tegező', 'magázó'].includes(newBrandKitData.address || '') && newBrandKitData.address && (
                                    <SelectItem value={newBrandKitData.address}>{newBrandKitData.address}</SelectItem>
                                  )}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="glass-label">Célközönség</label>
                            <input 
                              type="text"
                              value={newBrandKitData.targetAudience || ''}
                              onChange={(e) => setNewBrandKitData({...newBrandKitData, targetAudience: e.target.value})}
                              placeholder="Pl. 25-40 éves vállalkozók"
                              className="glass-input w-full"
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="glass-label">Tiltott szavak (vesszővel elválasztva)</label>
                            <input 
                              type="text"
                              value={newBrandKitData.forbiddenWords?.join(', ') || ''}
                              onChange={(e) => setNewBrandKitData({
                                ...newBrandKitData, 
                                forbiddenWords: e.target.value.split(',').map(s => s.trim()).filter(s => s !== '')
                              })}
                              placeholder="Pl. olcsó, akció, ingyen"
                              className="glass-input w-full"
                            />
                          </div>
                          
                          <div className="flex justify-end pt-2">
                            <button
                              onClick={handleRegenerateFromRatios}
                              disabled={isGenerating}
                              className="glass-btn-primary px-6 py-3 flex items-center justify-center gap-2"
                            >
                              {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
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
                            <label className="glass-label">Minta Szöveg</label>
                            <div className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-foreground whitespace-pre-wrap shadow-sm">
                              {newBrandKitData.sampleText}
                            </div>
                          </div>
                        )}

                        <div className="space-y-2">
                          <label className="glass-label">Egyedi utasítások</label>
                          <TextareaAutosize 
                            value={newBrandKitData.customInstructions || ''}
                            onChange={(e) => setNewBrandKitData({...newBrandKitData, customInstructions: e.target.value})}
                            placeholder="Pl. Használj sok emojit, kerüljük a szakkifejezéseket..."
                            minRows={3}
                            className="glass-input w-full font-bold resize-none"
                          />
                        </div>

                        <details className="group pt-6 border-t border-white/5" open>
                          <summary className="text-sm cursor-pointer font-black uppercase tracking-widest text-primary flex items-center gap-2 list-none hover:opacity-80 transition-opacity">
                            <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                            Platform Specifikus Beállítások
                          </summary>
                          
                          <div className="mt-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {/* Instagram */}
                              <div className="space-y-4 p-6 glass-card rounded-3xl border-white/5 flex flex-col shadow-xl group/platform">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-black text-sm flex items-center gap-3 tracking-tight">
                                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shadow-sm border border-primary/20">
                                      <Instagram className="w-5 h-5" />
                                    </div>
                                    Instagram
                                  </h4>
                                  <button
                                    onClick={() => handleConnectPlatform('instagram')}
                                    className={`text-[10px] px-4 py-2 rounded-xl font-black uppercase tracking-widest transition-all ${newBrandKitData.igConnected ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20'}`}
                                  >
                                    {newBrandKitData.igConnected ? 'Kapcsolódva' : 'Kapcsolódás'}
                                  </button>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">Emoji Intenzitás</label>
                                  <Select 
                                    value={newBrandKitData.igEmojiIntensity || 'none'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, igEmojiIntensity: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="none">Nincs</SelectItem>
                                      <SelectItem value="low">Alacsony</SelectItem>
                                      <SelectItem value="high">Magas</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">Hashtag Stratégia</label>
                                  <Select 
                                    value={newBrandKitData.igHashtagStrategy || 'standard'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, igHashtagStrategy: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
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
                                  <label className="glass-label">Szöveghossz</label>
                                  <Select 
                                    value={newBrandKitData.igLineLength || 'medium'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, igLineLength: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="short">Rövid (1-2 mondat)</SelectItem>
                                      <SelectItem value="medium">Közepes (1 bekezdés)</SelectItem>
                                      <SelectItem value="long">Hosszú (több bekezdés)</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="mt-auto pt-6 space-y-3">
                                  <button
                                    onClick={() => handleRegeneratePlatformText('instagram')}
                                    disabled={generatingPlatform === 'instagram'}
                                    className="w-full glass-card !bg-primary/10 text-primary border-primary/20 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary/20 transition-all flex items-center justify-center gap-2 group-hover/platform:scale-[1.02] active:scale-[0.98]"
                                  >
                                    {generatingPlatform === 'instagram' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                    Profil Mintaszöveg Frissítése
                                  </button>
                                  {newBrandKitData.igSampleText && (
                                    <div className="glass-card !bg-[#0F2E48]/5 dark:!bg-white/5 border-white/5 rounded-2xl p-4 text-xs text-muted-foreground italic leading-relaxed">
                                      "{newBrandKitData.igSampleText}"
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* LinkedIn */}
                              <div className="space-y-4 p-6 glass-card rounded-3xl border-white/5 flex flex-col shadow-xl group/platform">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-black text-sm flex items-center gap-3 tracking-tight">
                                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shadow-sm border border-primary/20">
                                      <Linkedin className="w-5 h-5" />
                                    </div>
                                    LinkedIn
                                  </h4>
                                  <button
                                    onClick={() => handleConnectPlatform('linkedin')}
                                    className={`text-[10px] px-4 py-2 rounded-xl font-black uppercase tracking-widest transition-all ${newBrandKitData.liConnected ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20'}`}
                                  >
                                    {newBrandKitData.liConnected ? 'Kapcsolódva' : 'Kapcsolódás'}
                                  </button>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">Hangnem</label>
                                  <Select 
                                    value={newBrandKitData.liTone || 'professional'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, liTone: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="professional">Professzionális</SelectItem>
                                      <SelectItem value="educational">Oktató</SelectItem>
                                      <SelectItem value="thought-leader">Gondolatvezér</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">Formázás</label>
                                  <Select 
                                    value={newBrandKitData.liFormat || 'plain'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, liFormat: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="plain">Sima szöveg</SelectItem>
                                      <SelectItem value="bulleted">Felsorolásokkal</SelectItem>
                                      <SelectItem value="emoji-structured">Emojikkal tagolt</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">Szöveghossz</label>
                                  <Select 
                                    value={newBrandKitData.liLength || 'medium'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, liLength: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="short">Rövid</SelectItem>
                                      <SelectItem value="medium">Közepes</SelectItem>
                                      <SelectItem value="long">Hosszú (cikk szerű)</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="mt-auto pt-6 space-y-3">
                                  <button
                                    onClick={() => handleRegeneratePlatformText('linkedin')}
                                    disabled={generatingPlatform === 'linkedin'}
                                    className="w-full glass-card !bg-primary/10 text-primary border-primary/20 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary/20 transition-all flex items-center justify-center gap-2 group-hover/platform:scale-[1.02] active:scale-[0.98]"
                                  >
                                    {generatingPlatform === 'linkedin' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                    Profil Mintaszöveg Frissítése
                                  </button>
                                  {newBrandKitData.liSampleText && (
                                    <div className="glass-card !bg-#0F2E48/5 dark:!bg-white/5 border-white/5 rounded-2xl p-4 text-xs text-muted-foreground italic leading-relaxed">
                                      "{newBrandKitData.liSampleText}"
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Facebook */}
                              <div className="space-y-4 p-6 glass-card rounded-3xl border-white/5 flex flex-col shadow-xl group/platform">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-black text-sm flex items-center gap-3 tracking-tight">
                                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shadow-sm border border-primary/20">
                                      <Facebook className="w-5 h-5" />
                                    </div>
                                    Facebook
                                  </h4>
                                  <button
                                    onClick={() => handleConnectPlatform('facebook')}
                                    className={`text-[10px] px-4 py-2 rounded-xl font-black uppercase tracking-widest transition-all ${newBrandKitData.fbConnected ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20'}`}
                                  >
                                    {newBrandKitData.fbConnected ? 'Kapcsolódva' : 'Kapcsolódás'}
                                  </button>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">Hangnem</label>
                                  <Select 
                                    value={newBrandKitData.fbTone || 'friendly'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, fbTone: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="friendly">Barátságos</SelectItem>
                                      <SelectItem value="community">Közösségépítő</SelectItem>
                                      <SelectItem value="sales">Értékesítő</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">Emoji Használat</label>
                                  <Select 
                                    value={newBrandKitData.fbEmojis || 'limited'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, fbEmojis: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="none">Nincs</SelectItem>
                                      <SelectItem value="limited">Visszafogott</SelectItem>
                                      <SelectItem value="frequent">Gyakori</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">Interakció ösztönzés</label>
                                  <Select 
                                    value={newBrandKitData.fbEngagement || 'question'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, fbEngagement: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="question">Kérdéssel zárul</SelectItem>
                                      <SelectItem value="cta">CTA-val zárul</SelectItem>
                                      <SelectItem value="none">Nincs</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="mt-auto pt-6 space-y-3">
                                  <button
                                    onClick={() => handleRegeneratePlatformText('facebook')}
                                    disabled={generatingPlatform === 'facebook'}
                                    className="w-full glass-card !bg-primary/10 text-primary border-primary/20 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary/20 transition-all flex items-center justify-center gap-2 group-hover/platform:scale-[1.02] active:scale-[0.98]"
                                  >
                                    {generatingPlatform === 'facebook' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                    Profil Mintaszöveg Frissítése
                                  </button>
                                  {newBrandKitData.fbSampleText && (
                                    <div className="glass-card !bg-#0F2E48/5 dark:!bg-white/5 border-white/5 rounded-2xl p-4 text-xs text-muted-foreground italic leading-relaxed">
                                      "{newBrandKitData.fbSampleText}"
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* WordPress */}
                              <div className="space-y-4 p-6 glass-card rounded-3xl border-white/5 flex flex-col shadow-xl group/platform">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-black text-sm flex items-center gap-3 tracking-tight">
                                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shadow-sm border border-primary/20">
                                      <Globe className="w-5 h-5" />
                                    </div>
                                    WordPress
                                  </h4>
                                  <button
                                    onClick={() => handleConnectPlatform('wordpress')}
                                    className={`text-[10px] px-4 py-2 rounded-xl font-black uppercase tracking-widest transition-all ${newBrandKitData.wpConnected ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20'}`}
                                  >
                                    {newBrandKitData.wpConnected ? 'Kapcsolódva' : 'Kapcsolódás'}
                                  </button>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">Stílus</label>
                                  <Select 
                                    value={newBrandKitData.wpStyle || 'blog'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, wpStyle: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="blog">Blog</SelectItem>
                                      <SelectItem value="corporate">Vállalati</SelectItem>
                                      <SelectItem value="article">Szakmai cikk</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">SEO Fókusz</label>
                                  <Select 
                                    value={newBrandKitData.wpSeo || 'basic'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, wpSeo: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="basic">Alap</SelectItem>
                                      <SelectItem value="strong">Erős (kulcsszavakkal tűzdelt)</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="space-y-2">
                                  <label className="glass-label">Bekezdés hossz</label>
                                  <Select 
                                    value={newBrandKitData.wpParagraphLength || 'short'}
                                    onValueChange={(val) => setNewBrandKitData({...newBrandKitData, wpParagraphLength: val as any})}
                                  >
                                    <SelectTrigger className="glass-select w-full py-2.5 h-11 border-none bg-muted/50 rounded-xl">
                                      <SelectValue placeholder="Válassz..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="short">Rövid (könnyen olvasható)</SelectItem>
                                      <SelectItem value="long">Hosszú (részletes)</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <div className="mt-auto pt-6 space-y-3">
                                  <button
                                    onClick={() => handleRegeneratePlatformText('wordpress')}
                                    disabled={generatingPlatform === 'wordpress'}
                                    className="w-full glass-card !bg-primary/10 text-primary border-primary/20 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-primary/20 transition-all flex items-center justify-center gap-2 group-hover/platform:scale-[1.02] active:scale-[0.98]"
                                  >
                                    {generatingPlatform === 'wordpress' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                    Profil Mintaszöveg Frissítése
                                  </button>
                                  {newBrandKitData.wpSampleText && (
                                    <div className="glass-card !bg-[#0F2E48]/5 dark:!bg-white/5 border-white/5 rounded-2xl p-4 text-xs text-muted-foreground italic leading-relaxed">
                                      "{newBrandKitData.wpSampleText}"
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </details>

                        <details className="group pt-6 border-t border-white/5">
                          <summary className="text-sm cursor-pointer font-black uppercase tracking-widest text-primary flex items-center gap-2 list-none hover:opacity-80 transition-opacity">
                            <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                            Komplex Profil Beállítások
                          </summary>
                          
                          <div className="mt-6 space-y-6">
                            <div className="space-y-2">
                            <label className="glass-label">Összefoglaló (Executive Summary)</label>
                            <TextareaAutosize 
                              value={newBrandKitData.executiveSummary || ''}
                              onChange={(e) => setNewBrandKitData({...newBrandKitData, executiveSummary: e.target.value})}
                              minRows={3}
                              className="glass-input w-full min-h-[100px] font-medium leading-relaxed resize-none"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label className="glass-label">Kombinált Stílusleírás</label>
                            <TextareaAutosize 
                              value={newBrandKitData.combinedDescription || ''}
                              onChange={(e) => setNewBrandKitData({...newBrandKitData, combinedDescription: e.target.value})}
                              minRows={4}
                              className="glass-input w-full min-h-[120px] font-medium leading-relaxed resize-none"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label className="glass-label">Szerkezeti Irányelvek</label>
                            <TextareaAutosize 
                              value={newBrandKitData.structuralGuidelines || ''}
                              onChange={(e) => setNewBrandKitData({...newBrandKitData, structuralGuidelines: e.target.value})}
                              minRows={3}
                              className="glass-input w-full min-h-[100px] font-medium leading-relaxed resize-none"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label className="glass-label">Nyelvi Irányelvek</label>
                            <TextareaAutosize 
                              value={newBrandKitData.linguisticGuidelines || ''}
                              onChange={(e) => setNewBrandKitData({...newBrandKitData, linguisticGuidelines: e.target.value})}
                              minRows={3}
                              className="glass-input w-full min-h-[100px] font-medium leading-relaxed resize-none"
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label className="glass-label">Brand Irányelvek</label>
                            <TextareaAutosize 
                              value={newBrandKitData.brandGuidelines || ''}
                              onChange={(e) => setNewBrandKitData({...newBrandKitData, brandGuidelines: e.target.value})}
                              minRows={3}
                              className="glass-input w-full min-h-[100px] font-medium leading-relaxed resize-none"
                            />
                          </div>
                        </div>
                      </details>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-white/5 bg-background/40 backdrop-blur-md shrink-0 flex gap-4">
                    <button 
                      onClick={() => handleSaveBrandKit(true)}
                      disabled={!isBrandKitValid || isGenerating}
                      className="flex-1 glass-btn-primary py-4 text-base disabled:opacity-50 flex items-center justify-center gap-3 group/save"
                    >
                      {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5 group-hover/save:rotate-12 transition-transform" />}
                      Módosítások mentése
                    </button>
                    <button 
                      onClick={() => {
                        attemptClose();
                      }}
                      className="px-8 glass-btn-secondary py-4 text-base flex items-center justify-center gap-2"
                    >
                      Mégse
                    </button>
                  </div>
                </div>
              )}
        </div>
      </div>
    )}

    <AnimatePresence>
        {showConfirmClose && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 pointer-events-none">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-background/60 backdrop-blur-xl pointer-events-auto"
            onClick={cancelClose}
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-sm glass-card !bg-card p-2 rounded-[40px] shadow-2xl overflow-hidden border-white/10 flex flex-col pointer-events-auto"
          >
            <div className="p-8 text-center space-y-5">
              <div className="w-20 h-20 bg-destructive/10 text-destructive rounded-[28px] flex items-center justify-center mx-auto mb-2 animate-bounce">
                <AlertTriangle className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-foreground tracking-tight">Nem mentett adatok</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Biztosan bezárod a szerkesztőt? Minden nem mentett változtatásod véglegesen elvész.
                </p>
              </div>
              <div className="flex flex-col gap-3 pt-4">
                <button 
                  onClick={executeClose}
                  className="w-full bg-destructive text-destructive-foreground font-black py-4 rounded-2xl hover:bg-destructive/90 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-destructive/20"
                >
                  Kilépés mentés nélkül
                </button>
                <button 
                  onClick={cancelClose}
                  className="w-full bg-white/5 text-muted-foreground font-bold py-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-all"
                >
                  Várj, maradni szeretnék
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
    </div>
  );
}
