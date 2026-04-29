import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight, ChevronLeft, Upload, FileText, Sparkles, Loader2, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { STYLE_QUESTIONNAIRE, STYLE_MATRIX } from '../constants/styleQuestionnaire';
import { BrandKit } from '../types';
import { callAIBackend } from '../utils/aiUtils';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

const PRESET_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#06b6d4', '#f97316', '#14b8a6', '#6366f1',
];

interface CreateProfileWizardProps {
  onComplete: (data: Partial<BrandKit>) => void;
  onCancel: () => void;
  initialData?: Partial<BrandKit>;
}

export const CreateProfileWizard: React.FC<CreateProfileWizardProps> = ({ onComplete, onCancel, initialData }) => {
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Step 1: Alapok
  const [name, setName] = useState(initialData?.name || '');
  const [color, setColor] = useState(initialData?.color || '#3b82f6');
  const [aiDescription, setAiDescription] = useState(initialData?.aiDescription || '');
  
  // New AI-generated fields
  const [tone, setTone] = useState(initialData?.tone || '');
  const [address, setAddress] = useState(initialData?.address || '');
  const [targetAudience, setTargetAudience] = useState(initialData?.targetAudience || '');
  const [forbiddenWords, setForbiddenWords] = useState(initialData?.forbiddenWords?.join(', ') || '');
  const [toneOptions, setToneOptions] = useState<string[]>([]);
  const [addressOptions, setAddressOptions] = useState<string[]>([]);
  const [isFieldsGenerating, setIsFieldsGenerating] = useState(false);
  
  // Step 2: Brand Infó
  const [websiteUrl, setWebsiteUrl] = useState(initialData?.websiteUrl || '');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Step 3: Kérdőív
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>(initialData?.styleRatios ? {} : {}); // This is tricky

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      toast.error('Csak PDF formátumú fájl tölthető fel!');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('A fájl mérete nem haladhatja meg az 5MB-ot!');
      return;
    }

    setPdfFile(file);
    
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      setPdfBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const calculateRatios = () => {
    const counts: Record<string, number> = {};
    Object.values(answers).forEach((style: string) => {
      counts[style] = (counts[style] || 0) + 1;
    });

    // Get top 5 styles
    const topStyles = Object.entries(counts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);

    const totalTopCounts = topStyles.reduce((sum, [, count]) => sum + count, 0);
    if (totalTopCounts === 0) return {};
    
    const ratios: Record<string, number> = {};
    let sum = 0;
    topStyles.forEach(([style, count], index) => {
      if (index === topStyles.length - 1) {
        // Last one gets the remainder to ensure it adds up to exactly 100
        ratios[style] = 100 - sum;
      } else {
        const pct = Math.round((count / totalTopCounts) * 100);
        ratios[style] = pct;
        sum += pct;
      }
    });

    return ratios;
  };

  const allQuestionsAnswered = Object.keys(answers).length === STYLE_QUESTIONNAIRE.length;
  const isStep1Valid = name.trim() !== '' && aiDescription.trim() !== '';
  const isStep2Valid = websiteUrl.trim() !== '';
  const isStep3Valid = allQuestionsAnswered;

  const generateProfile = async () => {
    if (!name.trim()) {
      toast.error('A profil neve kötelező!');
      setStep(1);
      return;
    }
    if (!aiDescription.trim()) {
      toast.error('A rövid leírás kötelező!');
      setStep(1);
      return;
    }
    if (!allQuestionsAnswered) {
      toast.error('Kérjük, válaszolj minden kérdésre!');
      setStep(3);
      return;
    }

    setIsGenerating(true);
    try {
      const ratios = calculateRatios();
      const topStyles = Object.entries(ratios)
        .sort(([, a], [, b]) => (b as number) - (a as number))
        .slice(0, 7)
        .map(([style]) => style);

      let prompt = `
        Feladat: Hozz létre egy komplex brand profil az alábbi adatok alapján.
        
        ALAPVETŐ ADATOK:
        - Profil neve: ${name}
        - AI leírás / Irányelv: ${aiDescription}
        
        BRAND INFORMÁCIÓK:
        - Weboldal: ${websiteUrl || 'Nincs megadva'}
        
        STÍLUS KÉRDŐÍV EREDMÉNYEK (ARÁNYOK):
        ${Object.entries(ratios).map(([s, pct]) => `- ${s}: ${pct}%`).join('\n')}
        
        KÉRLEK GENERÁLD LE AZ ALÁBBI STRUKTÚRÁBAN (Magyarul):
        1. ÖSSZEFOGLALÓ (EXECUTIVE SUMMARY): 3-5 mondat a stílus lényegéről.
        2. TOP STÍLUSOK SZEREPÉNEK LEÍRÁSA: A domináns stílusok szerepe a kommunikációban.
        3. KOMBINÁLT STÍLUSLEÍRÁS: Hangnem, tónus, mondatszerkezet, ritmus keveredése.
        4. SZERKEZETI IRÁNYELVEK: Mondathossz, bekezdés struktúra.
        5. NYELVI ÉS TÓNUSBELI IRÁNYELVEK: Megszólítás, formalitás, érzelmi intenzitás, humor/racionalitás arány.
        6. BRAND KOMMUNIKÁCIÓS IRÁNYELVEK: Brand hangja, mit kerüljünk, milyen érzetet keltsünk.
        7. MINTA SZÖVEG: 100-150 szavas példa szöveg.
        8. ALAP BEÁLLÍTÁSOK (Generáld a kérdőív és a leírás alapján):
           - Hangnem (tone): 5 opció közül válassz (professzionális, barátságos, lelkes, provokatív, szakértői)
           - Megszólítás (address): 5 opció közül válassz (tegező, magázó, közvetlen, formális, inspiráló)
           - Célközönség (targetAudience): Generáld a leírás alapján.
           - Tiltott szavak (forbiddenWords): Generálj 3-5 tiltott szót.
      `;

      const contents: any[] = [{ text: prompt }];
      
      if (pdfBase64) {
        contents.push({
          inlineData: {
            data: pdfBase64,
            mimeType: 'application/pdf'
          }
        });
      }

      const response = await callAIBackend({
        model: "gemini-3-flash-preview",
        contents: contents,
        config: {
          systemInstruction: "Te egy SmartPhases Stúdió nevű ügynökség professzionális social media és tartalommarketing szakértője vagy. A feladatod, hogy a megadott paraméterek alapján platform-specifikus, minőségi magyar nyelvű tartalmat generálj. A kimenetnek szigorúan követnie kell a választott platform elvárásait.",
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
              sampleText: { type: "STRING" },
              tone: { type: "STRING" },
              address: { type: "STRING" },
              targetAudience: { type: "STRING" },
              forbiddenWords: { type: "ARRAY", items: { type: "STRING" } }
            },
            required: ["executiveSummary", "topStylesDescription", "combinedDescription", "structuralGuidelines", "linguisticGuidelines", "brandGuidelines", "sampleText", "tone", "address", "targetAudience", "forbiddenWords"]
          }
        }
      });

      let result;
      try {
        const text = response.data.text || '{}';
        const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
        result = JSON.parse(cleanText);
      } catch (e) {
        throw new Error("Invalid JSON response from AI");
      }
      
      onComplete({
        name,
        color,
        styleRatios: ratios,
        topStyles: topStyles,
        executiveSummary: result.executiveSummary,
        combinedDescription: result.combinedDescription,
        structuralGuidelines: result.structuralGuidelines,
        linguisticGuidelines: result.linguisticGuidelines,
        brandGuidelines: result.brandGuidelines,
        sampleText: result.sampleText,
        questionnaireAnswers: answers,
        tone: tone || result.tone,
        address: address || result.address,
        targetAudience: targetAudience || result.targetAudience,
        forbiddenWords: forbiddenWords ? forbiddenWords.split(',').map(s => s.trim()).filter(Boolean) : result.forbiddenWords,
      });
      
      toast.success('Brand profil sikeresen generálva!');
    } catch (error) {
      console.error('AI Generation Error:', error);
      toast.error('Hiba történt a generálás során.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-card rounded-lg shadow-sm overflow-hidden border border-border relative">
      {isGenerating && (
        <div className="absolute inset-0 z-50 bg-card/80 backdrop-blur-sm flex flex-col items-center justify-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
          <h3 className="text-xl font-black text-foreground">Profil generálása...</h3>
          <p className="text-muted-foreground text-sm mt-2 max-w-md text-center">
            Az AI elemzi a megadott adatokat, a brandbookot és a kérdőívet, hogy létrehozza a tökéletes brand profilt.
          </p>
        </div>
      )}

      {/* Header */}
      <div className="p-6 border-b border-border bg-muted/30 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold ${step >= 1 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>1</div>
            <div className={`h-1 w-8 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= 2 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>2</div>
            <div className={`h-1 w-8 rounded-full ${step >= 3 ? 'bg-primary' : 'bg-muted'}`} />
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${step >= 3 ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'}`}>3</div>
          </div>
          <h2 className="text-xl font-black text-foreground ml-4">
            {step === 1 && 'Alapvető adatok'}
            {step === 2 && 'Brand Információk'}
            {step === 3 && 'Stílus Kérdőív'}
          </h2>
        </div>
        <button onClick={onCancel} className="p-2 hover:bg-accent rounded-full transition-colors">
          <X className="w-6 h-6 text-muted-foreground" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 max-w-2xl mx-auto">
              <div className="space-y-2">
                <label className="glass-label">Profil Neve *</label>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Pl. Komplex profil, Lazább stílus..."
                  className="glass-input w-full"
                />
              </div>

              <div className="space-y-2">
                <label className="glass-label">Szín Kiválasztása *</label>
                <div className="flex flex-wrap gap-3">
                  {PRESET_COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-12 h-12 rounded-lg transition-all ${color === c ? 'ring-4 ring-primary/30 scale-110' : 'hover:scale-105'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="glass-label">Rövid leírás *</label>
                <textarea 
                  value={aiDescription}
                  onChange={(e) => setAiDescription(e.target.value)}
                  placeholder="Írd le részletesen a márkád stílusát, értékeit, céljait (minimum 250 karakter)..."
                  rows={6}
                  className="glass-input w-full min-h-[120px] resize-none"
                />
                <button
                  onClick={async () => {
                    if (aiDescription.length < 20) {
                      toast.error('A leírásnak legalább 20 karakter hosszúnak kell lennie!');
                      return;
                    }
                    setIsFieldsGenerating(true);
                    try {
                      const prompt = `
                        Feladat: Generálj brand információkat az alábbi leírás alapján: "${aiDescription}"
                        
                        Kérlek generáld le az alábbi struktúrában (JSON):
                        {
                          "toneOptions": ["opció1", "opció2", "opció3", "opció4", "opció5"],
                          "addressOptions": ["opció1", "opció2", "opció3", "opció4", "opció5"],
                          "targetAudience": "Célközönség leírása",
                          "forbiddenWords": ["tiltott", "szavak", "listája"]
                        }
                        
                        Fontos: 
                        - A toneOptions a szöveg hangnemére vonatkozik (pl. barátságos, szakmai, lelkes).
                        - Az addressOptions a megszólítás módjára vonatkozik (pl. tegező, magázó).
                        - A targetAudience legyen egy rövid, lényegre törő leírás.
                        - A forbiddenWords legyen egy lista olyan szavakról, amiket érdemes elkerülni az adott iparágban.
                      `;
                      const response = await callAIBackend({
                        model: "gemini-3-flash-preview",
                        contents: prompt,
                        config: {
                          systemInstruction: "Te egy professzionális brand-építési és marketing szakértő vagy. A feladatod, hogy egy rövid leírás alapján meghatározd a márka hangnemét, megszólítási módját, célközönségét és a tiltott szavakat. Válaszolj tiszta JSON formátumban.",
                          responseMimeType: "application/json",
                          responseSchema: {
                            type: "OBJECT",
                            properties: {
                              toneOptions: { type: "ARRAY", items: { type: "STRING" } },
                              addressOptions: { type: "ARRAY", items: { type: "STRING" } },
                              targetAudience: { type: "STRING" },
                              forbiddenWords: { type: "ARRAY", items: { type: "STRING" } }
                            },
                            required: ["toneOptions", "addressOptions", "targetAudience", "forbiddenWords"]
                          }
                        }
                      });
                      const text = response.data.text || '{}';
                      const cleanText = text.replace(/```json\n?|\n?```/g, '').trim();
                      const result = JSON.parse(cleanText);
                      setToneOptions(result.toneOptions);
                      setAddressOptions(result.addressOptions);
                      setTone(result.toneOptions[0]);
                      setAddress(result.addressOptions[0]);
                      setTargetAudience(result.targetAudience);
                      setForbiddenWords(result.forbiddenWords.join(', '));
                      toast.success('Mezők sikeresen generálva!');
                    } catch (error) {
                      console.error('AI Generation Error:', error);
                      toast.error('Hiba történt a generálás során.');
                    } finally {
                      setIsFieldsGenerating(false);
                    }
                  }}
                  disabled={isFieldsGenerating}
                  className="flex items-center gap-2 text-xs font-bold text-primary hover:text-primary/80 transition-colors disabled:opacity-50"
                >
                  {isFieldsGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {isFieldsGenerating ? 'Generálás...' : 'AI Generálás a leírás alapján'}
                </button>
              </div>

              {toneOptions.length > 0 && (
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="space-y-2">
                    <label className="glass-label">Hogyan írjon az AI?</label>
                    <Select value={tone} onValueChange={(val) => setTone(val)}>
                      <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
                        <SelectValue placeholder="Válassz..." />
                      </SelectTrigger>
                      <SelectContent>
                        {toneOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="glass-label">Hogyan szólítsa meg az olvasót?</label>
                    <Select value={address} onValueChange={(val) => setAddress(val)}>
                      <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
                        <SelectValue placeholder="Válassz..." />
                      </SelectTrigger>
                      <SelectContent>
                        {addressOptions.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="glass-label">Célközönség</label>
                    <textarea value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} rows={2} className="glass-input w-full resize-none" />
                  </div>
                  <div className="col-span-2 space-y-2">
                    <label className="glass-label">Tiltott szavak</label>
                    <input type="text" value={forbiddenWords} onChange={(e) => setForbiddenWords(e.target.value)} className="glass-input w-full" />
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6 max-w-2xl mx-auto">
              <div className="space-y-2">
                <label className="glass-label">Weboldal URL *</label>
                <input 
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://..."
                  className="glass-input w-full"
                />
              </div>

              <div className="space-y-2">
                <label className="glass-label">Brandbook / Arculati Kézikönyv (PDF)</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all ${pdfFile ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/50'}`}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept=".pdf" 
                    className="hidden" 
                  />
                  {pdfFile ? (
                    <>
                      <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center">
                        <FileText className="w-8 h-8" />
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-foreground">{pdfFile.name}</p>
                        <p className="text-xs text-muted-foreground">{(pdfFile.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setPdfFile(null);
                          setPdfBase64(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-xs text-destructive hover:underline mt-2"
                      >
                        Fájl eltávolítása
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-muted text-muted-foreground rounded-full flex items-center justify-center">
                        <Upload className="w-8 h-8" />
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-foreground">Kattints ide a PDF feltöltéséhez</p>
                        <p className="text-xs text-muted-foreground mt-1">Max 5MB méretű PDF fájl</p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8 max-w-3xl mx-auto">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold text-muted-foreground uppercase tracking-widest">
                  <span>{currentQuestion + 1} / {STYLE_QUESTIONNAIRE.length} kérdés</span>
                  <span>{Math.round(((currentQuestion + 1) / STYLE_QUESTIONNAIRE.length) * 100)}%</span>
                </div>
                <div className="h-2 bg-slider-track rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-slider-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentQuestion + 1) / STYLE_QUESTIONNAIRE.length) * 100}%` }}
                  />
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-xl font-bold leading-tight">
                  {STYLE_QUESTIONNAIRE[currentQuestion]?.question || 'Betöltés...'}
                </h3>

                <div className="grid gap-3">
                  {STYLE_QUESTIONNAIRE[currentQuestion]?.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setAnswers(prev => ({ ...prev, [STYLE_QUESTIONNAIRE[currentQuestion].id]: option.style }));
                        if (currentQuestion < STYLE_QUESTIONNAIRE.length - 1) {
                          setTimeout(() => setCurrentQuestion(prev => prev + 1), 300);
                        }
                      }}
                      className={`w-full text-left p-4 rounded-lg border-2 transition-all flex items-center justify-between group ${
                        answers[STYLE_QUESTIONNAIRE[currentQuestion].id] === option.style
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50 hover:bg-muted/50'
                      }`}
                    >
                      <span className="font-medium">{option.label}</span>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                        answers[STYLE_QUESTIONNAIRE[currentQuestion].id] === option.style
                          ? 'border-primary bg-primary text-white'
                          : 'border-border group-hover:border-primary/50'
                      }`}>
                        {answers[STYLE_QUESTIONNAIRE[currentQuestion].id] === option.style && <Check className="w-4 h-4" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between pt-6">
                <button
                  onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
                  disabled={currentQuestion === 0}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Előző kérdés
                </button>
                <button
                  onClick={() => setCurrentQuestion(prev => Math.min(STYLE_QUESTIONNAIRE.length - 1, prev + 1))}
                  disabled={!answers[STYLE_QUESTIONNAIRE[currentQuestion]?.id] || currentQuestion === STYLE_QUESTIONNAIRE.length - 1}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors"
                >
                  Következő kérdés
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="p-6 border-t border-border bg-muted/30 shrink-0 flex justify-between items-center">
        {step > 1 ? (
          <button 
            onClick={() => setStep(prev => prev - 1)}
            className="px-6 py-3 font-bold text-muted-foreground hover:text-foreground transition-colors glass-btn-secondary"
          >
            Vissza
          </button>
        ) : <div />}
        
        <div className="flex gap-3">
          {step < 3 ? (
            <button 
              onClick={() => {
                if (step === 1 && !isStep1Valid) {
                  toast.error('A profil neve és leírása kötelező!');
                  return;
                }
                if (step === 2 && !isStep2Valid) {
                  toast.error('A weboldal URL kötelező!');
                  return;
                }
                setStep(prev => prev + 1);
              }}
              disabled={(step === 1 && !isStep1Valid) || (step === 2 && !isStep2Valid)}
              className="flex items-center gap-2 px-8 py-3 glass-btn-primary disabled:opacity-50 disabled:hover:scale-100"
            >
              Tovább
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button 
              onClick={generateProfile}
              disabled={!isStep3Valid || isGenerating}
              className="flex items-center gap-2 px-8 py-3 glass-btn-primary disabled:opacity-50 disabled:hover:scale-100"
            >
              <Sparkles className="w-5 h-5" />
              Profil Generálása
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
