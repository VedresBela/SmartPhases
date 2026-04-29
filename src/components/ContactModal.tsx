import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'react-hot-toast';

export interface ContactFormState {
  email: string;
  name: string;
  message: string;
  agreed: boolean;
}

export function ContactModal({ 
  isOpen, 
  onClose, 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
}) {
  const [mounted, setMounted] = useState(false);
  const [contactForm, setContactForm] = useState<ContactFormState>({
    email: '',
    name: '',
    message: '',
    agreed: false
  });

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.agreed) {
      toast.error('Kérjük, fogadd el az adatkezelési tájékoztatót!');
      return;
    }
    toast.success('Köszönjük! Hamarosan felvesszük veled a kapcsolatot.');
    onClose();
    setContactForm({ email: '', name: '', message: '', agreed: false });
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6 pointer-events-none">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0F2E48]/60 backdrop-blur-sm pointer-events-auto"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 0 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 0 }}
            className="relative w-full max-w-xl bg-white rounded-lg shadow-sm overflow-hidden pointer-events-auto"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 w-10 h-10 rounded-lg bg-[#F0EFED] flex items-center justify-center hover:bg-[#E5E4E2] transition-colors z-10"
            >
              <X className="w-5 h-5 text-[#0F2E48]" />
            </button>

            <div className="p-10">
              <div className="mb-8 text-left">
                <h3 className="text-3xl font-black mb-2 text-[#0F2E48]">Kapcsolatfelvétel az értékesítéssel</h3>
                <p className="text-[#24364C]/70">
                  Írd meg röviden, milyen típusú tartalomra van szükséged, és milyen gyakorisággal dolgoznál a SmartPhases Stúdióval. 48 órán belül válaszolunk.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 text-left">
                <div className="space-y-2">
                  <Label htmlFor="contact-email" className="text-[#0F2E48]">E-mail cím *</Label>
                  <Input 
                    id="contact-email" 
                    type="email" 
                    required 
                    placeholder="vallalkozas@email.hu"
                    className="rounded-lg py-6 bg-[#F0EFED] border-transparent focus:bg-white focus:border-primary text-[#0F2E48]"
                    value={contactForm.email}
                    onChange={e => setContactForm({...contactForm, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-name" className="text-[#0F2E48]">Név *</Label>
                  <Input 
                    id="contact-name" 
                    type="text" 
                    required 
                    placeholder="Kovács Csaba"
                    className="rounded-lg py-6 bg-[#F0EFED] border-transparent focus:bg-white focus:border-primary text-[#0F2E48]"
                    value={contactForm.name}
                    onChange={e => setContactForm({...contactForm, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-message" className="text-[#0F2E48]">Üzenet *</Label>
                  <textarea 
                    id="contact-message" 
                    required 
                    rows={4}
                    placeholder="Röviden írd le a cégedet, a célpiacot és a tervezett tartalmak mennyiségét."
                    className="w-full rounded-lg p-4 bg-[#F0EFED] border-transparent focus:bg-white focus:border-primary outline-none transition-all resize-none text-[#0F2E48]"
                    value={contactForm.message}
                    onChange={e => setContactForm({...contactForm, message: e.target.value})}
                  />
                </div>
                <div className="flex items-start gap-3">
                  <input 
                    type="checkbox" 
                    id="contact-agree" 
                    className="mt-1"
                    checked={contactForm.agreed}
                    onChange={e => setContactForm({...contactForm, agreed: e.target.checked})}
                  />
                  <label htmlFor="contact-agree" className="text-xs text-[#24364C]/60 leading-relaxed">
                    Az űrlap beküldésével elfogadom az adatkezelési tájékoztatóban foglaltakat, és hozzájárulok, hogy adataimat a Smartphases.hu a kapcsolatfelvétel céljából kezelje.
                  </label>
                </div>
                <Button type="submit" className="w-full rounded-lg py-7 text-lg font-black shadow-sm shadow-primary/20">
                  Üzenet elküldése
                </Button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
