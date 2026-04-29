import React, { useState, useEffect } from 'react';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  setDoc,
  Timestamp,
  writeBatch
} from 'firebase/firestore';
import { getApps } from 'firebase/app';
import { 
  Database, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Terminal,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'error' | 'warning';
}

export const MigrationTab: React.FC = () => {
  const [sourceIdInput, setSourceIdInput] = useState('smartphases');
  const [targetIdInput, setTargetIdInput] = useState('ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917');
  const [status, setStatus] = useState<'idle' | 'running' | 'completed' | 'error'>('idle');
  const [progress, setProgress] = useState<LogEntry[]>([]);
  const [showConfirm, setShowConfirm] = useState(false);

  const log = (message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') => {
    const entry: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      message,
      type
    };
    setProgress(prev => [entry, ...prev].slice(0, 500));
  };

  const startMigration = async () => {
    setStatus('running');
    setProgress([]);
    setShowConfirm(false);
    
    try {
      const app = getApps()[0];
      log(`Munkamenet indítva:\n FORRÁS: ${sourceIdInput}\n CÉL: ${targetIdInput}`, 'info');
      log(`App ID: ${app.options.appId}`, 'info');

      const sourceDb = getFirestore(app, sourceIdInput);
      const targetDb = getFirestore(app, targetIdInput);
      
      const collectionsToMigrate = [
        'users', 
        'bugReports', 
        'tickets', 
        'system_intelligence', 
        'auditLogs', 
        'assets', 
        'settings', 
        'rateLimits',
        'social_accounts',
        'generated_content',
        'brand_kits'
      ];
      
      for (const collName of collectionsToMigrate) {
        log(`--- Fő gyűjtemény indítása: ${collName} ---`, 'warning');
        await migrateRecursive(sourceDb, targetDb, collName);
      }
      
      setStatus('completed');
      log('Gratulálunk! Az adatbázis migráció sikeresen befejeződött.', 'success');
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      log(`KRITIKUS HIBA: ${err.message}`, 'error');
    }
  };

  const startServerSideMigration = async () => {
    setStatus('running');
    setProgress([]);
    setShowConfirm(false);
    log(`Munkamenet indítva (SZERVER OLDALI)...`, 'warning');
    
    try {
      const response = await fetch('/api/dev/migrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceDbId: sourceIdInput,
          targetDbId: targetIdInput
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        log(`SZERVER OLDALI MIGRÁCIÓ SIKERES!`, 'success');
        log(`Összesen átmásolva: ${result.totalMigrated} dokumentum.`, 'success');
        setStatus('completed');
      } else {
        throw new Error(result.error);
      }
    } catch (err: any) {
      console.error(err);
      setStatus('error');
      log(`SZERVER HIBA: ${err.message}`, 'error');
    }
  };

  const migrateRecursive = async (sourceDb: any, targetDb: any, path: string) => {
    try {
      const snap = await getDocs(collection(sourceDb, path));
      log(`[${path}] Találva: ${snap.size} dokumentum.`, 'info');

      for (const docSnap of snap.docs) {
        const data = docSnap.data();
        
        try {
          await setDoc(doc(targetDb, path, docSnap.id), data);
          log(`ÍRÁS SIKERES: (${docSnap.id})`, 'success');
          
          // Algyűjtemények felderítése
          if (path.includes('users') && !path.includes('/')) {
            const subPaths = [
              'brandKits', 
              'creditHistory', 
              'transactions', 
              'social_accounts',
              'facebook',
              'instagram',
              'linkedin',
              'wordpress',
              'tiktok',
              'threads'
            ];
            for (const sub of subPaths) {
               await migrateRecursive(sourceDb, targetDb, `${path}/${docSnap.id}/${sub}`);
            }
          }
        } catch (writeErr: any) {
          log(`HIBA ÍRÁSKOR (${docSnap.id}): ${writeErr.message}`, 'error');
        }
      }
    } catch (readErr: any) {
      if (!readErr.message.includes('not found')) {
        log(`HIBA OLVASÁSKOR [${path}]: ${readErr.message}`, 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-white/40 mb-2">Forrás Adatbázis ID</label>
          <input 
            type="text" 
            value={sourceIdInput}
            onChange={(e) => setSourceIdInput(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white font-mono text-sm focus:outline-none focus:border-orange-500/50 transition-colors"
          />
        </div>
        <div className="bg-white/5 border border-white/10 rounded-xl p-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-white/40 mb-2">Cél Adatbázis ID</label>
          <input 
            type="text" 
            value={targetIdInput}
            onChange={(e) => setTargetIdInput(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 text-white font-mono text-sm focus:outline-none focus:border-orange-500/50 transition-colors"
          />
        </div>
      </div>

      <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-6 relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-orange-500 font-bold mb-2 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Veszélyes Művelet
          </h3>
          <p className="text-white/70 text-sm leading-relaxed mb-6 max-w-2xl">
            Ez az eszköz lehetővé teszi adatok mozgatását különböző Firestore adatbázis példányok között. 
            A folyamat rekurzívan bejárja a kijelölt gyűjteményeket.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            {status === 'idle' ? (
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => setShowConfirm(true)}
                  className="bg-orange-600 hover:bg-orange-500 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-lg shadow-orange-500/20 flex items-center gap-2 group"
                >
                  KLIENS MIGRÁCIÓ
                  <Play className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={startServerSideMigration}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-8 py-3 rounded-xl transition-all shadow-lg shadow-indigo-500/20 flex items-center gap-2 group"
                >
                  SZERVER MIGRÁCIÓ
                  <Terminal className="w-4 h-4 group-hover:scale-110 transition-transform" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 bg-black/20 px-6 py-3 rounded-xl border border-white/10">
                <RefreshCw className={`w-5 h-5 text-orange-500 ${status === 'running' ? 'animate-spin' : ''}`} />
                <span className="font-bold text-orange-500 uppercase tracking-widest text-sm">
                  {status === 'running' ? 'Folyamatban...' : status === 'completed' ? 'Kész' : 'Hiba történt'}
                </span>
                <span className="text-white/40 text-xs ml-4">
                  {progress.length} esemény feldolgozva
                </span>
              </div>
            )}
            
            {status !== 'running' && progress.length > 0 && (
              <button
                onClick={() => { setStatus('idle'); setProgress([]); }}
                className="text-white/40 hover:text-white text-sm transition-colors"
              >
                Napló törlése
              </button>
            )}
          </div>
        </div>
        
        <div className="absolute right-0 top-0 bottom-0 w-64 bg-orange-500/5 [mask-image:linear-gradient(to_left,white,transparent)] pointer-events-none">
           <Database className="w-64 h-64 absolute -right-12 -bottom-12 opacity-10 rotate-12" />
        </div>
      </div>

      <div className="bg-black/40 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-xl">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-black/20">
          <div className="flex items-center gap-3">
            <Terminal className="w-5 h-5 text-orange-500" />
            <h3 className="font-bold uppercase tracking-widest text-xs text-white/60">Rendszernapló</h3>
          </div>
        </div>
        
        <div className="h-[400px] overflow-y-auto p-4 font-mono text-xs space-y-1 custom-scrollbar">
          <AnimatePresence initial={false}>
            {progress.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center opacity-20 text-center">
                <Terminal className="w-12 h-12 mb-4" />
                <p>Kattintson az indításra a másolás megkezdéséhez.</p>
              </div>
            ) : (
              progress.map((log) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex items-start gap-4 p-2 rounded-lg ${
                    log.type === 'error' ? 'bg-red-500/10 text-red-400' :
                    log.type === 'success' ? 'bg-green-500/10 text-green-400' :
                    log.type === 'warning' ? 'bg-orange-500/10 text-orange-400' :
                    'text-white/50 hover:bg-white/5'
                  }`}
                >
                  <span className="text-[10px] text-white/20 whitespace-nowrap">[{log.timestamp}]</span>
                  <span className="break-all whitespace-pre-wrap">{log.message}</span>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowConfirm(false)} />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-[#0f1115] border border-white/10 rounded-3xl p-8 max-w-md w-full shadow-2xl"
          >
            <div className="w-16 h-16 bg-orange-500/20 rounded-2xl flex items-center justify-center mb-6 mx-auto">
              <AlertCircle className="w-8 h-8 text-orange-500" />
            </div>
            <h2 className="text-2xl font-bold text-center mb-2">Megerősítés</h2>
            <p className="text-white/60 text-center mb-8">
              Ez a folyamat átmásolja az adatokat forrásból a célba ({targetIdInput}). Kérlek ne zárd be a böngészőt folyamat közben!
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-6 py-4 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-bold transition-colors"
              >
                Mégse
              </button>
              <button
                onClick={startMigration}
                className="px-6 py-4 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold transition-all"
              >
                Indítás
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
