import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Check, 
  ChevronRight, 
  Facebook, 
  Instagram, 
  Linkedin, 
  FileText, 
  Clock, 
  Globe, 
  Shield, 
  Zap, 
  Mail, 
  X,
  MessageSquare,
  ArrowRight,
  Sparkles,
  Target,
  MessageCircle,
  Settings,
  Layers,
  BarChart3,
  Building,
  LayoutTemplate,
  LayoutGrid
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'react-hot-toast';
import { Footer } from '../components/Footer';
import { ContactModal } from '../components/ContactModal';
import { db } from '../firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function Landing() {
  const { user } = useAuth();
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroImage, setHeroImage] = useState('https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1920&auto=format&fit=crop');

  useEffect(() => {
    const fetchHeroImage = async () => {
      try {
        const assetRef = doc(db, 'assets', 'landing_hero');
        const assetSnap = await getDoc(assetRef);
        if (assetSnap.exists() && assetSnap.data().url) {
          console.log("[Landing] Hero image loaded from DB:", assetSnap.data().url);
          setHeroImage(assetSnap.data().url);
        }
      } catch (error) {
        console.warn("[Landing] Could not fetch hero image from database:", error);
      }
    };
    fetchHeroImage();

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const howItWorks = [
    {
      title: 'Betanítod a saját hangodra',
      description: 'Nem sablonokat kapsz. A rendszer elemzi a márkád stílusát, így az AI tényleg úgy fogalmaz, ahogy te tennéd. Nincs több "robot-szagú" szöveg.',
      icon: Target
    },
    {
      title: 'Platform-specifikus generálás',
      description: 'Egy LinkedIn poszt nem egyenlő egy Instagram felirattal. A rendszer ismeri a platformok szabályait, hosszúságait és a legjobban működő formátumokat.',
      icon: Layers
    },
    {
      title: 'Kredit alapú elszámolás',
      description: 'Egy Facebook poszt 3 kredit, egy teljes blogcikk 30 kredit. Csak azért fizetsz, amit ténylegesen legenerálsz. Minden tranzakciót nyomon követhetsz.',
      icon: Zap
    }
  ];

  const whyUs = [
    {
      title: 'Több márka, egy helyen',
      description: 'Ügynökség vagy? Kezelj külön stílusprofilokat minden ügyfelednek, anélkül, hogy a stílusok összekeverednének. Válts köztük egy kattintással.',
      icon: Building
    },
    {
      title: 'Kész formátumok, azonnal',
      description: 'Nem kell elmagyaráznod az AI-nak, hogy mi az a "hook" vagy a "CTA". A beépített űrlapok pontosan azokat az adatokat kérik be, amik egy jó poszthoz kellenek.',
      icon: LayoutTemplate
    },
    {
      title: 'Privát adathasználat',
      description: 'A tartalmaid és a stílusprofilod nem kerülnek be egy nagy, közös tanító adatbázisba. A te adataid, a te fiókodban maradnak.',
      icon: Shield
    }
  ];

  const pricing = [
    {
      name: 'Starter Plus',
      subtitle: 'Egyéni vállalkozóknak',
      price: '19 990 Ft',
      credits: '250 kredit feltöltve',
      items: [
        'Kb. 4-5 teljes blog cikk',
        '30-40 Facebook/Instagram poszt',
        '20-25 rövid LinkedIn poszt',
        'Összesen: 70+ tartalom'
      ],
      extras: [
        { name: 'AI Asszisztens hozzáférés', isNew: true }
      ]
    },
    {
      name: 'Business',
      subtitle: 'Kis- és középvállalkozásoknak',
      price: '39 990 Ft',
      credits: '500 kredit feltöltve',
      popular: true,
      items: [
        'Kb. 8-10 teljes blog cikk',
        '70-80 Facebook/Instagram poszt',
        '40-50 rövid LinkedIn poszt',
        'Összesen: 140+ tartalom'
      ],
      extras: [
        { name: 'AI Asszisztens hozzáférés', isNew: false },
        { name: 'AI Stratégia hozzáférés', isNew: true }
      ]
    },
    {
      name: 'Enterprise Pro',
      subtitle: 'Ügynökségeknek, több ügyfél kezeléséhez',
      price: '69 990 Ft',
      credits: '1000 kredit feltöltve',
      items: [
        '15-20 teljes blog cikk',
        '150-180 Facebook/Instagram poszt',
        '80-100 rövid LinkedIn poszt',
        'Összesen: 300+ tartalom'
      ],
      extras: [
        { name: 'AI Asszisztens hozzáférés', isNew: false },
        { name: 'AI Stratégia hozzáférés', isNew: false },
        { name: 'Dedikált ügyfélszolgálat', isNew: true }
      ]
    }
  ];

  return (
    <div id="home" className="min-h-screen text-[#24364C] selection:bg-primary/20 relative">
      <div className="fixed inset-0 bg-[#F0EFED] mikro-topo-bg -z-20 opacity-100" />
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#0F2E48]/80 backdrop-blur-xl border-b border-zinc-800' : 'bg-[#0F2E48] border-b border-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 h-[82px] flex items-center justify-between">
          <Link to="/">
            <Logo className="h-[52px] w-auto" forceVariant="white" />
          </Link>
          <div className="flex items-center gap-6">
            {!user ? (
              <>
                <Link to="/login">
                  <Button className="bg-primary text-white hover:bg-primary/90 font-black text-lg px-8 py-6 rounded-lg shadow-sm shadow-primary/10">
                    Belépés
                  </Button>
                </Link>
                <Link to="/register">
                  <Button className="bg-white text-[#0F2E48] hover:bg-zinc-200 font-black text-lg px-8 py-6 rounded-lg shadow-sm shadow-white/10">
                    Regisztráció
                  </Button>
                </Link>
              </>
            ) : (
              <Link to="/dashboard">
                <Button className="bg-primary text-white hover:bg-primary/90 font-black text-lg px-8 py-6 rounded-lg shadow-sm shadow-primary/10 flex items-center gap-2">
                  Vezérlőpult <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-24 bg-[#0F2E48] text-white overflow-hidden relative circuit-bg">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-10 relative"
          >
            <h1 className="text-5xl lg:text-7xl font-black leading-[1.1] tracking-tight mb-8">
              Ne a szövegírással menjen el a napod.
            </h1>
            <p className="text-xl text-zinc-300 max-w-xl leading-relaxed">
              Egy magyar nyelvre optimalizált AI munkaterület, ahol a tartalomgyártás kiszámítható: betanítod a stílusodra, kiválasztod a platformot, és pontosan annyit fizetsz kreditben, amennyit használsz.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link to="/register">
                <Button size="lg" className="w-full sm:w-auto rounded-lg py-7 px-10 text-lg font-black bg-primary text-white hover:bg-primary/90 shadow-2xl shadow-primary/30 hover-scale">
                  Kipróbálom a stúdiót
                </Button>
              </Link>
              <a href="#pricing">
                <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-xl py-7 px-10 text-lg font-black border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white hover-scale backdrop-blur-sm">
                  Megnézem az árakat
                </Button>
              </a>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative group"
          >
            <div className="absolute inset-0 bg-primary/30 blur-[130px] rounded-full opacity-50" />
            
            {/* The main composite image layout from reference */}
            <div className="relative rounded-[40px] overflow-hidden border-2 border-white/20 shadow-[0_0_50px_rgba(217,139,43,0.15)] bg-[#0F2E48]/40 backdrop-blur-xl">
              <img 
                key={heroImage}
                src={heroImage} 
                alt="AI Intelligens Interfész" 
                className="w-full h-[550px] object-cover opacity-95 transition-all duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              
              {/* Floating UI Elements simulation to match the "rich tech" vibe */}
              <div className="absolute inset-0 bg-gradient-to-tr from-[#0F2E48]/80 via-transparent to-transparent pointer-events-none" />
              
              {/* Brain / AI Scan Effect overlay */}
              <div className="absolute top-10 right-10 w-24 h-24 bg-primary/20 rounded-full blur-2xl animate-pulse" />
              
              <div className="absolute bottom-10 left-10 p-6 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 max-w-[240px]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs font-black uppercase tracking-widest text-white">Okos AI Motor Aktív</span>
                </div>
                <div className="space-y-2">
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <motion.div 
                      animate={{ x: [-100, 200] }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                      className="h-full w-1/3 bg-primary"
                    />
                  </div>
                  <div className="h-1.5 w-2/3 bg-white/10 rounded-full" />
                </div>
              </div>
            </div>

            {/* Circuit Line Accents */}
            <div className="absolute -top-10 -right-10 w-40 h-40 border-t-2 border-r-2 border-primary/30 rounded-tr-3xl hidden lg:block" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 border-b-2 border-l-2 border-primary/30 rounded-bl-3xl hidden lg:block" />
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-white/40 backdrop-blur-md relative z-10 border-y border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="text-center space-y-4 mb-20"
          >
            <h2 className="text-4xl lg:text-5xl font-black tracking-tight text-[#24364C]">
              Így működik a kiszámítható tartalomgyártás
            </h2>
            <p className="text-xl text-[#24364C]/70 max-w-3xl mx-auto">
              Felejtsd el a bonyolult promptolást. Mi már optimalizáltuk a rendszert a magyar piacra és a legnépszerűbb platformokra.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((feature, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -5 }}
                className="p-10 bg-white border border-[#e2e8f0] rounded-lg shadow-sm hover:shadow-xl transition-all duration-300 group flex flex-col items-center text-center hover-scale"
              >
                <div className="w-16 h-16 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-black text-[#24364C] mb-4">{feature.title}</h3>
                <p className="text-[#24364C]/70 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Style Profile Section */}
      <section id="style-dna" className="py-24 bg-zinc-50/40 backdrop-blur-md relative z-10 border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 text-primary font-medium mb-6">
                <Sparkles className="w-5 h-5" />
                <span>Egyedi Stílus DNS</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-black tracking-tight mb-6 text-[#24364C]">
                A titkos fegyver: A Stílus DNS-ed
              </h2>
              <div className="space-y-6 text-lg text-[#24364C]/70 leading-relaxed">
                <p>
                  Az AI akkor jó, ha az olvasó nem veszi észre, hogy AI írta. A SmartPhases nem csak szavakat generál, hanem <strong className="text-[#24364C] font-bold">lemásolja a márkád személyiségét</strong>.
                </p>
                <p>
                  Egy strukturált kérdőív alapján több stílusjegy arányos kombinációjából hozzuk létre az egyedi "Stílus DNS-edet". Legyen a kommunikációd szakmai és kimért, vagy közvetlen és laza – a rendszer megtanulja, és minden platformon következetesen alkalmazza.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-primary/10 blur-[100px] rounded-full" />
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-[#e2e8f0] bg-white p-10">
                <div className="flex items-center gap-3 mb-10 text-primary">
                  <LayoutGrid className="w-6 h-6" />
                  <h3 className="font-black text-xs uppercase tracking-[0.2em]">Stílus arányok</h3>
                </div>
                
                <div className="space-y-8">
                  {[
                    { label: "BESZÉLGETÉST KEZDEMÉNYEZŐ", value: 35 },
                    { label: "TANÍTÓ ÉS SEGÍTŐKÉSZ", value: 33 },
                    { label: "LAZA ÉS BARÁTI", value: 27 },
                    { label: "RÖVID ÉS LÉNYEGRE TÖRŐ", value: 14 },
                    { label: "VICCES ÉS SZÓRAKOZTATÓ", value: 13 },
                  ].map((stat, i) => (
                    <div key={i} className="space-y-3">
                      <div className="flex justify-between items-end">
                        <span className="text-[11px] font-black text-[#24364C] tracking-widest uppercase">{stat.label}</span>
                        <span className="text-[11px] font-black text-[#24364C] opacity-60 tracking-widest">{stat.value}%</span>
                      </div>
                      <div className="h-2 w-full bg-[#F0F2F5] rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          whileInView={{ width: `${stat.value}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 1.5, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full bg-primary rounded-full shadow-[0_0_8px_rgba(217,139,43,0.3)]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Us Section */}
      <section id="about" className="py-24 bg-white/40 backdrop-blur-md relative z-10 border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 mb-20">
            <h2 className="text-4xl lg:text-5xl font-black tracking-tight text-[#24364C]">
              Miért jobb ez, mint a ChatGPT-vel beszélgetni?
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {whyUs.map((item, idx) => (
              <motion.div 
                key={idx} 
                whileHover={{ y: -5 }}
                className="p-10 bg-zinc-50 rounded-[40px] border border-[#e2e8f0] flex flex-col items-start hover:shadow-xl transition-all duration-300 group hover-scale"
              >
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <item.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-black text-[#24364C] mb-4">{item.title}</h3>
                <p className="text-[#24364C]/70 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 bg-zinc-50/40 backdrop-blur-md relative z-10 border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 mb-20">
            <h2 className="text-4xl lg:text-5xl font-black tracking-tight text-[#24364C]">
              Kiszámítható árazás, rejtett költségek nélkül
            </h2>
            <p className="text-xl text-[#24364C]/70 max-w-3xl mx-auto">
              Válaszd ki a havi keretedet. A csomagok tartalmazzák a platformokhoz való hozzáférést és a havi kreditmennyiséget.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {pricing.map((plan, idx) => (
              <motion.div 
                key={idx} 
                whileHover={{ y: -5 }}
                className={`relative p-10 rounded-[40px] border ${plan.popular ? 'border-primary shadow-sm shadow-primary/10 bg-white' : 'border-[#e2e8f0] bg-white'} flex flex-col hover:shadow-xl transition-all duration-300 hover-scale`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 inset-x-0 mx-auto w-max px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full shadow-lg">
                    Most legnépszerűbb
                  </div>
                )}
                <div className="mb-8">
                  <h3 className="text-2xl font-black mb-1 text-[#24364C]">{plan.name}</h3>
                  <p className="text-sm text-[#24364C]/60 font-medium">{plan.subtitle}</p>
                </div>
                <div className="mb-8">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black text-[#24364C]">{plan.price}</span>
                    <span className="text-[#24364C]/60 text-sm">/ havonta</span>
                  </div>
                </div>
                <div className="mb-8 p-4 bg-[#F0EFED] rounded-2xl text-center">
                  <span className="text-sm font-black text-[#24364C]">{plan.credits}</span>
                </div>
                <div className="flex-1 space-y-6 mb-10">
                  <div className="space-y-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-[#24364C]/60">Példa havi tartalom mix:</p>
                    {plan.items.map((item, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm font-medium">
                        <Check className="w-4 h-4 text-primary shrink-0" />
                        {item}
                      </div>
                    ))}
                  </div>

                  {plan.extras.length > 0 && (
                    <div className="pt-6 border-t border-[#F0EFED] space-y-4">
                      <p className="text-xs font-bold uppercase tracking-widest text-primary">Prémium Extrák:</p>
                      {plan.extras.map((extra: any, i: number) => (
                        <div key={i} className="flex items-center justify-between text-sm font-black text-[#24364C]">
                          <div className="flex items-center gap-3">
                            <Sparkles className="w-4 h-4 text-primary shrink-0" />
                            {extra.name}
                          </div>
                          {extra.isNew && (
                            <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase tracking-tighter ml-2">
                              + Plusz a csomaghoz
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <Link to="/register" className="mt-auto">
                  <Button className={`w-full rounded-2xl py-7 font-black text-lg hover-scale ${plan.popular ? 'bg-primary text-white hover:bg-primary/90 shadow-xl shadow-primary/20' : 'border border-[#e2e8f0] bg-transparent hover:bg-[#F0EFED] text-[#24364C]'}`}>
                    Kiválasztom
                  </Button>
                </Link>
                <p className="mt-4 text-center text-[10px] text-[#24364C]/60 font-bold uppercase tracking-widest">
                  Vásárláshoz regisztráció szükséges
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 bg-white/40 backdrop-blur-md relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-8">
          <motion.div 
            whileHover={{ y: -5 }}
            className="p-12 bg-white border border-[#e2e8f0] rounded-[40px] flex flex-col shadow-xl shadow-[#0F2E48]/5 hover:shadow-2xl transition-all duration-300 hover-scale"
          >
            <div className="flex-1 space-y-8 mb-10">
              <h3 className="text-3xl font-black text-[#24364C]">Próbáld ki, hogyan ír a te stílusodban az AI</h3>
              <p className="text-[#24364C]/70 leading-relaxed">
                Regisztrálj, hozd létre az első Brand Kitedet, és tapasztald meg a különbséget a sablonos AI szövegek és a személyre szabott tartalomgyártás között.
              </p>
            </div>
            <Link to="/login" className="block">
              <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl py-7 text-lg font-bold shadow-xl shadow-primary/20 hover-scale">
                Belépés a stúdióba
              </Button>
            </Link>
          </motion.div>
          <motion.div 
            whileHover={{ y: -5 }}
            className="p-12 bg-white border border-[#e2e8f0] rounded-[40px] flex flex-col shadow-xl shadow-[#0F2E48]/5 hover:shadow-2xl transition-all duration-300 hover-scale"
          >
            <div className="flex-1 space-y-8 mb-10">
              <h3 className="text-3xl font-black text-[#24364C]">Kezdd el a tartalom automatizálását még ezen a héten</h3>
              <p className="text-[#24364C]/70 leading-relaxed">
                Kérj hozzáférést, próbáld ki a teszt felhasználóval, ajándék 50 kredit ajándékkal és nézd meg, hogyan illeszkedik a SmartPhases Studio a meglévő folyamataidba.
              </p>
            </div>
            <Button 
              size="lg" 
              onClick={() => setIsContactOpen(true)}
              className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl py-7 text-lg font-bold shadow-xl shadow-primary/20 hover-scale"
            >
              Kapcsolatfelvétel e-mailben
            </Button>
          </motion.div>
        </div>
      </section>

      <Footer forceLight />

      {/* Contact Modal */}
      <ContactModal 
        isOpen={isContactOpen} 
        onClose={() => setIsContactOpen(false)} 
      />
    </div>
  );
}
