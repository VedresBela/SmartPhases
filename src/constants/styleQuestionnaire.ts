export const STYLE_PROFILES = [
  { id: 1, name: 'Hivatalos és pontos', definition: 'Precíz, hivatalos, szabályokra épülő.', example: 'Az ingatlan értékét a piaci trendek és a jogszabályok alapján határozzuk meg.' },
  { id: 2, name: 'Tanító és segítőkész', definition: 'Lépésről lépésre tanít, érthető példákkal.', example: 'Először nézzük meg, mit jelent a fogalom, majd három példán keresztül megérted a működését.' },
  { id: 3, name: 'Laza és baráti', definition: 'Tegeződő, beszélgetős, olvasóval közeli kapcsolatot keres.', example: 'Szia, örülök, hogy olvasod ezt! Hidd el, nem is olyan bonyolult, mint gondolnád.' },
  { id: 4, name: 'Lelkesítő', definition: 'Lelkesít, bátorít, pozitív energiát ad.', example: 'Bárhol tartasz most, hidd el, képes vagy előrelépni.' },
  { id: 5, name: 'Vicces és szórakoztató', definition: 'Könnyed, vicces fordulatokkal fűszerezett.', example: 'Ez a szabály annyira logikus, mint hogy a szomszéd kutyája mindig ugat, ha postás jön.' },
  { id: 6, name: 'Sztorizós és személyes', definition: 'Saját élményeken, sztorikon keresztül magyaráz.', example: 'Amikor először néztem meg egy romos házat, azt hittem, semmi értelme… aztán kiderült, kincsre bukkantam.' },
  { id: 7, name: 'Kreatív és látványos', definition: 'Hasonlatokkal, metaforákkal, képekkel dolgozik.', example: 'Az ingatlanpiac olyan, mint egy hullámvasút: fel-le váltakoznak az árak.' },
  { id: 8, name: 'Bátor és vitaindító', definition: 'Éles kijelentésekkel sokkol, vitát indít.', example: 'Ha most nem adod el a lakásod, éveket veszítesz.' },
  { id: 9, name: 'Együttérző', definition: 'Az olvasó érzéseire reagál, együttérző.', example: 'Érthető, hogy félsz a döntéstől. Sokakban ugyanez a bizonytalanság él.' },
  { id: 10, name: 'Rövid és lényegre törő', definition: 'Rövid, tömör, lényegre törő.', example: 'Vásárlás előtt: nézd meg a tulajdoni lapot. Pont.' },
  { id: 11, name: 'Választékos és elegáns', definition: 'Választékos, szép nyelvezet, kifinomult stílus.', example: 'A terek harmóniája az ember lelkének nyugalmat ajándékoz.' },
  { id: 12, name: 'Gyakorlatias tippek', definition: 'Tippeket, konkrét tanácsokat ad.', example: 'Ha eladásra készíted fel a lakást, fesd át fehérre a falakat – ez mindig növeli a vonzerőt.' },
  { id: 13, name: 'Jövőbe tekintő', definition: 'Trendekről, nagy ívű jövőképekről ír.', example: 'A jövő ingatlanpiaca a fenntarthatóságról és az okosotthonokról fog szólni.' },
  { id: 14, name: 'Beszélgetést kezdeményező', definition: 'Kérdésekkel, felhívásokkal vonja be az olvasót.', example: 'Te mit gondolsz, érdemes most vásárolni, vagy várnál?' },
  { id: 15, name: 'Elemző és összehasonlító', definition: 'Problémákat kiemel, összehasonlít, elemez.', example: 'Az árak növekedtek, de a kereslet gyengült – ez ellentmondásos helyzetet szül.' },
  { id: 16, name: 'Vidám és pozitív', definition: 'Mindent a jó oldaláról mutat meg.', example: 'Minden válság egy új lehetőség kezdete.' },
  { id: 17, name: 'Őszinte és tényszerű', definition: 'Nem szépít, nem dramatizál, hanem tényekre szorítkozik.', example: 'Az ingatlan jelenlegi állapota jelentős felújítást igényel.' },
  { id: 18, name: 'Szenvedélyes és érzelmes', definition: 'Erős érzelmekkel, szenvedéllyel ír.', example: 'Ez a ház nemcsak téglák halmaza – egy álom szíve dobog benne.' },
  { id: 19, name: 'Csípős és ironikus', definition: 'Csípős, gúnyos humorral él.', example: 'Persze, a bankok mindig a te érdekeidet nézik… igaz?' },
  { id: 20, name: 'Adatokra épülő', definition: 'Számokkal, grafikonokkal, táblázatokkal magyaráz.', example: 'A múlt hónapban az átlagár 5%-kal csökkent – íme a grafikon.' },
];

export const STYLE_MATRIX = {
  'Hivatalos és pontos': { structure: 'Logikus, hierarchikus felépítés (bevezetés – tények – következtetés).', form: 'Hosszabb bekezdések, adatok, lábjegyzetek.' },
  'Tanító és segítőkész': { structure: 'Lépésről lépésre haladó struktúra.', form: 'Alcímek, listák, példák, „hogyan” bontások.' },
  'Laza és baráti': { structure: 'Lazább szerkezet, beszélgetéshez hasonló.', form: 'Rövid bekezdések, kérdések, közvetlen megszólítások.' },
  'Lelkesítő': { structure: 'Fokozás → tetőpont → cselekvésre ösztönzés.', form: 'Rövid mondatok, felkiáltások, CTA a végén.' },
  'Vicces és szórakoztató': { structure: 'Nincs szigorú szerkezet, inkább poénokra épül.', form: 'Rövid, pattogós mondatok, szójátékok, közbevetések.' },
  'Sztorizós és személyes': { structure: 'Narratív ív (kezdet – konfliktus – tanulság).', form: 'Hosszabb folyószöveg, élményszerű leírás.' },
  'Kreatív és látványos': { structure: 'Szabadabb, asszociatív felépítés.', form: 'Metaforák, képek, festői szófordulatok.' },
  'Bátor és vitaindító': { structure: 'Rövid, ütős állításokra épül.', form: 'Felkiáltójelek, kihívó kérdések, erős kontrasztok.' },
  'Együttérző': { structure: 'Probléma – együttérzés – megoldás.', form: '„Értem, hogy…” kezdetű mondatok, lágy hangnem.' },
  'Rövid és lényegre törő': { structure: 'Csak a lényeg, minden sallang nélkül.', form: 'Nagyon rövid mondatok, bullet pontok.' },
  'Választékos és elegáns': { structure: 'Ív és harmónia, klasszikus retorikai szerkezet.', form: 'Hosszabb, választékos mondatok, irodalmi hangulat.' },
  'Gyakorlatias tippek': { structure: 'Probléma → gyakorlati tipp → megoldás.', form: 'Rövid tanácsok, tippek, to-do formátum.' },
  'Jövőbe tekintő': { structure: 'Mostani helyzet → jövőkép → következmények.', form: 'Nagy ívű bekezdések, jövő idő, trendek.' },
  'Beszélgetést kezdeményező': { structure: 'Kérdés–válasz–vita indítás.', form: 'Közvetlen kérdések, megszólítások, több „te”.' },
  'Elemző és összehasonlító': { structure: 'Összehasonlítás (előny–hátrány).', form: 'Táblázatok, elemzések, hosszabb érvek.' },
  'Vidám és pozitív': { structure: 'Negatív → pozitív fordulat.', form: 'Rövid, pozitív végkicsengésű bekezdések.' },
  'Őszinte és tényszerű': { structure: 'Tények felsorolása, kommentár nélkül.', form: 'Száraz, adatokkal teli, kevés díszítés.' },
  'Szenvedélyes és érzelmes': { structure: 'Érzelmi hullámív (feszültség–katarzis).', form: 'Felkiáltások, erős jelzők, drámai fokozás.' },
  'Csípős és ironikus': { structure: 'Állítás → gúnyos megjegyzés → csattanó.', form: 'Rövid, csípős mondatok, ironikus idézőjelek.' },
  'Adatokra épülő': { structure: 'Adat → grafikon → értelmezés.', form: 'Táblázatok, grafikonok, infografika.' },
};

export const STYLE_QUESTIONNAIRE = [
  {
    id: 1,
    question: 'Hogyan kezdenél egy cikket?',
    options: [
      { label: '„Az adatok azt mutatják, hogy…”', style: 'Hivatalos és pontos' },
      { label: '„Nézzük meg együtt, lépésről lépésre…”', style: 'Tanító és segítőkész' },
      { label: '„Szia, örülök, hogy itt vagy!”', style: 'Laza és baráti' },
      { label: '„Amikor e gondolat először megfogalmazódott bennem...”', style: 'Választékos és elegáns' },
      { label: '„Ez egy lehetőség, hogy te is szintet lépj.”', style: 'Lelkesítő' },
    ]
  },
  {
    id: 2,
    question: 'Hogyan írnál egy vitás helyzetről?',
    options: [
      { label: 'Jogszabályokra és tényekre hivatkozva.', style: 'Hivatalos és pontos' },
      { label: 'Logikus érvekkel tisztázva.', style: 'Tanító és segítőkész' },
      { label: 'Empatikusan, az érzésekre reagálva.', style: 'Együttérző' },
      { label: 'Humorral oldva.', style: 'Vicces és szórakoztató' },
      { label: '„Minden helyzetben van valami tanulság, ami előrevisz.”', style: 'Vidám és pozitív' },
    ]
  },
  {
    id: 3,
    question: 'Hogyan adnál át egy tanulságot?',
    options: [
      { label: 'Precíz összefoglalással.', style: 'Hivatalos és pontos' },
      { label: 'Példán keresztül, tanító jelleggel.', style: 'Tanító és segítőkész' },
      { label: 'Rövid, lényegre törő mondattal.', style: 'Rövid és lényegre törő' },
      { label: 'Lelkesítő üzenettel.', style: 'Lelkesítő' },
      { label: '„Adj hozzá egy azonnal kipróbálható tanácsot, amit bárki alkalmazhat.”', style: 'Gyakorlatias tippek' },
    ]
  },
  {
    id: 4,
    question: 'Hogyan írnál a hibáidról?',
    options: [
      { label: 'Röviden, tárgyilagosan.', style: 'Rövid és lényegre törő' },
      { label: 'Tanulságként, hogy más tanulhasson belőle.', style: 'Tanító és segítőkész' },
      { label: '„Közvetlenül, baráti hangnemben elmesélve.”', style: 'Laza és baráti' },
      { label: 'Humorral: „Na, ezt jól elbénáztam!”', style: 'Vicces és szórakoztató' },
      { label: 'Személyes sztoriként.', style: 'Sztorizós és személyes' },
    ]
  },
  {
    id: 5,
    question: 'Hogyan szólítanád meg az olvasót?',
    options: [
      { label: '„Tisztelt Olvasó!”', style: 'Hivatalos és pontos' },
      { label: '„Nézzük át együtt…”', style: 'Tanító és segítőkész' },
      { label: '„Képzeld el, hogy te is ebben a helyzetben vagy…”', style: 'Laza és baráti' },
      { label: '„Te mit gondolsz erről?”', style: 'Beszélgetést kezdeményező' },
      { label: '„Értem, hogy ez nehéz lehet neked.”', style: 'Együttérző' },
    ]
  },
  {
    id: 6,
    question: 'Hogyan magyarázol el egy bonyolult fogalmat?',
    options: [
      { label: 'Szakszerű definícióval.', style: 'Hivatalos és pontos' },
      { label: 'Lépésről lépésre, logikusan.', style: 'Tanító és segítőkész' },
      { label: 'Egy rövid sztorival.', style: 'Sztorizós és személyes' },
      { label: 'Metaforával: „Olyan ez, mint egy puzzle.”', style: 'Kreatív és látványos' },
      { label: 'Egy frappáns, rövid mondattal.', style: 'Rövid és lényegre törő' },
    ]
  },
  {
    id: 7,
    question: 'Hogyan írsz egy pozitív hírről?',
    options: [
      { label: 'Tárgyilagosan, adatokkal.', style: 'Hivatalos és pontos' },
      { label: '„Lépésről lépésre elmagyarázva, miért jó ez a hír.”', style: 'Tanító és segítőkész' },
      { label: 'Lelkes, baráti hangon.', style: 'Laza és baráti' },
      { label: 'Inspirálóan, motiválva.', style: 'Lelkesítő' },
      { label: 'Vicces fordulatokkal.', style: 'Vicces és szórakoztató' },
    ]
  },
  {
    id: 8,
    question: 'Hogyan írnál egy negatív hírről?',
    options: [
      { label: '„A helyzet sajnos kedvezőtlen, a tények alapján jelentős veszteséggel kell számolni.”', style: 'Őszinte és tényszerű' },
      { label: '„Együttérző hangon, figyelembe véve az érintettek érzéseit.”', style: 'Együttérző' },
      { label: 'Röviden, lényegre törve.', style: 'Rövid és lényegre törő' },
      { label: 'Pozitív oldalt kiemelve.', style: 'Vidám és pozitív' },
      { label: 'Humorral, oldva a feszültséget.', style: 'Vicces és szórakoztató' },
    ]
  },
  {
    id: 9,
    question: 'Hogyan építed fel a mondatokat?',
    options: [
      { label: 'Hosszú, precíz szerkezetekkel.', style: 'Hivatalos és pontos' },
      { label: 'Közepesen hosszú, érthető mondatokkal.', style: 'Tanító és segítőkész' },
      { label: 'Rövid, tömör stílusban.', style: 'Rövid és lényegre törő' },
      { label: 'Képies, metaforikus fordulatokkal.', style: 'Kreatív és látványos' },
      { label: 'Ironikusan, játékos éllel.', style: 'Csípős és ironikus' },
    ]
  },
  {
    id: 10,
    question: 'Hogyan írsz egy tanulságos helyzetről?',
    options: [
      { label: 'Szabályokra hivatkozva.', style: 'Hivatalos és pontos' },
      { label: 'Érthetően, magyarázva.', style: 'Tanító és segítőkész' },
      { label: 'Személyes történettel.', style: 'Sztorizós és személyes' },
      { label: 'Inspiráló példával.', style: 'Lelkesítő' },
      { label: 'Kritikus elemzéssel.', style: 'Elemző és összehasonlító' },
    ]
  },
  {
    id: 11,
    question: 'Hogyan vonnád be az olvasót?',
    options: [
      { label: 'Formális megszólítással.', style: 'Hivatalos és pontos' },
      { label: 'Érthető kérdésekkel.', style: 'Tanító és segítőkész' },
      { label: 'Tegeződve, közvetlenül.', style: 'Laza és baráti' },
      { label: 'Lelkesítő kérdésekkel.', style: 'Lelkesítő' },
      { label: 'Provokatív kijelentéssel.', style: 'Bátor és vitaindító' },
    ]
  },
  {
    id: 12,
    question: 'Hogyan írsz egy sikerről?',
    options: [
      { label: '„Számokkal és tényekkel alátámasztva mutatnám be az eredményt.”', style: 'Hivatalos és pontos' },
      { label: 'Érthetően elmagyarázva.', style: 'Tanító és segítőkész' },
      { label: 'Lelkes, baráti stílusban.', style: 'Laza és baráti' },
      { label: 'Inspiráló üzenettel.', style: 'Lelkesítő' },
      { label: 'Drámaian, érzelmekkel.', style: 'Szenvedélyes és érzelmes' },
    ]
  },
  {
    id: 13,
    question: 'Hogyan írnál egy rövid Facebook posztot?',
    options: [
      { label: '„Grafikonokkal vagy számadatokkal alátámasztva, tényszerűen.”', style: 'Adatokra épülő' },
      { label: 'Egy rövid tanulsággal.', style: 'Rövid és lényegre törő' },
      { label: 'Laza, baráti hangon.', style: 'Laza és baráti' },
      { label: '„Olyan kijelentéssel, ami rögtön vitát indít: pl. »Ez minden eddigi szabályt felborít!«”', style: 'Bátor és vitaindító' },
      { label: 'Humorral, játékosan.', style: 'Vicces és szórakoztató' },
    ]
  },
  {
    id: 14,
    question: 'Hogyan írnál egy bonyolult elemzést?',
    options: [
      { label: 'Számokkal, táblázatokkal.', style: 'Adatokra épülő' },
      { label: 'Kritikus összehasonlítással.', style: 'Elemző és összehasonlító' },
      { label: 'Szakmai definíciókkal.', style: 'Hivatalos és pontos' },
      { label: 'Jövőbe mutató trendekkel.', style: 'Jövőbe tekintő' },
      { label: 'Empatikus magyarázattal.', style: 'Együttérző' },
    ]
  },
  {
    id: 15,
    question: 'Hogyan írnál egy praktikus tanácsot?',
    options: [
      { label: 'Szabályokra alapozva.', style: 'Hivatalos és pontos' },
      { label: 'Lépésről lépésre.', style: 'Tanító és segítőkész' },
      { label: 'Barátságos tippként.', style: 'Gyakorlatias tippek' },
      { label: '„Tömören, a lényeget egy rövid mondatban megfogalmazva.”', style: 'Rövid és lényegre törő' },
      { label: 'Humorral fűszerezve.', style: 'Vicces és szórakoztató' },
    ]
  },
  {
    id: 16,
    question: 'Hogyan írnál egy jövőbeli trendről?',
    options: [
      { label: 'Tényekkel, adatokkal alátámasztva.', style: 'Adatokra épülő' },
      { label: 'Szakmai elemzéssel.', style: 'Elemző és összehasonlító' },
      { label: 'Vízionárius stílusban.', style: 'Jövőbe tekintő' },
      { label: 'Lelkesítő, inspiráló módon.', style: 'Lelkesítő' },
      { label: 'Kreatív hasonlattal.', style: 'Kreatív és látványos' },
    ]
  },
  {
    id: 17,
    question: 'Hogyan fejeznél ki lelkesedést?',
    options: [
      { label: 'Tárgyilagosan: „Ez előnyös változás.”', style: 'Hivatalos és pontos' },
      { label: 'Logikusan: „Ez azért jó, mert…”', style: 'Tanító és segítőkész' },
      { label: 'Baráti módon: „Ez szuper hír, nem?”', style: 'Laza és baráti' },
      { label: 'Inspirálóan: „Ez a következő nagy lépésed lehet!”', style: 'Lelkesítő' },
      { label: 'Ironikusan: „Ez olyan nagy dolog, hogy még a macska is tapsolna.”', style: 'Csípős és ironikus' },
    ]
  },
  {
    id: 18,
    question: 'Hogyan írnál egy rossz hírről?',
    options: [
      { label: 'Precízen, tényszerűen.', style: 'Őszinte és tényszerű' },
      { label: 'Röviden, egyszerűen.', style: 'Rövid és lényegre törő' },
      { label: '„Együttérző hangnemben, figyelembe véve az érintettek érzéseit.”', style: 'Együttérző' },
      { label: '„Könnyed megjegyzéssel, humorral oldva a feszültséget.”', style: 'Vicces és szórakoztató' },
      { label: 'Drámai, érzelmes hangon.', style: 'Szenvedélyes és érzelmes' },
    ]
  },
  {
    id: 19,
    question: 'Hogyan írsz a közönségnek?',
    options: [
      { label: 'Formálisan, tisztelettel.', style: 'Választékos és elegáns' },
      { label: 'Közvetlenül, barátként.', style: 'Laza és baráti' },
      { label: 'Közösségi kérdésekkel.', style: 'Beszélgetést kezdeményező' },
      { label: 'Röviden, tömören.', style: 'Rövid és lényegre törő' },
      { label: 'Provokatívan, vitára ösztönözve.', style: 'Bátor és vitaindító' },
    ]
  },
  {
    id: 20,
    question: 'Hogyan írnál egy történetet?',
    options: [
      { label: 'Szakmai esettanulmányként.', style: 'Hivatalos és pontos' },
      { label: 'Tanulságos példaként.', style: 'Tanító és segítőkész' },
      { label: 'Személyes élményként.', style: 'Sztorizós és személyes' },
      { label: 'Lelkesítő sztoriként.', style: 'Lelkesítő' },
      { label: 'Kreatív metaforákkal.', style: 'Kreatív és látványos' },
    ]
  },
  {
    id: 21,
    question: 'Hogyan írnál egy reklámszöveget?',
    options: [
      { label: 'Precízen, adatokkal.', style: 'Adatokra épülő' },
      { label: 'Röviden, frappánsan.', style: 'Rövid és lényegre törő' },
      { label: 'Lelkesítő, motiváló hangon.', style: 'Lelkesítő' },
      { label: 'Provokatívan: „Ha most nem lépsz, lemaradsz.”', style: 'Bátor és vitaindító' },
      { label: '„Egy vicces hasonlattal vagy játékos fordulattal megfogva a figyelmet.”', style: 'Vicces és szórakoztató' },
    ]
  },
  {
    id: 22,
    question: 'Hogyan írnál egy tanácsadói cikket?',
    options: [
      { label: 'Szakmai forrásokra hivatkozva.', style: 'Hivatalos és pontos' },
      { label: 'Magyarázva, példákkal.', style: 'Tanító és segítőkész' },
      { label: 'Praktikus tippekkel.', style: 'Gyakorlatias tippek' },
      { label: 'Empatikus, támogató stílusban.', style: 'Együttérző' },
      { label: 'Közösségépítő kérdésekkel.', style: 'Beszélgetést kezdeményező' },
    ]
  },
  {
    id: 23,
    question: 'Hogyan írnál egy elemző bejegyzést?',
    options: [
      { label: 'Adatokkal, grafikonokkal.', style: 'Adatokra épülő' },
      { label: '„Érveket ütköztetve, a különbségekre rámutatva.”', style: 'Elemző és összehasonlító' },
      { label: 'Tárgyilagosan, higgadtan.', style: 'Őszinte és tényszerű' },
      { label: 'Jövőbeli trendekkel.', style: 'Jövőbe tekintő' },
      { label: 'Kreatív képekkel.', style: 'Kreatív és látványos' },
    ]
  },
  {
    id: 24,
    question: 'Hogyan írnál egy rövid üzenetet?',
    options: [
      { label: 'Pontosan, hivatalosan.', style: 'Választékos és elegáns' },
      { label: 'Röviden, egy mondatban.', style: 'Rövid és lényegre törő' },
      { label: 'Barátságosan, közvetlenül.', style: 'Laza és baráti' },
      { label: 'Empatikusan.', style: 'Együttérző' },
      { label: 'Humorral.', style: 'Vicces és szórakoztató' },
    ]
  },
  {
    id: 25,
    question: 'Mit szeretnél, hogy érezzen az olvasó a végén?',
    options: [
      { label: 'Biztonságot, hitelességet.', style: 'Hivatalos és pontos' },
      { label: 'Világosságot, érthetőséget.', style: 'Tanító és segítőkész' },
      { label: 'Kapcsolódást, közösséget.', style: 'Beszélgetést kezdeményező' },
      { label: '„Reményt, hogy a jövőben minden jobbra fordulhat.”', style: 'Vidám és pozitív' },
      { label: 'Erős érzelmi hatást.', style: 'Szenvedélyes és érzelmes' },
    ]
  },
];
