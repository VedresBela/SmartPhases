import React, { useState } from "react";
import { 
  Sparkles, 
  Lightbulb, 
  CheckCircle2, 
  ArrowRight, 
  Zap, 
  Target, 
  MessageCircle, 
  Image as ImageIcon,
  MousePointer2,
  BookOpen,
  Layout,
  Search,
  Hash,
  PenTool,
  Rocket,
  TrendingUp,
  Filter,
  Brain,
  Calendar,
  MessageSquare,
  MapPin,
  FileText,
  Users,
  Mail,
  Building,
  RefreshCcw,
  Languages,
  Layers,
  Award,
  Scissors,
  Music,
  Video,
  Smartphone,
  Gift,
  AlarmClock,
  Heart,
  Columns,
  Package,
  RefreshCw,
  HelpCircle,
  BarChart3
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ContactModal } from "../components/ContactModal";

const categories = [
  { id: 'filling', label: 'Űrlap kitöltés', icon: MousePointer2 },
  { id: 'platforms', label: 'Platform tippek', icon: Target },
  { id: 'ai', label: 'Haladó AI', icon: Brain },
  { id: 'marketing', label: 'Marketing szemlélet', icon: TrendingUp },
  { id: 'strategy', label: 'Marketing stratégia', icon: Rocket },
  { id: 'psychology', label: 'Pszichológia', icon: Lightbulb },
];

const categorizedTips = {
  filling: [
    {
      title: "Légy konkrét és leíró",
      description: "A 'Poszt témája' mező az AI legfontosabb iránytűje. Minél több részletet adsz meg, annál kevesebb lesz a félreértés.",
      icon: PenTool,
      items: ["Szakmai jelzők használata", "Konkrét terméknév megadása", "Különleges jellemzők kiemelése"]
    },
    {
      title: "További információk ereje",
      description: "Ez a mező a titkos fegyvered. Itt adhatsz meg olyan kontextust, ami nem fér bele az alapmezőkbe.",
      icon: MessageCircle,
      items: ["Aktuális akciók leírása", "Határidők és kampányidőszak", "Műszaki paraméterek listázása"]
    },
    {
      title: "Célközönség meghatározása",
      description: "Mondd meg pontosan, kinek szól a poszt. Az AI ehhez igazítja a szóhasználatot és a stílust.",
      icon: Filter,
      items: ["Életkor és beosztás", "Főbb problémáik (Pain points)", "Megkívánt hangnem (pl. baráti)"]
    },
    {
      title: "Negatív instrukciók (AVOID)",
      description: "A 'Mit kerüljön el' mező legalább olyan fontos, mint a téma. Zárd ki előre a nemkívánatos irányokat.",
      icon: CheckCircle2,
      items: ["Tiltott szavak megadása", "Konkrét versenytársak neve", "Stílusbeli kerülendők (pl. saleses)"]
    },
    {
      title: "Must-include pontok",
      description: "Használd a 'Kötelezően szerepeljen benne' részt a legfontosabb üzeneteid fixálására.",
      icon: Calendar,
      items: ["Garancia vagy ingyenes szállítás", "Konkrét esemény dátuma", "Kuponkód vagy egyedi link"]
    },
    {
      title: "Tone of Voice irányítás",
      description: "Válassz a Brand Profilodhoz illő, de a kampányra szabott hangnemet az űrlapon.",
      icon: MessageSquare,
      items: ["Szakértői vs Közvetlen", "Humor szintjének belövése", "Lelkesedés mértéke"]
    },
    {
      title: "Helyszín adatok (GEO)",
      description: "Ha helyi üzleted van, használd a GEO mezőket a lokális relevancia növeléséhez.",
      icon: MapPin,
      items: ["Város és kerület megadása", "Szállítási terület pontosítása", "Helyi nevezetességek említése"]
    },
    {
      title: "CTA – A cselekvés iránya",
      description: "Mondd meg az űrlapon, mit vársz az olvasótól. Ne hagyd, hogy az AI találgasson.",
      icon: MousePointer2,
      items: ["Puha CTA (pl. Mi a véleményed?)", "Kemény CTA (Vedd meg most!)", "Konzultációra hívás"]
    },
    {
      title: "Szóhossz és struktúra",
      description: "Állítsd be a célnak megfelelő szöveghosszt. Rövid poszt figyelemfelkeltésre, hosszú edukációra való.",
      icon: FileText,
      items: ["LinkedIn bulletpontok kérése", "Rövid bekezdések (WP cikkek)", "Carousel slide-ok száma"]
    }
  ],
  platforms: [
    {
      title: "LinkedIn: Szakmai hitelesség",
      description: "Használd a 'Szakmai gondolat' típust, és adj meg iparági kulcsszavakat a professzionális hatásért.",
      icon: Layout,
      items: ["Thought leadership fókusz", "Szakmai szóhasználat kérése", "Eredmények-központú CTA"]
    },
    {
      title: "Instagram: Erős vizuális hook",
      description: "Az 'AI Képgenerálás' mezőbe írj le minden olyan elemet, ami megállítja a görgetést.",
      icon: ImageIcon,
      items: ["Színvilág és hangulat", "Fotórealisztikus stílus kérése", "Figyelemfelkeltő kompozíció"]
    },
    {
      title: "Facebook: Beszélgetésindítás",
      description: "Válassz kérdés-alapú kezdést a 'Hook stílusa' mezőben az aktivitás növeléséhez.",
      icon: TrendingUp,
      items: ["Saját tapasztalat kérése", "Közösségépítő hangvétel", "Közvetlen megszólítás (Tegezés)"]
    },
    {
      title: "LinkedIn Hashtag stratégia",
      description: "Használd a platform-specifikus beállításokat: LinkedInen a 3-5 releváns tag a nyerő.",
      icon: Hash,
      items: ["Iparági tagek megadása", "Saját brand hashtag írása", "Kereshető kifejezések"]
    },
    {
      title: "Instagram Carousel felépítés",
      description: "A Carousel típusnál határozd meg pontosan a slide-ok logikai sorrendjét.",
      icon: MousePointer2,
      items: ["Slide-szintű instrukciók", "Logikus ív a képek között", "Utolsó slide a 'mentéshez'"]
    },
    {
      title: "Facebook csoportos posztolás",
      description: "A téma megadásakor jelezd, ha a poszt egy specifikus csoportba készül.",
      icon: Users,
      items: ["Csoport-specifikus szleng", "Hasznos segítség nyújtása", "Kattintásvadászat kerülése"]
    },
    {
      title: "WordPress SEO optimalizálás",
      description: "Vegyél fel minden fontos fő- és mellékkulcsszót a SEO mezőkbe a jó rangsoroláshoz.",
      icon: Zap,
      items: ["H1 és H2 címek kérése", "Long-tail kulcsszavak", "Meta-leírás generálás kérése"]
    },
    {
      title: "WordPress belső hivatkozások",
      description: "A 'Belső link javaslatok' mezőbe másold be a meglévő cikkeid címeit.",
      icon: Mail,
      items: ["Releváns horgonyszövegek", "Cikkek összekapcsolása", "Visszapattanási arány javítása"]
    },
    {
      title: "WordPress összehasonlítás",
      description: "A 'Comparison Article' típusnál sorold fel az összes terméket, amit elemezni szeretnél.",
      icon: Building,
      items: ["Előny-hátrány táblázat kérése", "Ár-érték arány fókusz", "Végső győztes megadása"]
    }
  ],
  ai: [
    {
      title: "A/B Tesztelés használata",
      description: "Bekapcsolásakor az AI 3 verziót ír - használd ezt a legjobb hangnem megtalálására.",
      icon: Zap,
      items: ["Különböző hook tesztelése", "CTA hatékonyság mérése", "Stílusvariációk elemzése"]
    },
    {
      title: "AI Képgenerálás: Részletek",
      description: "A 'Kép leírása' mezőbe írj szöget, fényt és textúrát a profi eredményért.",
      icon: ImageIcon,
      items: ["'Szemmagasságból fotózva'", "'Drámai árnyékok'", "'Minimalista, tiszta iroda'"]
    },
    {
      title: "Perplexity Research scope",
      description: "Válaszd ki a kutatási irányokat: pl. versenytársak elemzése vagy GYIK gyűjtés.",
      icon: Search,
      items: ["Naprakész források kérése", "Adat-központú érvelés", "Források feltüntetése"]
    },
    {
      title: "Fájl feltöltés és elemzés",
      description: "Töltsd fel a PDF-et vagy képet, és kérd meg az AI-t konkrét adatok kinyerésére.",
      icon: RefreshCcw,
      items: ["Adatok értelmezése", "Fájlból nyert vizuális stílus", "Tartalmi összefoglaló kérése"]
    },
    {
      title: "Iteráció a Strategisttal (Enterprise Pro)",
      description: "Generálás előtt chatelj a Smart Strategisttal az ötletek validálásához vagy a kutatási adatok mélyebb elemzéséhez.",
      icon: Brain,
      items: ["Kampányvázlat kérése", "Célközönség finomítása", "AI által javasolt kulcsszavak"]
    },
    {
      title: "Brand Profil 'Tanítás'",
      description: "Töltsd ki a Stílus Kérdőívet a profilodban, hogy az AI 'megismerjen'.",
      icon: PenTool,
      items: ["Egyedi márkahang rögzítése", "Tiltott szavak állandósítása", "Hosszú távú konzisztencia"]
    },
    {
      title: "Nyelv és Stílus fókusz",
      description: "Az űrlapon válaszd ki a célnyelvet és a kívánt szakmai mélységet.",
      icon: Languages,
      items: ["Kezdő vs Haladó szint", "Helyi nyelvi sajátosságok", "Kulturális hivatkozások"]
    },
    {
      title: "AI Prompt 'Hackek'",
      description: "Használj szakkifejezéseket a leírás mezőben a professzionálisabb kimenetért.",
      icon: MessageSquare,
      items: ["'Írj úgy, mint egy SEO szakértő'", "'Dinamikus, pörgős stílus'", "'Tekintélyelvű hangvétel'"]
    },
    {
      title: "Kép-Szöveg egység",
      description: "Instruáld úgy a képet, hogy az tükrözze a szövegben leírt hangulatot.",
      icon: Layers,
      items: ["Metaforikus képi világ", "Vizuális konzisztencia", "Brand színek említése"]
    }
  ],
  marketing: [
    {
      title: "Releváns Kulcsszavazás",
      description: "A 'Fő kulcsszó' mezőbe azt írd, amire a vevőd tényleg rákeresne a Google-ben.",
      icon: Hash,
      items: ["Keresési szándék szerinti szó", "Mellékkulcsszavak listázása", "Long-tail (hosszú) kifejezések"]
    },
    {
      title: "Pain-Agitate-Solve (PAS)",
      description: "Kérd meg az AI-t az 'Összetettebb instrukciók' között a PAS képlet használatára.",
      icon: Brain,
      items: ["Vevői fájdalom azonosítása", "Probléma fokozása AI-val", "Megoldás bemutatása megmentőként"]
    },
    {
      title: "Brand identitás őrzése",
      description: "Mindig válaszd ki a megfelelő Brand Profil az űrlap fejlécében generálás előtt.",
      icon: Target,
      items: ["Egységes arculat mindenhol", "Értékrend szerinti szöveg", "Kontextus-függő profilváltás"]
    },
    {
      title: "AIDA értékesítési tölcsér",
      description: "Kérj figyelem-érdeklődés-vágy-cselekvés struktúrát a tartalomhoz.",
      icon: TrendingUp,
      items: ["Vágykeltés az olvasóban", "Érzelmi hook használata", "Egyértelmű 'Call to Action'"]
    },
    {
      title: "Sztorivá alakítás",
      description: "A téma megadásakor írd be: 'Mesélj el egy történetet egy ügyfélről, aki...'",
      icon: BookOpen,
      items: ["Emberközpontú tartalom", "Érzelmi kapcsolódás", "Tanulságos lezárás kérése"]
    },
    {
      title: "Social Proof beépítése",
      description: "A 'További adatok' mezőbe írj be egy vevői véleményt, amit az AI feldolgozhat.",
      icon: Users,
      items: ["Valós számok használata", "Elégedettség bizonyítékai", "Hitelesség növelése"]
    },
    {
      title: "USP (Egyedi értékajánlat)",
      description: "Világosan írd le az űrlapon, miért jobb a te ajánlatod, mint a másé.",
      icon: Zap,
      items: ["Versenyelőny megnevezése", "Különleges ajánlat leírása", "Garanciavállalás kiemelése"]
    },
    {
      title: "Haszon fókuszú írás",
      description: "Instruáld az AI-t, hogy a funkciók helyett a vevői HASZNOT hangsúlyozza.",
      icon: Award,
      items: ["'Miért jó ez a vevőnek?'", "Életminőség javulás kérése", "Idő/Pénz megtakarítás fókusza"]
    },
    {
      title: "Interakciós triggerek",
      description: "Kérj záró kérdést a posztiba, ami konkrét választ generál az olvasóból.",
      icon: MessageCircle,
      items: ["Választási lehetőség (A vagy B)", "Véleménykérés megadása", "Kihívás indítása a posztban"]
    }
  ],
  strategy: [
    {
      title: "Lead Generálási stratégia",
      description: "Válaszd a 'Lead generálás' célt az űrlapon az értékesítési tölcsér etetéséhez.",
      icon: Target,
      items: ["Ingyenes csali felajánlása", "Kupont tartalmazó CTA", "Értékalapú érdeklődéskeltés"]
    },
    {
      title: "Bevezető (Launch) kampány",
      description: "Használd a 'Kampány mód'-ot 7-14 napos termékbevezető poszt-sorozat írására.",
      icon: Rocket,
      items: ["Fokozatos várakozáskeltés", "Bejelentés időzítése", "Felhasználói igény megteremtése"]
    },
    {
      title: "Szakértői státusz építés",
      description: "LinkedIn Edukatív poszt típussal és mély elemzéssel építs tekintélyt.",
      icon: Award,
      items: ["Iparági trendek elemzése", "Saját 'titkos recept' megosztása", "Szakmai vitaindító kérése"]
    },
    {
      title: "Esemény alapú marketing",
      description: "Állíts be naptári eseményt és írass hozzá 'visszaszámlálás' típusú posztokat.",
      icon: Calendar,
      items: ["Időbeli szűkösség jelzése", "Utolsó esély üzenetek", "Személyes meghívó hangvétel"]
    },
    {
      title: "Termékcsomag promotion",
      description: "A Comparison type helyett használd a Blogot csomagajánlatok bemutatására.",
      icon: Package,
      items: ["Különböző szintek leírása", "Best-seller kiemelése", "Kiszámítható megtakarítás"]
    },
    {
      title: "Tartalom újrahasznosítás",
      description: "Tölts fel egy régi blogcikket és instruáld az AI-t: 'Készíts belőle 5 Insta posztot'.",
      icon: RefreshCw,
      items: ["Kiemelt gondolatok kinyerése", "Különböző formátumok (Reels/Kép)", "Konzisztens üzenetátvitel"]
    },
    {
      title: "Kérdezz-felelek (FAQ) cikk",
      description: "Válaszd az FAQ Article típust az ügyfélszolgálati terhelés csökkentéséhez.",
      icon: HelpCircle,
      items: ["Kifogáskezelés kérése", "Világos válasz struktúra", "Keresési intent (Információs)"]
    },
    {
      title: "Analitika-vezérelt módosítás",
      description: "Nézd meg a sikeres posztjaid kulcsszavait, és használd őket a következő generálásnál.",
      icon: BarChart3,
      items: ["Sikeres típusok ismétlése", "Alacsony elérésűek javítása", "Trendkövető téma javaslatok"]
    },
    {
      title: "Verseny előny elemzés",
      description: "Használd a Comparison Article típust a konkurens eszközök kiváltására.",
      icon: Columns,
      items: ["Fair összehasonlítás kérése", "Saját előnyök dominálása", "Választást segítő érvek listázása"]
    }
  ],
  psychology: [
    {
      title: "A Reciprocitás elve",
      description: "Instruáld az AI-t, hogy adjon valami értékes tippet ingyen a posztban.",
      icon: Gift,
      items: ["Hasznos tudás megosztása", "Ingyenes letölthető anyag", "Azonnali segítségnyújtás"]
    },
    {
      title: "Tekintélyelvű hivatkozás",
      description: "Add meg a 'Téma' mezőben a címeid: 'Marketing auditorunk szerint...'",
      icon: Award,
      items: ["Szakmai minősítés említése", "Évek óta tartó tapasztalat", "Díjnyertes szolgáltatás kiemelés"]
    },
    {
      title: "Társas bizonyíték (Népszerűség)",
      description: "A téma megadásakor írd be: 'Ezt a terméket már több mint 5000-en választották'.",
      icon: Users,
      items: ["Vevői számok megadása", "Népszerűségi ranglista", "Közösségi visszajelzés kérése"]
    },
    {
      title: "Elköteleződés (Kis lépés)",
      description: "Kérj az AI-tól egy nagyon egyszerű, választás alapú kérdést a poszt végére.",
      icon: CheckCircle2,
      items: ["'Húzd el jobbra vagy balra?'", "'Melyik szín tetszik: kék v piros?'", "Egybetűs komment kérése"]
    },
    {
      title: "Hiány és Sürgetés (FOMO)",
      description: "Mindenképp írd be a 'További adatok' közé az elérhető limitált darabszámot.",
      icon: AlarmClock,
      items: ["'Már csak 3 hely maradt'", "'Az ajánlat ma éjfélig él'", "Exkluzivitás érzésének keltése"]
    },
    {
      title: "Kedvelés és Szimpátia",
      description: "Diktálj be egy személyes sztorit az űrlapon: az emberek emberektől vásárolnak.",
      icon: Heart,
      items: ["Sebezhetőség megmutatása", "Közös ellenség képzése", "Humoros önirónia kérése"]
    },
    {
      title: "A Kontraszt elve",
      description: "A téma megadásakor írd le az 'Előtte' és 'Utána' állapotot a változás szemléltetésére.",
      icon: Columns,
      items: ["Probléma vs Megoldás kontraszt", "Ár-érték kontraszt felállítása", "Vizuális változás leírása AI-nak"]
    },
    {
      title: "Egyszerűség (Kognitív könnyedség)",
      description: "Kérj egyszerű mondatokat és közérthető nyelvezetet a bonyolult szakzsargon helyett.",
      icon: Zap,
      items: ["3 könnyű lépés ígérete", "Azonnal alkalmazható tippek", "Átlátható bulletpontos lista"]
    },
    {
      title: "A Váratlanság varázsa",
      description: "Válassz a 'Hook stílusánál' megosztó véleményt a figyelem megszakításához.",
      icon: Sparkles,
      items: ["Ellentmondásos állítás a startnál", "Meglepő statisztika bevetése", "Pattern interrupt kérése"]
    }
  ]
};

export default function TipsAndTricks() {
  const [activeCategory, setActiveCategory] = useState('filling');
  const [isContactOpen, setIsContactOpen] = useState(false);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-12">
      <header className="space-y-4">
        <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] text-primary opacity-60">
          <div className="w-12 h-[2px] bg-primary rounded-full" />
          Tudástár
        </div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-none uppercase">
          Tippek és <span className="text-primary">Trükkök</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl font-medium leading-relaxed">
          Sajátítsd el a profi tartalomgyártás titkait és hozz ki többet a SmartPhases Stúdió mesterséges intelligenciájából.
        </p>
      </header>

      {/* Categories Navigation */}
      <div className="flex flex-wrap gap-4 border-b border-border pb-6 overflow-x-auto no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all whitespace-nowrap ${
              activeCategory === cat.id 
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105' 
                : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            <cat.icon className="w-4 h-4" />
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode="wait">
          {categorizedTips[activeCategory as keyof typeof categorizedTips].map((tip, idx) => (
            <motion.div
              key={tip.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: idx * 0.1 }}
              className="glass-card p-8 rounded-[40px] border border-border/50 hover:border-primary/30 transition-all group relative flex flex-col h-full"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-inner">
                  <tip.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black tracking-tight uppercase leading-tight">{tip.title}</h3>
              </div>
              
              <p className="text-muted-foreground font-medium text-sm leading-relaxed mb-6 flex-grow">
                {tip.description}
              </p>

              <div className="space-y-4 pt-6 border-t border-border/50">
                <ul className="space-y-3">
                  {tip.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-xs font-bold text-foreground/80 leading-snug">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <section className="mt-24 p-12 bg-primary rounded-[56px] text-primary-foreground relative overflow-hidden shadow-2xl shadow-primary/30">
        <div className="absolute top-0 right-0 p-8 opacity-5 rotate-12 scale-150">
          <Brain className="w-96 h-96" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="max-w-xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-white">
              <Sparkles className="w-3 h-3" />
              Személyre szabott segítség
            </div>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-none uppercase">
              Még több segítségre van <span className="text-white/70">szükséged?</span>
            </h2>
            <p className="text-lg font-medium opacity-90 leading-relaxed text-white/90">
              Ügyfélszolgálatunk és értékesítési csapatunk készen áll, hogy megválaszolja a legvitatottabb kérdéseidet is a tartalommarketingről és az AI használatáról.
            </p>
            <div className="flex flex-wrap gap-4 pt-6">
              <button 
                onClick={() => setIsContactOpen(true)}
                className="bg-white text-primary px-10 py-5 rounded-[24px] font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-2xl shadow-black/20 flex items-center gap-3"
              >
                Lépj kapcsolatba velünk
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
            <div className="p-8 bg-white/10 backdrop-blur-md rounded-[32px] text-center space-y-2 border border-white/10 flex flex-col items-center justify-center min-w-[160px]">
              <span className="text-4xl font-black italic">24/7</span>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Elérhetőség</p>
            </div>
            <div className="p-8 bg-white/10 backdrop-blur-md rounded-[32px] text-center space-y-2 border border-white/10 flex flex-col items-center justify-center min-w-[160px]">
              <span className="text-4xl font-black italic">+15k</span>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Generált poszt</p>
            </div>
          </div>
        </div>
      </section>

      <ContactModal isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />
    </div>
  );
}
