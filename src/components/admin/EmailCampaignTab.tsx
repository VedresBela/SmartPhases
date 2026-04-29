import React, { useState, useEffect } from 'react';
import { collection, getDocs, doc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth } from '../../firebase/firebase';
import { UserProfile } from '../../types';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import toast from 'react-hot-toast';
import { 
  Send, 
  Users, 
  Sparkles, 
  Save, 
  Mail, 
  Search, 
  CheckCircle2, 
  AlertCircle,
  ChevronRight,
  Type,
  Layout,
  UserPlus,
  Loader2
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

const DYNAMIC_FIELDS = [
  { key: '{{firstName}}', label: 'Keresztnév' },
  { key: '{{lastName}}', label: 'Vezetéknév' },
  { key: '{{email}}', label: 'E-mail cím' },
  { key: '{{credits}}', label: 'Kredit egyenleg' },
  { key: '{{role}}', label: 'Szerepkör' },
  { key: '{{status}}', label: 'Fiók állapota' },
  { key: '{{companyName}}', label: 'Cégnév' },
  { key: '{{lastLogin}}', label: 'Utolsó belépés' },
  { key: '{{createdAt}}', label: 'Regisztráció dátuma' },
  { key: '{{currentDate}}', label: 'Aktuális dátum' },
  { key: '{{currentYear}}', label: 'Aktuális év' },
  { key: '{{supportEmail}}', label: 'Ügyfélszolgálat e-mail' }
];

export function EmailCampaignTab({ users }: { users: UserProfile[] }) {
  const [segmentPrompt, setSegmentPrompt] = useState('');
  const [isSegmenting, setIsSegmenting] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  
  const [subject, setSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [tone, setTone] = useState('professzionális');
  
  const [logoBase64, setLogoBase64] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const logoRef = doc(db, 'assets', 'logo-white');
        const logoSnap = await getDoc(logoRef);
        if (logoSnap.exists()) {
          setLogoBase64(logoSnap.data().data);
        }
      } catch (error) {
        console.error("Error fetching logo:", error);
      }
    };
    fetchLogo();
  }, []);

  const handleSegment = async () => {
    if (!segmentPrompt.trim()) {
      toast.error("Kérlek adj meg egy szempontot a szegmentáláshoz!");
      return;
    }

    setIsSegmenting(true);
    try {
      const idToken = await auth.currentUser?.getIdToken();
      const response = await fetch('/api/admin/segment-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify({ prompt: segmentPrompt, users })
      });

      const data = await response.json();
      if (data.uids) {
        setSelectedUserIds(data.uids);
        toast.success(`${data.uids.length} felhasználó kiválasztva.`);
      } else {
        toast.error("Nem sikerült a szegmentálás.");
      }
    } catch (error) {
      console.error("Segmentation error:", error);
      toast.error("Hiba történt a szegmentálás során.");
    } finally {
      setIsSegmenting(false);
    }
  };

  const handleGenerateEmail = async () => {
    if (!aiPrompt.trim() && !emailBody.trim()) {
      toast.error("Kérlek adj meg egy vázlatot vagy kérést az AI-nak!");
      return;
    }

    setIsGenerating(true);
    try {
      const idToken = await auth.currentUser?.getIdToken();
      const response = await fetch('/api/admin/generate-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify({ prompt: aiPrompt, draft: emailBody, tone })
      });

      const data = await response.json();
      if (data.subject && data.body) {
        setSubject(data.subject);
        setEmailBody(data.body);
        toast.success("E-mail sikeresen generálva!");
      } else {
        toast.error("Nem sikerült az e-mail generálása.");
      }
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("Hiba történt a generálás során.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSendBulk = async () => {
    if (selectedUserIds.length === 0) {
      toast.error("Nincsenek kiválasztott címzettek!");
      return;
    }
    if (!subject.trim() || !emailBody.trim()) {
      toast.error("Kérlek töltsd ki a tárgyat és a tartalmat!");
      return;
    }

    setSending(true);
    try {
      const recipients = users
        .filter(u => selectedUserIds.includes(u.uid))
        .map(u => ({
          uid: u.uid,
          email: u.email,
          firstName: u.name.split(' ')[0],
          lastName: u.name.split(' ').slice(1).join(' '),
          credits: u.credits,
          role: u.role,
          status: u.status,
          companyName: u.company || 'Nincs megadva',
          createdAt: u.createdAt ? (typeof u.createdAt === 'object' && u.createdAt.toDate ? u.createdAt.toDate().toLocaleDateString('hu-HU') : new Date(u.createdAt).toLocaleDateString('hu-HU')) : 'Nincs adat',
          lastLogin: u.lastLogin ? (typeof u.lastLogin === 'object' && u.lastLogin.toDate ? u.lastLogin.toDate().toLocaleDateString('hu-HU') : new Date(u.lastLogin).toLocaleDateString('hu-HU')) : 'Nincs adat',
          currentYear: new Date().getFullYear(),
          currentDate: new Date().toLocaleDateString('hu-HU'),
          supportEmail: 'hello@smartphases.hu'
        }));

      const templateHtml = `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; line-height: 1.6; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 8px; overflow: hidden;">
          <div style="background-color: #1a1a1a; padding: 30px; text-align: center;">
            <img src="${logoBase64 || 'https://smartphases.hu/logo-white.png'}" alt="SmartPhases" style="max-width: 200px; height: auto;" />
          </div>
          <div style="padding: 40px;">
            {{content}}
            
            <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; font-size: 14px; color: #666;">
              <p style="margin-bottom: 5px;">Üdvözlettel,</p>
              <p style="margin-bottom: 20px; font-weight: bold; color: #1a1a1a; font-size: 16px;">Vedres Béla E.V.</p>
              <p style="margin: 2px 0;">Budapest</p>
              <p style="margin: 2px 0;">+36 30 295 5249</p>
              <p style="margin: 2px 0;"><a href="mailto:hello@smartphases.hu" style="color: #4F46E5; text-decoration: none;">hello@smartphases.hu</a></p>
              <p style="margin: 2px 0;"><a href="https://smartphases.hu" style="color: #4F46E5; text-decoration: none;">https://smartphases.hu</a></p>
            </div>
          </div>
        </div>
      `;

      const idToken = await auth.currentUser?.getIdToken();
      const response = await fetch('/api/admin/send-bulk-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify({ 
          recipients, 
          subject, 
          body: emailBody,
          templateHtml
        })
      });

      const data = await response.json();
      if (data.success) {
        toast.success(`${data.count} e-mail sikeresen elküldve!`);
      } else {
        toast.error(data.error || "Hiba történt a küldés során.");
      }
    } catch (error) {
      console.error("Send error:", error);
      toast.error("Hiba történt a küldés során.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Recipient Selection */}
      <div className="bg-card border border-border rounded-lg shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-primary/10 rounded-2xl">
            <Users className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Címzettek Kiválasztása</h2>
            <p className="text-sm text-muted-foreground">AI alapú szegmentálás a regisztrált felhasználók között</p>
          </div>
        </div>

        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Pl. 'keresd ki azokat, akiknek kevés a kreditjük' vagy 'aktív felhasználók'..."
              value={segmentPrompt}
              onChange={(e) => setSegmentPrompt(e.target.value)}
              className="glass-input w-full pl-12 pr-4 transition-all"
            />
          </div>
          <button
            onClick={handleSegment}
            disabled={isSegmenting}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-2xl font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {isSegmenting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            Szegmentálás
          </button>
        </div>

        {selectedUserIds.length > 0 && (
          <div className="space-y-4">
            <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                <span className="font-medium">{selectedUserIds.length} felhasználó kiválasztva</span>
              </div>
              <button 
                onClick={() => setSelectedUserIds([])}
                className="text-sm text-primary hover:underline"
              >
                Kijelölés törlése
              </button>
            </div>
            
            <div className="bg-background/50 border border-border rounded-2xl p-4">
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <Users className="w-4 h-4 text-muted-foreground" />
                Kiválasztott címzettek:
              </h3>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto custom-scrollbar">
                {users.filter(u => selectedUserIds.includes(u.uid)).map(user => (
                  <div key={user.uid} className="bg-card border border-border px-3 py-1 rounded-full text-xs flex items-center gap-2">
                    <span className="font-medium">{user.name}</span>
                    <span className="text-muted-foreground">({user.email})</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Email Composer */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-[24px] shadow-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-primary/10 rounded-2xl">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-xl font-bold">E-mail Összeállítása</h2>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2 opacity-70">Tárgy</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="glass-input w-full transition-all font-medium"
                  placeholder="Az e-mail tárgya..."
                />
              </div>

              <div className="border border-border rounded-[32px] overflow-hidden bg-white shadow-2xl">
                {/* Email Header Mockup */}
                <div className="bg-[#1a1a1a] py-10 px-4 flex justify-center">
                  <img 
                    src={logoBase64 || 'https://smartphases.hu/logo-white.png'} 
                    alt="SmartPhases" 
                    className="h-12 w-auto" 
                  />
                </div>

                {/* Email Content Area Mockup */}
                <div className="p-8 md:p-12 bg-white">
                  <div className="prose prose-sm max-w-none">
                    <ReactQuill 
                      theme="snow" 
                      value={emailBody} 
                      onChange={setEmailBody}
                      placeholder="Írd ide az e-mail tartalmát..."
                      className="bg-white text-black border-none"
                      modules={{
                        toolbar: [
                          [{ 'header': [1, 2, 3, false] }],
                          ['bold', 'italic', 'underline', 'strike'],
                          [{ 'color': [] }, { 'background': [] }],
                          [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                          ['link', 'image'],
                          ['clean']
                        ],
                      }}
                    />
                  </div>
                  
                  {/* Email Footer Mockup */}
                  <div className="mt-12 pt-8 border-t border-gray-100 text-gray-500 text-sm font-sans">
                    <p className="mb-1">Üdvözlettel,</p>
                    <p className="mb-4 font-bold text-gray-900 text-lg">Vedres Béla E.V.</p>
                    <div className="space-y-1">
                      <p className="m-0">Budapest</p>
                      <p className="m-0">+36 30 295 5249</p>
                      <p className="m-0">
                        <a href="mailto:hello@smartphases.hu" className="text-primary hover:underline transition-all">hello@smartphases.hu</a>
                      </p>
                      <p className="m-0">
                        <a href="https://smartphases.hu" className="text-primary hover:underline transition-all font-medium">https://smartphases.hu</a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={handleSendBulk}
                  disabled={sending || selectedUserIds.length === 0}
                  className="flex items-center gap-3 bg-primary text-primary-foreground px-10 py-4 rounded-2xl font-bold hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 disabled:opacity-50 group"
                >
                  {sending ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />}
                  E-mailek Kiküldése
                </button>
              </div>
            </div>
          </div>

          {/* AI Assistant */}
          <div className="bg-primary/5 border border-primary/20 rounded-[24px] p-6">
            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="w-5 h-5 text-primary" />
              <h3 className="font-bold">AI Asszisztens</h3>
            </div>
            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="Írd le miről szóljon a levél, vagy kérj módosítást a meglévőre..."
              className="glass-input w-full h-24 mb-4 resize-none transition-all"
            />
            <div className="flex items-center justify-between gap-4">
              <Select 
                value={tone}
                onValueChange={(val) => setTone(val)}
              >
                <SelectTrigger className="glass-select w-44 font-bold border-none bg-muted/50 rounded-xl h-11">
                  <SelectValue placeholder="Válassz tónust" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professzionális">Professzionális</SelectItem>
                  <SelectItem value="barátságos">Barátságos</SelectItem>
                  <SelectItem value="közvetlen">Közvetlen</SelectItem>
                  <SelectItem value="sürgető">Sürgető</SelectItem>
                  <SelectItem value="hivatalos">Hivatalos</SelectItem>
                </SelectContent>
              </Select>
              <button
                onClick={handleGenerateEmail}
                disabled={isGenerating}
                className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-2 rounded-xl font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Generálás / Módosítás
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar: Dynamic Fields */}
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-[24px] shadow-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Type className="w-5 h-5 text-primary" />
              <h3 className="font-bold">Dinamikus Mezők</h3>
            </div>
            <div className="grid grid-cols-1 gap-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {DYNAMIC_FIELDS.map((field) => (
                <button
                  key={field.key}
                  onClick={() => {
                    setEmailBody(prev => prev + field.key);
                    toast.success(`Hozzáadva: ${field.key}`);
                  }}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-primary/5 border border-transparent hover:border-primary/20 transition-all text-left group"
                >
                  <span className="text-xs font-mono text-primary font-bold">{field.key}</span>
                  <span className="text-[10px] text-muted-foreground group-hover:text-primary">{field.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
