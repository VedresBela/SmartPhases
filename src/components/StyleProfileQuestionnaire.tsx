import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { Loader2 } from 'lucide-react';
import { callAIBackend } from '../utils/aiUtils';

const questions = [
  { id: 1, text: "Hogyan kezdenél egy cikket?", options: [{text: "Az adatok azt mutatják, hogy...", style: "Szakmai–tárgyilagos"}, {text: "Nézzük meg együtt, lépésről lépésre...", style: "Magyarázó–oktató"}, {text: "Szia, örülök, hogy itt vagy!", style: "Barátságos–közvetlen"}, {text: "Amikor e gondolat először megfogalmazódott bennem...", style: "Elegáns–irodalmias"}, {text: "Ez egy lehetőség, hogy te is szintet lépj.", style: "Inspiráló–motiváló"}] },
  { id: 2, text: "Hogyan írnál egy vitás helyzetről?", options: [{text: "Jogszabályokra és tényekre hivatkozva.", style: "Szakmai–tárgyilagos"}, {text: "Logikus érvekkel tisztázva.", style: "Magyarázó–oktató"}, {text: "Empatikusan, az érzésekre reagálva.", style: "Empatikus–segítő"}, {text: "Humorral oldva.", style: "Humorral átszőtt–szórakoztató"}, {text: "Minden helyzetben van valami tanulság, ami előrevisz.", style: "Optimista–pozitív"}] },
  { id: 3, text: "Hogyan adnál át egy tanulságot?", options: [{text: "Precíz összefoglalással.", style: "Szakmai–tárgyilagos"}, {text: "Példán keresztül, tanító jelleggel.", style: "Magyarázó–oktató"}, {text: "Rövid, lényegre törő mondattal.", style: "Minimalista–letisztult"}, {text: "Lelkesítő üzenettel.", style: "Inspiráló–motiváló"}, {text: "Adj hozzá egy azonnal kipróbálható tanácsot.", style: "Praktikus–gyakorlati"}] },
  { id: 4, text: "Hogyan írnál a hibáidról?", options: [{text: "Röviden, tárgyilagosan.", style: "Minimalista–letisztult"}, {text: "Tanulságként, hogy más tanulhasson belőle.", style: "Magyarázó–oktató"}, {text: "Közvetlenül, baráti hangnemben elmesélve.", style: "Barátságos–közvetlen"}, {text: "Humorral: Na, ezt jól elbénáztam!", style: "Humorral átszőtt–szórakoztató"}, {text: "Személyes sztoriként.", style: "Történetmesélő–személyes"}] },
  { id: 5, text: "Hogyan szólítanád meg az olvasót?", options: [{text: "Tisztelt Olvasó!", style: "Szakmai–tárgyilagos"}, {text: "Nézzük át együtt...", style: "Magyarázó–oktató"}, {text: "Képzeld el, hogy te is ebben a helyzetben vagy...", style: "Barátságos–közvetlen"}, {text: "Te mit gondolsz erről?", style: "Közösségépítő–interaktív"}, {text: "Értem, hogy ez nehéz lehet neked.", style: "Empatikus–segítő"}] },
  { id: 6, text: "Hogyan magyarázol el egy bonyolult fogalmat?", options: [{text: "Szakszerű definícióval.", style: "Szakmai–tárgyilagos"}, {text: "Lépésről lépésre, logikusan.", style: "Magyarázó–oktató"}, {text: "Egy rövid sztorival.", style: "Történetmesélő–személyes"}, {text: "Metaforával: Olyan ez, mint egy puzzle.", style: "Kreatív–képies"}, {text: "Egy frappáns, rövid mondattal.", style: "Minimalista–letisztult"}] },
  { id: 7, text: "Hogyan írsz egy pozitív hírről?", options: [{text: "Tárgyilagosan, adatokkal.", style: "Szakmai–tárgyilagos"}, {text: "Lépésről lépésre elmagyarázva, miért jó ez a hír.", style: "Magyarázó–oktató"}, {text: "Lelkes, baráti hangon.", style: "Barátságos–közvetlen"}, {text: "Inspirálóan, motiválva.", style: "Inspiráló–motiváló"}, {text: "Vicces fordulatokkal.", style: "Humorral átszőtt–szórakoztató"}] },
  { id: 8, text: "Hogyan írnál egy negatív hírről?", options: [{text: "A helyzet sajnos kedvezőtlen...", style: "Realista–tárgyilagos"}, {text: "Együttérző hangon...", style: "Empatikus–segítő"}, {text: "Röviden, lényegre törve.", style: "Minimalista–letisztult"}, {text: "Pozitív oldalt kiemelve.", style: "Optimista–pozitív"}, {text: "Humorral, oldva a feszültséget.", style: "Humorral átszőtt–szórakoztató"}] },
  { id: 9, text: "Hogyan építed fel a mondatokat?", options: [{text: "Hosszú, precíz szerkezetekkel.", style: "Szakmai–tárgyilagos"}, {text: "Közepesen hosszú, érthető mondatokkal.", style: "Magyarázó–oktató"}, {text: "Rövid, tömör stílusban.", style: "Minimalista–letisztult"}, {text: "Képies, metaforikus fordulatokkal.", style: "Kreatív–képies"}, {text: "Ironikusan, játékos éllel.", style: "Ironikus–szarkasztikus"}] },
  { id: 10, text: "Hogyan írsz egy tanulságos helyzetről?", options: [{text: "Szabályokra hivatkozva.", style: "Szakmai–tárgyilagos"}, {text: "Érthetően, magyarázva.", style: "Magyarázó–oktató"}, {text: "Személyes történettel.", style: "Történetmesélő–személyes"}, {text: "Inspiráló példával.", style: "Inspiráló–motiváló"}, {text: "Kritikus elemzéssel.", style: "Kritikus–analitikus"}] },
  { id: 11, text: "Hogyan vonnád be az olvasót?", options: [{text: "Formális megszólítással.", style: "Szakmai–tárgyilagos"}, {text: "Érthető kérdésekkel.", style: "Magyarázó–oktató"}, {text: "Tegeződve, közvetlenül.", style: "Barátságos–közvetlen"}, {text: "Lelkesítő kérdésekkel.", style: "Inspiráló–motiváló"}, {text: "Provokatív kijelentéssel.", style: "Provokatív–megosztó"}] },
  { id: 12, text: "Hogyan írsz egy sikerről?", options: [{text: "Számokkal és tényekkel alátámasztva.", style: "Szakmai–tárgyilagos"}, {text: "Érthetően elmagyarázva.", style: "Magyarázó–oktató"}, {text: "Lelkes, baráti stílusban.", style: "Barátságos–közvetlen"}, {text: "Inspiráló üzenettel.", style: "Inspiráló–motiváló"}, {text: "Drámaian, érzelmekkel.", style: "Érzelmes–drámai"}] },
  { id: 13, text: "Hogyan írnál egy rövid Facebook posztot?", options: [{text: "Grafikonokkal vagy számadatokkal alátámasztva.", style: "Vizualizáló–adatközpontú"}, {text: "Egy rövid tanulsággal.", style: "Minimalista–letisztult"}, {text: "Laza, baráti hangon.", style: "Barátságos–közvetlen"}, {text: "Olyan kijelentéssel, ami rögtön vitát indít.", style: "Provokatív–megosztó"}, {text: "Humorral, játékosan.", style: "Humorral átszőtt–szórakoztató"}] },
  { id: 14, text: "Hogyan írnál egy bonyolult elemzést?", options: [{text: "Számokkal, táblázatokkal.", style: "Vizualizáló–adatközpontú"}, {text: "Kritikus összehasonlítással.", style: "Kritikus–analitikus"}, {text: "Szakmai definíciókkal.", style: "Szakmai–tárgyilagos"}, {text: "Jövőbe mutató trendekkel.", style: "Vízionárius–jövőbe mutató"}, {text: "Empatikus magyarázattal.", style: "Empatikus–segítő"}] },
  { id: 15, text: "Hogyan írnál egy praktikus tanácsot?", options: [{text: "Szabályokra alapozva.", style: "Szakmai–tárgyilagos"}, {text: "Lépésről lépésre.", style: "Magyarázó–oktató"}, {text: "Barátságos tippként.", style: "Praktikus–gyakorlati"}, {text: "Tömören, a lényeget megfogalmazva.", style: "Minimalista–letisztult"}, {text: "Humorral fűszerezve.", style: "Humorral átszőtt–szórakoztató"}] },
  { id: 16, text: "Hogyan írnál egy jövőbeli trendről?", options: [{text: "Tényekkel, adatokkal alátámasztva.", style: "Vizualizáló–adatközpontú"}, {text: "Szakmai elemzéssel.", style: "Kritikus–analitikus"}, {text: "Vízionárius stílusban.", style: "Vízionárius–jövőbe mutató"}, {text: "Lelkesítő, inspiráló módon.", style: "Inspiráló–motiváló"}, {text: "Kreatív hasonlattal.", style: "Kreatív–képies"}] },
  { id: 17, text: "Hogyan fejeznél ki lelkesedést?", options: [{text: "Tárgyilagosan: Ez előnyös változás.", style: "Szakmai–tárgyilagos"}, {text: "Logikusan: Ez azért jó, mert...", style: "Magyarázó–oktató"}, {text: "Baráti módon: Ez szuper hír, nem?", style: "Barátságos–közvetlen"}, {text: "Inspirálóan: Ez a következő nagy lépésed lehet!", style: "Inspiráló–motiváló"}, {text: "Ironikusan: Ez olyan nagy dolog, hogy még a macska is tapsolna.", style: "Ironikus–szarkasztikus"}] },
  { id: 18, text: "Hogyan írnál egy rossz hírről?", options: [{text: "Precízen, tényszerűen.", style: "Realista–tárgyilagos"}, {text: "Röviden, egyszerűen.", style: "Minimalista–letisztult"}, {text: "Együttérző hangon...", style: "Empatikus–segítő"}, {text: "Könnyed megjegyzéssel, humorral oldva.", style: "Humorral átszőtt–szórakoztató"}, {text: "Drámai, érzelmes hangon.", style: "Érzelmes–drámai"}] },
  { id: 19, text: "Hogyan írsz a közönségnek?", options: [{text: "Formálisan, tisztelettel.", style: "Elegáns–irodalmias"}, {text: "Közvetlenül, barátként.", style: "Barátságos–közvetlen"}, {text: "Közösségi kérdésekkel.", style: "Közösségépítő–interaktív"}, {text: "Röviden, tömören.", style: "Minimalista–letisztult"}, {text: "Provokatívan, vitára ösztönözve.", style: "Provokatív–megosztó"}] },
  { id: 20, text: "Hogyan írnál egy történetet?", options: [{text: "Szakmai esettanulmányként.", style: "Szakmai–tárgyilagos"}, {text: "Tanulságos példaként.", style: "Magyarázó–oktató"}, {text: "Személyes élményként.", style: "Történetmesélő–személyes"}, {text: "Lelkesítő sztoriként.", style: "Inspiráló–motiváló"}, {text: "Kreatív metaforákkal.", style: "Kreatív–képies"}] },
  { id: 21, text: "Hogyan írnál egy reklámszöveget?", options: [{text: "Precízen, adatokkal.", style: "Vizualizáló–adatközpontú"}, {text: "Röviden, frappánsan.", style: "Minimalista–letisztult"}, {text: "Lelkesítő, motiváló hangon.", style: "Inspiráló–motiváló"}, {text: "Provokatívan: Ha most nem lépsz, lemaradsz.", style: "Provokatív–megosztó"}, {text: "Vicces hasonlattal.", style: "Humorral átszőtt–szórakoztató"}] },
  { id: 22, text: "Hogyan írnál egy tanácsadói cikket?", options: [{text: "Szakmai forrásokra hivatkozva.", style: "Szakmai–tárgyilagos"}, {text: "Magyarázva, példákkal.", style: "Magyarázó–oktató"}, {text: "Praktikus tippekkel.", style: "Praktikus–gyakorlati"}, {text: "Empatikus, támogató stílusban.", style: "Empatikus–segítő"}, {text: "Közösségépítő kérdésekkel.", style: "Közösségépítő–interaktív"}] },
  { id: 23, text: "Hogyan írnál egy elemző bejegyzést?", options: [{text: "Adatokkal, grafikonokkal.", style: "Vizualizáló–adatközpontú"}, {text: "Érveket ütköztetve.", style: "Kritikus–analitikus"}, {text: "Tárgyilagosan, higgadtan.", style: "Realista–tárgyilagos"}, {text: "Jövőbeli trendekkel.", style: "Vízionárius–jövőbe mutató"}, {text: "Kreatív képekkel.", style: "Kreatív–képies"}] },
  { id: 24, text: "Hogyan írnál egy rövid üzenetet?", options: [{text: "Pontosan, hivatalosan.", style: "Elegáns–irodalmias"}, {text: "Röviden, egy mondatban.", style: "Minimalista–letisztult"}, {text: "Barátságosan, közvetlenül.", style: "Barátságos–közvetlen"}, {text: "Empatikusan.", style: "Empatikus–segítő"}, {text: "Humorral.", style: "Humorral átszőtt–szórakoztató"}] },
  { id: 25, text: "Mit szeretnél, hogy érezzen az olvasó a végén?", options: [{text: "Biztonságot, hitelességet.", style: "Szakmai–tárgyilagos"}, {text: "Világosságot, érthetőséget.", style: "Magyarázó–oktató"}, {text: "Kapcsolódást, közösséget.", style: "Közösségépítő–interaktív"}, {text: "Reményt, hogy a jövőben minden jobbra fordulhat.", style: "Optimista–pozitív"}, {text: "Erős érzelmi hatást.", style: "Érzelmes–drámai"}] },
];

export const StyleProfileQuestionnaire = ({ userId, onComplete }: { userId: string, onComplete: () => void }) => {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleAnswer = (questionId: number, style: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: style }));
  };

  const calculateResult = () => {
    const counts: Record<string, number> = {};
    Object.values(answers).forEach((style: string) => {
      counts[style] = (counts[style] || 0) + 1;
    });
    
    const total = Object.keys(answers).length;
    const result: Record<string, number> = {};
    Object.keys(counts).forEach(style => {
      result[style] = (counts[style] / total) * 100;
    });
    return result;
  };

  const saveProfile = async () => {
    setIsSaving(true);
    try {
      const ratios = calculateResult();
      
      const prompt = `Generálj egy rövid, tömör brand profil a következő arányok alapján: ${JSON.stringify(ratios)}. A kimenet JSON legyen, ezekkel a mezőkkel: executiveSummary, combinedDescription, structuralGuidelines, linguisticGuidelines, brandGuidelines, customInstructions, sampleText.`;
      
      const result = await callAIBackend({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: "Te egy professzionális brand-építési és marketing szakértő vagy. A feladatod, hogy a megadott stílusarányok alapján készíts egy átfogó brand profilt. Válaszolj tiszta JSON formátumban.",
          responseMimeType: "application/json",
        }
      });
      
      let generatedProfile;
      try {
        generatedProfile = JSON.parse(result.data.text || '{}');
      } catch (e) {
        console.error("Failed to parse JSON:", result.data.text);
        throw new Error("Invalid JSON response from AI");
      }
      
      const fullProfile = {
        userId,
        styleRatios: ratios,
        ...generatedProfile,
        updatedAt: new Date()
      };

      await setDoc(doc(db, 'styleProfiles', userId), fullProfile, { merge: true });
      
      toast.success('Brand profil kiértékelve és mentve!');
      onComplete();
    } catch (error) {
      console.error(error);
      toast.error('Hiba a mentés során.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 p-6 bg-background rounded-lg border border-border">
      <h2 className="text-2xl font-bold">Brand profil Kérdőív</h2>
      {questions.map((q) => (
        <div key={q.id} className="space-y-3">
          <p className="font-medium">{q.id}. {q.text}</p>
          <div className="grid gap-2">
            {q.options.map((opt, idx) => (
              <label key={idx} className="flex items-center space-x-3 p-3 rounded-lg border border-border hover:bg-muted cursor-pointer">
                <input
                  type="radio"
                  name={`q-${q.id}`}
                  value={opt.style}
                  checked={answers[q.id] === opt.style}
                  onChange={() => handleAnswer(q.id, opt.style)}
                  className="w-4 h-4"
                />
                <span>{opt.text}</span>
              </label>
            ))}
          </div>
        </div>
      ))}
      <Button 
        onClick={saveProfile} 
        disabled={isSaving || Object.keys(answers).length < questions.length}
        className="w-full"
      >
        {isSaving ? <Loader2 className="animate-spin mr-2" /> : null}
        {isSaving ? 'Mentés...' : 'Kiértékelés és mentés'}
      </Button>
    </div>
  );
};
