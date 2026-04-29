import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Settings, Shield, X, Mail, Trash2, Loader2 } from 'lucide-react';
import { auth, db } from '../firebase/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';

interface TeamMember {
  id: string;
  email: string;
  role: string;
  status: 'pending' | 'active';
  createdAt: any;
}

export default function WorkspacesPage() {
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');
  const [isInviting, setIsInviting] = useState(false);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const currentUser = auth.currentUser;

  useEffect(() => {
    if (currentUser) {
      fetchTeamMembers();
    }
  }, [currentUser]);

  const fetchTeamMembers = async () => {
    if (!currentUser) return;
    try {
      const membersRef = collection(db, 'users', currentUser.uid, 'teamMembers');
      const snapshot = await getDocs(membersRef);
      const members = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TeamMember[];
      setTeamMembers(members);
    } catch (error) {
      console.error("Error fetching team members:", error);
      toast.error("Hiba történt a csapattagok betöltésekor.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!inviteEmail) {
      toast.error('Kérlek add meg az e-mail címet!');
      return;
    }

    setIsInviting(true);
    try {
      // Check if already invited
      if (teamMembers.some(m => m.email === inviteEmail)) {
        toast.error('Ez a felhasználó már meg van hívva!');
        setIsInviting(false);
        return;
      }

      await addDoc(collection(db, 'users', currentUser.uid, 'teamMembers'), {
        email: inviteEmail,
        role: inviteRole,
        status: 'pending',
        createdAt: serverTimestamp()
      });

      // Send the actual email via backend
      try {
        const idToken = await currentUser.getIdToken();
        const response = await fetch('/api/send-invite', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${idToken}`
          },
          body: JSON.stringify({
            email: inviteEmail,
            role: inviteRole,
            inviterEmail: currentUser.email
          })
        });
        
        const data = await response.json();
        if (data.previewUrl) {
          console.log("Email Preview URL (Test Mode):", data.previewUrl);
          toast.success('Meghívó elküldve! (Teszt link a konzolban)');
        } else {
          toast.success('Meghívó sikeresen elküldve!');
        }
      } catch (emailError) {
        console.error("Failed to send email:", emailError);
        toast.error('A meghívó mentve, de az e-mail küldése sikertelen.');
      }

      setInviteEmail('');
      setIsInviteModalOpen(false);
      fetchTeamMembers();
    } catch (error) {
      console.error("Error inviting member:", error);
      toast.error('Hiba történt a meghívás során.');
    } finally {
      setIsInviting(false);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!currentUser) return;
    if (!window.confirm('Biztosan el akarod távolítani ezt a tagot?')) return;

    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'teamMembers', memberId));
      toast.success('Tag sikeresen eltávolítva!');
      fetchTeamMembers();
    } catch (error) {
      console.error("Error removing member:", error);
      toast.error('Hiba történt a tag eltávolításakor.');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 h-full flex flex-col">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 mt-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="space-y-4">
          <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] text-primary opacity-60">
            <div className="w-12 h-[2px] bg-primary rounded-full" />
            Team
          </div>
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
            Csapat és<br />
            <span className="text-primary">Jogkörök</span>
          </h1>
          <p className="text-base font-medium max-w-xl leading-relaxed opacity-70 mt-4">
            Hívd meg kollégáidat és kezeld a jogosultságokat a hatékony közös munkához a SmartPhases Stúdióban.
          </p>
        </div>
        <button 
          onClick={() => setIsInviteModalOpen(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-primary/20 flex items-center gap-2 self-start lg:self-end"
        >
          <UserPlus className="w-4 h-4" />
          Tag Meghívása
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card border border-white/5 rounded-[40px] p-8 shadow-2xl relative overflow-hidden group h-full">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <h2 className="text-2xl font-black text-foreground mb-8 flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner">
                <Users className="w-6 h-6 text-primary" />
              </div>
              Csapattagok
            </h2>
            
            <div className="space-y-4 relative z-10">
              {/* Current User */}
              <div className="flex items-center justify-between p-6 bg-white/5 dark:bg-[#0F2E48]/20 backdrop-blur-xl rounded-[32px] border border-white/10 shadow-xl">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-gradient-to-br from-primary to-primary-foreground rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg">
                    {currentUser?.email?.substring(0, 2).toUpperCase() || 'TE'}
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-lg tracking-tight">Saját Fiók</h3>
                    <p className="text-sm text-muted-foreground font-medium">{currentUser?.email || 'Nincs bejelentkezve'}</p>
                  </div>
                </div>
                <span className="px-5 py-2.5 bg-primary/20 text-primary text-xs font-black uppercase tracking-widest rounded-xl flex items-center gap-2 border border-primary/20 shadow-inner">
                  <Shield className="w-3.5 h-3.5" />
                  Tulajdonos
                </span>
              </div>

              {/* Invited Members */}
              {isLoading ? (
                <div className="text-center py-12">
                  <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-4" />
                  <p className="text-muted-foreground text-sm font-medium">Betöltés...</p>
                </div>
              ) : teamMembers.length > 0 ? (
                teamMembers.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-6 bg-white/5 dark:bg-[#0F2E48]/20 backdrop-blur-xl rounded-[32px] border border-white/5 shadow-lg group/member transition-all hover:bg-white/10 dark:hover:bg-white/5">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-muted/50 rounded-2xl flex items-center justify-center text-muted-foreground font-black text-xl shadow-inner group-hover/member:bg-primary/20 group-hover/member:text-primary transition-all duration-500">
                        {member.email.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground text-lg tracking-tight">{member.email}</h3>
                        <div className="flex items-center gap-3">
                          <p className="text-xs text-muted-foreground font-black uppercase tracking-widest">
                            {member.role === 'admin' ? 'Adminisztrátor' : member.role === 'editor' ? 'Szerkesztő' : 'Jóváhagyó'}
                          </p>
                          <span className={`w-1.5 h-1.5 rounded-full ${member.status === 'pending' ? 'bg-amber-500' : 'bg-green-500'}`} />
                          <p className={`text-xs font-bold ${member.status === 'pending' ? 'text-amber-500/80' : 'text-green-500/80'}`}>
                            {member.status === 'pending' ? 'Meghívó elküldve' : 'Aktív'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover/member:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleRemoveMember(member.id)}
                        className="p-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-2xl transition-all"
                        title="Tag eltávolítása"
                      >
                        <Trash2 className="w-5 h-5 text-destructive" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-[32px] bg-white/5">
                  <p className="text-muted-foreground text-sm font-medium italic">Még nincsenek meghívott csapattagok.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card border border-white/5 rounded-[40px] p-8 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <h2 className="text-2xl font-black text-foreground mb-8 flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner">
                <Settings className="w-6 h-6 text-primary" />
              </div>
              Jogosultságok
            </h2>
            <div className="space-y-4 relative z-10">
              <div className="p-6 bg-white/5 dark:bg-[#0F2E48]/20 backdrop-blur-xl rounded-[32px] border border-white/5 group/role hover:border-primary/20 transition-all">
                <h3 className="font-bold text-foreground mb-2 text-lg tracking-tight group-hover/role:text-primary transition-colors">Adminisztrátor</h3>
                <p className="text-sm text-muted-foreground font-medium leading-relaxed">Teljes hozzáférés a munkaterülethez, számlázáshoz és tagok kezeléséhez.</p>
              </div>
              <div className="p-6 bg-white/5 dark:bg-[#0F2E48]/20 backdrop-blur-xl rounded-[32px] border border-white/5 group/role hover:border-primary/20 transition-all">
                <h3 className="font-bold text-foreground mb-2 text-lg tracking-tight group-hover/role:text-primary transition-colors">Szerkesztő</h3>
                <p className="text-sm text-muted-foreground font-medium leading-relaxed">Tartalmak létrehozása, szerkesztése és posztolása. Nincs hozzáférés a beállításokhoz.</p>
              </div>
              <div className="p-6 bg-white/5 dark:bg-#0F2E48/20 backdrop-blur-xl rounded-[32px] border border-white/5 group/role hover:border-primary/20 transition-all">
                <h3 className="font-bold text-foreground mb-2 text-lg tracking-tight group-hover/role:text-primary transition-colors">Jóváhagyó</h3>
                <p className="text-sm text-muted-foreground font-medium leading-relaxed">Csak a generált tartalmak megtekintése és jóváhagyása/elutasítása.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 bg-[#0F2E48]/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card border border-white/10 rounded-[40px] shadow-2xl w-full max-w-md overflow-hidden relative"
          >
            <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5 dark:bg-[#0F2E48]/20 backdrop-blur-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner">
                  <UserPlus className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-foreground tracking-tight">Tag meghívása</h2>
                  <p className="text-xs text-muted-foreground font-medium">Bővítsd a csapatodat</p>
                </div>
              </div>
              <button 
                onClick={() => setIsInviteModalOpen(false)}
                className="p-3 hover:bg-white/10 rounded-2xl transition-all"
              >
                <X className="w-6 h-6 text-muted-foreground" />
              </button>
            </div>
            
            <form onSubmit={handleInvite} className="p-8 space-y-8">
              <div className="space-y-3">
                <label className="text-xs font-black text-muted-foreground uppercase tracking-widest pl-2">E-mail cím</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-xl group-focus-within:bg-primary/10 transition-all">
                    <Mail className="w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-all" />
                  </div>
                  <input 
                    type="email" 
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="kolléga@cegnev.hu"
                    className="w-full bg-[#0F2E48]/5 dark:bg-white/5 border border-white/10 rounded-2xl pl-16 pr-6 py-4 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary/50 transition-all shadow-inner"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-black text-muted-foreground uppercase tracking-widest pl-2">Szerepkör</label>
                <div className="relative">
                  <Select
                    value={inviteRole}
                    onValueChange={(val) => setInviteRole(val)}
                  >
                    <SelectTrigger className="w-full bg-[#0F2E48]/5 dark:bg-white/5 border border-white/10 rounded-2xl px-6 h-14 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary/50 transition-all shadow-inner border-none outline-none">
                      <SelectValue placeholder="Válassz szerepkört" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Adminisztrátor</SelectItem>
                      <SelectItem value="editor">Szerkesztő</SelectItem>
                      <SelectItem value="viewer">Jóváhagyó</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="flex-1 h-14 rounded-2xl font-black text-sm uppercase tracking-widest border-white/10 hover:bg-white/5 transition-all"
                >
                  Mégse
                </Button>
                <Button 
                  type="submit"
                  disabled={isInviting || !inviteEmail}
                  className="flex-1 h-14 bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-xl shadow-primary/20 disabled:scale-100 flex items-center justify-center gap-3 active:scale-95"
                >
                  {isInviting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" strokeWidth={3} />
                      Meghívás
                    </>
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
