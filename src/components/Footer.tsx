import React, { useState } from 'react';
import { Facebook, Instagram, Mail, MapPin } from 'lucide-react';
import { Logo } from './Logo';
import { ContactModal } from './ContactModal';

interface FooterProps {
  forceLight?: boolean;
}

export const Footer: React.FC<FooterProps> = ({ forceLight }) => {
  const [isContactOpen, setIsContactOpen] = useState(false);
  const textColor = forceLight ? 'text-[#24364C]' : 'text-muted-foreground';
  const hoverColor = forceLight ? 'hover:text-[#24364C]' : 'hover:text-foreground';
  const borderColor = forceLight ? 'border-[#e2e8f0]' : 'border-border';

  return (
    <footer className={`py-20 border-t mt-auto ${borderColor} ${forceLight ? 'bg-zinc-50' : 'bg-zinc-50 dark:bg-zinc-950/50'}`}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-2 space-y-6">
            <Logo className="h-[62px] w-auto" forceVariant={forceLight ? 'colour' : undefined} />
            <p className={`${textColor} max-w-xs`}>
              Professzionális AI megoldások magyar nyelven. Automatizáld a tartalomgyártást percek alatt.
            </p>
            <div className="flex gap-4">
              <a href="https://www.facebook.com/people/SmartPhases/61572020187015/" target="_blank" rel="noopener noreferrer" className={`w-10 h-10 rounded-lg border flex items-center justify-center hover:text-primary transition-colors ${borderColor} ${forceLight ? 'bg-white' : 'bg-white dark:bg-zinc-900'}`}>
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://www.instagram.com/smart_phases/" target="_blank" rel="noopener noreferrer" className={`w-10 h-10 rounded-full border flex items-center justify-center hover:text-primary transition-colors ${borderColor} ${forceLight ? 'bg-white' : 'bg-white dark:bg-zinc-900'}`}>
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
          <div>
            <h4 className={`font-black mb-6 uppercase tracking-widest text-xs ${forceLight ? 'text-[#24364C]' : ''}`}>Oldaltérkép</h4>
            <ul className={`space-y-4 text-sm font-medium ${textColor}`}>
              <li><a href="/#home" className={`${hoverColor} transition-colors`}>Főoldal</a></li>
              <li><a href="/#style-dna" className={`${hoverColor} transition-colors`}>Titkos fegyver</a></li>
              <li><a href="/#pricing" className={`${hoverColor} transition-colors`}>Árazás</a></li>
              <li><a href="/#about" className={`${hoverColor} transition-colors`}>Rólunk</a></li>
            </ul>
          </div>
          <div>
            <h4 className={`font-black mb-6 uppercase tracking-widest text-xs ${forceLight ? 'text-[#24364C]' : ''}`}>Jogi</h4>
            <ul className={`space-y-4 text-sm font-medium ${textColor}`}>
              <li><a href="/aszf" className={`${hoverColor} transition-colors`}>ÁSZF</a></li>
              <li><a href="#" className={`${hoverColor} transition-colors`}>Adatkezelés</a></li>
              <li><a href="#" className={`${hoverColor} transition-colors`}>Sütik</a></li>
              <li><button onClick={(e) => { e.preventDefault(); setIsContactOpen(true); }} className={`${hoverColor} transition-colors`}>Kapcsolat</button></li>
            </ul>
          </div>
        </div>
        <div className={`pt-8 border-t flex flex-col items-center gap-6 text-sm font-medium ${borderColor} ${textColor}`}>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            <div className="font-bold text-base">SmartPhases Stúdió</div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <a href="mailto:hello@smartphases.hu" className={`${hoverColor} transition-colors`}>hello@smartphases.hu</a>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <span>1211 Budapest, Vermes Miklós u.</span>
            </div>
          </div>
          <p className="text-xs">© 2026 SmartPhases. Minden jog fenntartva.</p>
        </div>
      </div>
      <ContactModal isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />
    </footer>
  );
};
