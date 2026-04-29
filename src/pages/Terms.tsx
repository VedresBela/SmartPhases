import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Logo } from '../components/Logo';
import { Footer } from '../components/Footer';

export default function Terms() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#F0EFED] text-[#24364C] selection:bg-primary/20 flex flex-col">
      {/* Navigation */}
      <nav className="bg-[#0F2E48] border-b border-transparent">
        <div className="max-w-7xl mx-auto px-6 h-[82px] flex items-center justify-between">
          <Link to="/">
            <Logo className="h-[52px] w-auto" forceVariant="white" />
          </Link>
          <div className="flex items-center gap-6">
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
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 max-w-4xl mx-auto px-6 py-24 w-full">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-12 text-[#24364C]">
          Általános Szerződési Feltételek (ÁSZF)
        </h1>

        <div className="prose prose-zinc max-w-none prose-headings:font-black prose-headings:tracking-tight prose-headings:text-[#24364C] prose-p:text-[#24364C]/80 prose-li:text-[#24364C]/80">
          
          <div className="bg-white rounded-lg p-8 shadow-xl border border-[#e2e8f0] mb-12">
            <h2 className="text-2xl mt-0 mb-6">Kreditfelhasználási Tájékoztató</h2>
            <p className="mb-6">
              A SmartPhases rendszerében a tartalomgenerálás kredit alapú. Az alábbi táblázat összefoglalja a különböző funkciók és platformok kreditköltségeit.
            </p>

            <h3 className="text-xl mb-4">Alap generálási költségek</h3>
            <div className="overflow-x-auto mb-8">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e2e8f0]">
                    <th className="py-3 px-4 font-bold">Platform / Típus</th>
                    <th className="py-3 px-4 font-bold">Kreditköltség</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">Facebook poszt</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">3 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">Instagram poszt (általános)</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">3 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">Instagram Carousel poszt</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">5 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">LinkedIn rövid poszt</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">5 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">LinkedIn szakértői cikk</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">10 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">WordPress vázlat</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">10 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">WordPress teljes cikk</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">30 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">Teljes kampány generálása (alapdíj)</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">15 kredit</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-xl mb-4">Kiegészítő funkciók</h3>
            <div className="overflow-x-auto mb-8">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e2e8f0]">
                    <th className="py-3 px-4 font-bold">Funkció</th>
                    <th className="py-3 px-4 font-bold">Kreditköltség</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">AI Képgenerálás</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">5 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">AI Képgenerálás (Carousel, eltérő képek)</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">5 kredit / slide</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">A/B Tesztelés generálása</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">2 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">SEO Optimalizálás</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">1 kredit</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-xl mb-4">Újragenerálások</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#e2e8f0]">
                    <th className="py-3 px-4 font-bold">Művelet</th>
                    <th className="py-3 px-4 font-bold">Kreditköltség</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">Szöveg újragenerálása</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">1 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">Carousel slide kép újragenerálása</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">2 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">Borítókép újragenerálása</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">3 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">Általános kép újragenerálása</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">5 kredit</td>
                  </tr>
                  <tr className="border-b border-[#e2e8f0]/50">
                    <td className="py-3 px-4">Teljes kampány újragenerálása</td>
                    <td className="py-3 px-4 font-mono font-bold text-primary">10 kredit</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <h2>1. A szolgáltató adatai</h2>
          <ul>
            <li><strong>Cégnév:</strong> Vedres Béla E.V.</li>
            <li><strong>Székhely:</strong> 1211 Budapest, Vermes Miklós utca 8. 4. ajtó</li>
            <li><strong>Levelezési cím, panaszkezelés:</strong> 1211 Budapest, Vermes Miklós utca 8. 4. ajtó</li>
            <li><strong>E-mail:</strong> hello@smartphases.hu</li>
            <li><strong>Telefonszám:</strong> +36 30 295 5249</li>
            <li><strong>Adószám:</strong> 49378072-1-43</li>
            <li><strong>Nyilvántartási szám:</strong> 901296/2024</li>
            <li><strong>Nyilvántartásba vevő hatóság:</strong> Nemzeti Adó- és Vámhivatal</li>
            <li><strong>Képviselő:</strong> Vedres Béla</li>
            <li><strong>Weboldal:</strong> https://smartphases.hu</li>
          </ul>

          <h2>2. A szolgáltatás tárgya</h2>
          <p>
            A Szolgáltató által nyújtott szolgáltatás keretében blogposztok, Facebook, Instagram és LinkedIn bejegyzések generálása történik, az ügyfél stílusához és témájához igazodó, automatizált rendszerrel támogatott szövegalkotás formájában. A rendszer a Firebase, Firebase Hosting és Pathfix technológiákra épül.
          </p>

          <h2>3. A szerződés létrejötte</h2>
          <p>
            A szerződés a Megrendelő és a Szolgáltató között a weboldalon történő regisztráció és megrendelés után, az automatikus visszaigazoló e-mail kiküldésével és a szolgáltatás ellenértékének (kreditek vásárlása vagy előfizetés) kiegyenlítésével jön létre. A visszaigazoló e-mail tartalmazza a megrendelés részleteit, valamint a fizetés megtörténtét követően a szerződés hatályba lép.
          </p>

          <h2>4. A szolgáltatás teljesítése</h2>
          <p>
            A rendszer működéséhez szükséges beállítások (pl. Stílus DNS létrehozása, Brand profilok beállítása) a felhasználó által a platformon elvégezhetőek. A tartalomgenerálás a feltöltött kreditek terhére, a felhasználó által indított kérések alapján, azonnal történik.
          </p>

          <h2>5. Díjazás, fizetési feltételek</h2>
          <p>
            A szolgáltatás ellenértékét a Megrendelő előre köteles megfizetni. A fizetés történhet bankkártyával, a Stripe fizetési rendszer segítségével. A szolgáltatás (kreditek jóváírása, előfizetés aktiválása) kizárólag a fizetés beérkezését követően aktiválódik.
          </p>

          <h2>6. Elállási jog és felmondás</h2>
          <p>
            A Megrendelő jogosult a szolgáltatás következő ciklusától (hónapjától) való elállásra az előfizetés lemondásával a platformon belül, vagy amennyiben azt írásban, e-mail formájában jelzi a Szolgáltató felé a hello@smartphases.hu címre küldött elektronikus levélben.
          </p>
          <p>
            Az elállásra kizárólag a következő előfizetési időszak kezdete előtt van lehetőség. A már kifizetett és aktivált szolgáltatási időszakokra (aktuális havidíj) vagy megvásárolt kreditcsomagokra visszavonás vagy visszatérítés nem kérhető.
          </p>

          <h2>7. Szolgáltatás átadása</h2>
          <p>
            A Szolgáltató a szolgáltatás keretében generált tartalmakat a SmartPhases platform felületén (Dashboard, Előzmények) adja át. A tartalmak innen másolhatók, vagy a beépített funkciók segítségével (amennyiben az adott csomag tartalmazza) közvetlenül publikálhatók a csatlakoztatott platformokra.
          </p>

          <h2>8. Panaszkezelés</h2>
          <p>
            A Megrendelő panaszát kizárólag írásban, e-mail formájában jogosult benyújtani a Szolgáltató részére a hello@smartphases.hu e-mail címen. A Szolgáltató a beérkezett panaszokat minden esetben kivizsgálja, és arra legkésőbb 10 munkanapon belül választ ad. Ügyfélszolgálati időszak nem került kijelölésre, a panaszkezelés kizárólag elektronikus úton történik.
          </p>

          <h2>9. Szellemi tulajdonjogok</h2>
          <p>
            A SmartPhases által készített blogposztok, Facebook-, Instagram- és LinkedIn-bejegyzések, valamint minden egyéb generált tartalom a generálást követően a Megrendelő felhasználásába kerül, a megrendelt csomagban foglalt felhasználási célra.
          </p>
          <p>
            A Szolgáltató jogosult a tartalmakat referenciaként, bemutatóanyagként vagy marketing célra (pl. weboldalon, közösségi médiában) felhasználni, a Megrendelő nevének feltüntetése nélkül, kivéve, ha a Megrendelő ezt kifejezetten megtiltja.
          </p>

          <h2>10. Egyedi igények kezelése</h2>
          <p>
            A Szolgáltató által kínált szolgáltatáscsomagok teljes mértékben automatizált rendszerben működnek, és nem tartalmaznak egyedi, külön igények alapján történő személyes tartalomgenerálást vagy kézi szerkesztést. A Megrendelő kizárólag az előre meghatározott csomagokban foglalt szolgáltatásokra jogosult, ettől való eltérésre nincs lehetőség.
          </p>

          <h2>11. Felelősség a közzétett tartalmakért</h2>
          <p>
            A generált tartalmak (blogposztok, közösségi média bejegyzések stb.) a platformon kerülnek megjelenítésre a Megrendelő részére. A Megrendelő felelős a tartalmak átvizsgálásáért, jogszerűségének ellenőrzéséért, valamint a közzétételhez szükséges végső jóváhagyás megadásáért.
          </p>
          <p>
            Ennek megfelelően a tartalom valóságtartalmáért, jogszerűségéért (pl. szerzői jog, védjegyhasználat, adatvédelem) kizárólag a Megrendelő felel.
          </p>

          <h2>12. A szolgáltatás megszüntetése, szüneteltetése</h2>
          <p>
            A Szolgáltató jogosult a szolgáltatás nyújtását azonnali hatállyal megszüntetni vagy szüneteltetni az alábbi esetekben:
          </p>
          <ul>
            <li>A Megrendelő nem teljesíti a fizetési kötelezettségét;</li>
            <li>Olyan technikai vagy működési akadály lép fel, amely a szolgáltatás teljesítését lehetetlenné vagy aránytalanul nehézzé teszi, különösen, ha az a háttérszolgáltatók hibájából ered (vis maior).</li>
          </ul>
          <p>A Szolgáltató az ilyen esetekről a Megrendelőt haladéktalanul értesíti.</p>

          <h2>13. Felelősség speciális tartalmakért</h2>
          <p>
            A Szolgáltató által generált tartalmak nem minősülnek hivatalos jogi, pénzügyi, egészségügyi vagy egyéb szaktanácsadásnak, és nem tekinthetők szakmai felelősségvállalással készített publikációnak.
          </p>
          <p>
            Amennyiben a Megrendelő ilyen jellegű tartalom előállítását kéri, kizárólag ő felel azért, hogy a szöveg megfeleljen az adott szakterület jogszabályi és etikai követelményeinek, valamint hogy annak szakmai ellenőrzése megtörténjen. A Szolgáltató ilyen esetekben semmiféle felelősséget nem vállal a tartalom helyességéért vagy jogkövetkezményeiért.
          </p>

          <h2>14. Referenciaként való megjelenítés</h2>
          <p>
            A Szolgáltató fenntartja a jogot arra, hogy a Megrendelő által megrendelt és teljesített szolgáltatásokat – beleértve a generált tartalmakat, a megjelenés helyét, valamint a Megrendelő nevét, logóját vagy hivatkozását – referenciaként feltüntesse saját weboldalán, marketinganyagokban vagy prezentációkban.
          </p>
          <p>
            Amennyiben a Megrendelő ezt kifejezetten nem engedélyezi, úgy erről írásban (e-mailben) köteles tájékoztatni a Szolgáltatót a szerződéskötés időpontjában vagy azt követően bármikor.
          </p>

          <h2>15. Területi hatály és alkalmazandó jog</h2>
          <p>
            A jelen Általános Szerződési Feltételek kizárólag a Magyarország területén nyújtott szolgáltatásokra vonatkoznak, és kizárólag magyar megrendelők részére elérhetők. A szerződésre a magyar jog az irányadó, és a felek alávetik magukat a magyar joghatóságnak.
          </p>

          <h2>16. Felelősség korlátozása</h2>
          <p>
            A Szolgáltató nem vállal felelősséget olyan szolgáltatáskimaradásokért, adatvesztésekért, késedelmekért vagy hibákért, amelyek külső szolgáltatók technikai hibáiból vagy működési leállásaiból erednek. Az ilyen esetekben a Megrendelő sem díjvisszatérítésre, sem kártérítésre nem jogosult, ugyanakkor a Szolgáltató köteles mindent megtenni a mielőbbi helyreállítás érdekében.
          </p>

          <h2>17. Adatkezelés</h2>
          <p>
            A Megrendelő által megadott személyes adatok kezelése az Adatkezelési tájékoztatóban rögzítettek szerint történik. Az adatkezelés célja a szolgáltatások teljesítése, technikai támogatás és kapcsolattartás.
          </p>
          <p><strong>Az adatkezelő:</strong><br />
          Vedres Béla E.V.<br />
          Székhely: 1211 Budapest, Vermes Miklós utca 8. 4. ajtó<br />
          E-mail: hello@smartphases.hu<br />
          Telefon: +36 30 295 5249</p>
          <p>
            A személyes adatok kezelésére a Firebase (Google) platformon kerül sor, az EU-USA Adatvédelmi Keretrendszer előírásainak megfelelően.
          </p>
          <p>
            Az érintettek jogai (hozzáférés, helyesbítés, törlés, adatkorlátozás, tiltakozás, adathordozhatóság) gyakorlására e-mailben van lehetőség: hello@smartphases.hu vagy vedresbelaev@outlook.com. További jogorvoslat: www.naih.hu
          </p>

          <h2>18. ÁSZF elfogadása</h2>
          <p>
            A SmartPhases szolgáltatásainak megrendelésével és a regisztrációval a Megrendelő kijelenti, hogy az Általános Szerződési Feltételeket (ÁSZF) elolvasta, megértette és elfogadta. Az ÁSZF a Megrendelő és a Szolgáltató közötti szerződés részévé válik, és annak teljes joghatályú mellékletét képezi.
          </p>
          <p>
            A Megrendelő tudomásul veszi, hogy az automatizált rendszer működéséhez az ÁSZF rendelkezéseinek betartása nélkülözhetetlen.
          </p>

          <h2>19. Számlázás és fizetés módja</h2>
          <p>
            A rendszeres havidíjas szolgáltatásokról minden ciklusban automatikusan számla készül a Billingo rendszerében, amelyet a Megrendelő a megadott e-mail címére kap kézhez. A fizetés előre esedékes, és kizárólag bankkártyás fizetéssel történik a Stripe rendszerén keresztül. Az előfizetés automatikusan megújul, kivéve, ha a Megrendelő a platformon lemondja azt.
          </p>

          <h2>20. Árak, árképzés és díjmódosítás</h2>
          <p>
            A Szolgáltató által meghatározott díjak bruttó árak, azaz minden esetben tartalmazzák az általános forgalmi adót (ÁFA-t), ha az alkalmazandó. A szolgáltatás aktuális díjszabása minden esetben a weboldalon elérhető.
          </p>
          <p>
            A Szolgáltató fenntartja a jogot, hogy az árakat egyoldalúan módosítsa, különösen, ha a rendszer technológiai költségei, az alvállalkozói szolgáltatások díjai, vagy az infláció ezt indokolja. A módosításról a Megrendelőt legalább 15 nappal korábban írásban értesíti.
          </p>

          <h2>21. Fizetési elmaradás kezelése</h2>
          <p>
            Amennyiben a bankkártyás fizetés sikertelen (pl. nincs fedezet, lejárt a kártya), a Stripe rendszer automatikus újrapróbálkozással kísérli meg a díj levonását. Amennyiben a fizetés az első kísérlettől számított 30 napon belül sem sikeres, a Szolgáltató jogosult a szolgáltatás megszüntetésére, a Megrendelő pedig elveszíti hozzáférését a kapcsolódó funkciókhoz és tartalmakhoz. A szolgáltatás csak új előfizetés indításával aktiválható újra.
          </p>

          <h2>22. Előfizetés idő előtti megszüntetése</h2>
          <p>
            A Megrendelő tudomásul veszi, hogy az előfizetés idő előtti megszüntetése, kihasználatlansága vagy részleges igénybevétele esetén díjvisszatérítésre nem jogosult. A szolgáltatás díja mindig teljes ciklusra vonatkozik, függetlenül attól, hogy a Megrendelő azt részben vagy egészben használja ki.
          </p>

          <h2>23. Csomagváltás feltételei</h2>
          <p>
            A Megrendelő bármikor jogosult másik szolgáltatáscsomagra váltani. A csomagváltás feltételei a platformon aktuálisan elérhető opciók szerint alakulnak.
          </p>

          <h2>24. Külön díjazású szolgáltatások</h2>
          <p>
            A rendszeres előfizetéses szolgáltatásokon felül a Szolgáltató jogosult egyedi igények teljesítését külön díjazáshoz kötni, ideértve – de nem kizárólagosan – a következőket: sürgősségi teljesítés, egyedi sablon vagy struktúra kialakítása, konzultáció vagy tanácsadás, egyedi publikálási kérés vagy integráció. Az ilyen jellegű kérések kizárólag egyedi ajánlat alapján, írásos megegyezéssel teljesíthetők, és nem képezik részét az előfizetéses csomagoknak.
          </p>

          <h2>25. Szolgáltatási díjak tartalma</h2>
          <p>
            A Megrendelő által fizetett díj teljes körűen tartalmazza a szolgáltatás működtetéséhez szükséges alvállalkozói és technikai költségeket. A Megrendelő tudomásul veszi, hogy a szolgáltatás igénybevétele során harmadik fél nem számláz ki részére külön díjat, és minden költség kizárólag a SmartPhases rendszerén keresztül kerül elszámolásra.
          </p>

          <h2>26. Automatikus előfizetés-megújítás</h2>
          <p>
            A Megrendelő tudomásul veszi, hogy a választott előfizetés automatikusan megújul a megrendeléskor választott ciklus szerint, amennyiben azt a platformon nem mondja fel. A megújuló előfizetés díját a Stripe rendszer automatikusan levonja a megadott fizetési módról. A Megrendelő a szerződéskötéskor kifejezetten elfogadja az automatikus megújítás tényét.
          </p>

          <h2>27. Megrendelő együttműködési kötelezettsége</h2>
          <p>
            A Megrendelő tudomásul veszi, hogy a szolgáltatás teljesítése során szükség lehet visszajelzésre, jóváhagyásra vagy adatszolgáltatásra. Amennyiben a Megrendelő ezekben nem működik együtt, vagy időben nem reagál, a szolgáltatás teljesítéséből fakadó csúszásért a Szolgáltató nem vállal felelősséget. Az ilyen esetek nem minősülnek szerződésszegésnek, és nem alapoznak meg díjvisszatérítést.
          </p>

          <h2>28. ÁSZF közzététele és elérhetősége</h2>
          <p>
            A jelen Általános Szerződési Feltételek a Szolgáltató weboldalán, a https://smartphases.hu címen bárki számára folyamatosan elérhető, letölthető és archiválható. A dokumentum megfelel a 322/2024. (XI. 6.) Korm. rendelet 14. § (1) bekezdésének, amely előírja, hogy digitális szolgáltatás nyújtása esetén az általános szerződési feltételeket elektronikus úton, egyértelmű és közérthető formában kell rendelkezésre bocsátani.
          </p>

          <h2>29. Jogszabályi háttér és alkalmazandó jog</h2>
          <p>
            A jelen szerződésre a 2013. évi V. törvény (Ptk.) rendelkezései az irányadók. A Megrendelő a szerződéskötéssel kijelenti, hogy az ÁSZF-et általános szerződési feltételként megismerte, és azt teljes egészében elfogadta. A Szolgáltató kijelenti, hogy az ÁSZF nem tartalmaz tisztességtelen, a szerződési szabadság elvét sértő vagy a Megrendelőt indokolatlanul hátrányosan érintő kikötéseket.
          </p>

          <h2>30. Digitális tartalom és elállási jog kizárása</h2>
          <p>
            A Megrendelő tudomásul veszi, hogy a szolgáltatás keretében nyújtott digitális tartalom nem fizikai adathordozón kerül átadásra, hanem elektronikus úton (a platform felületén). A Megrendelő az elállási jogáról lemond azáltal, hogy a Szolgáltató megkezdte a teljesítést az ő kifejezett kérésére és tudomásulvételével. Ez a 45/2014. (II. 26.) Korm. rendelet 29. § (1) bekezdés m) pontja alapján történik, amely szerint a fogyasztót nem illeti meg az elállási jog, ha a teljesítés megkezdődött, és a digitális tartalom nem adathordozón kerül átadásra.
          </p>

          <h2>31. Jogviták rendezése</h2>
          <p>
            A Megrendelő és a Szolgáltató esetleges vitás ügyeiket elsősorban békés úton, tárgyalásos egyeztetés keretében igyekeznek rendezni. Amennyiben ez nem vezet eredményre, a felek – a hatáskörtől függően – alávetik magukat a Fővárosi Törvényszék kizárólagos illetékességének.
          </p>

          <h2>32. Záró rendelkezések</h2>
          <p>
            Jelen Általános Szerződési Feltételek 2025. [HÓNAP] [NAP] napján lépnek hatályba, és visszavonásig vagy módosításig érvényesek. A Szolgáltató fenntartja a jogot az ÁSZF egyoldalú módosítására. A módosításról a Megrendelőt a weboldalon történő közzététellel vagy e-mailben értesíti. A Megrendelő a módosítás elfogadását követően jogosult a szolgáltatás további használatára. Jelen dokumentum kizárólag elektronikus formában készült, és a Megrendelő részéről történő elfogadással teljes körűen érvényes és hatályos.
          </p>

          <h2>33. Fogalommeghatározások</h2>
          <ul>
            <li><strong>Szolgáltató:</strong> Vedres Béla E.V., a SmartPhases digitális tartalomszolgáltatás üzemeltetője.</li>
            <li><strong>Megrendelő:</strong> A Szolgáltató által kínált szolgáltatásokat igénybe vevő természetes vagy jogi személy.</li>
            <li><strong>Előfizetés:</strong> A Megrendelő által választott, ciklikusan megújuló szolgáltatási csomag, amely tartalmazza a digitális tartalomgyártást.</li>
            <li><strong>Ciklus:</strong> A szolgáltatás rendszerességét meghatározó időszak (pl. havi), amely alapján az új tartalom generálásra és átadásra kerül.</li>
            <li><strong>Tartalom:</strong> A Szolgáltató által generált blogposzt, Facebook- vagy Instagram-bejegyzés, valamint bármely digitális szöveganyag, amely az adott szolgáltatáscsomag keretében készül.</li>
          </ul>

          <h2>34. Teljesítési és eredménygarancia kizárása</h2>
          <p>
            A Szolgáltató nem vállal semmilyen hallgatólagos vagy kifejezett garanciát arra vonatkozóan, hogy a szolgáltatás igénybevételével a Megrendelő meghatározott eredményt, üzleti sikert, forgalomnövekedést, keresőoptimalizálási helyezést vagy profitot ér el. A szolgáltatás célja digitális tartalom előállítása automatizált rendszer segítségével, és nem garantál konkrét üzleti vagy statisztikai eredményeket.
          </p>

          <h2>35. Szolgáltatások bővítése</h2>
          <p>
            A Szolgáltató fenntartja a jogot, hogy a jelen Általános Szerződési Feltételek hatálya alá tartozó szolgáltatások körét bármikor bővítse, ideértve új digitális termékek, funkciók vagy szolgáltatási csomagok bevezetését. Az új szolgáltatásokra szintén a jelen ÁSZF rendelkezései vonatkoznak, amennyiben azokkal kapcsolatban nem kerül sor külön szerződés vagy külön feltételek közzétételére.
          </p>

          <h2>36. Vonatkozó jogszabályok</h2>
          <p>A jelen Általános Szerződési Feltételek megfelelnek az alábbi hatályos magyar jogszabályoknak:</p>
          <ul>
            <li>2013. évi V. törvény – a Polgári Törvénykönyvről (Ptk.)</li>
            <li>45/2014. (II. 26.) Korm. rendelet – a fogyasztó és a vállalkozás közötti szerződések részletes szabályairól</li>
            <li>322/2024. (XI. 6.) Korm. rendelet – a digitális szolgáltatások nyújtásáról</li>
            <li>2001. évi CVIII. törvény – az elektronikus kereskedelmi szolgáltatások egyes kérdéseiről</li>
            <li>2011. évi CXII. törvény – az információs önrendelkezési jogról és az adatvédelemről (GDPR hazai megfeleltetése)</li>
          </ul>
          <p>A jogszabályok teljes szövege elérhető a net.jogtar.hu oldalon.</p>

          <h2>37. Technikai követelmények</h2>
          <p>A szolgáltatás igénybevételéhez a Megrendelőnek rendelkeznie kell:</p>
          <ul>
            <li>stabil internetkapcsolattal,</li>
            <li>működő, rendszeresen ellenőrzött e-mail címmel,</li>
            <li>alapvető digitális eszközhasználati képességgel (pl. böngésző, e-mail, linkek megnyitása).</li>
          </ul>
          <p>A Szolgáltató nem vállal felelősséget a Megrendelő eszközének, weboldalának vagy tudásának hiányosságaiból eredő teljesítési nehézségekért.</p>

          <h2>38. Kapcsolattartás és kommunikáció</h2>
          <p>
            A Megrendelő és a Szolgáltató közötti hivatalos kommunikáció kizárólag elektronikus úton, e-mailben történik. A Szolgáltató hivatalos e-mail címe: hello@smartphases.hu. A rendszer által automatikusan vagy manuálisan küldött e-maileket a Szolgáltató kézbesítettnek tekinti, amint azok a Megrendelő által megadott e-mail címre elküldésre kerültek. A Megrendelő köteles biztosítani, hogy az általa megadott e-mail cím működőképes, és az oda küldött üzenetek fogadására alkalmas.
          </p>

          <h2>39. Tartalomelérés és adatmegőrzés</h2>
          <p>
            A Megrendelő tudomásul veszi, hogy a generált tartalmak (blogposztok, közösségi média bejegyzések stb.) a platformon érhetőek el. A Megrendelő felelőssége a tartalmak időben történő letöltése, mentése vagy archiválása. A Szolgáltató nem vállal felelősséget az esetlegesen törlődő vagy elérhetetlenné váló tartalmakért.
          </p>

          <h2>40. Rendszerkarbantartás és szünetelés</h2>
          <p>
            A Megrendelő tudomásul veszi, hogy a szolgáltatás működéséhez szükséges rendszerek időszakos karbantartáson, frissítésen vagy fejlesztésen eshetnek át. Ezek az időszakok előre tervezett vagy nem tervezett módon is előfordulhatnak, és átmeneti szolgáltatáskiesést eredményezhetnek. Az ilyen karbantartások nem minősülnek szerződésszegésnek, és nem alapoznak meg díjvisszatérítési vagy kártérítési igényt.
          </p>

          <h2>41. Rendszerhasználat korlátozása és védelem</h2>
          <p>
            A Szolgáltató által nyújtott szolgáltatás teljesítése egyedi, automatizált digitális munkafolyamatokon alapul. A Megrendelő kifejezetten tudomásul veszi, hogy:
          </p>
          <ul>
            <li>nem jogosult a rendszer működésének visszafejtésére, módosítására, másolására vagy bármely formában történő újrafelhasználására,</li>
            <li>nem jogosult a generált tartalom vagy a rendszer működésének üzleti célú másolására, továbbértékesítésére vagy átadására harmadik fél számára.</li>
          </ul>
          <p>
            A Szolgáltató rendszere és know-how-ja szerzői jogi és üzleti titokként védett, és annak megsértése polgári jogi vagy büntetőjogi következményeket vonhat maga után.
          </p>

          <h2>42. Megrendelési jogosultság</h2>
          <p>
            A Megrendelő kizárólag saját nevében és saját céljára jogosult a SmartPhases szolgáltatásait megrendelni. A szolgáltatás harmadik fél (pl. ügyfél, partner, megbízó) részére történő továbbértékesítése, átruházása vagy megrendelése tilos, kivéve, ha erre a Szolgáltató előzetesen írásban engedélyt ad (pl. Enterprise Pro csomag keretében). Az ilyen jogosulatlan használat a szolgáltatás azonnali megszüntetését vonhatja maga után, és a Szolgáltató jogosult jogi úton fellépni a jogsértő használat ellen.
          </p>

          <h2>43. A szolgáltatás célja és felhasználásának etikai keretei</h2>
          <p>
            A Megrendelő köteles a szolgáltatást és az általa generált tartalmakat jogszabályoknak, társadalmi normáknak és jóhiszeműség elvének megfelelően használni. Tilos a tartalmak felhasználása:
          </p>
          <ul>
            <li>gyűlöletkeltésre,</li>
            <li>diszkriminációra,</li>
            <li>megtévesztő vagy félrevezető kommunikációra,</li>
            <li>erőszakos, fenyegető vagy káros üzenetek közlésére,</li>
            <li>jogellenes tevékenység előmozdítására.</li>
          </ul>
          <p>
            A Szolgáltató fenntartja a jogot a szolgáltatás azonnali megszüntetésére, amennyiben a Megrendelő megsérti ezeket az alapelveket.
          </p>

          <h2>44. AI-alapú tartalmak pontossága és ellenőrzése</h2>
          <p>
            A SmartPhases szolgáltatásai mesterséges intelligencián alapuló, automatizált szöveggenerálást tartalmaznak. A Megrendelő tudomásul veszi, hogy az ilyen tartalmak:
          </p>
          <ul>
            <li>nem feltétlenül mentesek minden nyelvi, tartalmi vagy stilisztikai hibától,</li>
            <li>nem garantálják a ténybeli, jogi vagy szakmai pontosságot,</li>
            <li>nem helyettesítik a Megrendelő egyedi döntését vagy emberi ellenőrzését.</li>
          </ul>
          <p>
            A Megrendelő köteles a generált tartalmat ellenőrizni, jóváhagyni és szükség esetén módosítani, mielőtt azt nyilvánosan közzétenné. A Szolgáltató az ellenőrzés elmulasztásából eredő következményekért nem vállal felelősséget.
          </p>

          <h2>45. Kapcsolatfelvétel, ügyféltámogatás</h2>
          <p>
            A SmartPhases szolgáltatásaival kapcsolatos kérdések, észrevételek vagy panaszok kizárólag írásban, e-mailben küldhetők a következő címre: hello@smartphases.hu. A Szolgáltató ügyféltámogatása nem rendelkezik fix nyitvatartási idővel, azonban a beérkezett levelekre 10 munkanapon belül válaszol.
          </p>

          <h2>46. Jogképesség és jogosultság</h2>
          <p>A Megrendelő az Általános Szerződési Feltételek elfogadásával kijelenti, hogy:</p>
          <ul>
            <li>jog- és cselekvőképes,</li>
            <li>saját nevében, saját döntése alapján veszi igénybe a szolgáltatást,</li>
            <li>harmadik fél nevében csak a Szolgáltató írásos engedélyével jogosult eljárni,</li>
            <li>nem korlátozza szerződéskötési képességét sem jogszabály, sem hatósági intézkedés.</li>
          </ul>

          <h2>47. ÁSZF elfogadása a megrendeléskor</h2>
          <p>
            A Megrendelő a SmartPhases szolgáltatásának megrendelése és a regisztráció során kifejezetten elfogadja a jelen Általános Szerződési Feltételeket, amelyek a szerződés részét képezik. A megrendelés leadása elektronikus úton történik, és az ÁSZF elfogadásával a szerződés létrejön a Megrendelő és a Szolgáltató között.
          </p>

          <h2>48. Cookie-k és nyomkövetés</h2>
          <p>
            A SmartPhases.hu jelenleg nem alkalmaz olyan sütiket (cookie-kat), amelyekhez külön tájékoztató vagy felhasználói hozzájárulás lenne szükséges. A weboldal és az alkalmazás kizárólag technikailag szükséges cookie-kat használ (pl. bejelentkezési munkamenet fenntartása), amelyek nem alkalmasak a látogató azonosítására vagy profilalkotásra.
          </p>

        </div>
      </main>

      <Footer forceLight={true} />
    </div>
  );
}
