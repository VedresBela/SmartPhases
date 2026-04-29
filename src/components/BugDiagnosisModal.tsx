import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  AlertCircle, 
  X, 
  Send, 
  Loader2, 
  Sparkles, 
  User, 
  Bot, 
  CheckCircle,
  MessageSquare,
  Bug,
  Code
} from 'lucide-react';
import { createPortal } from 'react-dom';
import { GeneratedContent } from '../types';
import { callAIBackend } from '../utils/aiUtils';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface BugDiagnosisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (diagnosis: string, conversation: Message[]) => void;
  postData: Partial<GeneratedContent> | null;
  platform: string;
  itemPath?: string;
}

export function BugDiagnosisModal({
  isOpen,
  onClose,
  onComplete,
  postData,
  platform,
  itemPath
}: BugDiagnosisModalProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: '1',
        role: 'assistant',
        content: `Szia! Én vagyok a SmartPhases diagnosztikai asszisztense. Látom, hiba merült fel egy ${platform} poszttal. Kérlek, írd le pontosan, mi a baj vele, és én segítek kielemezni a technikai okokat!`,
        timestamp: new Date()
      }]);
    }
  }, [isOpen, messages.length, platform]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const chatHistory = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      }));

      const systemInstruction = `
        Te egy SmartPhases Stúdió nevű ügynökség professzionális technikai támogató mérnöke és AI fejlesztője vagy. 
        A feladatod, hogy a felhasználóval chatelve kiderítsd egy generált tartalom hibájának pontos okát.
        
         KONTEXTUS (A generált poszt adatai):
        - Platform: ${platform}
        - Típus: ${postData?.type || 'N/A'}
        - Tartalom: ${postData?.content || 'N/A'}
        - Forrás/Utasítás: ${postData?.sourceContent || 'N/A'}
        
        FELADATOD:
        1. Értsd meg a felhasználó panaszát.
        2. Kérdezz vissza, ha nem egyértelmű valami.
        3. Ha már érted a hibát, adj egy rövid technikai összefoglalót ("DIAGNÓZIS") arról, hogy mi romlott el (pl. nem jó prompt paraméter, rossz karakterkészlet, logikai hiba).
        4. Javasolj megoldást a fejlesztőnek.
        
        Kizárólag magyarul kommunikálj. Legyél segítőkész és profi.
      `;

      const result = await callAIBackend({
        model: "gemini-3-flash-preview",
        prompt: input,
        history: [
            { role: 'user', parts: [{ text: systemInstruction }] },
            ...chatHistory
        ]
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: result.data.text,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("AI Chat error:", error);
      setMessages(prev => [...prev, {
        id: 'err',
        role: 'assistant',
        content: "Sajnálom, hiba történt a kommunikáció során. Kérlek próbáld újra!",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFinalize = async () => {
    setIsFinalizing(true);
    try {
      const conversationText = messages.map(m => `${m.role === 'user' ? 'User' : 'AI'}: ${m.content}`).join('\n');
      
      const prompt = `
        Az alábbi beszélgetés alapján készíts egy tömör, technikai jellegű diagnózist és egy PONTOS PARANCSOT az AI fejlesztő számára.
        
        KONTEXTUS:
        Platform: ${platform}
        Content: ${postData?.content}
        Input Topic: ${postData?.sourceContent}
        
        BESZÉLGETÉS:
        ${conversationText}
        
        KÉRLEK ADJ EGY JELENTÉST EZEN A FORMÁTUMBAN:
        --- HIBA LEÍRÁSA ---
        (A felhasználó panaszának lényege röviden)
        
        --- TECHNIKAI OK ---
        (Miért történt a hiba az AI szerint, pl. "Vague prompt in Dashboard.tsx", "Missing platform constraints")
        
        --- AI DEVELOPER COMMAND ---
        FIGYELEM AI FEJLESZTŐ: Javítsd a következő hibát:
        Task: [Pontos leírás a javításról]
        Files: [Érintett fájlok ha beazonosíthatóak]
        Context: Platform: ${platform}, Data: ${postData?.sourceContent}
        Expected: [Mi legyen a végeredmény]
        
        Kizárólag magyarul töltsd ki a HIBA LEÍRÁSA és TECHNIKAI OK részeket, de az AI DEVELOPER COMMAND maradhat technikai angol/magyar vegyesen.
      `;

      const result = await callAIBackend({
        model: "gemini-3-flash-preview",
        contents: prompt
      });
      onComplete(result.data.text, messages);
    } catch (error) {
      console.error("Finalization error:", error);
      onComplete("Hiba történt a diagnózis generálása közben, de a beszélgetést mentettük.", messages);
    } finally {
      setIsFinalizing(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[2200] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-background/80 backdrop-blur-md"
      />
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 20 }}
        className="relative w-full max-w-2xl bg-card border border-border rounded-[32px] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        {/* Header */}
        <div className="p-6 border-b border-border bg-primary/5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="text-xl font-black text-foreground tracking-tight">AI Probléma Elemzés</h3>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Élő AI Diagnosztika</p>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-muted rounded-xl transition-colors">
            <X className="w-6 h-6 text-muted-foreground" />
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  message.role === 'user' ? 'bg-primary/10' : 'bg-muted border border-border'
                }`}>
                  {message.role === 'user' ? <User className="w-4 h-4 text-primary" /> : <Bot className="w-4 h-4 text-foreground" />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  message.role === 'user' 
                    ? 'bg-primary text-primary-foreground font-medium shadow-sm' 
                    : 'bg-muted border border-border text-foreground font-normal'
                }`}>
                  {message.content.split('\n').map((line, i) => (
                    <p key={i} className={i > 0 ? "mt-2" : ""}>{line}</p>
                  ))}
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="flex gap-3 items-center text-muted-foreground">
                <div className="w-8 h-8 rounded-lg bg-muted border border-border flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-6 bg-muted/20 border-t border-border">
          <div className="flex gap-3 bg-card border border-border p-2 rounded-2xl shadow-inner focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Írd le a hiba részleteit..."
              className="flex-1 bg-transparent border-none outline-none px-3 text-sm font-medium"
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="bg-primary text-primary-foreground p-3 rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-all active:scale-95 shadow-lg shadow-primary/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-muted-foreground/60">
              <Sparkles className="w-3 h-3" />
              AI elemzés aktív
            </div>
            <button
              onClick={handleFinalize}
              disabled={messages.length < 2 || isFinalizing}
              className="flex items-center gap-2 bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all disabled:opacity-30 active:scale-95 border border-destructive/20"
            >
              {isFinalizing ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <>
                  <CheckCircle className="w-3 h-3" />
                  Hiba Jelentése & Zárás
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
