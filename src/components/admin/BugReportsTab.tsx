import React, { useEffect } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebase';
import { Search, AlertCircle, Eye, Globe, History as HistoryIcon, Calendar, Layers, Copy, Sparkles } from 'lucide-react';
import { format, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { hu } from 'date-fns/locale';
import { DateRange } from "react-day-picker";
import { cn } from '../../lib/utils';
import { toast } from 'react-hot-toast';
import fixedBugsList from '../../constants/fixedBugs.json';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "../ui/popover";
import { Calendar as CalendarUI } from "../ui/calendar";

export function BugReportsTab({ 
  bugReports, 
  searchQuery, 
  setSearchQuery, 
  onViewPost, 
  statusFilter, 
  setStatusFilter,
  platformFilter,
  setPlatformFilter,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  brandFilter,
  setBrandFilter,
  brandKits
}: {
  bugReports: any[],
  searchQuery: string,
  setSearchQuery: (q: string) => void,
  onViewPost: (report: any) => void,
  statusFilter: string,
  setStatusFilter: (s: string) => void,
  platformFilter: string,
  setPlatformFilter: (s: string) => void,
  dateFrom: string,
  setDateFrom: (s: string) => void,
  dateTo: string,
  setDateTo: (s: string) => void,
  brandFilter: string,
  setBrandFilter: (s: string) => void,
  brandKits: any[]
}) {
  const handleCopyForAI = (report: any) => {
    try {
      const content = `
ID: ${report.id}
Platform: ${report.platform}
Type: ${report.type || 'N/A'}
Leírás/Panasz: ${report.description || report.errorDescription || 'N/A'}

--- AI DIAGNÓZIS ÉS ELEMZÉS ---
${report.aiDiagnosis || 'Nincs AI diagnózis adat.'}

--- KONTEXTUS ---
FormData (Bemenet):
${JSON.stringify(report.formData || {}, null, 2)}

AI Output (Eredmény):
${(typeof report.content === 'string' ? report.content : '').replace(/<[^>]*>/g, '') || 'Nincs szöveg'}
${report.image ? `Image URL: ${report.image}` : ''}
${report.slides ? `Slides length: ${report.slides.length}` : ''}

Kutatási anyag:
${report.researchContent || 'N/A'}
      `.trim();
      navigator.clipboard.writeText(content);
      toast.success("Részletek másolva az AI-nak!");
    } catch (err) {
      toast.error("Hiba a másolás során.");
    }
  };

  // Automatizált lezárás logika az AI queue (fixedBugs.json) alapján
  useEffect(() => {
    const autoResolveBugs = async () => {
      if (!bugReports || bugReports.length === 0) return;
      
      const bugsToUpdate = bugReports.filter(
        (b) => fixedBugsList.includes(b.id) && b.status !== 'fixed'
      );

      const bugsToReopen = bugReports.filter(
        (b) => !fixedBugsList.includes(b.id) && b.status === 'fixed'
      );

      if (bugsToUpdate.length > 0) {
        console.log("Auto-resolvig AI fixed bugs:", bugsToUpdate.map(b => b.id));
        for (const bug of bugsToUpdate) {
          try {
            await updateDoc(doc(db, 'bugReports', bug.id), {
              status: 'fixed',
              developerNotes: 'AI Asszisztens által automatikusan javítva a frissített kódbázis alapján.',
              resolvedAt: new Date().toISOString()
            });
            toast.success(`Hiba automatikusan lezárva: ${bug.id}`);
          } catch (error) {
            console.error('Hiba az automatikus lezárásnál:', error);
          }
        }
      }

      if (bugsToReopen.length > 0) {
        console.log("Auto-reopening bugs not in fixedBugs.json:", bugsToReopen.map(b => b.id));
        for (const bug of bugsToReopen) {
          try {
            await updateDoc(doc(db, 'bugReports', bug.id), {
              status: 'open',
              developerNotes: 'Az AI Asszisztens újra megnyitotta a hibát.',
              resolvedAt: null
            });
            toast.success(`Hiba automatikusan újranyitva: ${bug.id}`);
          } catch (error) {
            console.error('Hiba az automatikus újranyitásnál:', error);
          }
        }
      }
    };

    autoResolveBugs();
  }, [bugReports]);

  const filteredBugs = bugReports.filter(report => {
    const desc = report.description || report.errorDescription || '';
    const matchesSearch = 
      report.userEmail?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      desc?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (typeof report.content === 'string' ? report.content : '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const rawStatus = report.status || 'open';
    const isFixed = rawStatus === 'fixed';
    const effectiveStatus = isFixed ? 'fixed' : 'open';
    const matchesStatus = statusFilter === 'all' || effectiveStatus === statusFilter;
    const matchesPlatform = platformFilter === 'all' || report.platform === platformFilter;
    const matchesBrand = brandFilter === 'all' || report.brandKitId === brandFilter;
    
    let matchesDate = true;
    if (dateFrom || dateTo) {
      const reportDateRaw = report.createdAt;
      let reportDate: Date | null = null;
      
      if (reportDateRaw) {
        if (typeof reportDateRaw === 'string') {
          reportDate = parseISO(reportDateRaw);
        } else if (reportDateRaw.toDate && typeof reportDateRaw.toDate === 'function') {
          reportDate = reportDateRaw.toDate();
        } else {
          reportDate = new Date(reportDateRaw);
        }
      }

      if (reportDate && !isNaN(reportDate.getTime())) {
        const start = dateFrom ? startOfDay(parseISO(dateFrom)) : new Date(0);
        const end = dateTo ? endOfDay(parseISO(dateTo)) : new Date(8640000000000000);
        matchesDate = isWithinInterval(reportDate, { start, end });
      } else {
        matchesDate = !dateFrom && !dateTo;
      }
    }
    
    return matchesSearch && matchesStatus && matchesPlatform && matchesDate && matchesBrand;
  });

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border p-6 rounded-[32px] shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">Összes hiba</p>
          <p className="text-3xl font-black text-foreground">{bugReports.length}</p>
        </div>
        <div className="bg-orange-500/5 border border-orange-500/10 p-6 rounded-[32px] shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-orange-600 dark:text-orange-400 mb-2">Nyitott</p>
          <p className="text-3xl font-black text-orange-600 dark:text-orange-400">
            {bugReports.filter(b => (b.status || 'open') !== 'fixed').length}
          </p>
        </div>
        <div className="bg-green-500/5 border border-green-500/10 p-6 rounded-[32px] shadow-sm">
          <p className="text-[10px] font-black uppercase tracking-widest text-green-600 dark:text-green-400 mb-2">Javított</p>
          <p className="text-3xl font-black text-green-600 dark:text-green-400">
            {bugReports.filter(b => b.status === 'fixed').length}
          </p>
        </div>
      </div>

      {/* Search Bar - Matching Posts style */}
      <div className="bg-[#0F2E48]/5 dark:bg-white/5 border border-[#0F2E48]/10 dark:border-white/10 p-4 rounded-3xl backdrop-blur-md">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input 
            type="text"
            placeholder="Keresés tartalom vagy email alapján..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/50 dark:bg-black/20 border border-border/50 rounded-2xl pl-12 pr-4 h-14 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
          />
        </div>
      </div>

      {/* Filters Bar - Matching Posts style */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[140px] flex-1">
          <Select value={brandFilter} onValueChange={setBrandFilter}>
            <SelectTrigger className="h-14 bg-[#0F2E48]/5 dark:bg-white/5 border-[#0F2E48]/10 dark:border-white/10 rounded-2xl pl-4 pr-10 font-bold text-[10px] uppercase tracking-widest text-foreground hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-colors shadow-sm">
              <div className="flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-muted-foreground" />
                <SelectValue placeholder="Márka" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-border bg-background/98 backdrop-blur-xl shadow-2xl">
              <SelectItem value="all">Összes márka</SelectItem>
              {brandKits.map(kit => (
                <SelectItem key={kit.id} value={kit.id}>
                  {kit.name} {kit.userEmail ? `(${kit.userEmail})` : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="relative min-w-[140px] flex-1">
          <Select value={platformFilter} onValueChange={setPlatformFilter}>
            <SelectTrigger className="h-14 bg-[#0F2E48]/5 dark:bg-white/5 border-[#0F2E48]/10 dark:border-white/10 rounded-2xl pl-4 pr-10 font-bold text-[10px] uppercase tracking-widest text-foreground hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-colors shadow-sm">
              <div className="flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                <SelectValue placeholder="Platform" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-border bg-background/98 backdrop-blur-xl shadow-2xl">
              <SelectItem value="all">Összes platform</SelectItem>
              <SelectItem value="facebook">Facebook</SelectItem>
              <SelectItem value="instagram">Instagram</SelectItem>
              <SelectItem value="linkedin">LinkedIn</SelectItem>
              <SelectItem value="wordpress">WordPress</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="relative min-w-[140px] flex-1">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-14 bg-[#0F2E48]/5 dark:bg-white/5 border-[#0F2E48]/10 dark:border-white/10 rounded-2xl pl-4 pr-10 font-bold text-[10px] uppercase tracking-widest text-foreground hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-colors shadow-sm">
              <div className="flex items-center gap-2">
                <HistoryIcon className="w-3.5 h-3.5 text-muted-foreground" />
                <SelectValue placeholder="Státusz" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-border bg-background/98 backdrop-blur-xl shadow-2xl">
              <SelectItem value="all">Összes állapot</SelectItem>
              <SelectItem value="open">Nyitott</SelectItem>
              <SelectItem value="fixed">Javított</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Popover>
          <PopoverTrigger
            className={cn(
              "flex items-center gap-2 px-4 py-2 bg-[#0F2E48]/5 dark:bg-white/5 border border-[#0F2E48]/10 dark:border-white/10 rounded-2xl h-14 col-span-2 lg:flex-1 lg:min-w-[280px] shadow-sm cursor-pointer group hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-colors text-left",
              (!dateFrom && !dateTo) && "text-muted-foreground"
            )}
          >
            <Calendar className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-[10px] font-black uppercase tracking-widest text-foreground truncate">
                {dateFrom ? format(parseISO(dateFrom), "yyyy. MM. dd.", { locale: hu }) : "Dátumtól"}
              </span>
              <span className="text-muted-foreground/30 shrink-0 font-bold">—</span>
              <span className="text-[10px] font-black uppercase tracking-widest text-foreground truncate">
                {dateTo ? format(parseISO(dateTo), "yyyy. MM. dd.", { locale: hu }) : "Dátumig"}
              </span>
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 rounded-2xl border-border bg-background/98 backdrop-blur-xl shadow-2xl" align="end">
            <CalendarUI
              initialFocus
              mode="range"
              defaultMonth={dateFrom ? parseISO(dateFrom) : new Date()}
              selected={{
                from: dateFrom ? parseISO(dateFrom) : undefined,
                to: dateTo ? parseISO(dateTo) : undefined,
              }}
              onSelect={(range: DateRange | undefined) => {
                if (range?.from) {
                  setDateFrom(format(range.from, "yyyy-MM-dd"));
                } else {
                  setDateFrom("");
                }
                if (range?.to) {
                  setDateTo(format(range.to, "yyyy-MM-dd"));
                } else {
                  setDateTo("");
                }
              }}
              numberOfMonths={1}
              locale={hu}
              className="rounded-2xl"
            />
          </PopoverContent>
        </Popover>

        {(searchQuery || platformFilter !== 'all' || statusFilter !== 'all' || brandFilter !== 'all' || dateFrom || dateTo) && (
          <button
            onClick={() => {
              setSearchQuery("");
              setPlatformFilter("all");
              setStatusFilter("all");
              setBrandFilter("all");
              setDateFrom("");
              setDateTo("");
            }}
            className="h-14 px-6 rounded-2xl bg-primary/10 text-primary font-black text-[10px] uppercase tracking-widest hover:bg-primary/20 transition-all border border-primary/20"
          >
            Törlés
          </button>
        )}
        
        {/* Magic AI Button */}
        <button
          onClick={async () => {
            const openBugs = bugReports.filter(b => (b.status || 'open') !== 'fixed');
            if (openBugs.length === 0) {
              toast.success("Nincsenek nyitott hibák! Minden tiszta! 🎉", { icon: "✨" });
              return;
            }
            const bugListStr = openBugs.map(report => {
                const diagnosis = report.aiDiagnosis || "";
                const devCommandMatch = diagnosis.match(/--- AI DEVELOPER COMMAND ---\n([\s\S]*)$/);
                const devCommand = devCommandMatch ? devCommandMatch[1].trim() : null;

                return `ID: ${report.id}
Platform: ${report.platform}
Type: ${report.type || 'N/A'}
Leírás/Panasz: ${report.description || report.errorDescription || 'N/A'}

${devCommand ? `AI DEVELOPER COMMAND:
${devCommand}` : `AI Diagnózis: 
${diagnosis || 'N/A'}`}

FormData (Bemenet):
${JSON.stringify(report.formData || {}, null, 2)}

AI Output (Eredmény):
${(typeof report.content === 'string' ? report.content : '').replace(/<[^>]*>/g, '') || 'Nincs szöveg'}
---`;
            }).join('\n\n');
            const prompt = `Kérlek, vizsgáld meg és javítsd a következő nyitott hibákat.

MUNKASTRATÉGIA A STÁTUSZ FRISSÍTÉSÉHEZ:
Mivel te (az AI) csak a kódbázishoz férsz hozzá, ne próbálj meg Firestore DB szkripteket futtatni vagy a security rules-t frissen manipulálni a jegyek lezárásához.
Helyette:
1. Javítsd a hibákat a megfelelő .ts / .tsx forrásfájlok módosításával!
2. Amikor elkészültél, nyisd meg a \`/src/constants/fixedBugs.json\` fájlt!
3. Add hozzá a most javított hibák ID-ját a JSON tömbhöz (pl: ["hibaid1", "hibaid2"])!
Az alkalmazás automatikusan szinkronizálja ezt és lezárja a jegyeket az adatbázisban is.

Itt a nyitott hibák listája:

${bugListStr}
`;
            
            try {
              await navigator.clipboard.writeText(prompt);
              toast.success("✅ Kimásolva! Illeszd be az AI chatbe és küldd el!", { duration: 5000 });
              
              // Zárjuk le a hibákat automatikusan
              for (const b of openBugs) {
                await updateDoc(doc(db, 'bugReports', b.id), {
                  status: 'fixed',
                  developerNotes: 'AI Asszisztensnek másolva azonnali javításra.'
                });
              }
              toast.success("Hibák státusza 'javításra került'-re frissítve!");
            } catch (err) {
              console.error("Vágólap hiba:", err);
              // Fallback ha a böngésző tiltólistán tartja az iframe vágólapot
              const textarea = document.createElement('textarea');
              textarea.value = prompt;
              document.body.appendChild(textarea);
              textarea.select();
              try {
                document.execCommand('copy');
                toast.success("✅ Kimásolva (másodlagos módszerrel)!");
                
                // Zárjuk le a hibákat automatikusan a fallback ágban is
                for (const b of openBugs) {
                  await updateDoc(doc(db, 'bugReports', b.id), {
                    status: 'fixed',
                    developerNotes: 'AI Asszisztensnek másolva azonnali javításra.'
                  });
                }
                toast.success("Hibák státusza 'javításra került'-re frissítve!");
              } catch (fallbackErr) {
                toast.error("Nem sikerült másolni. Kérlek nyisd meg az alkalmazást új lapon!");
              }
              document.body.removeChild(textarea);
            }
          }}
          className="h-14 px-6 rounded-2xl bg-indigo-500 text-white font-black text-[10px] uppercase tracking-widest hover:bg-indigo-600 transition-all border border-indigo-600 shadow-[0_0_15px_rgba(99,102,241,0.5)] flex items-center gap-2 group"
        >
          <span className="text-sm group-hover:animate-bounce">🤖</span> AI Fejlesztőnek
        </button>
      </div>

      <div className="flex items-center justify-between px-2 mb-4">
        <div className="flex items-center gap-2 text-muted-foreground">
          <AlertCircle className="w-4 h-4" />
          <span className="text-[10px] font-black uppercase tracking-widest">
            Találatok: <span className="text-foreground">{filteredBugs.length}</span> db
          </span>
        </div>
      </div>

      <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/30 border-b border-border">
              <tr>
                <th className="px-6 py-4 font-black uppercase tracking-[0.2em] text-[10px] opacity-60">Felhasználó</th>
                <th className="px-6 py-4 font-black uppercase tracking-[0.2em] text-[10px] opacity-60">Státusz</th>
                <th className="px-6 py-4 font-black uppercase tracking-[0.2em] text-[10px] opacity-60">Platform</th>
                <th className="px-6 py-4 font-black uppercase tracking-[0.2em] text-[10px] opacity-60">Leírás</th>
                <th className="px-6 py-4 font-black uppercase tracking-[0.2em] text-[10px] opacity-60">Eredeti Tartalom</th>
                <th className="px-6 py-4 font-black uppercase tracking-[0.2em] text-[10px] opacity-60">Dátum</th>
                <th className="px-6 py-4 font-black uppercase tracking-[0.2em] text-[10px] opacity-60 text-right">Műveletek</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {filteredBugs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground italic">
                    Nincsenek a szűrésnek megfelelő hibák.
                  </td>
                </tr>
              ) : (
                filteredBugs.map(report => (
                  <tr key={report.id} className="hover:bg-muted/10 transition-colors group">
                    <td className="px-6 py-6">
                      <p className="font-bold text-foreground">{report.userEmail}</p>
                      <p className="text-[10px] text-muted-foreground font-mono mt-0.5 opacity-60 group-hover:opacity-100 transition-opacity">{report.userId}</p>
                    </td>
                    <td className="px-6 py-6">
                      <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest inline-flex items-center ${
                        report.status === 'fixed' ? 'bg-green-500/10 text-green-600 dark:text-green-400' :
                        'bg-orange-500/10 text-orange-600 dark:text-orange-400'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full mr-2 ${
                           report.status === 'fixed' ? 'bg-green-500' :
                           'bg-orange-500'
                        }`} />
                        {report.status === 'fixed' ? 'Javított' : 'Nyitott'}
                      </span>
                    </td>
                    <td className="px-6 py-6">
                      <p className="font-bold text-foreground capitalize">{report.platform}</p>
                      {report.type && (
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold opacity-60">
                          {report.type}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-6">
                      <p className="text-sm line-clamp-2 max-w-[250px] leading-relaxed">{report.description || report.errorDescription}</p>
                      {report.aiDiagnosis && (
                        <div className="mt-2 flex flex-col gap-2">
                           <div className="p-2 bg-indigo-500/5 border border-indigo-500/10 rounded-xl text-[10px] leading-relaxed italic text-indigo-600/80">
                              AI Diagnosztizálva
                           </div>
                           <button
                              onClick={() => {
                                const id = report.id;
                                const diagnosis = report.aiDiagnosis || "";
                                const devCommandMatch = diagnosis.match(/--- AI DEVELOPER COMMAND ---\n([\s\S]*)$/);
                                const devCommand = devCommandMatch ? devCommandMatch[1].trim() : "Fix this issue.";
                                
                                const fullPrompt = `[AI DEVELOPER TASK]
Bug ID: ${id}
Diagnosis: ${diagnosis.split('--- AI DEVELOPER COMMAND ---')[0].trim()}

INSTRUCTION:
${devCommand}

Rendszerszabály: Miután javítottad a hibát a kódban, add hozzá a "${id}" azonosítót a /src/constants/fixedBugs.json fájlhoz!`;
                                
                                navigator.clipboard.writeText(fullPrompt);
                                toast.success("AI Fejlesztő parancs kimásolva!", { icon: "🤖" });
                              }}
                              className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-md shadow-indigo-500/20 w-fit"
                           >
                              <Sparkles className="w-3 h-3" />
                              Parancs másolása
                           </button>
                        </div>
                      )}
                      {report.developerNotes && (
                        <div className="mt-3 p-3 bg-primary/5 border border-primary/10 rounded-2xl text-[10px] leading-relaxed">
                          <span className="font-black uppercase tracking-widest text-primary block mb-1">Dev Megjegyzés</span>
                          <span className="opacity-70">{report.developerNotes}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-6">
                      <div className="space-y-3">
                        {report.content && (
                          <div className="bg-muted/50 p-3 rounded-2xl text-[10px] max-w-[250px] max-h-[80px] overflow-y-auto whitespace-pre-wrap leading-relaxed opacity-80">
                            {(typeof report.content === 'string' ? report.content : '').replace(/<[^>]*>/g, '')}
                          </div>
                        )}
                        <div className="flex flex-wrap gap-2">
                          {report.image && (
                            <div className="w-16 h-16 rounded-xl overflow-hidden border border-border shadow-sm shrink-0">
                              <img 
                                src={report.image} 
                                alt="Hiba kép" 
                                className="w-full h-full object-cover" 
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          )}
                          {report.slides && report.slides.length > 0 && report.slides.slice(0, 3).map((s: any, i: number) => s.image && (
                            <div key={i} className="w-12 h-12 rounded-xl overflow-hidden border border-border shadow-sm shrink-0">
                              <img src={s.image} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6 text-[10px] font-bold text-muted-foreground tabular-nums">
                      {report.createdAt ? (() => {
                        const date = typeof report.createdAt === 'string' ? new Date(report.createdAt) : (report.createdAt.toDate ? report.createdAt.toDate() : new Date(report.createdAt));
                        return isNaN(date.getTime()) ? 'N/A' : format(date, 'yyyy. MM. dd. HH:mm');
                      })() : 'N/A'}
                    </td>
                    <td className="px-6 py-6">
                      <div className="flex flex-col gap-2 items-end justify-center">
                        <button 
                          onClick={() => handleCopyForAI(report)}
                          className="w-full justify-center inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 text-indigo-500 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-500/20 transition-all border border-indigo-500/20 group/btn shadow-sm"
                          title="Összes háttéradat másolása az AI fejlesztőnek"
                        >
                          <Copy className="w-3.5 h-3.5 transition-transform group-hover/btn:scale-110" />
                          AI-nak
                        </button>
                        <button 
                          onClick={() => onViewPost(report)}
                          className="w-full justify-center inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl text-xs font-black uppercase tracking-widest hover:bg-primary/20 transition-all border border-primary/20 group/btn shadow-sm"
                        >
                          <Eye className="w-3.5 h-3.5 transition-transform group-hover/btn:scale-110" />
                          Megtekintés
                        </button>
                        {report.status !== 'fixed' && (
                          <button 
                            onClick={async () => {
                              try {
                                console.log('Javítás elindítva, reportId:', report.id);
                                const reportRef = doc(db, 'bugReports', report.id);
                                
                                // We only update status, developerNotes, and resolvedAt per firestore rules
                                await updateDoc(reportRef, {
                                  status: 'fixed',
                                  developerNotes: 'Rendszeradminisztrátor által javítva és lezárva.',
                                  resolvedAt: new Date().toISOString()
                                });
                                
                                toast.success('Hiba sikeresen lezárva!');
                                
                                // Small timeout before reload to allow toast to show
                                setTimeout(() => {
                                  window.location.reload();
                                }, 1000);
                              } catch (error) {
                                console.error("Error fixing bug:", error);
                                toast.error('Hiba történt a lezáráskor. Részletek a konzolban.');
                              }
                            }}
                            className="w-full justify-center inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 text-green-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-500/20 transition-all border border-green-500/20 shadow-sm"
                          >
                            Lezárás
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
