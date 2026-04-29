import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { collection, getDocs, query, orderBy, doc, setDoc, updateDoc, where } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { useAuth } from '../hooks/useAuth';
import { Ticket } from '../types';
import { toast } from 'react-hot-toast';
import { Loader2, MessageSquare, Plus, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { analyzeAndRespondToTicket } from '../utils/aiSupportAgent';

export default function Support() {
  const { user } = useAuth();
  const location = useLocation();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  
  const [newSubject, setNewSubject] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [replyMessage, setReplyMessage] = useState('');

  useEffect(() => {
    if (location.state?.newTicketForPost) {
      const post = location.state.newTicketForPost;
      setIsCreating(true);
      setNewSubject(`Hiba a generált posztban: ${post.title || post.id}`);
      
      const postUrl = `${window.location.origin}/history?postId=${post.id}`;
      setNewMessage(`Problémát tapasztaltam a következő generált poszttal kapcsolatban:

Poszt azonosító (ID): ${post.id}
Platform: ${post.platform}
Poszt típusa: ${post.type}
Link a poszthoz: ${postUrl}

Kérlek, írd le a hibát ide:

`);
      
      // Clear state so it doesn't trigger again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    if (user) {
      fetchTickets();
    }
  }, [user]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'tickets'), where('userId', '==', user!.uid), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      setTickets(snap.docs.map(doc => doc.data() as Ticket));
    } catch (error) {
      console.error("Error fetching tickets:", error);
      toast.error("Hiba történt a hibajegyek betöltésekor.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newMessage.trim()) return;

    try {
      const ticketId = Date.now().toString();
      
      // Try to extract postId from the message if it was passed from history
      let associatedPostId = null;
      if (location.state?.newTicketForPost?.id) {
        associatedPostId = location.state.newTicketForPost.id;
      }

      const newTicket: Ticket & { associatedPostId?: string | null } = {
        id: ticketId,
        userId: user!.uid,
        userEmail: user!.email || '',
        userName: user!.displayName || 'Felhasználó',
        subject: newSubject,
        message: newMessage,
        platform: location.state?.newTicketForPost?.platform || null,
        postType: location.state?.newTicketForPost?.type || null,
        status: 'open',
        associatedPostId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [
          {
            id: Date.now().toString(),
            senderId: user!.uid,
            senderRole: 'user',
            content: newMessage,
            createdAt: new Date().toISOString()
          }
        ]
      };

      await setDoc(doc(db, 'tickets', ticketId), newTicket);
      
      // Trigger AI Analysis
      analyzeAndRespondToTicket(ticketId, newSubject, newMessage, location.state?.newTicketForPost);

      setTickets([newTicket, ...tickets]);
      setIsCreating(false);
      setNewSubject('');
      setNewMessage('');
      setSelectedTicket(newTicket);
      toast.success('Hibajegy sikeresen beküldve!');
    } catch (error) {
      console.error("Error creating ticket:", error);
      toast.error('Hiba történt a beküldéskor.');
    }
  };

  const handleReplyTicket = async () => {
    if (!selectedTicket || !replyMessage.trim()) return;
    try {
      const ticketRef = doc(db, 'tickets', selectedTicket.id);
      const newMsg = {
        id: Date.now().toString(),
        senderId: user!.uid,
        senderRole: 'user' as const,
        content: replyMessage,
        createdAt: new Date().toISOString()
      };
      
      const updatedMessages = [...(selectedTicket.messages || []), newMsg];
      
      await updateDoc(ticketRef, {
        messages: updatedMessages,
        updatedAt: new Date().toISOString()
      });
      
      setTickets(tickets.map(t => t.id === selectedTicket.id ? { ...t, messages: updatedMessages } : t));
      setSelectedTicket({ ...selectedTicket, messages: updatedMessages } as Ticket);
      setReplyMessage('');
    } catch (error) {
      console.error("Error replying to ticket:", error);
      toast.error('Hiba történt a válasz küldésekor.');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 mt-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] text-primary opacity-60">
            <div className="w-12 h-[2px] bg-primary rounded-full" />
            Help
          </div>
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
            Ügyfél<br />
            <span className="text-primary">szolgálat</span>
          </h1>
          <p className="text-base font-medium max-w-xl leading-relaxed opacity-70 mt-4">
            Kérdésed van vagy hibát találtál? Csapatunk és AI asszisztensünk készen áll, hogy segítsen a megoldásban.
          </p>
        </div>
        <Button 
          onClick={() => { setIsCreating(true); setSelectedTicket(null); }}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-7 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-primary/20 flex items-center gap-2 self-start lg:self-end"
        >
          <Plus className="w-4 h-4" /> Új hibajegy
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 border-r border-border pr-4 space-y-2">
          {tickets.map(ticket => (
            <div 
              key={ticket.id} 
              onClick={() => { setSelectedTicket(ticket); setIsCreating(false); }}
              className={`p-4 rounded-lg cursor-pointer border transition-colors ${selectedTicket?.id === ticket.id ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted/50'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold truncate">{ticket.subject}</h4>
              </div>
              <div className="flex justify-between items-center">
                <span className={`text-[10px] px-4 py-2 rounded-lg ${ticket.status === 'open' ? 'bg-destructive/20 text-destructive' : ticket.status === 'in_progress' ? 'bg-primary/20 text-primary' : 'bg-green-500/20 text-green-600'}`}>
                  {ticket.status === 'open' ? 'Nyitott' : ticket.status === 'in_progress' ? 'Folyamatban' : 'Lezárva'}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {ticket.updatedAt ? (
                    (() => {
                      try {
                        const dateObj = typeof ticket.updatedAt === 'string' ? new Date(ticket.updatedAt) : ((ticket.updatedAt as any).toDate ? (ticket.updatedAt as any).toDate() : new Date(ticket.updatedAt));
                        return format(dateObj, 'MM. dd.');
                      } catch (e) {
                        return '-';
                      }
                    })()
                  ) : '-'}
                </span>
              </div>
            </div>
          ))}
          {tickets.length === 0 && !isCreating && (
            <p className="text-muted-foreground text-sm text-center py-8">Még nem küldtél be hibajegyet.</p>
          )}
        </div>

        <div className="md:col-span-2">
          {isCreating ? (
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Új hibajegy beküldése</h2>
              <form onSubmit={handleCreateTicket} className="space-y-4">
                <div>
                  <Label htmlFor="subject">Tárgy</Label>
                  <Input 
                    id="subject" 
                    value={newSubject} 
                    onChange={(e) => setNewSubject(e.target.value)} 
                    placeholder="Miben segíthetünk?" 
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="message">Üzenet</Label>
                  <textarea 
                    id="message" 
                    value={newMessage} 
                    onChange={(e) => setNewMessage(e.target.value)} 
                    placeholder="Írd le részletesen a problémát..." 
                    className="flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required 
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreating(false)}>Mégse</Button>
                  <Button type="submit">Beküldés</Button>
                </div>
              </form>
            </div>
          ) : selectedTicket ? (
            <div className="bg-card border border-border rounded-lg flex flex-col h-[600px]">
              <div className="p-4 border-b border-border">
                <h3 className="font-bold text-lg">{selectedTicket.subject}</h3>
                <p className="text-xs text-muted-foreground">Beküldve: {selectedTicket.createdAt ? (
                  (() => {
                    try {
                      const dateObj = typeof selectedTicket.createdAt === 'string' ? new Date(selectedTicket.createdAt) : ((selectedTicket.createdAt as any).toDate ? (selectedTicket.createdAt as any).toDate() : new Date(selectedTicket.createdAt));
                      return format(dateObj, 'yyyy. MM. dd. HH:mm');
                    } catch (e) {
                      return '-';
                    }
                  })()
                ) : '-'}</p>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {(selectedTicket.messages || []).map(msg => (
                  <div key={msg.id} className={`flex ${msg.senderRole === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.senderRole === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-muted text-foreground rounded-tl-sm'}`}>
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      <span className="text-[10px] opacity-70 mt-1 block">
                        {msg.createdAt ? (
                          (() => {
                            try {
                              const dateObj = typeof msg.createdAt === 'string' ? new Date(msg.createdAt) : ((msg.createdAt as any).toDate ? (msg.createdAt as any).toDate() : new Date(msg.createdAt));
                              return format(dateObj, 'HH:mm');
                            } catch (e) {
                              return '-';
                            }
                          })()
                        ) : '-'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              
              {selectedTicket.status !== 'closed' ? (
                <div className="p-4 border-t border-border flex gap-2">
                  <textarea 
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Írd ide a válaszod..."
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                  />
                  <Button onClick={handleReplyTicket} className="self-end"><Send className="w-4 h-4" /></Button>
                </div>
              ) : (
                <div className="p-4 border-t border-border text-center text-sm text-muted-foreground bg-muted/30">
                  Ez a hibajegy lezárásra került. Ha további kérdésed van, nyiss újat.
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground border border-dashed border-border rounded-2xl">
              Válassz ki egy hibajegyet, vagy hozz létre újat.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
