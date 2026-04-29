import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Loader2, Bot, User, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { auth, db } from '../firebase/firebase';
import { doc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { calculateCredits, deductCredits } from '../utils/creditManager';
import { callAIBackend } from '../utils/aiUtils';

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  postContent: string;
  onUpdateContent?: (newContent: string) => void;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  proposedContent?: string;
}

export const ChatModal: React.FC<ChatModalProps> = ({ isOpen, onClose, postContent, onUpdateContent }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Szia! Miben segíthetek a posztoddal kapcsolatban? Szívesen adok visszajelzést a hangnemről, stílusról, vagy át is tudom fogalmazni neked.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const history = messages.slice(1).filter(m => !m.proposedContent).map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      const prepareRewriteFunction = {
        name: "prepareRewrite",
        description: "Előkészíti a poszt átfogalmazását. Ezt a függvényt hívd meg, ha a felhasználó a poszt átírását, rövidítését, vagy módosítását kéri.",
        parameters: {
          type: "OBJECT",
          properties: {
            newContent: {
              type: "STRING",
              description: "A poszt új, átfogalmazott vagy javított szövege Markdown formátumban (pl. **vastag**, *dőlt*, listák, emojik).",
            }
          },
          required: ["newContent"],
        },
      };

      const result = await callAIBackend({
        model: 'gemini-3.1-pro-preview',
        prompt: userMessage,
        history: history,
        config: {
          systemInstruction: `Te egy SmartPhases Stúdió nevű ügynökség professzionális social media és tartalommarketing szakértője vagy. A felhasználó egy posztot mutatott neked: "${postContent}". 
          Adj konstruktív visszajelzést a poszt hangneméről és stílusáról. 
          Ha a felhasználó arra kér, hogy fogalmazd át, javítsd ki, vagy módosítsd a posztot, akkor hívd meg a 'prepareRewrite' függvényt az új szöveggel.
          Légy segítőkész, szakmai és támogató.`,
          tools: [{ functionDeclarations: [prepareRewriteFunction] }]
        }
      });

      const data = result.data;
      let responseText = data.text || '';
      let proposedContent: string | undefined;
      
      if (data.functionCalls && data.functionCalls.length > 0) {
        const call = data.functionCalls[0];
        if (call.name === 'prepareRewrite') {
          const args = call.args as any;
          if (args.newContent) {
            proposedContent = args.newContent;
            responseText = "Elkészítettem az új verziót. Kattints az alábbi gombra az elfogadáshoz és a szerkesztő frissítéséhez (1 kredit).";
          }
        }
      }

      setMessages(prev => [...prev, { role: 'assistant', content: responseText || 'Kész!', proposedContent }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Hiba történt a válasz generálása közben.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyRewrite = async (newContent: string) => {
    if (!auth.currentUser) return;
    setIsApplying(true);
    try {
      const costResult = calculateCredits({
        platform: "multiple",
        postTypeId: "chat_rewrite",
        formData: {},
        isRegeneration: true,
        regenerationType: "text",
      });

      const deduction = await deductCredits(auth.currentUser.uid, costResult, {
        description: `Chat asszisztens átírás`,
      });
      if (!deduction.success) {
        toast.error(deduction.message === "Insufficient credits" ? "Nincs elég kredited az újrageneráláshoz!" : deduction.message);
        setIsApplying(false);
        return;
      }

      if (onUpdateContent) {
        onUpdateContent(newContent);
      }
      
      toast.success(`Poszt frissítve! (Levonva: ${costResult.total_cost} kredit)`);
      
      setMessages(prev => prev.map(m => m.proposedContent === newContent ? { ...m, proposedContent: undefined, content: "A poszt sikeresen frissítve lett a szerkesztőben!" } : m));
      
    } catch (error) {
      console.error("Error applying rewrite:", error);
      toast.error("Hiba történt a frissítés során.");
    } finally {
      setIsApplying(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-end justify-end p-6 pointer-events-none">
          <motion.div
            initial={{ y: 50, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 50, opacity: 0, scale: 0.9 }}
            className="w-full max-w-sm sm:max-w-md bg-card text-card-foreground border border-border rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[600px] pointer-events-auto"
          >
            <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="p-1.5 bg-primary/10 rounded-lg text-primary"><Bot className="w-5 h-5" /></div>
                <h3 className="text-base font-bold text-foreground tracking-tight">AI Asszisztens</h3>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-accent rounded-lg text-muted-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((msg, i) => (
                <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                  {msg.role === 'assistant' && <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0"><Bot className="w-4 h-4" /></div>}
                  <div className="flex flex-col gap-2 max-w-[85%]">
                    <div className={`p-3 rounded-lg text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-muted text-foreground rounded-tl-sm'}`}>
                      {msg.content}
                    </div>
                    {msg.proposedContent && (
                      <button 
                        onClick={() => handleApplyRewrite(msg.proposedContent!)}
                        disabled={isApplying}
                        className="glass-btn-primary px-3 py-1 flex items-center justify-center gap-2 text-xs"
                      >
                        {isApplying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                        Elfogadás és Frissítés
                      </button>
                    )}
                  </div>
                  {msg.role === 'user' && <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-foreground shrink-0"><User className="w-4 h-4" /></div>}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0"><Bot className="w-4 h-4" /></div>
                  <div className="bg-muted p-3 rounded-lg rounded-tl-sm"><Loader2 className="w-4 h-4 animate-spin" /></div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-3 border-t border-border bg-muted/30">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Kérd meg, hogy fogalmazza át..."
                  className="flex-1 p-2.5 text-sm bg-background text-foreground border border-border rounded-lg outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button onClick={handleSend} disabled={isLoading} className="glass-btn-primary p-4 shrink-0 flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
