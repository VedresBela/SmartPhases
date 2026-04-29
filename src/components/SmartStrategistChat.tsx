import React, { useState, useEffect, useRef } from 'react';
import { db, auth } from '../firebase/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Send, Brain, Check, X, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'react-hot-toast';
import { callAIBackend } from '../utils/aiUtils';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  ruleCandidate?: string | null;
}

interface SmartStrategistChatProps {
  postItem: any;
  onClose: () => void;
  onPostUpdate: (newContent: string) => void;
}

export const SmartStrategistChat: React.FC<SmartStrategistChatProps> = ({ postItem, onClose, onPostUpdate }) => {
  const postTitle = postItem.title || (postItem.content ? postItem.content.replace(/<[^>]*>/g, "").substring(0, 30) + '...' : 'Ismeretlen poszt');

  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'assistant', 
      content: `Szia! Én a SmartPhases Strategist vagyok. 

Beazonosítottam a tartalmat: **"${postTitle}"** (${postItem.platform}). 
Átvilágítottam a teljes folyamatot a kutatási adatokkal együtt.
${postItem.description ? `\n\n**A felhasználó az alábbi hibaüzenetet küldte:**\n*"${postItem.description}"*` : ''}

Miben segíthetek? 
Észrevettél valamilyen hiányosságot a kutatási fázisban, vagy magát a szöveget finomítsuk? Bármilyen visszajelzést adsz, azt rendszerszinten megtanulom, és kérésedre **újragenerálom** a teljes posztot!` 
    }
  ]);
  const [input, setInput] = useState('');

  const triggerRegeneration = async () => {
    const msg = "A fenti szempontok és az új szabályok alapján kérlek generáld újra a teljes poszt szövegét!";
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    await processAIResponse(msg);
  };

  const [isLoading, setIsLoading] = useState(false);
  const [proposedRule, setProposedRule] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    await processAIResponse(userMsg);
  };

  const processAIResponse = async (userMsg: string) => {
    setIsLoading(true);
    try {
      const systemInstruction = `
Te egy SmartPhases Stúdió stratégiai tanácsadója és MI mérnöke vagy. 
A feladatod, hogy segíts a felhasználónak felülvizsgálni a TELJES tartalomgyártási folyamatot: a kutatástól a végleges posztig.

KONTEXTUS:
Platform: ${postItem.platform}
Típus: ${postItem.type || 'Ismeretlen'}

KUTATÁSI FÁZIS ADATAI (Research):
${postItem.researchContent || 'Nincs kutatási adat.'}

VIZUÁLIS TARTALOM:
${postItem.image ? `Borítókép elérhető.` : 'Nincs borítókép.'}
${postItem.slides && postItem.slides.length > 0 ? `Carousel slide-ok száma: ${postItem.slides.length}` : ''}
${postItem.formData?.imagePrompt ? `Felhasználói kép kérés: ${postItem.formData.imagePrompt}` : ''}

GENERÁLT TARTALOM:
${postItem.markdown || postItem.content}

FELHASZNÁLÓI JELZÉS (HIBA):
${postItem.description || 'Nincs külön hibaüzenet.'}

MŰKÖDÉSI REND:
1. Figyeld a kutatási adatok minőségét és relevanciáját.
2. Ha a felhasználó szerint a kutatás gyenge, vagy a folyamat nem megfelelő, javasolj módosítást a KUTATÁSI STRATÉGIÁRA.
3. Javasolj egy javított verziót a tartalomra (ha releváns).
4. Készíts egy ÁLTALÁNOS SZABÁLYT (Intelligence), ami a folyamatot vagy a tartalmat javítja.
   Példák: 
   - "Bio-szén témában a kutatás mindig térjen ki a környezetvédelmi szabályozásokra is."
   - "A LinkedIn posztoknál a kutatásból csak a statisztikai adatokat emeljük ki."
5. A válaszod legyen kritikus, szakmai és folyamatorientált.

FONTOS: A válaszod végén, ha van tanulság, szúrd be ezt a speciális blokkot: 
---RULE---
[A szabály szövege magyarul, röviden]
---RULE---

Ha a felhasználó kéri a poszt frissítését is, szúrd be:
---CONTENT---
[A teljes javított poszt tartalom Markdown formátumban]
---CONTENT---
`;

      const result = await callAIBackend({
        model: "gemini-3-flash-preview",
        contents: [{ 
          role: 'user', 
          parts: [{ text: `KONTEXTUS:\n${systemInstruction}\n\nÜZENET:\n${userMsg}` }]
        }]
      });

      const responseText = result.data.text;
      
      // Extract Rule
      const ruleMatch = responseText.match(/---RULE---([\s\S]*?)---RULE---/);
      const contentMatch = responseText.match(/---CONTENT---([\s\S]*?)---CONTENT---/);
      
      let cleanResponse = responseText
        .replace(/---RULE---([\s\S]*?)---RULE---/, '')
        .replace(/---CONTENT---([\s\S]*?)---CONTENT---/, '')
        .trim();

      const newRule = ruleMatch ? ruleMatch[1].trim() : null;
      const newContent = contentMatch ? contentMatch[1].trim() : null;

      if (newContent) {
        onPostUpdate(newContent);
      }

      setMessages(prev => [...prev, { role: 'assistant', content: cleanResponse, ruleCandidate: newRule }]);
      if (newRule) {
        setProposedRule(newRule);
        toast.success("Új szabályt azonosítottam!", { icon: '🧠' });
      }

    } catch (error) {
      console.error("Strategist error:", error);
      toast.error("Hiba történt a beszélgetés során.");
    } finally {
      setIsLoading(false);
    }
  };

  const acceptRule = async (rule: string) => {
    try {
      await addDoc(collection(db, "system_intelligence"), {
        userId: auth.currentUser?.uid,
        intelligence: rule,
        platform: postItem.platform || "general",
        category: "strategy",
        associatedPostId: postItem.id,
        createdAt: serverTimestamp(),
        source: "strategist_chat"
      });
      
      setProposedRule(null);
      setMessages(prev => [...prev, { role: 'assistant', content: `Kiváló! A szabályt: "${rule}" elmentettem. Ezentúl a rendszer figyelembe veszi ezt a generálásoknál.` }]);
      toast.success("Szabály elmentve a rendszerbe!");
    } catch (error) {
      toast.error("Hiba a szabály mentésekor.");
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-background">
      <div className="p-4 border-b flex items-center justify-between bg-primary/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center">
            <Brain className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="font-black text-sm uppercase tracking-widest">Strategista Tanácsadó</h3>
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Rendszerszintű tanulás</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-muted rounded-full">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {postItem.image && (
          <div className="mb-6 p-4 rounded-[32px] bg-muted/30 border border-border space-y-3">
             <div className="flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                Vizsgált tartalom képe
             </div>
             <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-lg border border-white/10">
                <img src={postItem.image} alt="Vizsgált kép" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
             </div>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-3xl text-sm leading-relaxed shadow-sm ${
              msg.role === 'user' 
                ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                : 'bg-muted/50 border border-border text-foreground rounded-tl-sm'
            }`}>
              <p className="whitespace-pre-wrap">{msg.content}</p>
              
              {msg.ruleCandidate && proposedRule === msg.ruleCandidate && (
                <div className="mt-4 p-4 rounded-2xl bg-primary/10 border border-primary/20 space-y-3">
                  <div className="flex items-center gap-2 text-[10px] font-black text-primary uppercase tracking-widest">
                    <ShieldCheck className="w-4 h-4" />
                    Javasolt szabály
                  </div>
                  <p className="text-xs font-bold leading-relaxed italic opacity-80">
                    "{msg.ruleCandidate}"
                  </p>
                  <div className="flex gap-2 pt-2">
                    <Button 
                      size="sm" 
                      onClick={() => acceptRule(msg.ruleCandidate!)}
                      className="bg-primary text-primary-foreground rounded-xl text-[10px] font-bold h-8"
                    >
                      <Check className="w-3.5 h-3.5 mr-1" /> Tanítsd meg
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setProposedRule(null)}
                      className="rounded-xl text-[10px] font-bold h-8"
                    >
                      Mégse
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-muted/30 p-4 rounded-3xl rounded-tl-sm animate-pulse flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-xs font-bold text-muted-foreground">Strategista gondolkodik...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t bg-card space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={triggerRegeneration}
            disabled={isLoading}
            className="rounded-xl text-[10px] font-bold h-8 border-primary/20 hover:bg-primary/5"
          >
            <Brain className="w-3.5 h-3.5 mr-1" /> Újragenerálás kérése
          </Button>
        </div>

        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Milyen változtatást szeretnél? Taníts meg valami újat!"
            className="flex-1 min-h-[60px] max-h-32 bg-muted/30 border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary transition-all resize-none"
          />
          <Button 
            onClick={handleSend} 
            disabled={!input.trim() || isLoading}
            className="h-14 w-14 rounded-2xl bg-primary shrink-0"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
