import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebase';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import toast from 'react-hot-toast';
import { Save, Info } from 'lucide-react';

export function EmailTemplatesTab() {
  const [inviteHtml, setInviteHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        const docRef = doc(db, 'settings', 'emailTemplate');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().inviteHtml) {
          setInviteHtml(docSnap.data().inviteHtml);
        } else {
          // Default template
          setInviteHtml(`
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
  <h2 style="color: #333;">Szia!</h2>
  <p><strong>{{inviterEmail}}</strong> meghívott, hogy csatlakozz a SmartPhases munkaterületéhez <strong>{{role}}</strong> szerepkörben.</p>
  <p>A SmartPhases platformon együtt kezelhetitek a közösségi média tartalmakat, kampányokat és a márkaprofilokat.</p>
  <div style="text-align: center; margin: 30px 0;">
    <a href="{{joinLink}}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Csatlakozás a munkaterülethez</a>
  </div>
</div>
          `);
        }
      } catch (error) {
        console.error("Error fetching email template:", error);
        toast.error("Hiba történt a sablon betöltésekor.");
      } finally {
        setLoading(false);
      }
    };

    fetchTemplate();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'emailTemplate'), {
        inviteHtml,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      toast.success("E-mail sablon sikeresen mentve!");
    } catch (error) {
      console.error("Error saving email template:", error);
      toast.error("Hiba történt a mentés során.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Betöltés...</div>;
  }

  return (
    <div className="bg-card border border-border rounded-lg shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Meghívó E-mail Sablon</h2>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Mentés...' : 'Mentés'}
        </button>
      </div>

      <div className="bg-[#60A5FA]/10 border border-[#60A5FA]/20 rounded-xl p-4 mb-6 flex gap-3 text-[#60A5FA]">
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="font-semibold mb-1">Használható változók:</p>
          <ul className="list-disc list-inside space-y-1">
            <li><code>{"{{inviterEmail}}"}</code> - A meghívó felhasználó e-mail címe</li>
            <li><code>{"{{role}}"}</code> - A meghívott szerepköre (pl. Szerkesztő, Admin)</li>
            <li><code>{"{{joinLink}}"}</code> - A csatlakozási link (kötelező egy gombra vagy linkre tenni)</li>
          </ul>
        </div>
      </div>

      <div className="border border-border rounded-xl overflow-hidden">
        <ReactQuill 
          theme="snow" 
          value={inviteHtml} 
          onChange={setInviteHtml}
          className="bg-background"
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
      
      <div className="mt-8">
        <h3 className="text-lg font-bold mb-4">Élő Előnézet</h3>
        <div 
          className="border border-border rounded-xl p-6 bg-white text-black"
          dangerouslySetInnerHTML={{ 
            __html: inviteHtml
              .replace(/{{inviterEmail}}/g, 'admin@smartphases.hu')
              .replace(/{{role}}/g, 'Szerkesztő')
              .replace(/{{joinLink}}/g, '#')
          }}
        />
      </div>
    </div>
  );
}
