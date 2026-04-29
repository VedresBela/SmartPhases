import React, { useState } from "react";
import { 
  Instagram, 
  Facebook, 
  Linkedin, 
  Layout, 
  CheckCircle2, 
  TrendingUp, 
  Brain, 
  Users, 
  ImageIcon, 
  Video, 
  Layers, 
  MessageSquare, 
  FileText, 
  Search, 
  HelpCircle,
  BarChart3,
  Target,
  Zap,
  MousePointer2,
  Rocket,
  Lightbulb,
  MapPin
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const platforms = [
  { 
    id: 'instagram', 
    label: 'Instagram', 
    icon: Instagram,
    color: 'text-primary',
    bg: 'bg-primary/10'
  },
  { 
    id: 'facebook', 
    label: 'Facebook', 
    icon: Facebook,
    color: 'text-primary',
    bg: 'bg-primary/10'
  },
  { 
    id: 'linkedin', 
    label: 'LinkedIn', 
    icon: Linkedin,
    color: 'text-primary',
    bg: 'bg-primary/10'
  },
  { 
    id: 'wordpress', 
    label: 'WordPress', 
    icon: Layout,
    color: 'text-primary',
    bg: 'bg-primary/10'
  },
];

const guideData = {
  instagram: [
    {
      title: "Képes poszt (egy kép)",
      usage: "A figyelem megállítására és vizuális hook-ra a legjobb választás.",
      psychology: "Vizuális dominancia: Az agy 60.000-szer gyorsabban dolgozza fel a képet, mint a szöveget.",
      stats: "Átlagosan 2x több interakció, mint a sima szöveges formátumoknál.",
      icon: ImageIcon,
      whenToUse: "Termékfotókhoz, hangulati képekhez, esztétikai élmény nyújtásához."
    },
    {
      title: "Lapozható (Carousel) poszt",
      usage: "Mélyebb sztorikhoz, 'hogyan készül' tartalmakhoz és edukációhoz.",
      psychology: "Kíváncsiság és interaktivitás: A lapozás mozdulata fokozza az elköteleződést.",
      stats: "A legmagasabb elköteleződési ráta slide-onként az összes nem-videós formátum közül.",
      icon: Layers,
      whenToUse: "Információ-gazdag tartalmakhoz, esztétikus sorozatokhoz, tanácsok listázásához."
    },
    {
      title: "Rövid videó (Reel) szövege",
      usage: "Vírusos terjedéshez és az elérés maximalizálásához.",
      psychology: "Dopamin-löket: A gyors vágások és a zene azonnali szórakoztató élményt nyújtanak.",
      stats: "Akár 2.5x nagyobb organikus elérés a statikus posztokhoz képest.",
      icon: Video,
      whenToUse: "Trendek meglovagolásához, szórakoztatáshoz, pörgős márka-edukációhoz."
    },
    {
      title: "Tippos / edukációs poszt",
      usage: "Bizalomépítés és szakértői státusz rögzítése.",
      psychology: "Reciprocitás: Aki ingyen segít, attól nagyobb eséllyel fognak vásárolni.",
      stats: "30%-kal több mentés (save), ami az algoritmus számára a legfontosabb jelzés.",
      icon: Lightbulb,
      whenToUse: "Hasznos tanácsokhoz, iparági titkok megosztásához."
    },
    {
      title: "Kérdés / interakciós poszt",
      usage: "Párbeszéd indítása és a közösség bevonása.",
      psychology: "Valahová tartozás igénye: A válaszadók megbecsültnek érzik magukat, ha kikérik a véleményüket.",
      stats: "A kommentszám növelésével pörgeti fel az algoritmust.",
      icon: MessageSquare,
      whenToUse: "Közvélemény-kutatáshoz, választáshoz (A vagy B), véleménykéréshez."
    },
    {
      title: "Ajánlat / promóció",
      usage: "Közvetlen értékesítés és kampány lezárás.",
      psychology: "Sürgetés (Urgency): A limitált idejű ajánlat cselekvésre ösztönöz.",
      stats: "A CTR (átkattintási arány) ennél a legmagasabb egy jó CTA-val.",
      icon: Zap,
      whenToUse: "Akciókhoz, kuponkódokhoz, új termék bevezetésekor."
    },
    {
      title: "Story szövegterv",
      usage: "Napi jelenlét, személyesség és a márkák 'háttér' bemutatása.",
      psychology: "FOMO (félve a lemaradástól): A 24 óra alatt eltűnő tartalom azonnali megtekintést generál.",
      stats: "A követők 15-25%-a rendszeresen nézi a story-kat.",
      icon: Target,
      whenToUse: "Kulisszák mögé, napi rutinokhoz, gyors hírekhez."
    }
  ],
  facebook: [
    {
      title: "Linkmegosztás rövid leírással",
      usage: "Forgalomterelés külső weboldalra, blogra.",
      psychology: "Információszerzési vágy: A jól megfogalmazott teaser kattintásra ösztönöz.",
      stats: "A közösségi forgalom 70%-át ez a típus adja a Facebook-on.",
      icon: Search,
      whenToUse: "Cikkek, kampányoldalak, külső katalógusok ajánlásához."
    },
    {
      title: "Sima szöveges poszt",
      usage: "Közvetlen üzenet, statisztika, vagy rövid gondolat.",
      psychology: "Hitelesség: A sallangmentes szöveg őszintébbnek tűnik a hírfolyamban.",
      stats: "A rövid (<80 karakter) szöveges posztok engagementje 60%-kal magasabb.",
      icon: FileText,
      whenToUse: "Hírekhez, személyes gondolatokhoz, diskurzus indításához."
    },
    {
      title: "Képes poszt",
      usage: "Érzelmi bevonódás és termékfókusz.",
      psychology: "Érzelmi rezonancia: A képek mélyebb kötődést váltanak ki az olvasóból.",
      stats: "2.3x több interakció, mint a képet nem tartalmazó posztoknál.",
      icon: ImageIcon,
      whenToUse: "Vizuális bemutatókhoz, brandinghez, inspirációhoz."
    },
    {
      title: "Tippos / listázós poszt",
      usage: "Értékadás gyors, emészthető formában.",
      psychology: "Kezelhetőség: A listák rendezett érzetet adnak, könnyebb befogadni az információt.",
      stats: "Kiemelkedő megosztási arány (share), ami a növekedés motorja.",
      icon: CheckCircle2,
      whenToUse: "Listákhoz, checklista-szerű tartalmakhoz."
    },
    {
      title: "Kérdés / interakciós poszt",
      usage: "Az algoritmus hergelése sok-sok hozzászólással.",
      psychology: "Önkifejezés: Az emberek imádják megosztani a saját tapasztalataikat.",
      stats: "A kérdés típusú posztok 100%-kal több kommentet kapnak.",
      icon: MessageSquare,
      whenToUse: "Választási dilemmákhoz, személyes történetek kérdezéséhez."
    },
    {
      title: "Ajánlat / szolgáltatás promóció",
      usage: "Konkrét értékesítés és forgalomnövelés.",
      psychology: "Exkluzivitás: Az akciós posztok a 'jó vétel' örömét ígérik.",
      stats: "Magas konverziós ráta célzott marketinggel.",
      icon: Rocket,
      whenToUse: "Szezonális ajánlatokhoz, szolgáltatások bemutatásához."
    },
    {
      title: "Facebook Story / mini történet",
      usage: "Gyors, személyes kapcsolattartás.",
      psychology: "Emberi közelség: A nyersebb tartalom közelebb hozza a márkát a követőhöz.",
      stats: "Fokozatosan növekvő nézettség a Facebook user bázison belül.",
      icon: Video,
      whenToUse: "Gyors update-ekhez, pillanatnyi hangulatokhoz."
    }
  ],
  linkedin: [
    {
      title: "Szakmai gondolat / véleményposzt",
      usage: "Szakmai tekintély és véleményvezérség (Thought Leadership) építése.",
      psychology: "Authority Bias: Aki magabiztosan oszt meg szakmai véleményt, azt szakértőnek tekintik.",
      stats: "Magas minőségű lead-generáló potenciál cégvezetők körében.",
      icon: BarChart3,
      whenToUse: "Iparági trendek elemzéséhez, megosztó szakmai témákhoz."
    },
    {
      title: "Edukatív / szakértői poszt",
      usage: "Tudásmegosztás és bizalmi tőke építése.",
      psychology: "Kompetencia-bizalom: A mély szakmai tudás demonstrálása csökkenti a vásárlási gátat.",
      stats: "3x több megkeresés a hasznos, tanító jellegű tartalmak után.",
      icon: Brain,
      whenToUse: "Útmutatókhoz, szakmai tippekhez, technikai leírásokhoz."
    },
    {
      title: "LinkedIn Story / személyes tapasztalat",
      usage: "Az emberi arc megmutatása a szakmai profil mögött.",
      psychology: "Similarity Bias: Az emberek szívesebben üzletelnek olyanokkal, akikhez hasonlítani tudnak.",
      stats: "Kiemelkedő engagement arány a személyes, sebezhetőbb posztoknál.",
      icon: Users,
      whenToUse: "Karrierutakhoz, tanulságos hibákhoz, sikertörténetekhez."
    },
    {
      title: "Tippos / keretrendszeres poszt",
      usage: "Azonnal alkalmazható megoldások nyújtása.",
      psychology: "Eredményorientáltság: A keretrendszerek a gyors haladás ígéretét hordozzák.",
      stats: "Magas mentési arány szakmai csoportokban.",
      icon: Layers,
      whenToUse: "Checklistákhoz, módszertanok bemutatásához."
    },
    {
      title: "Cikkmegosztás (linkes poszt)",
      usage: "Mély szakmai elemzések vagy hírek terjesztése.",
      psychology: "Intellektuális érték: A releváns források megosztása jelzi a naprakészséget.",
      stats: "Alacsonyabb elérés, de magasabb minőségű kattintások a céloldalra.",
      icon: FileText,
      whenToUse: "Külső cikkek, saját blogbejegyzések ajánlásához."
    },
    {
      title: "Szolgáltatás / ajánlat (finoman)",
      usage: "B2B értékesítési tölcsér etetése.",
      psychology: "Megoldás-fókusz: Nem terméket, hanem megoldást kínál a problémára.",
      stats: "Professzionális környezetben a legmagasabb ticket árú eladásokat generálja.",
      icon: Target,
      whenToUse: "Portfólió elemekhez, esettanulmány sikerek után."
    },
    {
      title: "Kérdés / diskurzusindító poszt",
      usage: "Networking és kapcsolatépítés.",
      psychology: "Szakmai önérzet: Az emberek szeretnek hozzátenni a szakmai vitákhoz.",
      stats: "A hálózat másodlagos eléréseinek (connections of connections) leggyorsabb aktiválása.",
      icon: MessageSquare,
      whenToUse: "Trendek megvitatásához, tanácskéréshez szakmai közösségtől."
    }
  ],
  wordpress: [
    {
      title: "Blogcikk vázlat (vázlatos)",
      usage: "A SEO stratégia és a tartalom tervezésének első lépése.",
      psychology: "Kezdő elköteleződés: A vázlat segít túllendülni az 'üres lap' szindrómán.",
      stats: "A jól strukturált vázlat 40%-kal csökkenti a tényleges írási időt.",
      icon: FileText,
      whenToUse: "Brainstorminghoz, gyors ötleteléshez, tartalom tervezéshez."
    },
    {
      title: "Teljes blogcikk (kifejtett)",
      usage: "SEO forgalom építése és kimerítő szakértői státusz.",
      psychology: "Kognitív bizalom: A részletes, mindenre kiterjedő válaszok építik a legerősebb bizalmat.",
      stats: "A 2000+ szavas cikkek 77%-kal több backlinket kapnak a Google-ben.",
      icon: Layout,
      whenToUse: "Pillér tartalmakhoz, komplex témák feldolgozásához, SEO növeléshez."
    },
    {
      title: "Termékismertető blogcikk",
      usage: "Vásárlási kedv felkeltése részletes bemutatóval.",
      psychology: "Vásárlási magabiztosság: A funkciók haszonná fordítása csökkenti a vásárlási stresszt.",
      stats: "Közvetlen konverziós pont a funnel alján.",
      icon: Zap,
      whenToUse: "Új termékeknél, komplex szolgáltatások érthetővé tételénél."
    },
    {
      title: "Összehasonlító cikk",
      usage: "A hezitáló vásárlók meggyőzése.",
      psychology: "Kontraszt-elv: A termékek egymás mellé állítása segít az agynak meghozni a döntést.",
      stats: "Az egyik legmagasabb ROI-val rendelkező tartalomtípus (A vs B).",
      icon: Layers,
      whenToUse: "Termékvariációknál, konkurencia elemzésnél.",
    },
    {
      title: "FAQ / kérdésalapú cikk",
      usage: "SEO elérés és ügyfélszolgálati terhelés csökkentése.",
      psychology: "Bizonytalanság-kerülés: A válaszok megadják a biztonságérzetet a döntéshez.",
      stats: "A 'People Also Ask' szekcióba való bekerülés leggyorsabb útja.",
      icon: HelpCircle,
      whenToUse: "Tipikus vevői panaszok/kérdések kezeléséhez."
    },
    {
      title: "Lokális szolgáltatási blogcikk",
      usage: "Helyi SEO és lokális vevőszerzés.",
      psychology: "Közelség elve: A helyi vonatkozások növelik a relevancia és elérhetőség érzetét.",
      stats: "A 'közelemben' keresésekre való optimalizálás alapköve.",
      icon: MapPin,
      whenToUse: "Város-specifikus szolgáltatásokhoz, lokális kampányokhoz."
    }
  ]
};

export default function PlatformGuide() {
  const [activePlatform, setActivePlatform] = useState('instagram');

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-12 mikro-topo-bg">
      <header className="space-y-4">
        <div className="flex items-center gap-3 font-black text-[11px] uppercase tracking-[0.3em] text-primary">
          <div className="w-12 h-[2px] bg-primary rounded-full" />
          Tudásbázis
        </div>
        <h1 className="text-5xl md:text-8xl font-black tracking-tight leading-[0.95] uppercase text-foreground">
          Platform <span className="text-primary uppercase">Választó</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl font-medium leading-relaxed">
          Szakmai útmutató a SmartPhases Stúdiótól. Ismerd meg az alkalmazást platformonként, és válaszd a célodhoz leginkább illő formátumot.
        </p>
      </header>

      {/* Platform Navigation */}
      <div className="flex flex-wrap gap-4 border-b border-border/50 pb-8 overflow-x-auto no-scrollbar">
        {platforms.map((p) => {
          const Icon = p.icon;
          const isActive = activePlatform === p.id;
          return (
            <button
              key={p.id}
              onClick={() => setActivePlatform(p.id)}
              className={`flex items-center gap-3 px-8 py-4 rounded-full font-black text-xs uppercase tracking-widest transition-all whitespace-nowrap ${
                isActive 
                  ? 'bg-primary text-primary-foreground shadow-xl shadow-primary/20 scale-105' 
                  : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : p.color}`} />
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence mode="wait">
          {guideData[activePlatform as keyof typeof guideData].map((item, idx) => {
            const Icon = item.icon || HelpCircle;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card p-10 rounded-[48px] border border-border/50 hover:border-primary/40 transition-all group relative flex flex-col h-full bg-white/5"
              >
                <div className="flex items-center gap-5 mb-8">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-inner">
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight uppercase leading-tight text-foreground">{item.title}</h3>
                </div>
                
                <div className="space-y-8 flex-grow">
                  <div className="space-y-3">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary/70">Stratégiai felhasználás</h4>
                    <p className="text-base font-bold text-foreground leading-relaxed">
                      "{item.usage}"
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary/70">Pszichológiai háttér</h4>
                    <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                      {item.psychology}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary/70">Statisztikai adatok</h4>
                    <div className="text-sm font-bold text-foreground/90 leading-relaxed bg-[#0F2E48]/5 dark:bg-white/5 p-4 rounded-3xl border border-border/20">
                      {item.stats}
                    </div>
                  </div>
                </div>

                <div className="mt-10 pt-8 border-t border-border/50">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-black uppercase tracking-widest text-foreground/60 mb-1">SmartPhases Javaslat</h4>
                      <p className="text-sm font-bold text-muted-foreground/80 leading-snug">
                        {item.whenToUse}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <section className="mt-24 p-16 bg-primary rounded-[64px] text-primary-foreground relative overflow-hidden shadow-2xl shadow-primary/30">
        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 scale-150">
          <Zap className="w-96 h-96" />
        </div>
        
        <div className="relative z-10 text-center max-w-3xl mx-auto space-y-10">
          <h2 className="text-5xl md:text-7xl font-black tracking-tight leading-[0.95] uppercase">
            Platform <span className="text-white/80 uppercase">Független</span> siker
          </h2>
          <p className="text-2xl font-medium opacity-95 leading-relaxed text-white/90">
            A tartalom a király, de a környezet a birodalom. Használd szakértői útmutatónkat a konverziómaximalizáláshoz.
          </p>
        </div>
      </section>
    </div>
  );
}
