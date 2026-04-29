import React, { useState, useEffect } from 'react';
import { X, Save, Plus, Trash2 } from 'lucide-react';
import { CampaignTemplate, CampaignType, LifecycleStage, RelationshipToBrand, OfferType } from '../types/campaign';
import { auth, db } from '../firebase/firebase';
import { collection, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface CampaignTemplateEditorProps {
  initialTemplate?: CampaignTemplate | null;
  onClose: () => void;
  onSave: () => void;
}

const defaultTemplate: Partial<CampaignTemplate> = {
  name: '',
  type: 'brand_awareness',
  lifecycle_stage: 'awareness',
  goal: '',
  kpis: [],
  brand: {
    name: '',
    industry: '',
    positioning: '',
    values: [],
    tone_of_voice: ''
  },
  audience: {
    segment_name: '',
    description: '',
    relationship_to_brand: 'cold',
    pain_points: [],
    desires: [],
    objections: []
  },
  offer: {
    name: '',
    description: '',
    offer_type: 'product',
    promise: '',
    key_benefits: [],
    proof_points: []
  },
  messaging: {
    big_idea: '',
    primary_message: '',
    secondary_messages: [],
    cta: ''
  },
  channels: [],
  timeline: {
    start_date: '',
    end_date: '',
    phases: []
  },
  constraints: {
    budget_hint: '',
    legal_constraints: '',
    other_constraints: ''
  }
};

export const CampaignTemplateEditor: React.FC<CampaignTemplateEditorProps> = ({ initialTemplate, onClose, onSave }) => {
  const [currentTemplate, setCurrentTemplate] = useState<Partial<CampaignTemplate>>(initialTemplate || defaultTemplate);

  const handleSave = async () => {
    if (!currentTemplate.name) {
      toast.error('A sablonnak kell egy név (Alapadatok / Sablon neve)!');
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Nem vagy bejelentkezve!');

      // Remove undefined values to prevent Firestore errors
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

      const templateData = sanitizeForFirestore({
        ...currentTemplate,
        updatedAt: serverTimestamp()
      });
      delete templateData.id; // Ensure id is not saved in the document body

      if (initialTemplate?.id) {
        await updateDoc(doc(db, `users/${user.uid}/campaignTemplates`, initialTemplate.id), templateData);
        toast.success('Sablon sikeresen frissítve!');
      } else {
        templateData.createdAt = serverTimestamp();
        await addDoc(collection(db, `users/${user.uid}/campaignTemplates`), templateData);
        toast.success('Új sablon sikeresen létrehozva!');
      }
      onSave();
    } catch (error: any) {
      console.error(error);
      toast.error('Hiba történt a mentés során.');
    }
  };

  const handleArrayChange = (path: string[], value: string) => {
    const arrayValues = value.split(',').map(item => item.trim()).filter(Boolean);
    updateNestedState(path, arrayValues);
  };

  const updateNestedState = (path: string[], value: any) => {
    setCurrentTemplate(prev => {
      const newState = { ...prev };
      let current: any = newState;
      for (let i = 0; i < path.length - 1; i++) {
        if (!current[path[i]]) current[path[i]] = {};
        current = current[path[i]];
      }
      current[path[path.length - 1]] = value;
      return newState;
    });
  };

  const getNestedValue = (path: string[]) => {
    let current: any = currentTemplate;
    for (let i = 0; i < path.length; i++) {
      if (!current) return '';
      current = current[path[i]];
    }
    return current || '';
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card w-full max-w-4xl h-[90vh] rounded-lg shadow-sm border border-border flex flex-col overflow-hidden">
        
        <div className="p-6 border-b border-border flex justify-between items-center bg-muted/10">
          <h2 className="font-black text-2xl text-foreground">
            {initialTemplate ? 'Sablon Szerkesztése' : 'Új Kampány Sablon'}
          </h2>
          <div className="flex items-center gap-4">
            <button 
              onClick={handleSave}
              className="glass-btn-primary px-6 py-3 flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              Mentés
            </button>
            <button onClick={onClose} className="p-2 hover:bg-muted rounded-lg transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-3xl mx-auto space-y-12">
            
            {/* 1. Alapadatok */}
            <section className="space-y-6">
              <h3 className="text-lg font-black uppercase tracking-widest text-primary border-b border-border pb-2">1. Alapadatok</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="glass-label">Sablon neve *</label>
                  <input 
                    type="text" 
                    value={currentTemplate.name || ''} 
                    onChange={e => setCurrentTemplate({...currentTemplate, name: e.target.value})}
                    className="w-full bg-muted/50 border border-border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="Pl. Tavaszi termékbevezetés"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="glass-label">Kampány Típusa</Label>
                  <Select 
                    value={currentTemplate.type || 'brand_awareness'} 
                    onValueChange={value => setCurrentTemplate({...currentTemplate, type: value as CampaignType})}
                  >
                    <SelectTrigger className="w-full bg-muted/50 border border-border rounded-lg px-4 py-3 h-auto text-sm focus:ring-2 focus:ring-primary/20 outline-none">
                      <SelectValue placeholder="Válassz típust" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="brand_awareness">Márkaépítő (Brand Awareness)</SelectItem>
                      <SelectItem value="product_launch">Termékbevezető (Product Launch)</SelectItem>
                      <SelectItem value="promotion">Promóciós / Akciós (Promotion)</SelectItem>
                      <SelectItem value="lead_gen">Lead-generáló (Lead Gen)</SelectItem>
                      <SelectItem value="education">Edukációs / Szakértői (Education)</SelectItem>
                      <SelectItem value="trust">Bizalomépítő (Trust)</SelectItem>
                      <SelectItem value="engagement">Elköteleződés növelő (Engagement)</SelectItem>
                      <SelectItem value="retention">Megtartó (Retention)</SelectItem>
                      <SelectItem value="winback">Visszanyerő (Winback)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="glass-label">Életciklus Szakasz</Label>
                  <Select 
                    value={currentTemplate.lifecycle_stage || 'awareness'} 
                    onValueChange={value => setCurrentTemplate({...currentTemplate, lifecycle_stage: value as LifecycleStage})}
                  >
                    <SelectTrigger className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 h-auto text-sm focus:ring-2 focus:ring-primary/20 outline-none">
                      <SelectValue placeholder="Válassz szakaszt" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="awareness">Tudatosítás (Awareness)</SelectItem>
                      <SelectItem value="consideration">Megfontolás (Consideration)</SelectItem>
                      <SelectItem value="conversion">Konverzió (Conversion)</SelectItem>
                      <SelectItem value="retention">Megtartás (Retention)</SelectItem>
                      <SelectItem value="winback">Visszanyerés (Winback)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Fő Cél</label>
                  <input 
                    type="text" 
                    value={currentTemplate.goal || ''} 
                    onChange={e => setCurrentTemplate({...currentTemplate, goal: e.target.value})}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="Pl. 100 új feliratkozó gyűjtése"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="glass-label">KPI-ok (vesszővel elválasztva)</label>
                  <input 
                    type="text" 
                    value={(currentTemplate.kpis || []).join(', ')} 
                    onChange={e => handleArrayChange(['kpis'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="Pl. Kattintások száma, Konverziós arány"
                  />
                </div>
              </div>
            </section>

            {/* 2. Márka */}
            <section className="space-y-6">
              <h3 className="text-lg font-black uppercase tracking-widest text-primary border-b border-border pb-2">2. Márka Információk</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="glass-label">Márkanév</label>
                  <input 
                    type="text" 
                    value={getNestedValue(['brand', 'name'])} 
                    onChange={e => updateNestedState(['brand', 'name'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Iparág</label>
                  <input 
                    type="text" 
                    value={getNestedValue(['brand', 'industry'])} 
                    onChange={e => updateNestedState(['brand', 'industry'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="glass-label">Pozicionálás</label>
                  <textarea 
                    value={getNestedValue(['brand', 'positioning'])} 
                    onChange={e => updateNestedState(['brand', 'positioning'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Értékek (vesszővel elválasztva)</label>
                  <input 
                    type="text" 
                    value={(getNestedValue(['brand', 'values']) as string[] || []).join(', ')} 
                    onChange={e => handleArrayChange(['brand', 'values'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Hangnem (Tone of Voice)</label>
                  <input 
                    type="text" 
                    value={getNestedValue(['brand', 'tone_of_voice'])} 
                    onChange={e => updateNestedState(['brand', 'tone_of_voice'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 3. Célközönség */}
            <section className="space-y-6">
              <h3 className="text-lg font-black uppercase tracking-widest text-primary border-b border-border pb-2">3. Célközönség</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="glass-label">Szegmens Neve</label>
                  <input 
                    type="text" 
                    value={getNestedValue(['audience', 'segment_name'])} 
                    onChange={e => updateNestedState(['audience', 'segment_name'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="glass-label">Kapcsolat a márkával</Label>
                  <Select 
                    value={getNestedValue(['audience', 'relationship_to_brand']) || 'cold'} 
                    onValueChange={value => updateNestedState(['audience', 'relationship_to_brand'], value)}
                  >
                    <SelectTrigger className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 h-auto text-sm focus:ring-2 focus:ring-primary/20 outline-none">
                      <SelectValue placeholder="Válassz kapcsolatot" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cold">Hideg (Cold)</SelectItem>
                      <SelectItem value="warm">Meleg (Warm)</SelectItem>
                      <SelectItem value="customer">Vásárló (Customer)</SelectItem>
                      <SelectItem value="inactive">Inaktív (Inactive)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="glass-label">Leírás</label>
                  <textarea 
                    value={getNestedValue(['audience', 'description'])} 
                    onChange={e => updateNestedState(['audience', 'description'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Fájdalompontok (vesszővel)</label>
                  <input 
                    type="text" 
                    value={(getNestedValue(['audience', 'pain_points']) as string[] || []).join(', ')} 
                    onChange={e => handleArrayChange(['audience', 'pain_points'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Vágyak (vesszővel)</label>
                  <input 
                    type="text" 
                    value={(getNestedValue(['audience', 'desires']) as string[] || []).join(', ')} 
                    onChange={e => handleArrayChange(['audience', 'desires'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="glass-label">Kifogások (vesszővel)</label>
                  <input 
                    type="text" 
                    value={(getNestedValue(['audience', 'objections']) as string[] || []).join(', ')} 
                    onChange={e => handleArrayChange(['audience', 'objections'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 4. Ajánlat */}
            <section className="space-y-6">
              <h3 className="text-lg font-black uppercase tracking-widest text-primary border-b border-border pb-2">4. Ajánlat</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="glass-label">Ajánlat Neve</label>
                  <input 
                    type="text" 
                    value={getNestedValue(['offer', 'name'])} 
                    onChange={e => updateNestedState(['offer', 'name'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="glass-label">Ajánlat Típusa</Label>
                  <Select 
                    value={getNestedValue(['offer', 'offer_type']) || 'product'} 
                    onValueChange={value => updateNestedState(['offer', 'offer_type'], value)}
                  >
                    <SelectTrigger className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 h-auto text-sm focus:ring-2 focus:ring-primary/20 outline-none">
                      <SelectValue placeholder="Válassz típust" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="product">Termék (Product)</SelectItem>
                      <SelectItem value="service">Szolgáltatás (Service)</SelectItem>
                      <SelectItem value="info_product">Infótermék (Info Product)</SelectItem>
                      <SelectItem value="event">Esemény (Event)</SelectItem>
                      <SelectItem value="discount">Kedvezmény (Discount)</SelectItem>
                      <SelectItem value="bundle">Csomag (Bundle)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="glass-label">Leírás</label>
                  <textarea 
                    value={getNestedValue(['offer', 'description'])} 
                    onChange={e => updateNestedState(['offer', 'description'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                    rows={2}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="glass-label">Ígéret (Promise)</label>
                  <input 
                    type="text" 
                    value={getNestedValue(['offer', 'promise'])} 
                    onChange={e => updateNestedState(['offer', 'promise'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Fő előnyök (vesszővel)</label>
                  <input 
                    type="text" 
                    value={(getNestedValue(['offer', 'key_benefits']) as string[] || []).join(', ')} 
                    onChange={e => handleArrayChange(['offer', 'key_benefits'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Bizonyítékok (vesszővel)</label>
                  <input 
                    type="text" 
                    value={(getNestedValue(['offer', 'proof_points']) as string[] || []).join(', ')} 
                    onChange={e => handleArrayChange(['offer', 'proof_points'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 5. Üzenet */}
            <section className="space-y-6">
              <h3 className="text-lg font-black uppercase tracking-widest text-primary border-b border-border pb-2">5. Üzenet (Messaging)</h3>
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <label className="glass-label">Nagy Ötlet (Big Idea)</label>
                  <input 
                    type="text" 
                    value={getNestedValue(['messaging', 'big_idea'])} 
                    onChange={e => updateNestedState(['messaging', 'big_idea'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Fő Üzenet (Primary Message)</label>
                  <textarea 
                    value={getNestedValue(['messaging', 'primary_message'])} 
                    onChange={e => updateNestedState(['messaging', 'primary_message'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Másodlagos Üzenetek (vesszővel)</label>
                  <input 
                    type="text" 
                    value={(getNestedValue(['messaging', 'secondary_messages']) as string[] || []).join(', ')} 
                    onChange={e => handleArrayChange(['messaging', 'secondary_messages'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="glass-label">Call to Action (CTA)</label>
                  <input 
                    type="text" 
                    value={getNestedValue(['messaging', 'cta'])} 
                    onChange={e => updateNestedState(['messaging', 'cta'], e.target.value)}
                    className="w-full bg-muted/50 border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>
            </section>

          </div>
        </div>
      </div>
    </div>
  );
};
