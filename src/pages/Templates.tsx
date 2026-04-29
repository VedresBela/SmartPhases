import React, { useState, useEffect } from 'react';
import { LayoutTemplate, Plus, Search, Edit3, Trash2, Copy, BarChart3, Rocket, CreditCard, Users, GraduationCap, ShieldCheck, Heart, UserPlus, RotateCcw } from 'lucide-react';
import { CampaignTemplateEditor } from '../components/CampaignTemplateEditor';
import { CampaignTemplate } from '../types/campaign';
import { auth, db } from '../firebase/firebase';
import { collection, query, getDocs, deleteDoc, doc, addDoc, serverTimestamp, orderBy, limit } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import toast from 'react-hot-toast';

const DEFAULT_TEMPLATES: Partial<CampaignTemplate>[] = [
  {
    name: 'Márkaépítő (Brand Awareness)',
    type: 'brand_awareness',
    lifecycle_stage: 'awareness',
    goal: 'A márka ismertségének növelése és a célközönség edukálása.',
    kpis: ['Elérés', 'Megtekintések', 'Követők száma'],
    brand: { name: '', industry: '', positioning: '', values: [], tone_of_voice: 'Inspiráló, edukatív' },
    audience: { segment_name: 'Hideg közönség', description: 'Akik még nem ismerik a márkát', relationship_to_brand: 'cold', pain_points: [], desires: [], objections: [] },
    offer: { name: 'Ingyenes érték', description: 'Hasznos tartalom, tippek', offer_type: 'info_product', promise: '', key_benefits: [], proof_points: [] },
    messaging: { big_idea: 'Miért létezünk?', primary_message: 'A mi megoldásunk a te problémádra.', secondary_messages: [], cta: 'Kövess minket!' }
  },
  {
    name: 'Termékbevezető (Product Launch)',
    type: 'product_launch',
    lifecycle_stage: 'consideration',
    goal: 'Új termék sikeres bevezetése a piacra és az első eladások generálása.',
    kpis: ['Kattintások', 'Kosárba rakás', 'Vásárlások'],
    brand: { name: '', industry: '', positioning: '', values: [], tone_of_voice: 'Lelkes, meggyőző' },
    audience: { segment_name: 'Meleg közönség', description: 'Meglévő követők és érdeklődők', relationship_to_brand: 'warm', pain_points: [], desires: [], objections: [] },
    offer: { name: 'Új termék', description: 'Az új termékünk bemutatása', offer_type: 'product', promise: '', key_benefits: [], proof_points: [] },
    messaging: { big_idea: 'Végre itt van!', primary_message: 'Ismerd meg a legújabb termékünket.', secondary_messages: [], cta: 'Vásárolj most!' }
  },
  {
    name: 'Promóciós / Akciós (Promotion)',
    type: 'promotion',
    lifecycle_stage: 'conversion',
    goal: 'Rövid távú eladások maximalizálása egy különleges ajánlattal.',
    kpis: ['Vásárlások', 'Bevétel', 'ROAS'],
    brand: { name: '', industry: '', positioning: '', values: [], tone_of_voice: 'Sürgető, izgalmas' },
    audience: { segment_name: 'Vásárlásra kész', description: 'Akik már ismernek és fontolgatják a vásárlást', relationship_to_brand: 'warm', pain_points: [], desires: [], objections: [] },
    offer: { name: 'Akciós ajánlat', description: 'Időszakos kedvezmény', offer_type: 'discount', promise: '', key_benefits: [], proof_points: [] },
    messaging: { big_idea: 'Ne maradj le!', primary_message: 'Csak most, korlátozott ideig.', secondary_messages: [], cta: 'Kattints és spórolj!' }
  },
  {
    name: 'Lead-generáló (Lead Gen)',
    type: 'lead_gen',
    lifecycle_stage: 'consideration',
    goal: 'Potenciális érdeklődők (leadek) gyűjtése egy ingyenes ajánlatért cserbe.',
    kpis: ['Feliratkozók száma', 'Konverziós arány', 'CPL (Cost Per Lead)'],
    brand: { name: '', industry: '', positioning: '', values: [], tone_of_voice: 'Szakmai, segítőkész' },
    audience: { segment_name: 'Problématudatos közölség', description: 'Akik megoldást keresnek egy specifikus problémára', relationship_to_brand: 'cold', pain_points: [], desires: [], objections: [] },
    offer: { name: 'Lead Magnet', description: 'Ingyenes e-könyv, webinárium vagy sablon', offer_type: 'info_product', promise: '', key_benefits: [], proof_points: [] },
    messaging: { big_idea: 'Oldd meg a problémád ingyen!', primary_message: 'Töltsd le az ingyenes anyagunkat.', secondary_messages: [], cta: 'Töltsd le most!' }
  },
  {
    name: 'Edukációs / Szakértői (Education)',
    type: 'education',
    lifecycle_stage: 'awareness',
    goal: 'Szakértői státusz építése és a célközönség oktatása.',
    kpis: ['Megtekintések', 'Mentések száma', 'Megosztások'],
    brand: { name: '', industry: '', positioning: '', values: [], tone_of_voice: 'Oktató, hiteles' },
    audience: { segment_name: 'Tanulni vágyók', description: 'Akik szeretnének többet tudni az iparágról', relationship_to_brand: 'cold', pain_points: [], desires: [], objections: [] },
    offer: { name: 'Tudásanyag', description: 'Hasznos tippek, trükkök, útmutatók', offer_type: 'info_product', promise: '', key_benefits: [], proof_points: [] },
    messaging: { big_idea: 'Tudás hatalom', primary_message: 'Tanulj tőlünk és fejlődj.', secondary_messages: [], cta: 'Olvasd el a teljes cikket!' }
  },
  {
    name: 'Bizalomépítő (Trust)',
    type: 'trust',
    lifecycle_stage: 'consideration',
    goal: 'A márka iránti bizalom növelése társadalmi bizonyítékok (social proof) bemutatásával.',
    kpis: ['Elköteleződés', 'Kattintások', 'Pozitív kommentek'],
    brand: { name: '', industry: '', positioning: '', values: [], tone_of_voice: 'Őszinte, emberi' },
    audience: { segment_name: 'Kételkedők', description: 'Akik már ismerik a márkát, de még nem bíznak benne eléggé', relationship_to_brand: 'warm', pain_points: [], desires: [], objections: [] },
    offer: { name: 'Esettanulmányok', description: 'Sikersztorik, ügyfélvélemények', offer_type: 'service', promise: '', key_benefits: [], proof_points: [] },
    messaging: { big_idea: 'Mások már megbíztak bennünk', primary_message: 'Nézd meg, hogyan segítettünk másoknak.', secondary_messages: [], cta: 'Nézd meg az esettanulmányt!' }
  },
  {
    name: 'Elköteleződés (Engagement)',
    type: 'engagement',
    lifecycle_stage: 'retention',
    goal: 'Aktivizálni a meglévő követőket és növelni az interakciók számát.',
    kpis: ['Kommentek', 'Megosztások', 'Reakciók'],
    brand: { name: '', industry: '', positioning: '', values: [], tone_of_voice: 'Közvetlen, kérdező' },
    audience: { segment_name: 'Meglévő követők', description: 'Akik követik az oldalt, de passzívak', relationship_to_brand: 'warm', pain_points: [], desires: [], objections: [] },
    offer: { name: 'Közösségi élmény', description: 'Kérdések, szavazások, játékok', offer_type: 'info_product', promise: '', key_benefits: [], proof_points: [] },
    messaging: { big_idea: 'A te véleményed számít!', primary_message: 'Mondd el, mit gondolsz.', secondary_messages: [], cta: 'Írd meg kommentben!' }
  },
  {
    name: 'Megtartó (Retention)',
    type: 'retention',
    lifecycle_stage: 'retention',
    goal: 'A meglévő vásárlók lojalitásának növelése és újravásárlásra ösztönzése.',
    kpis: ['Újravásárlási arány', 'LTV (Customer Lifetime Value)', 'Hűségprogram csatlakozások'],
    brand: { name: '', industry: '', positioning: '', values: [], tone_of_voice: 'Hálás, exkluzív' },
    audience: { segment_name: 'Vásárlók', description: 'Akik már legalább egyszer vásároltak', relationship_to_brand: 'customer', pain_points: [], desires: [], objections: [] },
    offer: { name: 'VIP Ajánlat', description: 'Exkluzív kedvezmény vagy tartalom csak vásárlóknak', offer_type: 'discount', promise: '', key_benefits: [], proof_points: [] },
    messaging: { big_idea: 'Köszönjük, hogy velünk vagy!', primary_message: 'Ezt a különleges ajánlatot csak neked készítettük.', secondary_messages: [], cta: 'Váltsd be a kedvezményed!' }
  },
  {
    name: 'Visszanyerő (Winback)',
    type: 'winback',
    lifecycle_stage: 'winback',
    goal: 'Inaktív vásárlók vagy feliratkozók újraaktiválása.',
    kpis: ['Visszatérő vásárlók', 'Reaktivált leadek', 'Lemorzsolódás csökkenése'],
    brand: { name: '', industry: '', positioning: '', values: [], tone_of_voice: 'Figyelmes, csábító' },
    audience: { segment_name: 'Inaktívak', description: 'Akik régen vásároltak vagy nem nyitják meg a leveleket', relationship_to_brand: 'inactive', pain_points: [], desires: [], objections: [] },
    offer: { name: 'Visszatérő ajánlat', description: 'Nagyobb kedvezmény vagy ajándék', offer_type: 'bundle', promise: '', key_benefits: [], proof_points: [] },
    messaging: { big_idea: 'Hiányzol nekünk!', primary_message: 'Gyere vissza, és nézd meg, mi változott.', secondary_messages: [], cta: 'Nézd meg az újdonságokat!' }
  }
];

const getTemplateIcon = (type: string) => {
  switch (type) {
    case 'brand_awareness': return BarChart3;
    case 'product_launch': return Rocket;
    case 'promotion': return CreditCard;
    case 'lead_gen': return Users;
    case 'education': return GraduationCap;
    case 'trust': return ShieldCheck;
    case 'engagement': return Heart;
    case 'retention': return UserPlus;
    case 'winback': return RotateCcw;
    default: return LayoutTemplate;
  }
};

const getTemplateColorClass = (type: string) => `accent-${type.replace(/_/g, '-')}`;

export default function TemplatesPage() {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<CampaignTemplate | null>(null);
  const [templates, setTemplates] = useState<CampaignTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTemplates = async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const q = query(
        collection(db, `users/${user.uid}/campaignTemplates`),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snapshot = await getDocs(q);
      const fetchedTemplates = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CampaignTemplate[];
      setTemplates(fetchedTemplates);
      setLoading(false);
    } catch (error: any) {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/campaignTemplates`);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [auth.currentUser]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Biztosan törölni szeretnéd ezt a sablont?')) return;
    
    try {
      const user = auth.currentUser;
      if (!user) return;
      await deleteDoc(doc(db, `users/${user.uid}/campaignTemplates`, id));
      toast.success('Sablon törölve!');
      fetchTemplates();
    } catch (error) {
      console.error(error);
      toast.error('Hiba történt a törlés során.');
    }
  };

  const handleDuplicate = async (template: Partial<CampaignTemplate>, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const user = auth.currentUser;
      if (!user) return;
      
      const { id, isDefault, ...templateData } = template as any;
      
      const sanitizeForFirestore = (obj: any): any => {
        if (obj === undefined) return null;
        if (typeof obj !== 'object' || obj === null) return obj;
        if (Array.isArray(obj)) return obj.map(sanitizeForFirestore);
        
        const newObj: any = {};
        for (const key in obj) {
          if (obj[key] !== undefined) {
            newObj[key] = sanitizeForFirestore(obj[key]);
          }
        }
        return newObj;
      };

      const duplicatedData = sanitizeForFirestore({
        ...templateData,
        name: `${templateData.name} (Másolat)`,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      await addDoc(collection(db, `users/${user.uid}/campaignTemplates`), duplicatedData);
      toast.success('Sablon sikeresen duplikálva!');
      fetchTemplates();
    } catch (error) {
      console.error(error);
      toast.error('Hiba történt a duplikálás során.');
    }
  };

  const allTemplates = [...DEFAULT_TEMPLATES.map(t => ({ ...t, isDefault: true } as any)), ...templates];

  const filteredTemplates = allTemplates.filter(t => 
    t.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 mt-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] text-primary opacity-60">
            <div className="w-12 h-[2px] bg-primary rounded-full" />
            Structure
          </div>
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
            Kampány<br />
            <span className="text-primary">Sablonok</span>
          </h1>
          <p className="text-base font-medium max-w-xl leading-relaxed opacity-70 mt-4">
            Készíts és kezelj újrahasznosítható kampánysablonokat a professzionális tartalomstratégia alapjaként.
          </p>
        </div>
        <button 
          onClick={() => {
            setSelectedTemplate(null);
            setIsEditorOpen(true);
          }}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-primary/20 flex items-center gap-2 self-start lg:self-end"
        >
          <Plus className="w-4 h-4" />
          Új sablon
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input 
          type="text" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Keresés a sablonok között..." 
          className="w-full bg-card/60 backdrop-blur-md border border-border rounded-2xl py-4 pl-12 pr-4 text-foreground font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none shadow-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredTemplates.map((template, idx) => {
          const Icon = getTemplateIcon(template.type || '');
          const colorClass = getTemplateColorClass(template.type || '');
          
          return (
            <div 
              key={template.id || `default-${idx}`} 
              onClick={() => {
                if (template.isDefault) {
                  setSelectedTemplate({ ...template, id: undefined, name: `${template.name} (Saját)` });
                } else {
                  setSelectedTemplate(template);
                }
                setIsEditorOpen(true);
              }}
              className={`glass-card rounded-[32px] p-8 shadow-md transition-all cursor-pointer group relative overflow-hidden ${colorClass}`}
              style={{ '--accent-color-bg': 'var(--accent-color, #D98B2B)' } as any}
            >
              {/* Decorative background glow */}
              <div 
                className="absolute -top-12 -right-12 w-32 h-32 blur-[64px] rounded-full opacity-10 transition-opacity group-hover:opacity-20"
                style={{ backgroundColor: 'var(--accent-color)' }}
              />

              <div className="absolute top-6 right-6 flex gap-2 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 z-10">
                <button 
                  onClick={(e) => handleDuplicate(template, e)}
                  className="p-2 bg-muted/20 backdrop-blur-sm border border-border rounded-xl hover:bg-primary/10 text-foreground transition-all"
                  title="Duplikálás"
                >
                  <Copy className="w-4 h-4" />
                </button>
                {!template.isDefault && (
                  <>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTemplate(template);
                        setIsEditorOpen(true);
                      }}
                      className="p-2 bg-muted/20 backdrop-blur-sm border border-border rounded-xl hover:bg-primary/10 text-foreground transition-all"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={(e) => handleDelete(template.id!, e)}
                      className="p-2 bg-muted/20 backdrop-blur-sm border border-red-500/20 rounded-xl hover:bg-red-500/10 text-red-500 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              <div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform shadow-inner"
                style={{ backgroundColor: `color-mix(in srgb, var(--accent-color) 15%, transparent)` }}
              >
                <Icon className="w-7 h-7" style={{ color: 'var(--accent-color)' }} />
              </div>
              
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="inline-block px-3 py-1.5 bg-black/5 dark:bg-white/5 text-muted-foreground text-[10px] font-black uppercase tracking-widest rounded-xl backdrop-blur-sm border border-black/5 dark:border-white/5">
                  {template.type?.replace(/_/g, ' ') || 'Ismeretlen típus'}
                </span>
                {template.isDefault && (
                  <span 
                    className="inline-block px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-xl backdrop-blur-sm border border-current/10"
                    style={{ backgroundColor: `color-mix(in srgb, var(--accent-color) 10%, transparent)`, color: 'var(--accent-color)' }}
                  >
                    Alapértelmezett
                  </span>
                )}
              </div>
              
              <h3 className="text-xl font-black text-foreground mb-3 leading-tight tracking-tight group-hover:text-primary transition-colors">
                {template.name || 'Névtelen sablon'}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                {template.goal || 'Nincs megadva cél.'}
              </p>
            </div>
          );
        })}
        
        {filteredTemplates.length === 0 && (
          <div className="col-span-full py-24 px-8 border-2 border-dashed border-primary/20 rounded-[48px] text-center text-muted-foreground glass-card flex flex-col items-center justify-center gap-6 w-full max-w-2xl mx-auto">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-2 shadow-inner">
              <LayoutTemplate className="w-12 h-12 text-primary/60" />
            </div>
            <h3 className="text-2xl font-black text-foreground tracking-tight">Nincsenek találatok</h3>
            <p className="text-sm font-medium mb-4 max-w-md">
              A keresési feltételeknek nem felel meg egyetlen sablon sem. Próbálj meg más kulcsszót megadni, vagy készíts egy új sablont!
            </p>
            <button 
              onClick={() => {
                setSearchQuery('');
                setSelectedTemplate(null);
                setIsEditorOpen(true);
              }}
              className="glass-btn-primary px-8"
            >
              <Plus className="w-5 h-5" />
              Új sablon létrehozása
            </button>
          </div>
        )}
      </div>

      {isEditorOpen && (
        <CampaignTemplateEditor 
          initialTemplate={selectedTemplate}
          onClose={() => setIsEditorOpen(false)}
          onSave={() => setIsEditorOpen(false)}
        />
      )}
    </div>
  );
}
