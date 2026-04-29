import React from 'react';
import { Search, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { toast } from 'react-hot-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Ticket, UserProfile } from '../../types';

export const TicketsTab = ({ tickets, users, searchQuery, setSearchQuery, ticketUserFilter, setTicketUserFilter, ticketStatusFilter, setTicketStatusFilter, selectedTicket, setSelectedTicket, replyMessage, setReplyMessage, onReply, onClose }: {
  tickets: Ticket[],
  users: UserProfile[],
  searchQuery: string,
  setSearchQuery: (q: string) => void,
  ticketUserFilter: string,
  setTicketUserFilter: (u: string) => void,
  ticketStatusFilter: string,
  setTicketStatusFilter: (s: string) => void,
  selectedTicket: Ticket | null,
  setSelectedTicket: (t: Ticket | null) => void,
  replyMessage: string,
  setReplyMessage: (m: string) => void,
  onReply: () => void,
  onClose: (id: string) => void
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Keresés tárgy vagy email alapján..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={ticketUserFilter}
          onValueChange={(val) => setTicketUserFilter(val)}
        >
          <SelectTrigger className="w-full max-w-[200px] h-10 border border-border rounded-md bg-background text-sm">
            <SelectValue placeholder="Minden felhasználó" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Minden felhasználó</SelectItem>
            {users.map((u) => (
              <SelectItem key={u.uid} value={u.uid}>
                {u.name} ({u.email})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={ticketStatusFilter}
          onValueChange={(val) => setTicketStatusFilter(val)}
        >
          <SelectTrigger className="w-full max-w-[180px] h-10 border border-border rounded-md bg-background text-sm">
            <SelectValue placeholder="Minden státusz" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Minden státusz</SelectItem>
            <SelectItem value="open">Nyitott</SelectItem>
            <SelectItem value="in_progress">Folyamatban</SelectItem>
            <SelectItem value="closed">Lezárt</SelectItem>
          </SelectContent>
        </Select>

        <Button
          onClick={async () => {
            const openTickets = tickets.filter(t => t.status !== 'closed');
            if (openTickets.length === 0) {
              toast.success("Nincsenek nyitott hibajegyek! 😎");
              return;
            }
            const listStr = openTickets.map(t => {
               return `ID: ${t.id}\nPlatform: ${t.platform || 'N/A'}\nType: ${t.postType || 'N/A'}\nTárgy: ${t.subject}\nÜzenet: ${t.message}\n---`;
            }).join('\n\n');
            const prompt = `Kérlek, vizsgáld meg és válaszold meg/javítsd a következő nyitott hibajegyeket.

MUNKASTRATÉGIA A STÁTUSZ FRISSÍTÉSÉHEZ:
1. Javítsd a hibákat a kódbázisban!
2. Add hozzá a javított bug ID-t (ha van hozzá kapcsolódó poszt) a fixedBugs.json-hoz.

Nyitott hibajegyek listája:

${listStr}
`;
            
            try {
              await navigator.clipboard.writeText(prompt);
              toast.success("✅ Hibajegyek kimásolva az AI-nak!");
            } catch (err) {
              const textarea = document.createElement('textarea');
              textarea.value = prompt;
              document.body.appendChild(textarea);
              textarea.select();
              document.execCommand('copy');
              document.body.removeChild(textarea);
              toast.success("✅ Kimásolva!");
            }
          }}
          className="bg-indigo-500 hover:bg-indigo-600 text-white h-10 gap-2 border-indigo-600 shadow-md"
        >
          <span>🤖</span> AI Fejlesztőnek
        </Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 border-r border-border pr-4 space-y-2 max-h-[600px] overflow-y-auto">
          {tickets
            .filter(t => {
              const matchesSearch = t.subject?.toLowerCase().includes(searchQuery.toLowerCase()) || t.userEmail?.toLowerCase().includes(searchQuery.toLowerCase());
              const matchesUser = ticketUserFilter === 'all' || t.userId === ticketUserFilter;
              const matchesStatus = ticketStatusFilter === 'all' || t.status === ticketStatusFilter;
              return matchesSearch && matchesUser && matchesStatus;
            })
            .map(ticket => (
            <div 
              key={ticket.id} 
              onClick={() => setSelectedTicket(ticket)}
              className={`p-4 rounded-xl cursor-pointer border transition-colors ${selectedTicket?.id === ticket.id ? 'border-primary bg-primary/5' : 'border-border bg-card hover:bg-muted/50'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold truncate">{ticket.subject}</h4>
                <span className={`text-[10px] px-2 py-1 rounded-full ${ticket.status === 'open' ? 'bg-destructive/20 text-destructive' : ticket.status === 'in_progress' ? 'bg-primary/20 text-primary' : 'bg-green-500/20 text-green-600'}`}>
                  {ticket.status}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-1">
                {ticket.platform && (
                  <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 px-2 py-0.5 rounded">
                    {ticket.platform}
                  </span>
                )}
                {ticket.postType && (
                  <span className="text-[10px] font-bold text-muted-foreground truncate opacity-60">
                    {ticket.postType}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground truncate">{ticket.userEmail}</p>
            </div>
          ))}
          {tickets.length === 0 && <p className="text-muted-foreground text-sm">Nincsenek hibajegyek.</p>}
        </div>
      
        <div className="lg:col-span-2">
          {selectedTicket ? (
            <div className="bg-card border border-border rounded-2xl flex flex-col h-[600px]">
              <div className="p-4 border-b border-border flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg">{selectedTicket.subject}</h3>
                  <p className="text-sm text-muted-foreground">Beküldő: {selectedTicket.userName} ({selectedTicket.userEmail})</p>
                </div>
                {selectedTicket.status !== 'closed' && (
                  <Button variant="outline" size="sm" onClick={() => onClose(selectedTicket.id)}>
                    <CheckCircle className="w-4 h-4 mr-2" /> Lezárás
                  </Button>
                )}
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {(selectedTicket.messages || []).map(msg => (
                  <div key={msg.id} className={`flex ${msg.senderRole === 'admin' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.senderRole === 'admin' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-muted text-foreground rounded-tl-sm'}`}>
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                      <span className="text-[10px] opacity-70 mt-1 block">
                        {msg.createdAt ? (
                          (() => {
                            try {
                              const dateObj = typeof msg.createdAt === 'string' ? new Date(msg.createdAt) : ((msg.createdAt as any).toDate ? (msg.createdAt as any).toDate() : new Date(msg.createdAt));
                              if (isNaN(dateObj.getTime())) return '-';
                              return format(dateObj, 'yyyy. MM. dd. HH:mm');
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
              
              {selectedTicket.status !== 'closed' && (
                <div className="p-4 border-t border-border flex gap-2">
                  <textarea 
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Írd ide a válaszod..."
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                  />
                  <Button onClick={onReply} className="self-end">Küldés</Button>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              Válassz ki egy hibajegyet a részletek megtekintéséhez.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
