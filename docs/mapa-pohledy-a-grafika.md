# Moře světů: pohledy a grafika

Pravidla, rešerše a historie rozhodnutí pro Moře světů (`/more-svetu/`, do 2026-11-29 pracovně Mapa známých světů na `/navrh-mapy/`). Začalo rozhodnutím majitele z 2026-11-29: **základní mapa je čistá, kategorie se ukazují po jedné jako pohled přes celou mapu, a ten jeden pohled se udělá pořádně.**

Oddíl **Platný stav** hned níže říká, co platí dnes. Části A a B jsou záznam rešerše a rozhodnutí v pořadí, jak přicházela; starší oddíly (A2, A3, B7, B17…) mohou popisovat podobu, kterou pozdější oddíl změnil. Seznam plaveb je v `docs/plavby.md`.

---

## Platný stav (k 2026-12-04)

**Jména.** Stránka Moře světů, výchozí pohled Ostrovy (interně `mapa`), ostrov = svět, kraj = archetyp, plavba = putování na moři, proud = téma. Mapa souřadnic a Mapa neznáma (mřížka v Galerii triád) si svá jména nechávají.

**Základní mapa (Ostrovy).** Velikost ostrova = prostorový dosah, souostroví = svět o více rovinách (3–7 ostrůvků ze semínka id, počet nenese údaj), blízkost = příbuznost (polohy `data/meta/sea-chart.json`), linky hloubky = paměť světa (kolik číslic má paměť v letech), tečkovaná linka = mýtický čas, kotvy = putování. Jména krajů rovně (Cinzel Decorative v barvě archetypu, delší na dvou řádcích; oblouk zkoušený 2026-12-03 vrácen 2026-12-04). Maják Světa dne, bóje Nově zmapováno, ostrov v mlze Právě mapujeme, vynoření při první návštěvě v relaci.

**Pohledy** (vždy jen jeden, lišta po skupinách, na telefonu výběr „Pohled“):

| Skupina | Pohled | Co ukazuje | Kresba |
|---|---|---|---|
| Na hladině | Ostrovy | zeměpis, kraje, kotvy | SVG |
| Nad ostrovem | Moc | původ moci | rytá dominanta (SVG) a aura a pohyb (plátno) |
| Nad ostrovem | Řád | struktura společnosti | šest řádů se značkou a pohybem (B21) |
| Souřadnice | Počasí | Vyhlídka | 1 slunce · 2 slunce za mraky · 3 mlha · 4 dusno · 5 bouře (B30) |
| Souřadnice | Vody | Morálka | tři linky od hladké po víry |
| Souřadnice | Kompas | Realita | růžice s písmenem R a odchylkou střelky (B26) |
| Mezi ostrovy | Proudy | téma | proudnice mezi ostrovy s tématem (B25) |
| Pod hladinou | Vraky | fundamentální události | vrak na lince hloubky podle stáří, svatyně = mýtus (B17, B24) |
| Pod hladinou | Tajemství | co svět neřekne | černá koule na severu ostrova: znak a barva = druh, okraj = kdo drží mezeru (B22) |
| Pod hladinou | Příšery | motiv dvou nebo tří sousedních světů | rytý tvor v moři, list legendy; legenda podle tvora (B17, B23, B35) |

**Úpravy po rozboru 2026-12-16** (Claude Docs „Moře světů — rozbor a návrhy“, B37 níž v historii zatím není, platí tento odstavec): polohy ostrovů z t-SNE místo MDS (příbuzní blíž: 67 % tří nejbližších mezi šesti nejbližšími ostrovy proti 58 %, sci-fi leží na východě), pružina mezi světy téže příšery, jména ostrovů na čtyřech místech (pod, nad, vpravo, vlevo) a nikdy přes jméno kraje, v Kompasu mimo růžice, jméno proudu kdekoli na proudu bez překryvu, legenda nepřeroste rám, Počasí s buňkou podle vzdálenosti k sousedovi a zlatým sluncem za mraky, příšery mimo kartuši, legendu a růžici, pobřeží v `<defs>` a cesty relativně (HTML asi 1,0 MB místo 1,9 MB). Po přepočtu mapy znovu `npm run sea-layers`.

Měřítko a Poznatelnost pohled nemají (Měřítko by se tlouklo s velikostí ostrova; obojí ukazuje Mapa souřadnic). Nálada pohled nemá od 2026-12-03, zůstává jako údaj v kartě.

**Legenda a okna.** Legenda vpravo dole patří zapnutému pohledu (hodnoty, počty, klik = filtr `?jen=`); u Ostrovů kraje, Maják, úvodní plavba a „Jak mapě rozumět“ (velká nápověda jako pás vlevo přes celou výšku, mapa ustoupí vedle, B32). Legenda začíná sbalená a sama se rozbalí s prvním jiným pohledem (B32). Hledání najde i pohledy, jejich hodnoty, témata, kraje a příšery (B32). Klik na ostrov: v Ostrovech karta ostrova (příbuzní, nálada, paměť, „Ostrov v pohledech“ sbalený pod řádkem ikon v pořadí lišty, putování, Prozkoumat svět, Sdílet ostrov), v ostatních pohledech okno nad ostrovem s odpovědí pohledu; když nad ostrovem není místo, kamera ostrov posune níž (B31). Karta má i Příšery u ostrova; při velkém přiblížení rytá poznámka u břehu; měřítko vpravo dole nad legendou, kartuše se na telefonu při přiblížení schová; přiblížená mapa vyplní rám (B35). Pohledy leží na pásu hlavičky, panely mají vlastní plochu a podbarvené záhlaví (B36).

**Plavby ve scénách** (B28, `docs/plavby.md`): úvodní plavba Jak plout po Moři a 22 plaveb po putováních; rejstřík plaveb v liště, kotvy, karta ostrova, Odtud dál. Deník provází esejí, scéna zapne pohled jen u svých ostrovů, důkaz se souřadnicí má štítky s pruhem a číslem. Scénář se stahuje až po vyplutí (B31).

**Grafika a výkon.** Plátno nad SVG ve stylu „noční monotypie“ (část C), barvy hodnot `LENS_HUES` (B14), plynulost a skládané vrstvy podle B13 a B29 (po větší úpravě SVG `npm run sea-layers`), cílový telefon Samsung S22.

**Plakát** `/more-svetu/plakat/` (B33). **Zatím ne / odloženo.** Síť příbuznosti přes mapu (cesta mezi světy zkoušena a odebrána, B16); mlha shaderem (zamítnuto, B12).

---

## Část A — Pohledy

### A1. Co dělají jiní a co si z toho bereme

| Vzor | Jak to dělá | Co z toho plyne pro nás |
|---|---|---|
| **Civilization VI, čočky** | Přepínač u minimapy, zapnutá je jedna. Část čoček se zapíná sama podle toho, co hráč dělá (náboženská při výběru náboženské jednotky, stavební při umisťování čtvrti). | Jeden pohled v jednu chvíli. Pohled se umí zapnout sám z kontextu: plavba, klik na řádek „Podnebí“ v kartě ostrova, odkaz zvenku. |
| **Civ VI, mod More Lenses** | Autor upozorňuje, že barva čočky se na barevném podkladu mění (modrá na zeleném poli vypadá fialově) a že čočka surovin už je „information overload“. | Když je pohled zapnutý, podklad musí zešednout. Barvy archetypů a kraje ustoupí, jinak se perou s pohledem. Nedávat do jednoho pohledu dvě kategorie. |
| **Crusader Kings III, map modes** | Jen výchozí mód se mění s přiblížením. Ostatní módy ukazují totéž na každém přiblížení. Klik v módu otevře to, čeho se mód týká (v módu vír se kliká na víru). | Pohled říká totéž zdálky i zblízka, mění se jen míra kresby. Klik v pohledu dá odpověď pohledu, ne obecnou kartu. |
| **Cities: Skylines, info views** | Mapa zbělá, barvu dostane jen to, čeho se pohled týká. K pohledu patří panel s legendou a součty. Pohled se otevře sám s příslušným nástrojem. | Legenda je panel s počty, vždy na stejném místě. Slouží i jako filtr. |
| **Victoria 3** | Vedle výchozích barev má režimy pro barvoslepé. | Nikdy nekódovat jen barvou. U nás vždy tvar a pohyb, barva nanejvýš přidává. |
| **earth.nullschool, Windy** | Pole (vítr) se čte z pohybu částic se stopou. Mapa je SVG, přes ni Canvas s animací. | Pohyb je nejrychleji čitelný kanál pro „co se kde děje“. Stejná stavba vrstev jako u nás: SVG mapa a nad ní Canvas. |
| **Staré atlasy** | Tematické listy: stejná podkladová mapa, pokaždé jiné téma (srážky, větry, proudy). | Pohledy jsou tematické listy téhož atlasu. Sedí to k rytému stylu a nepůsobí herně. |

### A2. Pravidla pohledů

1. **Jeden pohled = jedna otázka = jedna kategorie dat.** Zapnutý je vždy jen jeden. Výchozí je „Mapa“ (zeměpis: ostrovy, jména, kraje, linky hloubky, kotvy).
2. **Podklad ustoupí.** Se zapnutým pohledem ostrovy ztratí barvu archetypu (zůstane tušový obrys a světlá výplň), jména krajů a kotvy zmizí, jména ostrovů zůstanou. Výjimka: plavba (viz 8).
3. **Stejná výpověď na každém přiblížení.** Zdálky plocha a pohyb (buňka počasí nad ostrovem), zblízka přibude kresba. Nikdy „přibliž a uvidíš“: kdo pohled zapne, vidí odpověď hned na celé mapě.
4. **Dvojí kódování.** Každá hodnota má vlastní tvar i vlastní pohyb. Barva jen jako třetí vrstva. Při `prefers-reduced-motion` zůstane statická podoba, která je sama čitelná.
5. **Nejvýš šest hodnot v pohledu.** Počasí 5, Moc 6, Vody 5 stupňů, Kompas 5 stupňů. Tajemství má 4 druhy × 3 držitele: druh nese tvar, držitele doplněk (pečeť, hodiny, čárkování), ne dvanáct různých značek.
6. **Legenda vpravo dole** je pevný panel, který se mění s pohledem: značka, název hodnoty, počet ostrovů. Najetí na řádek zvýrazní ostrovy s hodnotou, klik je nechá pracovat samotné (filtr), druhý klik filtr zruší. Ostatní ostrovy při filtru nezmizí: jejich efekt spadne na zhruba 15 % hustoty tahů a zastaví se, takže zůstanou jako tichý náčrt a je s čím srovnávat. Na telefonu je sbalená do jednoho řádku nad ovládáním a rozbalí se klepnutím.
7. **Klik na ostrov v pohledu** otevře malé okno s odpovědí pohledu (u Tajemství otázka z triády, u Počasí nálada hlavní a vedlejší, u Moci původ moci) a odkazem „Vše o ostrově“ (do 2026-11-30 „Karta světa“). Plná karta ostrova patří výchozímu pohledu Ostrovy.
8. **Plavba je opačný řez.** Pohled = jedna otázka napříč všemi světy. Zastávka plavby = všechny otázky o jednom světě: u ostrova, kde loď stojí, se rozehraje počasí, dominanta, kompas i vody najednou. Ostatní ostrovy zůstávají čisté.
9. **Přepnutí pohledu** trvá kolem 450 ms ve dvou krocích: starý pohled „vyschne“ (tahy se zkracují, nejen průhlední) a podklad zešedne, pak se nový rozběhne jako vlna od středu obrazovky ven (zpoždění podle vzdálenosti ostrova od středu). Je to doladění, ne podmínka první zkoušky. Animace jednotlivých ostrovů nikdy neběží ve stejné fázi (posun podle semínka ostrova).
10. **Adresa** `?pohled=<id>` (+ `&jen=<hodnota>` pro filtr z legendy). Dnešní `?proud=` se stane pohledem Proudy.
11. **Dvě úrovně čtení.** Na celé mapě se hodnota pozná podle siluety buňky a směru pohybu (buňka má kolem ostrova 100–160 px), ne podle detailu. Po přiblížení se buňka neroztáhne jako obrázek: tloušťka čar zůstává a mezi tahy přibývají další.
12. **Rozpočet kontrastu 80 / 15 / 5.** Zhruba 80 % plochy je potlačený podklad, 15 % kresba pohledu v tlumené tuši, 5 % akcent (zlato nebo plná tuš) jen pro vrchol: blesk, paprsek, střelku, pečeť.
13. **Přepínač pohledů** je řada v liště nad mapou (na telefonu posuvná), s malou rytou značkou a názvem. Kraje (archetypy) patří jen pohledu Mapa.

### A3. Katalog pohledů

| Pohled | Otázka | Tvar | Pohyb | Technika | Klik |
|---|---|---|---|---|---|
| **Mapa** | Kde co leží a jak je to blízko? | ostrovy, kraje, linky hloubky, kotvy | vlnky, loď | SVG | karta ostrova |
| **Počasí** | Jakou má svět náladu? | buňka počasí nad každým ostrovem (5 podnebí) | déšť a blesk, sunoucí se mlha, paprsky, tíha oblak, poryvy | **Canvas** | nálada hlavní a vedlejší |
| **Moc** | Odkud se bere moc? | dominanta ostrova (6), asi dvakrát větší než dnes a s nejmenší velikostí v pixelech, aby nezapadla na malém ostrově | zvon a rozbíhající se kruhy · jiskry obíhající věž mága po nakloněné elipse · hvězda a občasný zlatý paprsek nad obeliskem · čárkovaný kouř z komína · vlající praporec · pulzující tečkování kolem kostry | znak v SVG, aura, kruhy, jiskry, kouř, praporec a výtrusy v **Canvasu** | původ moci |
| **Tajemství** | Co svět nikdy neřekne? | setřený severní břeh (viz A4, potvrzeno 2026-11-29): zrnitá indigová skvrna podle Poznatelnosti, v ní znak druhu tajemství (4), na zlomu břehu ostrá značka držitele (pečeť · praporek · víc obrysů) | zapečetěné stojí, „čeká na pokračování“ pomalu odnáší tečky břehu, „otevřeno výkladu“ přejíždí obrys jako hledající pero | setřený břeh, skvrna, tečky a pero v **Canvasu**, znak a značka držitele v SVG | otázka z triády, odkaz do Galerie triád |
| **Vody** | Jak jednoznačná je morálka? | pět stupňů s vlastní kresbou, čitelnou i bez pohybu: hladké soustředné linky · jemně zvlněné · tečkované prstence mělčin · lomené zubaté hřebeny · přetržené linky stočené do dvou tří vírů. Počet linek tu neznamená paměť světa: v tomto pohledu má každý ostrov stejnou obálku tří až čtyř linek, aby se nemíchaly dva údaje. Křížky skal ne (majitele mátly). | od pomalého dýchání hladiny po otáčející se víry | **Canvas** (linky se v pohledu kreslí v Canvasu místo SVG) | souřadnice Morálka |
| **Kompas** | Jak pevná je realita? | růžice u každého ostrova, větší než dnes, a pod střelkou **vějíř rozptylu** (šrafovaná výseč, ve které se střelka pohybuje): žádný · ±10° · ±45° · přes 180° · plný tečkovaný kruh. Čte se i ze stojícího snímku. | drží sever, chvěje se, kývá, bloudí podle šumu, točí se nerovnoměrně | **Canvas** (celá růžice) | souřadnice Realita |
| **Proudy** | Co světy spojuje? (téma) | svazek tří až pěti vlasových proudnic mezi ostrovy s tématem, u ostrovů se rozestupují a zase sbíhají (dnešní silný pruh se šipkami působí jako dálnice) | krátké rozjasněné čárky unášené po proudnicích | **Canvas** (jméno proudu v SVG) | téma, odkaz na stránku tématu |

Vyhlídka a Měřítko pohled nemají (překrývají se s Počasím a velikostí ostrova, mají Mapu souřadnic).

### A4. Jak ukázat Tajemství (rozhodnuto 2026-11-29)

Majitel 2026-11-29 navrhl mlhu na ostrově zrušit a dát otazník jako u úkolu ve hře (nebo tajemství nechat jen v kartě). Oponentura téhož dne namítla, že otazník je herní značka a chybějící břeh je čistý jazyk atlasu. Obojí má pravdu v jiné věci: na základní mapě mezera rušila, ale v samostatném pohledu, kde nic jiného není, může být velká a čitelná. Návrh ke schválení (druhá oponentura 2026-11-29 ho podpořila a doplnila): v pohledu Tajemství severní část ostrova (velikost podle Poznatelnosti) přejede zrnitý tah setřené indigové mlhy, jako by ji kartograf zamazal; obrys břehu se na hraně skvrny přeruší do čárkované linky. Ve skvrně tlumeně prosvítá znak druhu tajemství a na zlomu břehu stojí ostrá, kontrastní značka držitele ve vrchní vrstvě SVG, která je zároveň místem, kam se kliká. Skvrna má nejmenší velikost v pixelech, aby na malém ostrově nezbyla jen čárka. Samostatný otazník by pak nebyl potřeba. **Majitel tuto podobu 2026-11-29 potvrdil.**

### A5. Zastávka plavby: čtyři zóny

Aby se vrstvy u jednoho ostrova nepraly: střed = dominanta, sever nad ostrovem = počasí, obvod = vody, volná voda stranou od jména = kompas. Tajemství se na zastávce na mapě nekreslí (je v deníku jako Za mlhou). Po připlutí naskočí postupně během asi 600 ms: vody, dominanta, počasí, kompas.

Pořadí stavby: kostra (čistý základ, přepínač, legenda) → **Počasí jako zkouška Canvasu** → Moc → Kompas → Vody → Tajemství → Proudy → rozehrání všeho na zastávce plavby.

**Stav 2026-11-29: kostra je hotová** (`src/components/seachart/lenses.tsx`, `SeaChart.tsx`, konec `sea-chart.css`). Co v ní je a co ne:
- Hotovo: čistý základ, přepínač pohledů, tlumení podkladu, vrchní vrstva `svg.sc-top` (značky, jména, loď), legenda vpravo dole s počty a filtrem, okno s odpovědí pohledu u ostrova, adresa `?pohled=` a `&jen=`, plavba na čisté mapě se všemi značkami u zastávky, loď se otáčí po směru.
- Zatím provizorní: značky pohledů jsou statické ryté znaky z etapy 2 (jen větší a všude vidět), Vody jsou tři linky s pěti druhy přerušování, Tajemství je původní závoj v barvě papíru. Každý pohled dostane vlastní kresbu podle A3, začíná Počasí v Canvasu.
- Odchylky od pravidel výše: při filtru ostatní ostrovy jen zprůhlední na 16 % (pravidlo 6 o hustotě tahů platí až pro Canvas); přepnutí pohledu je prosté prolnutí (pravidlo 9 je doladění); legenda na počítači zakrývá jihovýchodní roh mapy, proto má nejvýš kolem 300 px a jde sbalit.
- Kraje jsou řádky legendy pohledu Mapa, ne záložky v liště (pravidlo 13).

**Stav 2026-11-29 (noc): pohled Počasí kreslí plátno** (`src/components/seachart/fx/weather.ts`, obal pro React `fx/WeatherLayer.tsx`). Jedno plátno `canvas.sc-fx` přes rám mezi základní a vrchní vrstvou, existuje jen v pohledu Počasí a při plavbě u ostrova, kde loď stojí (tam nahradilo dřívější nádech celé mapy `.sc-weather`). Co drží a co ne:
- Pět podnebí podle B7, každé s vlastní siluetou a směrem tahu: bouře (stín oblaku, šikmé přerušované linky deště ve třech sytostech, zlatý blesk jednou za 4–9 s), mlha (závoj přes ostrov, vodorovné pásy teček a čárek, tečkování se obnovuje 8× za sekundu), slunce (zlatý kotouč s krátkými paprsky, tři přerušené pruhy světla přes ostrov, dva oblaky, odlesky na moři), dusno (těžká poklice vodorovných linek, která sotva dýchá), bludné větry (částice se stopou v poli ze šumu).
- Mlha jsou zrnitá razítka (2–4 na ostrov), čára jde po dávkách: osm cest na snímek pro všechny ostrovy dohromady, kolem devadesáti razítek na celé mapě.
- Buňka má na obrazovce aspoň 104 px, na telefonu aspoň 58 px (šestina šířky rámu), aby se sousedé nepřekrývali; po přiblížení roste s ostrovem a tahů přibývá.
- Polarita: na noci je bouře i dusno tmavší než moře a světlá je jen hrana a déšť; poklice dusna je tam jemný šraf, ne svítící linky.
- Filtr z legendy: ostatní ostrovy jsou tichý náčrt (pětina tahů v nejslabší tuši, bez zlata, stojí).
- Smyčka: jeden `requestAnimationFrame`, čas z `dt`, strop 60 snímků, stojí mimo obrazovku a na skryté záložce; při pohybu mapy se kreslí hned ve stejném snímku (aby kresba držela s ostrovy) s menší hustotou; hustota se sama ubírá, když snímek trvá dlouho. Při omezení pohybu jeden stojící snímek.
- Nehotové proti pravidlům: nepravidelný tvar buňky ze semínka (B6), dvě velikosti razítek pro velké přiblížení (teď se jedno zvětšuje a zrno hrubne), vlna rozběhu při přepnutí pohledu (A2.9). Výkon grafické karty S22 neověřen: v emulaci bez grafické karty stojí nejvíc přenos plátna, což telefon dělá jinak.

---

**Stav 2026-11-29 (později): barva hodnoty a pohledy Moc, Kompas a Vody v plátně.** Majitel po zkoušce Počasí na S22: plynulost skoro dobrá (doladit na konci), telefon se nehřeje, podnebí rozezná, ale **mlha a dusno vypadaly jako „techno zrnění“** a **každá hodnota potřebuje svou barvu, aby byla jasná na první pohled; barva má podpořit animaci**. Co se změnilo:
- **Barva hodnoty je třetí kód vedle tvaru a pohybu** (pravidlo B14). Tabulka `LENS_HUES` v `src/lib/sea-signs.ts`: Počasí (zlatá · stříbřitě modrá · indigo · rezavá · mořská zeleň), Moc (fialová · purpurová · zlatá · modrá · červená · zelená), Vody a Kompas jako stupnice od klidné po vypjatou. Barvu nese ostrov (CSS, třída `is-toned`), zrnitý tón a čáry v plátně i proužek a značka v legendě. Ostrovy mimo filtr barvu ztratí.
- **Stroj plátna je obecný** (`fx/engine.ts`: smyčka, barvy, razítka, dávky čar podle barvy a síly) a pohledy mají malíře: `fx/paint-weather.ts` (Počasí) a `fx/paint-lenses.ts` (Moc, Kompas, Vody); obal pro React `fx/FxLayer.tsx`. Při zastávce plavby kreslí u jednoho ostrova tři malíři najednou (počasí, dominanta, kompas).
- **Mlha** už nemá tečkování, které se obnovovalo 8× za sekundu: jsou to dlouhé, lehce zvlněné vodorovné tahy, které po sobě pomalu kloužou (liché doprava, sudé doleva), s jednou dvěma mezerami a slábnoucími konci. Nic nebliká. **Dusno** už není poklice přerušovaných linek: je to nízký mrak se dvěma řadami těžkých vaků, které se pomalu prověšují, rezavý opar na ostrově a tetelení horka (zvlněné svislé vlásky stoupají a slábnou).
- **Razítka mají měkké zrno** (hladký šum ve dvou měřítkách místo pixelového; ten po zvětšení působil digitálně).
- **Moc:** rytý znak dominanty zůstal ve vrstvě SVG (větší: 2,3× základní velikosti, nejméně 26 px, na telefonu 20 px), plátno mu dává auru v barvě moci a pohyb: zvon se rozezní a hlas se šíří v obloucích · tři jiskry krouží kolem věže mága · hvězda nad obeliskem pulzuje a světlo stéká po paprsku do kráteru · kouř stoupá a stožár vysílá · nad hradem vlaje dlouhý praporec · z kostry stoupají výtrusy.
- **Kompas:** celá růžice je v plátně (kruh, rysky, sever, vějíř odchylky, střelka s dozvukem); střelka drží, toulá se podle šumu nebo se točí, u nejvyššího stupně obíhá tečkovaný kruh. Šrafa vějíře se kreslí až od poloměru 20 px, menší růžice má jen kraje vějíře a oblouk.
- **Vody:** tři linky kolem ostrova z bodů (`waterRings`, u souostroví jedna obálka), pět kreseb: hladká linka · vlnky obíhající ostrov · tečkované kruhy, přes které se valí světlo · lomené hřebeny příboje, který běží k břehu · přetržené oblouky obíhající proti sobě a malé točící se víry. Linky drží na obrazovce rozestup aspoň 3,8 px.
- Linky hloubky (paměť světa) ustupují ve všech čtyřech pohledech, ne jen ve Vodách.
- Zbývá: Tajemství a Proudy v plátně, nepravidelný tvar buňky počasí, vlna rozběhu při přepnutí pohledu, závěrečné ladění plynulosti na telefonu.

**Stav 2026-11-29 (odpoledne): všech šest pohledů kreslí plátno, zastávka plavby a vlna rozběhu.** Majitel barvy a nové pohledy schválil („vypadá to celkem v pohodě“). Co přibylo:
- **Tajemství** (`fx/paint-sea.ts`, podle A4): krycí tah v barvě papíru setře sever ostrova (měkká skvrna s drolivým okrajem, `wipe` ve stroji; dřívější závoj v SVG je pryč), přes něj zrnitá skvrna v barvě toho, kdo mezeru drží (nejméně 34 × 26 px), dva tři tahy hadrem a tečkovaný nezmapovaný břeh. Zamčeno tvůrci stojí; u „čeká na pokračování“ se každá třetí tečka břehu odlepí a vítr ji odnese od ostrova, pak se vrátí; u „otevřeno výkladu“ jezdí hrot pera po dvou jiných pobřežích a po skutečném břehu (cyklus 7 s). Znak druhu tajemství (větší, nejméně 15 px) a pečeť nebo praporek zůstaly ve vrchní vrstvě SVG v barvě držitele. Barvy: zamčeno pečetní červeň, čeká jantar, otevřeno modř (`LENS_HUES`); barvu má i ostrov a řádek legendy. Druh tajemství barvu nemá, nese ho znak.
- **Proudy** (`paintFlow` v `fx/paint-sea.ts`): tři až čtyři vlasové proudnice po vyhlazené trase mezi ostrovy s tématem, u ostrovů se rozestupují, mezi nimi sbíhají a každá se vlní po svém; po nich plují rozjasněné čárky (vpředu nejsilnější), pod nimi souvislý zrnitý tón vody. Jedna barva mořské vody, ostrovy s tématem ji nesou. Dřívější pruh se šipkami v SVG je pryč, jméno proudu zůstalo ve vrchní vrstvě (výš nad proudem). Pohled Proudy hned po zapnutí ukáže jeden proud (náhodné téma se čtyřmi až devíti ostrovy), téma se mění v legendě.
- **Zastávka plavby podle A5:** u ostrova, kde loď stojí, naskočí vody, dominanta, počasí a kompas jeden po druhém (po 170 ms, každý za 260 ms).
- **Vlna rozběhu podle A2.9:** po přepnutí pohledu se kresba rozběhne od středu obrazovky ven (zpoždění do 380 ms podle vzdálenosti, náběh 300 ms). Stroj to dělá průhledností dávek po čtvrtinách, takže čára zůstává po dávkách.
- Linky hloubky ustupují ve všech pohledech. Razítka Tajemství a Proudů se v čase nemění, proto se jejich vrstva mlhy obnovuje jen po pohybu mapy (ne desetkrát za sekundu).
- Měření (emulace telefonu, procesor 4× zpomalený): Tajemství 1,5 ms a Proudy 2,7 ms na snímek kresby, posun mapy 25 ms na snímek, levnější než ostatní pohledy.
- Zbývá: nepravidelný tvar buňky počasí, na zastávce plavby se linky hloubky ostrova potkávají s linkami vod (zvážit, jestli je tam schovat), závěrečné ladění plynulosti na telefonu, vzorník `/navrh-mapy/styly/` smazat.

---

## Část B — Grafika a animace

### B1. Úroveň, na kterou míříme

Cíl je **Canvas 2D nad SVG mapou**, psaný ručně, bez herní knihovny. Důvody:

- SVG zůstává pro všechno, co má být ostré, klikatelné a čitelné čtečkou: ostrovy, jména, značky, legenda.
- Canvas dostane to, čeho je moc a co se pořád hýbe: kapky, mlha, paprsky, poryvy, vlnění linek. Tisíce tahů za snímek zvládne bez potíží, SVG by se na tom zadusilo.
- WebGL (PixiJS) by přidal zhruba 450 kB kódu a shadery, které rytému stylu spíš škodí. Necháváme ho jako rezervu, kdyby Canvas nestačil (desetitisíce částic, živá voda).

### B2. Stavba vrstev

```
.sc-frame
├─ svg.sc-svg          základ: moře, linky hloubky, ostrovy, trasy         (jako dnes)
├─ canvas.sc-fx        efekty pohledu, pointer-events: none, aria-hidden
├─ svg.sc-top          jména ostrovů, značky pohledu, loď                  (nad efekty, aby text zůstal čitelný)
└─ HTML                legenda, deník, karta, ovládání
```

- Obě SVG sdílejí stejný `viewBox`. Rozdělení dnešního jednoho SVG na základ a vrch je první technický krok.
- **Jeden** Canvas na celý rám (dvě plátna se shaderem pro mlhu se zkoušela a zamítla, viz B12). Nikdy Canvas na ostrov: iOS Safari omezuje plochu jednoho plátna (dlouho 4096 × 4096, tedy 16,7 Mpx, novější verze víc) i součet paměti všech pláten na stránce (stovky MB), a po překročení plátno prostě přestane kreslit.
- Při odchodu z pohledu nebo ze stránky plátno uvolnit (`width = height = 0`).

### B3. Souřadnice a ostrost

- Mapa má jednotky 1600 × 1000 a pohled `view {x, y, w}`; `upp = view.w / šířka rámu` je počet jednotek mapy na pixel.
- Na začátku snímku jednou: `ctx.setTransform(dpr/upp, 0, 0, dpr/upp, -view.x*dpr/upp, -view.y*dpr/upp)`. Pak se kreslí rovnou v jednotkách mapy a efekty drží s ostrovy při posunu i přiblížení.
- Tloušťka čáry má být stálá na obrazovce, ne na mapě: `lineWidth = px * upp`. Stejně délka kapek, rozteč šrafů a velikost teček (mapa není fotka, při přiblížení se kresba nezvětšuje, jen přibývá detail).
- Rozlišení plátna = velikost rámu × DPR, **DPR zastropovat na 2** (telefony hlásí 3; třetina pixelů navíc není vidět a stojí víc než dvojnásobek práce). Při slabém výkonu spadnout na 1,5.
- Barvy číst z CSS proměnných (`--sc-ink`, `--sc-muted`, `--sc-gold`, `--sc-chart`) při startu a při změně motivu, ne natvrdo. Tmavý motiv tak funguje sám.

### B4. Smyčka

- Jediný `requestAnimationFrame` pro celou mapu. Žádné `setInterval`.
- **Pohyb počítat z času, ne ze snímků** (`dt` v sekundách, zastropovat na 50 ms). iOS v režimu nízké spotřeby dává jen 30 snímků za sekundu a stejně omezí i CSS animace; nové displeje dávají 120. Animace musí vypadat stejně rychle na všech.
- Smyčka běží jen když: je zapnutý pohled s Canvasem, mapa je na obrazovce (`IntersectionObserver`), záložka je vidět (`visibilitychange`). Jinak se zastaví úplně, ne jen přeskakuje.
- `prefers-reduced-motion`: nakreslit jeden statický snímek (déšť jako stojící šrafy, mlha jako tečkování) a smyčku nespouštět.
- Při tahu a přibližování mapy kreslit dál, ale s poloviční hustotou; po 150 ms klidu vrátit plnou.

### B5. Jak kreslit rychle

Seřazeno podle účinku:

1. **Dávkovat podle stylu.** Všechny tahy stejné barvy, tloušťky a průhlednosti do jedné cesty: jedno `beginPath()`, tisíce `moveTo/lineTo`, jedno `stroke()`. V měření AG Charts kleslo vykreslení 100 000 bodů z 287 ms na 15 ms jen tímhle. Průhlednost proto ne po částici, ale ve 3–4 stupních = 3–4 cesty.
2. **Neměnit stav ve smyčce.** `save()/restore()`, `strokeStyle`, `lineWidth`, `globalAlpha` nastavovat jednou na dávku. V tomtéž měření spolklo samotné `restore()` tři čtvrtiny času.
3. **Předkreslit, co se opakuje.** Oblak, chomáč mlhy, dlaždice šrafů: jednou nakreslit na pomocné plátno v cílovém rozlišení a pak jen razítkovat `drawImage` na celé pixely. Neměnit při tom velikost (škálování v `drawImage` je drahé); pro dvě tři velikosti mít dvě tři razítka.
4. **Kreslit jen viditelné.** Ostrov, jehož buňka počasí neleží v pohledu, se přeskočí celý (počítání i kreslení).
5. **Vyhnout se drahým věcem:** `shadowBlur`, `ctx.filter`, text v Canvasu, čtení pixelů (`getImageData`), přechody (gradient) vytvářené každý snímek.
6. **Stopy za částicemi** (poryvy, proudy): plátno je průhledné, takže se nedá „ztmavit barvou pozadí“ jako u větrných map. Dvě možnosti: (a) `globalCompositeOperation = 'destination-out'` a přes celé plátno poloprůhledný obdélník, což nechává po čase šedé duchy a je nutné občas smazat celé; (b) pamatovat si posledních 6–10 poloh částice a kreslit krátkou lomenou čáru. **Bereme (b)**: je ostrá jako rytina a nemá duchy.
7. **Rozpočet na snímek** (výchozí odhad): počítač do 4 000 tahů, telefon do 1 200. Větrné mapy v Canvasu 2D běží s řádově 5 000 částicemi, takže jsme v bezpečném pásmu.
8. **Samočinné ubírání.** Měřit klouzavý průměr času snímku. Nad 20 ms ubrat stupeň hustoty (100 → 70 → 45 %), pod 10 ms po pár sekundách vrátit. Čtenář nikdy nemá vidět trhání, raději řidší déšť.
9. **Web Worker s OffscreenCanvas** dnes umí všechny prohlížeče, ale při našich počtech není potřeba. Rezerva, kdyby smyčka brzdila posun mapy.

### B6. Styl: rytina v pohybu

Tohle rozhoduje, jestli to bude vypadat jako atlas, nebo jako mobilní hra.

- **Dvě vrstvy, každá má svou práci** (upřesněno průzkumem stylů, část C): *čára* nese informaci (déšť, blesk, poryvy, značky, obrysy) a je vždy ostrá; *mlha* nese náladu a smí být měkká, ale jen jako předkreslená zrnitá razítka setřené tuše v indigu, nikdy jako hladký přechod, rozmazání (`blur`) nebo záře. Bez mlhy musí pohled pořád říkat totéž.
- **Těžké ztmavuje, lehké zesvětluje, v obou motivech.** Na tmavém moři husté světlé šrafy nepůsobí těžce, ale zářivě. Proto jsou dvě tuše: *světlo* (na papíře papír, na noci světlé indigo) pro mlhu, slunce a vítr a *stín* (na papíře tmavé indigo, na noci tón tmavší než moře se světlou linkou na hraně) pro bouři a dusno. Ostrov pod bouří má v obou motivech nižší kontrast než ostrov vedle.
- **Každá hodnota má vlastní siluetu a směr tahu**, aby se poznala i ze stojícího snímku: bouře šikmo, mlha vodorovné tečkované pásy přes ostrov, slunce paprsčitě z jednoho bodu, dusno těžké plné vodorovné linky jako poklice nad ostrovem, větry oblouky a smyčky.
- **Tři tloušťky čáry:** vlasová 0,75 px, běžná 1,1 px, silná 1,6 px. Nic mezi tím.
- **Tuš a barva hodnoty** (od 2026-11-29, dřív „tuš, indigo a zlato“; majitel chtěl hodnoty rozlišit barvou). Podklad je v tuši a šedé; kresba pohledu má barvu své hodnoty (B14). Zlato (`--sc-gold`) zůstává bleskům. Barvy archetypů v pohledech nejsou.
- **Dvě rychlosti.** Poloha se hýbe plynule (60 snímků), ale *kresba* se obnovuje pomalu: šrafy oblaku nebo tečkování mlhy se střídají ve třech čtyřech předpočítaných variantách ze semínka zhruba každých 100 ms. Vznikne lehké „chvění ruky“ ručně kreslené animace místo strojové hladkosti.
- **Nic neběží synchronně.** Každý ostrov má fázi ze svého semínka. Blesky v nepravidelných rozestupech 4–9 s, každá bouře jinak. Stejné semínko = mapa vypadá při každé návštěvě stejně (ostrov má „svoje“ počasí).
- **Šum místo náhody.** Pro unášení mlhy a poryvy použít spojitý šum (simplex, vlastní malá implementace nebo balíček `simplex-noise` kolem 2 kB), ne `Math.random()` po snímcích: náhoda bliká, šum plyne.
- **Pomalu.** Mapa je klidné čtení. Mlha se posune o šířku ostrova za 20–30 s, poryv přeletí za 2–3 s, déšť je jediný rychlý prvek. Když se něco hýbe rychle všude, oko nemá kde spočinout.
- **Buňka počasí má tvar.** Není to kruh kolem ostrova, ale nepravidelná skvrna ze semínka, o něco větší než nejvzdálenější linka hloubky, na okrajích řídne (méně tahů), ne průhlední.

### B7. Recepty: pohled Počasí

| Podnebí | Statická kresba | Pohyb | Počet tahů na ostrov |
|---|---|---|---|
| **Bouře** | tmavý šrafovaný oblak nad severem buňky (razítko), šikmé šrafy deště | kapky padají šikmo (krátké tahy 6–9 px, tři stupně sytosti); blesk: zlatá lomená čára na 2 snímky, pak 300 ms dozvuk tenkou linkou; při blesku jedno překreslení oblaku světleji | 120–200 |
| **Mlha** | stříbřitě modrý závoj přes ostrov a dlouhé, lehce zvlněné vodorovné tahy | závoj se sune do strany, tahy po sobě pomalu kloužou proti sobě; nic se neobnovuje skokem (tečkování obnovované 8× za sekundu působilo jako digitální šum) | 6–8 tahů |
| **Slunce proráží mraky** | slunce za okrajem buňky, řídké paprsky, malé oblaky | paprsky se velmi pomalu otáčejí a střídavě slábnou; na moři krátké zlaté odlesky, které se rozsvěcují a hasnou; oblaky plují | 40–70 |
| **Dusno** | nízký mrak s těžkým břichem (dvě řady vaků), rezavý opar na ostrově | mrak sotva znatelně dýchá, vaky se pomalu prověšují, od ostrova stoupá tetelení horka (poklice z přerušovaných linek vypadala jako čárový kód) | 60–90 |
| **Bludné větry** | zatočené čáry poryvů, hřebínky vln | částice se stopou (6–10 poloh) letí polem ze šumu, které se v čase stáčí; směr se u každého ostrova mění | 60–90 částic |

### B8. Co zůstává v SVG a CSS

- Dominanty, kompasy, otazníky, kotvy, loď: SVG značky animované přes CSS **jen `transform` a `opacity`**. Jiné vlastnosti (cesta `d`, `stroke-dashoffset` na dlouhých cestách, filtry) nutí prohlížeč překreslovat.
- Safari animuje potomky SVG na hlavním vlákně. Současně běžících CSS animací v SVG držet do několika desítek, mimo obrazovku je pozastavit (`animation-play-state`), a co je mimo pohled, vůbec nevykreslovat.
- Kouř z komína, jiskry a kruhy od zvonu jsou částice: do Canvasu, ne do SVG. Canvas leží pod vrchní vrstvou se značkami, takže kruhy a záře vycházejí zpoza dominanty samy; kouř musí začínat přesně v ústí komína a jít jen nahoru, aby nevylézal zpoza stavby.
- SVG filtry (`feTurbulence`, `feDisplacementMap`) jen jako statická textura papíru, **nikdy animované**.

### B9. Nástroje: co ano, co ne

| Nástroj | Verdikt | Proč |
|---|---|---|
| Canvas 2D, vlastní modul (`src/components/seachart/fx/`) | **ano** | plná kontrola nad stylem, nula kB navíc, stačí výkonem |
| `simplex-noise` nebo vlastní šum | ano | spojitý pohyb mlhy a větru |
| GSAP | zatím ne, možná pro choreografii plavby | od 30. 4. 2025 zdarma i s pluginy a jádro má kolem 27 kB; hodí se na složité časové osy, ne na částice |
| Motion (dřív Framer Motion) | ne | dobrý pro prvky rozhraní v Reactu, ne pro mapu |
| Vlastní WebGL2, jeden fragment shader (bez knihovny) | **ne** (vyzkoušeno a zamítnuto, B12) | pár kB vlastního kódu; mlhu jako setřenou tuš (ohýbání šumu, zrno v pigmentu) umí přirozeněji než razítka a nezatěžuje překryvy; při nedostupnosti spadne na Canvas 2D |
| PixiJS v8 (WebGL / WebGPU) | rezerva | zhruba 450 kB; sáhnout po něm, jen když Canvas prokazatelně nestačí |
| WebGPU, Three.js | ne | výpočetní shadery a simulace tekutin jsou pro atlas kanón na vrabce; podpora navíc není úplná |
| CSS Anchor Positioning | zatím ne | od ledna 2026 ho umí všechny hlavní prohlížeče, ale část verzí jen částečně; ostrov je tvar uvnitř posouvaného SVG, takže by se kotvil pomocný prvek, který stejně polohuje skript. Okno u ostrova je pár řádků vlastního kódu. |
| `color-mix(in oklch, …)` | ano | tlumení podkladu při zapnutém pohledu: sytost klesá rovnoměrně na papíře i na noci |
| Rive | ne, možná později | stavové animace kreslené v editoru; vlastní běhové prostředí navíc; dávalo by smysl, kdyby dominanty animoval ručně grafik |
| Lottie | ne | export z After Effects, těžký přehrávač, žádná vazba na data |
| Rough.js | ne | „načrtnutý fixou“, jiný styl než rytina |
| p5.js, Konva, Fabric, Paper.js | ne | knihovny pro editory a skicování, přidávají vrstvu, kterou nepotřebujeme |
| Web Worker + OffscreenCanvas | rezerva | viz B5.9 |
| Generované obrázky jako snímky animace | ne | snímky na sebe nenavazují, při přiblížení se rozpadnou |
| Generované obrázky jako **předloha** | ano | majitel vygeneruje tabuli v rytém stylu, podle ní se nakreslí vektorová značka a slovník tahů |

### B12. Mlha shaderem: vyzkoušeno a zamítnuto (2026-11-29)

**Rozhodnutí majitele po zkoušce na S22 (2026-11-29): mlha zůstává v Canvasu 2D jako zrnitá razítka (panel C vzorníku). Shader se nepoužije.** Důvody: razítka mu připadala přirozenější, mrak počítaný shaderem „podivně cestoval“, telefon se lehce zahřál a u slabších zařízení by to bylo riziko; přínos tu cenu nevyvážil. Obě cesty běžely na S22 plynule. Platí tedy zase B2 s **jedním** plátnem `canvas.sc-fx` pro mlhu i čáru. Panel C+ a `mist-shader.ts` jsou z repozitáře pryč (poslední verze je v commitu `b28ac0c`, kdyby se k tomu někdo vracel).

Co si ze zkoušky bereme i bez shaderu:
- **Trojí rytmus:** zrno razítek stojí, mlha se sune plynule, chvěje se jen čára (6–9× za sekundu). Zrno se nikdy nepřepíná celé.
- **Strop 60 snímků za sekundu** pro plátno efektů. S22 má displej 120 Hz a zahřívá se i samotným překreslováním; déšť při 60 snímcích vypadá stejně.
- Horní hranu oblaku dál kreslí přerušovaná tušová linka (v panelu C), ne lem.

Níže je původní návrh stavby se shaderem, ponechaný jako záznam.


Po průzkumu technologií (třetí vnější podklad) je cílová stavba tato. Mění se tím B2: mezi obě SVG patří dvě plátna, ne jedno.

```
svg.sc-svg      základ (moře, ostrovy, linky hloubky)
canvas.sc-fog   MLHA: nálada. WebGL2 shader, záloha Canvas 2D. Překresluje se zhruba 9–12× za sekundu.
canvas.sc-fx    ČÁRA: informace. Canvas 2D, každý snímek (déšť, blesk, poryvy, vějíře, proudnice).
svg.sc-top      jména, značky, loď
```

**1. Hustotní pole.** Pro zapnutý pohled se jednou (a pak jen při změně filtru) nakreslí malý obrázek v souřadnicích mapy, zhruba 800 × 500: kde je „stín“ (bouře, dusno), kde „světlo“ (mlha, okno slunce), jak hustě. Kreslí se obyčejným Canvasem 2D z dat ostrovů, hladké skvrny tu nevadí, protože to není obraz, ale podklad. Tohle pole je jediný vstup pro mlhu, ať ji kreslí kdokoli.

**2. Mlha.** Dvě zaměnitelné kreslicí cesty nad stejným polem:
- *Shader (cíl):* jeden fragment shader přečte pole a udělá z něj setřenou tuš: souřadnice, ze kterých čte, ohýbá šumem (šum křiví šum, takže vznikají záhyby a převalování, ne kulaté skvrny), zrno přičítá jen tam, kde leží pigment, a okraj prahuje, aby mlha končila. Nevznikají překryvy poloprůhledných vrstev, takže telefon má méně práce než s razítky.
- *Canvas 2D (záloha a první krok):* pole zvětšené na plátno a přes něj dvě až čtyři zrnitá razítka na ostrov (jak je ve vzorníku).

**3. Dvojí čas.** Plynulý čas řídí vše, co reaguje na prst, a pohyb čar. Čas zaokrouhlený na devítiny sekundy řídí zrno a převalování mlhy. Mlha se proto nemusí kreslit každý snímek: překreslí se, jen když skočí zaokrouhlený čas nebo se pohne mapa. Je to stejné „chvění ruky“ jako u šrafy (B6) a zároveň hlavní úspora baterie.

**4. Mapa vzdáleností od břehu (SDF).** Jeden malý obrázek, kde každý bod ví, jak daleko má k nejbližšímu pobřeží. Spočítá se jednou při startu z obrysů ostrovů. Shaderu dá tvar buňky, která obtéká souostroví a řídne na volné moře, zrnitý okraj setřeného břehu u Tajemství a „rozpíjení“ při přepnutí pohledu. **Až s shaderem, ne v první zkoušce.** U Vod se rozhodne později, jestli linky kreslit z ní, nebo z dnešní geometrie obrysů (ta už existuje a dá ostřejší čáru).

**Pořadí:**
1. Kostra (čistý základ, přepínač, legenda, dvě SVG vrstvy).
2. Počasí: hustotní pole, čára v Canvasu 2D, mlha záložní cestou. Zkouška na S22: čitelnost, ovládání, rytmus.
3. Shader pro mlhu nad stejným polem. Na S22 porovnat obě cesty (vzhled, plynulost, zahřívání) a lepší nechat jako výchozí.
4. Mapa vzdáleností, až ji bude potřebovat Tajemství nebo přepínání pohledů.

**Co z podkladu neplatí doslova:** údaje „pod 1 ms“, „4 kB“ a „60 řádků“ jsou odhady, ne měření; ověří je krok 3. Shader přes celé plátno v plném rozlišení telefonu může být drahý, proto se mlha kreslí v polovičním rozlišení a jen při skoku času (bod 3). Přišel by i o kontext grafiky (telefon ho může plátnu vzít), takže záložní cesta musí zůstat funkční natrvalo.

**První zkouška (2026-11-29, vzorník `/navrh-mapy/styly/`, panel C+).** Čtvrtý vnější podklad dodal hotový shader. Převzato: jeden trojúhelník přes plátno bez bufferu, ohýbání šumu šumem, zrnění tónu o papír, **lem horní hrany z rozdílu hustoty o kousek výš** (řeší riziko „oblak bez obloučků“ z části C: na noci světlá hrana, na papíře místo, kde se sbírá pigment) a **trojí rytmus**: zrno papíru stojí, mlha pluje plynule, jen shluky pigmentu se chvějí 9× za sekundu (čistý šum přepínaný 9× za sekundu by vypadal jako zrnění televize). Změněno proti podkladu:
- Místo dvou natvrdo zadaných buněk čte shader **hustotní pole** (bod 1). Návrh podkladu poslat shaderu seznam ostrovů a procházet ho v každém bodě se nepoužije: práce by rostla s počtem ostrovů krát počtem bodů.
- Hash z podkladu se na celých pixelech zčásti opakoval po 50 px (ověřeno výpočtem); nahrazen celočíselným, který je stejný na všech kartách.
- První verze dávala plochý tvar s tvrdým okrajem (komiksový mrak). Monotypii z něj dělá až široký náběh hustoty, tón uvnitř a zrnění v celé ploše, ne jen na okraji.
- Mlha se kreslí **v jednom bodu na CSS pixel** a zvětšuje se bez vyhlazení (zrno zůstane ostré a má velikost zrna papíru): na S22 devětkrát méně bodů než v plném rozlišení. Kreslí se **20× za sekundu**; sune se zhruba 4 px za sekundu, víc snímků není vidět.
- Doplněna ztráta kontextu grafiky a kontrola sestavení shaderu (při chybě záložní cesta).

Kód: `src/components/seachart/fx/mist-shader.ts` (zkušební). V prostředí bez grafické karty jde ověřit jen správnost, ne rychlost; tu ukáže S22 (řádek pod panelem C+ píše, kolik snímků za sekundu stránka kreslí).

### B13. Plynulost: co se měřilo a co se změnilo (2026-11-29)

Majitel po kostře hlásil, že se mapa na S22 lehce seká. Měřeno v emulaci telefonu (360 × 780, hustota 3, procesor zpomalený 4×, záznam Chromia), čísla jsou za stejný dvousekundový tah nebo sevření:

| Co | Dřív | Teď |
|---|---|---|
| Posun mapy: vykreslování (rastr) | 2 127 ms | 344 ms |
| Posun mapy: rozvržení a kresba v hlavním vlákně | 820 ms | 160 ms |
| Sevření dvěma prsty: rastr | 4 800 ms | 190 ms |
| Sevření: dlouhé úlohy (stará mapa → nová) | 70 | 1 |
| Mapa v klidu: překreslení za 2 s | 79 | 2 |

Tři příčiny a jejich oprava; platí jako pravidla i pro další práci:

1. **Posun a přiblížení neměnily obraz, ale kresbu.** Každý snímek se měnil `viewBox`, takže prohlížeč celou mapu znovu rozvrhl, nakreslil a vykreslil. Teď se vrstvy kreslí o čtvrtinu rámu větší na každou stranu (`OVERSCAN` v `SeaChart.tsx`) a při pohybu se jen posouvají a zvětšují jako hotový obraz (`transform` na obalu `.sc-layer`). Nově se překreslí, až když pohled vyjede z okraje, měřítko se změní víc než dvakrát, nebo se pohyb na 170 ms zastaví. Během sevření je proto kresba chvíli neostrá a jména i tloušťky čar se zvětšují s mapou; po puštění se srovnají.
2. **`transform` nesmí být na samotném `<svg>`.** Čáry se stálou tloušťkou (`non-scaling-stroke`) závisí na měřítku kořene, takže by se kresba přepočítala v každém snímku. Transform nese obal (`div.sc-layer`).
3. **Plynulá animace uvnitř SVG běží v hlavním vlákně a překresluje vrstvu v každém snímku, i když se nikdo ničeho nedotýká** (vlnky, střelky kompasů, loď, šipky proudu). Uvnitř SVG se smí hýbat jen v krocích (`steps()`, pár změn za sekundu), plynulý pohyb patří do plátna. Vlnky jsou tři sady, které se hýbou jako celek.

K tomu dvě drobnosti, které zdražovaly skládání vrstev: skupina s `opacity: 0` se dál skládá (po doznění dostane `visibility: hidden`), a `opacity` nebo animace na desítkách jednotlivých prvků z nich dělá vlastní vrstvy (průhlednost čar přes `stroke-opacity`, nábeh značek jednou animací na skupině).

V prostředí bez telefonu jde změřit jen práce procesoru, ne grafická karta S22. Jestli to stačilo, řekne až telefon.

Dvě další pravidla z práce na barevných pohledech (2026-11-29):

4. **Razítka se nekreslí v každém snímku.** Velké průsvitné otisky jsou na plátně to nejdražší a mění se pomalu. Kreslí se do vlastní vrstvy (o 56 px větší než rám) desetkrát za sekundu a do snímku se z ní jen přenášejí, posunutá a zvětšená podle pohledu; vrstva se obnoví dřív, když pohled ujede z okraje nebo se měřítko změní o víc než 7 %. Čára se dál kreslí v každém snímku.
5. **Úsečky, které na sebe navazují, se kreslí jako jedna lomená čára** (stroj to pozná sám podle shodného konce a začátku). Tisíce samostatných úseček s kulatými konci stály při posunu mapy znatelně víc.

Po obou změnách stojí posun mapy ve všech čtyřech pohledech s plátnem zhruba stejně jako dřív samotné Počasí (emulace telefonu, procesor 4× zpomalený: průměr 31–35 ms na snímek, bez plátna 17 ms). `imageSmoothingQuality = 'high'` nepoužívat: přenos razítek zdražilo na dvojnásobek.

Majitel po zveřejnění hlásil, že se posun prstem na S22 trochu zadrhává (jinak nic pomalého). Další dvě pravidla (2026-11-29):

6. **Tah prstem nebo myší jde mimo React.** Dřív každý pohyb prstu znovu vykreslil celou komponentu mapy (stovky ostrovů, jmen a značek), i když se na obrazovce měnila jen transformace. Teď `onPointerMove` zapíše nový pohled do `live` a rovnou ho promítne do transformace obou vrstev (`applyLive`) a do plátna (`nudge()` ve stroji: kreslí jednou za snímek ve smyčce, i nad strop 60 snímků, takže víc událostí v jednom snímku = jedna kresba). React se ozve, jen když pohled vyjede z vykreslené vrstvy nebo se měřítko změní víc než dvakrát (`setView`, render čte `live`), a po puštění (`commitLive`). Práce skriptů za dvousekundový tah klesla zhruba na třetinu (základní mapa 230 → 73 ms bez zpomalení procesoru, p95 snímku 33 → 17 ms se zpomalením). Výjimka: s otevřeným okénkem pohledu (`LensNote`, stojí v pixelech obrazovky) jde tah postaru přes React, aby okénko jelo s ostrovem.
7. **Po švihu mapa dojede (setrvačnost)** jako mapy v telefonu: rychlost z posledních ~100 ms tahu, doznívání `exp(−t/325 ms)`, nejvýš 4 px/ms; dotyk nebo jiný pohyb ji zastaví. Při `prefers-reduced-motion` mapa nedojíždí. Na dotyku jsou vrstvy větší (`OVERSCAN_TOUCH` 1,8 místo 1,5), aby se při delším tahu překreslovaly méně často. Čas animací v plátně běží i ve snímcích, které nekreslí (`owed`), takže se kresba při tahu nezastaví.

**Ladění na telefonu (`?ladeni`, 2026-11-29).** Majitel hlásil, že tah dál trochu zadrhává. Adresa s `?ladeni` (např. `/more-svetu/?pohled=pocasi&ladeni`) ukáže vlevo dole panel (`DebugPanel.tsx`, počítadla `debug.ts`): obnova displeje, po každém tahu řádek s délkou snímků (průměr, p95, max), počtem zadrhnutí (snímek delší než dvojnásobek obnovy), dlouhými úlohami, počtem překreslení Reactu, obnov vrstev SVG, událostí prstu a časem kresby plátna; u zadrhnutí čas od začátku tahu, délka a co se v tom snímku stalo (R React, V obnova vrstev, P dlouhá kresba plátna, D dlouhá úloha). Přepínače vypnou plátno, animace SVG, vrchní nebo základní vrstvu, aby šlo poznat, co brzdí. „Kopírovat“ dá do schránky text i s údaji o telefonu, který se vloží do konverzace. Bez `?ladeni` mapa nic nepočítá.

**Nalezená chyba:** řádek pohledů na telefonu byl širší než displej (688 px na 360 px) a rozšířil celou stránku; Chrome na telefonu pak stránku oddálil a mapa se kreslila ve skoro dvojnásobné ploše. Řádek se teď posouvá do strany uvnitř sebe (`min-width: 0`, `max-width` v `@media (max-width: 720px)`). V emulaci po opravě: Počasí p95 snímku 83 → 50 ms, základní mapa 17 ms (procesor 4× zpomalený).

**První měření z S22 (2026-11-29, pohled Ostrovy, plátno nekreslí):** telefon běžel na 60 Hz, průměr snímku 17 ms, ale 1–3 zadrhnutí za sekundu po 33–150 ms, většinou **bez** dlouhé úlohy a bez práce Reactu. Hlavní vlákno tedy stálo a brzdilo vykreslování vrstvy na grafice: (a) každá obnova výřezu (34–43 za tah) znovu vykreslila celé vrstvy SVG, (b) vlnky uvnitř základní SVG se při každém kroku pohupování (zhruba jednou za sekundu) překreslily přes celou mapu. Dvě pravidla:

8. **Celá mapa v jedné vrstvě, když se vejde.** Vrstva se kreslí přes celé území, kam pohled smí dojet (při daném měřítku), pokud žádná strana nepřesáhne 4 096 px (`FULL_LAYER_MAX`); na telefonu je to vždy. Posun pak výřez nikdy neobnovuje (prohlížeč si dlaždice vykreslí jednou a drží je) a po zastavení se nic nepřekresluje; nový výřez jen po změně měřítka. Když se nevejde (počítač při velkém přiblížení), platí dál okraj `OVERSCAN`.
9. **Nic, co se hýbe přes celou mapu, nesmí být uvnitř SVG s mapou.** Vlnky jsou tři samostatná SVG ve vlastní vrstvě nad základem (`.sc-layer--waves`) a pohupuje je skladatel (posun a průhlednost celého prvku), takže se nic nevykresluje znovu.

Emulace po změně: základní mapa bez jediného zadrhnutí a bez obnovy vrstev při tahu, vykreslování (rastr) během tahu s Počasím 2 ms místo stovek.

**Druhé měření z S22 (2026-11-29, Proudy):** z osmi tahů pět bez jediného zadrhnutí, kresba plátna 0,6–1,9 ms na snímek (emulace s 4× zpomaleným procesorem přeceňovala plátno zhruba osmkrát). Zbylá zadrhnutí 34–84 ms jdou s obnovou vrstvy (V, R) po přiblížení nebo oddálení: nové měřítko = nové vykreslení. Případné další zrychlení: kreslit novou vrstvu na pozadí a vyměnit ji až hotovou, nebo obnovovat až po delší pauze.

### B15. Maják Světa dne a vynoření (2026-11-29)

Majitel chtěl mapu „atraktivní a poutavou“; z návrhů vybral jako první dojem vynoření mapy a maják Světa dne (důvod se vracet). Rozhodnutí designu:

- **Maják stojí na skalce za pobřežím**, ne na ostrově: rytá věž (tuš a papír, dva pásy, ochoz, zlatá lucerna) má stálou velikost na obrazovce (26 px, telefon 22 px), při velkém přiblížení roste s ostrovem. Místo je strana s nejvolnějším mořem; jih patří jménu, sever mlze a podnebí v pohledech, přístavy kotvám.
- **Světlo je v plátně**, protože se plynule hýbe (B13, pravidlo 3): dva protilehlé paprsky jako otočná čočka, v každém pět rytých čárkovaných linek, jejichž čárky běží od lucerny ven, měkký zlatý klín a dech lucerny. Ostrov, přes který paprsek přejde, se na chvíli rozzáří: maják „osvětluje“ moře. Na noci se zlato přičítá (`lighter`), na papíře je to tlumená okrová tuš.
- **Maják jen v pohledu Ostrovy a mimo plavbu.** Pohled má ukazovat jednu kategorii (A1), plavba má svou loď.
- **Vynoření vychází z majáku**: papír, na kterém jsou zatím jen loxodromy od lucerny, záblesk lucerny a pak čelo, za kterým se mapa vyryje šrafami (šest kroků od silných tahů po tenké, jako rydlo v mědi). Čelo nese tenkou zlatou linku světla. Rychlý rozběh a dlouhé doznění (2,5 s), aby šrafy byly vidět u krajů mapy. Jednou za relaci, nikdy u odkazu na konkrétní ostrov nebo plavbu, nikdy při omezeném pohybu, a jde přeskočit.
- Mapa se pod papírem neschovává až v Reactu (to by bliklo), ale skriptem v hlavě stránky (`html.sc-intro`), který zná stejná pravidla.

Úprava po zkoušce majitelem (2026-11-29): vynoření je pomalejší („ať si ho člověk užije“), čelo běží asi 4,4 s po záblesku 0,7 s, s měkčím doběhem.

### B16. Cesta mezi dvěma světy (2026-11-29) — odebráno

**Majitel 2026-11-29 cestu z Moře odebral:** čtenář si z ní neodnesl nic, co by mu neřeklo Srovnání, a na mapě byla jen jeho redukovaná podoba. Výpočet (`kin-path.ts`) zůstal a slouží jednomu řádku na Srovnání („Spojuje je“ u Cizích a Vzdálených příbuzných). Níže původní pravidla pro případ, že by se nápad vrátil.

- **Co je cesta:** řetěz nejbližších příbuzných od jednoho světa k druhému. Počítá se jen z indexu příbuznosti (`compare.ts`), nic ručního. Atlas je hustě propojený (přes Spřízněné a bližší vede cesta mezi každými dvěma světy nejvýš ve třech krocích), proto cena kroku dává přednost blízkým poutům a Vzdálené příbuzné použije, jen kdyby jinak cesta nevedla. Dva světy, které jsou si samy blízké, mají cestu „přímí příbuzní“.
- **Řeč vláken je stejná jako na Srovnání:** vlákno přechází z barvy archetypu jednoho světa do barvy druhého a sílu nese tvarem (Sourozenci silná plná, Blízcí příbuzní tenká plná, Spříznění čárkovaná). Zlato zůstává plavbám, tuš příbuzným v kartě ostrova; cesta je barevná, protože jde přes kraje.
- **Vlákna jsou ve vlastní vrstvě** a natáhnou se postupně (průhlednost po krocích), mapa pod nimi se nepřekresluje (B13, pravidlo 9).
- **Jedna cesta, žádné alternativy:** nejkratší cesta je jen jedna a čtenář si ji může hned měnit (po hotové cestě klepnutí na jiný ostrov = nový cíl). Náhodná cesta vybírá dvojice aspoň se třemi kroky, aby bylo co procházet.
- Panel ukazuje u každého kroku stupeň slovy a pouto (co světy sdílejí); procenta ani body nikde.

### B17. Vraky a příšery (2026-11-29, hotovo; příšery čekají na schválení textů)

**Rozhodnutí majitele 2026-11-29:** (1) text u vraku z kronik, kde je pěkně napsaný, jinak dopíšeme; nakonec 68 výňatků z vyprávění a 70 řádků časové osy z Faktografie (jsou úplnější než zkrácené věty v Hlubině času), vlastní text žádný. (2) Vraky jako samostatný pohled, aby aspoň jedna mapa (Ostrovy) zůstala čistá. (3) Příšery podle společného motivu, jazyk civilní a čtivý, „ať z toho neděláme šarádu“: titul je motiv, jméno tvora jen podtitul, text čtenáře zasvěcuje do společného příběhového motivu. Příšery mají vlastní pohled (Ostrovy zůstávají čisté). (4) Plavba se bude ještě měnit; jedna dvě příšery v ní možná později.

**Hotovo:** viz CLAUDE.md, řádek `/more-svetu/`. Devět příšer (všech devět kandidátů níže) s texty k ověření; dokud nemají `approved: true`, jsou vidět jen s `?navrh` v adrese. Na později: řádek „Na dně“ v lodním zápisu plavby, příšera v plavbě.

Majitel chce na moři ikonky, které vedou k povídání o fundamentálních událostech z dávných časů světů, a příšery s příběhem složeným z příběhů okolních ostrovů. Obojí odhaluje tajemství světů, proto je potřeba je ostře oddělit.

**Dělení: tři druhy toho, co leží pod hladinou**

| | Co nese | Patří | Pravdivost | Kde už je |
|---|---|---|---|---|
| **Vrak** | co se stalo: fundamentální událost (rána, na které svět stojí) | jednomu ostrovu, leží u jeho břehu | fakt z kroniky | nové |
| **Tajemství** | co se neví: hlavní tajemství světa | jednomu ostrovu (setřený sever) | otázka z triády | pohled Tajemství |
| **Příšera** | o čem se šeptá: strach, který sdílí několik sousedních světů | volnému moři mezi ostrovy | legenda atlasu (vlastní text, jasně označený) | nové |

Vrak = paměť jednoho světa, příšera = legenda moře. Vrak se nikdy nedívá přes hranici ostrova, příšera vždy spojuje aspoň tři.

**Vraky**
- Zdroj: `deep-time.json`, události `catastrophe` (97) a mýtické `origin`/`turn`/`catastrophe` s `ago: "myth"` (26); na ostrov 1–5, průměr kolem tří.
- Poloha nese stáří: vrak leží na lince hloubky, která odpovídá jeho stáří (linky = počet číslic let, jako `depthLines`), mýtické na tečkované lince mýtického času, nedatované mezi sousedy podle pořadí v kronice. Čím dál od břehu, tím hlouběji v čase. Strana: rozložené kolem ostrova mimo jižní výseč (jméno), přístavy a sever (mlha).
- Dvě značky: **vrak lodi** = událost v dějinách, **zatopená svatyně** (kámen s vytesaným znakem pod vlnkami) = mýtický čas. Trosky sloupů nepoužít, patří tajemství „ztracená událost“.
- Klik: okénko u vraku: název události, datace slovy („v mýtickém čase“, „před 1 000–10 000 lety“, „datum neznámé, po válce s draky“), věta z `deep-time.json`, povídání (viz otázka 1), odkazy „Číst v kronice →“ (kotva oddílu) a „Ve Hlubině času →“.
- Co si čtenář odnese: na čem který svět stojí; při pohledu na moře, které světy mají kořeny v mýtu a které v nedávné katastrofě; sousedé často stojí na podobné ráně.
- Kde: vlastní pohled **Vraky** (legenda jako filtr: Mýtický čas · Pradávno · Dávno · Nedávno), nebo jen po přiblížení v pohledu Ostrovy (otázka 2). Na zastávce plavby řádek „Na dně“ v lodním zápisu.
- Data navíc: každé události kotva oddílu kroniky (`anchor`), ruční doplnění a kontrola.

**Příšery**
- Počet 7–9, každá v moři mezi trojicí až čtveřicí blízkých ostrovů se **společným motivem z dat** (typ prvotního hříchu, druh tajemství, typ dilematu, výjimečně téma). Výběr navrhne skript (blízkost na mapě + shoda typu), majitel schválí.
- Kandidáti z dat (pravidlo: tři ostrovy do 330 jednotek mapy, stejný typ): Krev v základech (Bloodborne, Dishonored, Pathologic) · Lék horší než nemoc (Diablo, Dragon Age, Path of Exile) · Zatajená pravda (Elder Scrolls, Hades, Pillars of Eternity) · Zadržený konec (Death Stranding, Outer Wilds, Tides of Numenera) · Síla bez jména (Halo, Horizon, BioShock / Mass Effect, XCOM) · Co je člověk (NieR, Inscryption, Tides of Numenera / SOMA) · Zopakuje se to (Fallout, Horizon, Metro) · Moc a zisk (Cyberpunk 2077, Deus Ex, Half-Life) · Vina a změna (Silent Hill, Disco Elysium, Planescape: Torment).
- Struktura legendy: jméno tvora (vymyšlené, žádná postava z her) · legenda 100–180 slov hlasem starých plavců, každá narážka odpovídá faktu z triády nebo kroniky · „Odkud ta legenda je“: ostrovy, u každého jedna věta, z čeho legenda bere, odkaz na ostrov · dál: typ v Galerii triád, případně putování.
- Texty píše Claude, ověřuje proti kronikám, schvaluje majitel (`approved`, jako eseje). Na webu označené jako legenda atlasu, ne lore her.
- Značka: rytý tvor (každý jiný), v pohledu Ostrovy stále vidět jako ozdoba starých map, pohyb jen po krocích. Klik = list s legendou.
- Co si čtenář odnese: příbuznost řečenou příběhem místo čísla; že sousední světy sdílejí stejnou noční můru.
- Střet: v plavbě dnes mořská příšera značí hádanku na vlnách; buď dostane hádanka jinou značku, nebo se legendy v plavbě skryjí (otázka 4).
- Data: `data/meta/sea-legends.json` (id, jméno, poloha, ostrovy, motiv, text, approved).

**Ukázka legendy (Krev v základech)**

*Ta, která leží pod základy.* Mezi Yharnamem, Dunwallem a Městem ve stepi se nekotví. Plavci tvrdí, že tam pod hladinou leží obrovské tělo a kdo spustí kotvu, zasekne ji do živého. V Yharnamu prý učenci kdysi sestoupili k mrtvé bohyni a znesvětili ji. V Dunwallu kult podřízl chlapce a z jeho duše se stal Cizinec. Ve stepi Kainové probodli nosníkem Mnohostěnu spící tělo matky Bodcho. Tři města, jeden způsob stavby: nejdřív oběť, pak základy. A moře si to pamatuje: do všech tří přístavů nakonec připlul mor.

**Otázky pro majitele**
1. Povídání u vraku: výňatek z kroniky (první věty oddílu, bezpečné, stejné pravidlo jako lodní deník), nebo vlastní krátký zápis hlasem kartografa (se schválením)?
2. Vraky jako vlastní pohled, nebo jen po přiblížení v Ostrovech?
3. Příšery podle motivu (návrh) nebo jedna na kraj (archetyp)? Kolik?
4. Hádanka v plavbě: nová značka, nebo legendy v plavbě skrýt?

### B14. Barva hodnoty (2026-11-29)

Majitel: „budeme potřebovat barevné rozlišení u každého podtypu, ať je to na první pohled jasné; animaci musíme podpořit barvou.“

- Každá hodnota pohledu má **jednu barvu** se světlou podobou na papír a tmavou na noc (`LENS_HUES`). Výčtové pohledy (Počasí, Moc) mají barvy co nejdál od sebe, stupnice (Vody, Kompas) jednu řadu, která se čte i bez legendy: Vody od mořské zeleně přes modrou a fialovou k purpurové, Kompas od ocelové modři přes zeleň a olivu k jantaru a cihlové.
- Barvu nese **všechno, co k hodnotě patří**: ostrov (výplň a obrys), zrnitý tón v plátně, čáry kresby, proužek a značka v legendě. Jedna hodnota = jedna barva na všech místech.
- Barva hodnotu **nenese sama**: tvar a pohyb musí stačit i bez ní (barvoslepost, tisk). Test `sea-signs.test.ts` hlídá, že každá hodnota barvu má a že se dvě hodnoty téhož pohledu barvou nespletou.
- Ostrovy mimo filtr legendy jsou **bez barvy** (šedý otisk, nejslabší tuš), aby vybraná hodnota svítila.
- Na noci je „těžká“ hmota (mrak bouře a dusna) tlumený tón barvy, ne čistě tmavá: tmavá na tmavém by zmizela a barva by se ztratila.
- Barvy archetypů se v pohledech nepoužívají, takže se s barvami hodnot neperou; mimo pohledy (základní mapa, plavba) platí dál barvy archetypů.
- Tajemství má dvě hodnoty na ostrov (druh a držitel): barvu nese **držitel** (tři barvy), druh nese znak. Proudy mají jednu barvu vody pro všechna témata (vidět je vždy jen jeden proud).

### B10. Přístupnost

- Canvas má `aria-hidden`. Všechno, co pohled říká, je i v legendě s počty a v seznamu ostrovů pod mapou (tam přidat k ostrovu hodnotu zapnutého pohledu).
- Přepínač pohledů je skupina přepínačů ovladatelná klávesnicí (šipky), legenda je seznam tlačítek.
- Blesk nesmí blikat celou plochou: jen tenká čára, nejvýš jednou za několik sekund na ostrov (žádné záblesky přes obrazovku).

### B11. Jak poznáme, že je to dobře

- Počítač: 60 snímků za sekundu při celé mapě s pohledem Počasí, skript do 8 ms na snímek.
- Telefon střední třídy: plynulých 30 a víc, mapa se dá posouvat bez trhání, telefon se nezahřívá při minutě prohlížení.
- Vypnutý pohled = nulová zátěž (smyčka stojí).
- Zkouška čitelnosti: člověk, který mapu nezná, po zapnutí Počasí do tří sekund ukáže, kde je bouře.
- Zkouška stylu: snímek obrazovky vypadá jako list z atlasu, ne jako hra.

Měří se v Chrome (Performance) a na skutečném telefonu majitele; Playwright v cloudu umí ověřit jen to, že se kreslí a nic nepadá.

---

## Část C — Průzkum stylů (2026-11-29)

Majitel chtěl najít vlastní styl mapy. Prošel jsem grafické jazyky, které připadají v úvahu, a čtyři nejnadějnější postavil živě vedle sebe: **`/navrh-mapy/styly/`** (noindex, zkušební kód `src/pages/navrh-mapy/styly.astro`; po výběru smazat).

| Jazyk | Odkud | Síla | Slabina | Verdikt |
|---|---|---|---|---|
| **A · Rytina** (mědiryt, portolány, holandské atlasy) | čára a šrafa, tón hustotou tahů | ostrá, „atlasová“, drží s dnešní mapou | počasí působí tence a chladně; nic ji nepojí s kresbami putování | základ pro vše, co nese informaci |
| **B · Dřevořez** (japonský barevný dřevořez) | silný obrys, plochý tón; lijavec jako síť tenkých rovných linek, mlha jako pásy | čte se z dálky, hotové konvence pro déšť a mlhu | plochy barev se perou s papírem a tuší webu; šin-hangu majitel u kreseb putování zamítl („tapeta, komiks“) | převzít dvě konvence (dlouhé linky deště, pásy mlhy), ne celek |
| **C · Monotypie s kresbou** (styl kreseb putování, Degas) | měkká setřená indigová mlha a přes ni tušová čára | je už náš, nikdo jiný ho na mapě nemá; počasí *je* mlha; v tmavém motivu indigo svítí jako mlhovina a pojí moře s oblohou titulní strany | měkkost hrozí „rozmazaným filtrem“, potřebuje zrno a ostrou čáru nad sebou | **vrstva nálady** |
| **D · Povětrnostní mapa** (synoptické a admiralitní mapy) | izobary, značky, tečkování | přesná, úsporná, čte se jako data | chladná, chce znalost značek | pro pohledy Vody a Kompas (izolinie, střelky) a pro značky v legendě |
| 1bitový rastr (Return of the Obra Dinn) | dvě barvy, tón rastrem bodů | silná identita | pixelová mřížka se pere s přibližováním vektorové mapy a s písmem webu | ne |
| Rukopis a dřevořez 16. století (Pentiment) | iluminace, dřevořezové tisky | silná identita | čte se jako citace jedné známé hry; atlas není středověký | ne |
| Akvarel, lavírka | měkké barevné skvrny | líbivé | zaměnitelné, bez tuše ztrácí charakter webu | ne |
| Realistická voda a světlo (WebGL) | shadery | efektní | vypadá jako hra, ne jako atlas | ne |

### Doporučení: „noční monotypie“ (majitel potvrdil 2026-11-29)

**Mapa zůstává rytina, počasí a nálada jsou monotypie.** Dvě vrstvy:

1. **Mlha** (jazyk C): setřená zrnitá tuš v indigu, pomalá, převaluje se. Bouře je těžká tmavá mlha, mlha je papír vytřený přes ostrov, dusno je nízký strop, slunce je místo, kde je mlha setřená až na papír. V tmavém motivu se obrací: světlé indigo na noci.
2. **Čára** (jazyk A, s konvencemi z B a D): ostrá tuš nad mlhou. Déšť jako dlouhé tenké linky, blesk a paprsky zlatě, poryvy jako zatočené tahy, u Vod a Kompasu izolinie a střelky.

Proč: je to jediná kombinace, která je naše (stejná technika jako 60 kreseb u putování a v deníku plavby), odliší pohled od základní mapy na první pohled (čistá rytina × mapa zalitá mlhou) a mlha přesně odpovídá tomu, co pohled Počasí sděluje, totiž náladě. Čára nad ní hlídá, aby to zůstalo čitelné a ostré.

Rizika a jak je hlídat:

- Mlha nesmí zakrýt jména ostrovů: jména jsou ve vrchní vrstvě SVG a mají pod sebou papírový obrys.
- **Razítko není radiální přechod.** Hladká kulatá skvrna vypadá na tmavé ploše jako airbrush. Razítko je nepravidelný otisk složený z několika posunutých skvrn, s hrubým zrnem (shluky po dvou až třech pixelech), vodorovnými stopami po setření a okrajem, který končí, ne že se rozplývá donekonečna. Zrno je součást razítka, ne filtr.
- **Málo velkých razítek, ne mnoho malých.** Dvanáct poloprůhledných vrstev přes sebe na jednom ostrově zbytečně zatěžuje grafiku telefonu. Na ostrov dvě až čtyři větší razítka, která už mají strukturu v sobě; předkreslují se jednou na motiv a velikost (B5.3).
- **Oblak nemá obrys z obloučků** (vedle měkké skvrny působí odtrženě): jen přerušená linka horní hrany a hustý krátký šraf základny, ze které padá déšť.
- **Déšť má rytmus dřevořezu a sílu čáry monotypie:** dlouhé rovné linky v pravidelných rozestupech, každá přerušená do dvou tří úseků s vlastní fází a jinou délkou, tři síly čáry.
- **Slunce ve světlém motivu:** „setřeno na papír“ na papíře není vidět, pokud kolem není mlha. Ve světlém motivu proto slunce nesou zlaté paprsky a odlesky na hladině a kolem ostrova je slabý věnec mlhy, ze kterého je slunce vytřené; v tmavém motivu stačí světlé okno.

### Oponentura 2026-11-29

Majitel přinesl vnější posudek této analýzy. Převzato: polarita světla v tmavém motivu (B6), vlastní silueta a směr tahu pro každé podnebí (B6), dvě úrovně čtení a rozpočet kontrastu (A2), filtr z legendy jako ztlumení na 15 % (A2), pět kreslených stupňů Vod a jednotná obálka linek, vějíř rozptylu u Kompasu, svazek proudnic místo pruhu se šipkami (A3), kotvení kouře (B8), čtyři zóny zastávky plavby (A5), střídání předpočítaných variant šrafy (B6). Nepřevzato: jiné názvy držitelů a jiné znaky tajemství (držíme se `triad-types.json` a značek, které už máme), druhá „stínová“ střelka pro vyjmenované světy (v datech je jen pět stupňů Reality, nic ručního), křížky skal u Vod (majitele mátly), zákaz jakékoli měkkosti (kolize s doporučenou monotypií; rozhodne výběr stylu ve vzorníku). K rozhodnutí majiteli: podoba Tajemství (A4). Druhá oponentura téhož dne (k vzorníku): potvrdila C pro náladu a D pro Vody, Kompas a značky; převzato hrubší razítko bez radiálního přechodu, oblak bez obloučků, rytmus deště z dřevořezu, slunce ve světlém motivu přes zlato, málo velkých razítek kvůli telefonu a nejmenší velikost skvrny tajemství (vše výše v rizicích a v A4). Vzorník je podle toho upravený.

### Cílové zařízení

Telefon majitele: **Samsung Galaxy S22** (1080 × 2340, displej až 120 Hz, DPR 3, šířka okna 360 CSS px, Chrome nebo Samsung Internet na Androidu). Plátno kreslit v DPR 2 (720 px na šířku), smyčku počítat z času (120 Hz i úsporných 60). Android umí skutečnou celou obrazovku i zámek orientace v ní, takže bod „nabídnout šířku“ tu jde udělat naplno.

### Předlohy od majitele

Tři referenční tabule (Gemini, šablona a vzor z `docs/obrazky-putovani.md`, řádky Style a Colour beze změny): počasí I (bouře, mlha, slunce), počasí II (dusno, bludné větry), dominanty. Slouží jako předloha tahů a tvarů mlhy, na mapu se nevkládají.

---

## Prameny

- Civilopedia, Lenses: https://www.civilopedia.net/standard-rules/concepts/world_7
- More Lenses (mod pro Civilization VI), poznámky autora: https://forums.civfanatics.com/threads/more-lenses-now-compatible-with-gathering-storm.606150/
- Crusader Kings III, Dev Diary 25, Map Features and Map Modes: https://admin-forum.paradoxplaza.com/forum/developer-diary/ckiii-dev-diary-25-map-features-and-map-modes.1388210/page-9
- Cities: Skylines, Dev Diary 9, Info Views: https://admin-forum.paradoxplaza.com/forum/developer-diary/cities-skylines-dev-diary-9-info-views.833752/post-18849702
- Victoria 3, Dev Diary 29, User Experience: https://admin-forum.paradoxplaza.com/forum/developer-diary/victoria-3-dev-diary-29-user-experience.1506484/page-8
- V. Agafonkin, How I built a wind map with WebGL (popis postupu v Canvasu 2D a jeho mezí): https://blog.mapbox.com/how-i-built-a-wind-map-with-webgl-b63022b5537f
- C. Beccario, earth (SVG mapa a Canvas nad ní): https://github.com/cambecc/earth
- MDN, Optimizing canvas: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas
- AG Grid, Optimising HTML5 Canvas Rendering (měření dávkování): https://www.ag-grid.com/blog/optimising-html5-canvas-rendering-best-practices-and-techniques/
- web.dev, OffscreenCanvas: https://web.dev/articles/offscreen-canvas
- WebKit, omezení rAF na 30 fps v režimu nízké spotřeby: https://bugs.webkit.org/show_bug.cgi?id=215745 a Motion, When browsers throttle requestAnimationFrame: https://motion.dev/blog/when-browsers-throttle-requestanimationframe
- PQINA, Total canvas memory use exceeds the maximum limit / Canvas area exceeds the maximum limit: https://pqina.nl/blog/total-canvas-memory-use-exceeds-the-maximum-limit/ · https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/
- The Metropolitan Museum of Art, Hirošige, Sudden Shower over Shin-Ōhashi Bridge and Atake (déšť jako síť tenkých linek): https://metmuseum.org/art/collection/search/55433
- PC Gamer, Lucas Pope on the challenge of creating Obra Dinn's 1-bit aesthetic: https://www.pcgamer.com/lucas-pope-on-the-challenge-of-creating-obra-dinns-1-bit-aesthetic
- Inverse, rozhovor o výtvarném stylu Pentimentu (iluminované rukopisy a dřevořezy 16. století): https://inverse.com/gaming/pentiment-game-art-interview
- I. Quilez, Domain Warping (ohýbání šumu šumem): https://iquilezles.org/articles/warp
- web.dev, New to the web platform in January 2026 (CSS Anchor Positioning ve Firefoxu 147) a Can I use: https://web.dev/blog/web-platform-01-2026 · https://caniuse.com/css-anchor-positioning
- GSAP, standardní licence (zdarma od 30. 4. 2025): https://gsap.com/community/standard-license/
- PixiJS v8: https://pixijs.com/blog/pixi-v8-launches


## B18. Úpravy po testu na PC (2026-11-29, rozhodnutí majitele)

- **Oddělení mapy od stránky:** stůl (`--sc-sea`) přes celou šířku okna a chladnější moře archu (`--sc-chart`). Stín ne (web stíny nepoužívá).
- **Plastičnost:** skutečný náklon kamery zamítnut (rozbil by klikání, sladění plátna a čitelnost jmen, na S22 pomalý). Místo něj šrafy svahů jako na starých mapách (`relief` v `islandShape`, statická kresba, počítá se v prohlížeči ze semínka) a výraznější stín na jihovýchodě.
- **Pohyb a život:** moře má dýchat. Vlnky ve čtyřech krocích s delším posunem (dál animace jen po krocích), drobnosti na hladině kreslí plátno `SeaLife.tsx` (kruhy po rybě, záblesky; na noci měsíční světlo). Zvuk až po dokončení jádra.
- **Terminologie:** poetická jména pohledů zůstávají, ale vždy s tím, co měří (`measures`); v okně u ostrova a v kartě je nejdřív hodnota slovy atlasu, metafora kresby jen jako „Na mapě: …“.
- **Karta ostrova = rozcestník pohledů:** údaje s ikonkou pohledu, klik přepne pohled a otevře okno ostrova. Odkazů z karty je málo: hlavní tlačítko Prozkoumat svět, ostatní tiché odkazy v textu (Paměť světa → Hlubina času, tajemství → Galerie triád).
- **Bóje:** bliká jako skutečná světelná bóje (dva záblesky a pauza, 6 s, po krocích).
- **Pero kartografa:** kreslí za sebou tečky, které mizí v mlze, hrot s kapkou inkoustu.

Doplněk 2026-11-30 (druhé kolo): stůl přes celou šířku okna nestačil (při posunu za arch nebylo vidět, kde okno končí), proto okno mapy dostalo rám: linku a slabší vnější linku. Kolečko nad prázdným stolem posouvá stránku (blokoval to `overscroll-behavior: contain`). Plastičnost samotné šrafy neunesly: přidán vržený stín pod ostrovem a tón přes zemi od světla ke stínu (gradient). Pero kartografa jede plynule (hrot mezi body dopočítaný, tečky na pevných místech). Vlnky mají tři různá tempa a každá pátá je delší; kruhů na hladině je víc a občas větší.

Doplněk 2026-11-30 (třetí kolo plastičnosti): šrafy zrušené (působily vrásčitě) a lineární tón nahrazený modelací kopce, jak to dělá stínovaný reliéf: měkký vržený stín ze tří posunutých vrstev, radiální tón se světlým temenem posunutým ke světlu a hrana (světlá linka uvnitř břehu na straně ke světlu, tmavá na odvrácené, ořez obrysem). Vše statické SVG, žádné filtry (kvůli S22). Maják už ostrovy v paprsku nerozsvěcuje. Kruhů na hladině ještě víc (zhruba každých 0,8 s, třetina velkých).

Doplněk 2026-11-30 (konec plastičnosti): modelace kopce s hranou působila „vzhůru nohama“ (sever jako bližší strana). Majitel rozhodl vrátit ostrov do původní kresby a nechat jen vržený stín na moře (tři vrstvy). Ponaučení: na mapě při pohledu shora oko čte světlou hranu nahoře jako přivrácenou stranu; stínování uvnitř ostrova tu nefunguje, iluzi výšky nese jen stín na moři.

## B19. Počasí po testu na PC (2026-11-30, rozhodnutí majitele)

Majitel testoval v tmavém motivu. Co se změnilo v `fx/paint-weather.ts` a proč:

- **Slunce** dýchá: dvě razítka záře kolem kotouče se nadouvají v rytmu asi 4 s a jednou za čas se slunce rozzáří (paprsky se prodlouží a zesílí, pruhy světla přes ostrov zesílí). Na noci má kotouč bílé jádro.
- **Mlha** je bez čar. Vodorovné tahy majitel nechtěl (ostrov byl pod nimi pořád vidět). Teď stálé krycí jádro mlhy na ostrově (`wipe` větší než ostrov, aby i obrys ležel v plné krycí části; v okraji razítka obrys prosvítal) a dvanáct chuchvalců, které se sunou do stran, přicházejí a odcházejí (obálka sinem podle polohy, žádný skok), plus čtyři světlejší cáry, které plují rychleji. Z ostrova je vidět jen tušený obrys.
- **Bouře:** mrak je krycí hmota šesti převalujících se chuchvalců (dole tmavá, nahoře světlejší kupy), horní hrana jen jemná. Šraf na spodku mraku zmizel. Déšť nejsou dlouhé linky v pevném rytmu („matrix“), ale krátké kapky: každá jinak rychlá a dlouhá, vypadává z mraku v jiné výšce (začátek slabý, jako by vyšla z mlhy), hustota se mění v nárazech. Blesk je dvojí záblesk (rozsvítí, zhasne, rozsvítí a dohasíná), během něj má jeden tvar s odbočkami, zlatou čáru se září (na noci) a světlým jádrem, a rozsvítí zevnitř mrak a na okamžik i ostrov.
- **Dusno:** jedna silueta místo tří druhů obloučků: kupole z nestejných kulatých kup (poloviny elips, nejvyšší uprostřed), oblé konce a dole visící vaky (mammaty), které se pomalu prověšují. Uvnitř krycí hmota, mrak leží nízko na horním okraji ostrova. Tetelení horka silnější. Znak dusna v legendě má stejnou siluetu a tři vlnky horka.
- **Bludné větry:** místo částic se stopou (vypadaly jako mouchy) poryvy jako na starých mapách: svazek dvou tří vlnitých vláken, který přeletí přes ostrov a hlavní vlákno se na konci často stočí do závitku. Hlavní směr bloudí (šum v čase), poryvy začínají kdekoli nad ostrovem.
- **Legenda Počasí** vypisuje pod každým podnebím jeho nálady (z `CLIMATES`, české názvy z `field-options.ts`).
- **Okno u ostrova:** tlačítko „Karta světa“ se jmenuje „Vše o ostrově“: otevírá kartu ostrova, kdežto „Prozkoumat svět“ všude jinde vede na spis světa.

Poznámka k náhodě: první číslo z `rnd` je pro blízká semínka skoro stejné (lineární generátor), proto se u poryvů a kapek první číslo zahodí. Jinak všechny poryvy vycházely ze stejného místa.

Druhé kolo (2026-11-30): všechna podnebí jsou bez obrysů, jako mlha. Slunce má místo dvou obrysových oblaků, které odplouvaly daleko doprava, dva mráčky bez obrysu, které se kolébají těsně pod ním. Bouře ztratila řadu světlejších kup nahoře („bochánky“) i jemnou horní hranu; mlha z mraku zahalí celý sever ostrova a záblesk ostrov rozsvítí víc. Kapky padají rychlostí podle velikosti mraku na mapě, ne v pixelech (dřív se při oddálení zdánlivě zrychlily: stejná rychlost v pixelech na menším mraku). Dusno je hustý rezavý mrak z chuchvalců s visícími vaky, obrys zmizel; tetelení horka pod ním zůstává čarou. Otázka legendy Počasí: „Jaká nálada převládá na ostrově?“.

Třetí kolo (2026-11-30): pruhy světla od slunce jsou kužely jako paprsky majáku. Nový prvek stroje `pen.cone` (kužel s hladkým přechodem do ztracena, na noci se světlo sčítá `lighter`, kreslí se každý snímek mezi razítky a čárou) a po kuželi od slunce k ostrovu běží jasnější vlna oslnění. Čárky v pruzích tečou od slunce k ostrovu (dřív tekly ke slunci).

Čtvrté kolo (2026-11-30): mrak bouře i dusna je jeden jednolitý útvar (`cloudBody` v `paint-weather.ts`): velké krycí jádro, jehož plná část sahá ke spodku mraku a pod ním přechází do průsvitna, a kolem něj nahoře a po stranách osm nestejných převalujících se chuchvalců. Mřížka stejných razítek dělala opakovaný vzor, dvě skupiny razítek nad sebou dělaly dva útvary. Mrak zakryje zhruba čtvrtinu až polovinu ostrova a země pod ním jen lehce prosvítá; déšť vypadává ze spodní části mraku.

Doplněk: déšť jsou tenké šikmé čárky ve stejném sklonu, které vycházejí ze spodku mraku a padají přes ostrov zhruba k jeho středu (každá kapka dopadne jinde), v šířce celého mraku, tedy i kus vedle ostrova; pod mrakem visí čtyři měkké pruhy deště (závoje), které pomalu putují. Kapky, které začínaly hluboko v mraku a končily dřív, než z něj vyšly, působily divně, proto teď všechny začínají u spodku mraku.

Páté kolo (2026-11-30, majitel: mrak skoro kulatý, déšť začínal nad půlkou ostrova a v úzkém pásu, kapky vypadaly jako kód): mrak bouře je široký a placatý, šišatý (chuchvalce aspoň tak vysoké jako mrak, sedm po horním okraji a dva dole po stranách), leží přes sever ostrova a zakryje zhruba horní třetinu; geometrie se odvíjí od velikosti ostrova, takže vypadá stejně u malých i velkých. Déšť vypadává ze spodku mraku a padá přes celý ostrov až k jižnímu břehu, každá kapka jinam, s trochu jiným sklonem, délkou a rychlostí a v každém kole jinde. Řady a shluky dělala náhoda: blízká semínka lineárního generátoru dávala podobná čísla; nové `mixSeed` je promíchá. Závoje deště jsou užší a slabší.

## B20. Okno u ostrova a život na hladině (2026-11-30, test majitele)

- Řádek „Na mapě: …“ v okně u ostrova zmizel ze všech pohledů (majitel: to člověk vidí). Okno říká jen hodnotu slovy atlasu.
- Pohled Moc ukazuje pod původem moci jeho upřesnění ze spisu světa (`sourceOfPower.sub`, např. „psionika, Khala a Prázdnota“), kurzívou.
- Řádky legendy začínají velkým písmenem (dřív malým, bez významu); nálady pod podnebím zůstávají malými písmeny jako výčet.
- Kruhy na hladině a záblesky na vlnách (`SeaLife`) běží ve všech pohledech; mimo Ostrovy dvakrát méně často a slaběji, aby nepřehlušily kresbu pohledu.

## B21. Pohled Řád a kdo drží moc (2026-11-30, rozhodnutí majitele)

- **Moc** ukazuje v okně u ostrova i „Kdo ji drží“: klíčové aktéry ze spisu světa (`keyActors`).
- **Nový pohled Řád** (interně `rad`, EN *Order*, měří strukturu společnosti, tedy stavbu a rozvrstvení společnosti; otázka „Jak je společnost uspořádaná?“; ikonka v liště stupňovitá pyramida = vrstvy), v liště hned za Mocí. Šest řádů = šest hodnot `societalOrder` (`ORDERS`, `orderOf` v `sea-signs.ts`), každý s rytou značkou na nejvyšším místě ostrova (`OrderGlyph` v `glyphs.tsx`, stejné místo a velikost jako dominanta Moci), vlastní barvou (`LENS_HUES`) a pohybem v plátně (`paintOrder` v `fx/paint-lenses.ts`):
  - Zápasící říše a národy: zkřížené korouhve, z hrotů vlají stuhy.
  - Umírající svět v troskách: zlomené sloupy a povalený buben, z vršků se sype prach.
  - Roztříštěné enklávy po kolapsu: palisáda a strážní věžička, nad palisádou dýmají dva ohníčky.
  - Uzavřený mikrokosmos: skleněný poklop nad domkem, kolem obíhá uzavřená čárkovaná dráha.
  - Totalitní a korporátní klec: ptačí klec, z kroužku nad ní přejíždí světlomet (`pen.cone`).
  - Svět ve stínu utajené moci: postava v kápi s tmavou tváří (`.sg-void`), stín dýchá a občas se rozsvítí oči.
- Okno u ostrova: řád slovy a kurzívou jeho upřesnění ze spisu (`societalOrder.sub`). Karta ostrova má v rozcestníku řádek Struktura společnosti.
- Jméno: pracovně „Koruny“, majitel 2026-11-30 vybral **Řád** (společenský řád; Moc = odkud síla pochází, Řád = jak je společnost postavená). Zamítnuto: Koruny (jen monarchie), Vláda (jen kdo vládne).

## B22. Tajemství jako černá koule, písmo krajů, měřítko, pomalejší vynoření (2026-11-30, rozhodnutí majitele)

- **Tajemství:** setřený břeh s tečkovaným obrysem, stopy po hadru, odnášené tečky i jiná pobřeží s hledajícím perem jsou pryč. Na severní části ostrova (střed mlhy z `islandShape`) leží **černá mlhavá koule** (`paintMystery` v `fx/paint-sea.ts`): poloměr `orbRadius` = mlha × 1,1, nejvýš 0,8 poloměru ostrova, nejméně 18 px. Pod koulí záře v barvě toho, kdo mezeru drží; tělo krycí tma s měkkým okrajem, mlhavý lem z chuchvalců, které obíhají (zamčeno tvůrci skoro stojí, otevřeno výkladu rychleji a koule se přelévá a mění tvar), uvnitř dva tlumené víry v barvě držitele; u „čeká na pokračování“ se od okraje odpojují a odplouvají cáry tmy. Znak druhu tajemství je uprostřed koule (vrchní SVG, světlý tón barvy držitele, výplň tmavá), pečeť a praporek na jejím okraji. V legendě má „otevřeno výkladu“ místo pobřeží kouli s přerušovaným lemem. Pohled z paluby v deníku (mlha s tečkovaným obrysem) zůstal. **Tmavý motiv** (černá koule na noci splývala): koule jako **zatmění** = úplná tma (`ABYSS`) obkreslená prstencem bledého světla v barvě držitele těsně u okraje (28 razítek, po obvodu běží jasnější místo, prstenec dýchá) a širokou září držitele; zkušební varianta **bílá mlha** se znakem v tmavém tónu je na adrese `?koule=mlha` (`DARK_ORB` v `paint-sea.ts`, třída `data-koule` na `html`), rozhodne majitel. **Barva podle druhu tajemství** (2026-11-30, majitel): ostrov, záře koule, znak, pečeť i praporek mají barvu druhu tajemství (postava bez tváře fialová, síla bez jména růžová, ztracená událost jantarová, za koncem modrá; `LENS_HUES`), legenda Druh tajemství je barevná, Kdo mezeru drží má ikony okraje koule. **Kdo mezeru drží, nese okraj koule** (majitel: víc odlišit): zamčeno tvůrci = pevný dvojitý obrys, lem stojí, koróna souvislá a klidná; čeká na pokračování = plný oblouk se jiskrou na hlavě dobíhá od severu kolem dokola jako ručička hodin (cyklus 14 s), zbytek obvodu tečkovaný, v koróně svítí jen dobíhající oblouk; otevřeno výkladu = tři čárkované obrysy různých výkladů, každý jinak posunutý a velký, bloudí kolem koule, koróna rozstřapená.
- **Písmo krajů:** **Cinzel Decorative** (Google Fonts, latin-ext): velké písmeno jako ozdobná iniciála, malá jako kapitálky, `regionLines` velikost písmen nemění, `REGION_FONT` 25, `REGION_TRACK` 0,2. Zkoušel se Berkshire Swash (i celý velkými), majitel se vrátil k Cinzel Decorative. (odhad štítku pro rozmístění se tím mírně změnil, zmražené polohy v `sea-chart.json` se nehýbou).
- **Měřítko:** „blízko“ začíná se začátkem měřítka, „daleko“ začíná s posledním dílkem a končí zhruba s koncem měřítka (majitel 2026-12-01; `text-anchor` drží CSS na `start`, atribut v SVG nepomůže).
- **Vynoření:** `REVEAL_MS` 4 400 → 7 200 ms (celé zhruba 8 s), pojistka třídy `sc-intro` 9 → 12 s.

## B23. Příšery víc na očích (2026-11-30, test majitele)

- **Záře a kruhy na vodě:** pohled Příšery kreslí i plátno (`paintMonsters` v `fx/paint-depths.ts`, příšery jdou do `fxIslands` jako body `legend:<id>` se stavem 0 klid · 1 vybraná nebo pod kurzorem · 2 ustoupí): pod tvorem dýchá záře v barvě příšer a od něj se po hladině rozbíhají tři kruhy; vybraná září víc a kruhy běží rychleji, ostatní při výběru jen tlumeně září.
- **Ostrá kresba při přiblížení:** pohupování příšery bylo CSS animací transformace, kterou prohlížeč vyrastruje do vlastní vrstvy a po přiblížení jen zvětší (rozmazaná kresba). Teď SMIL `animateTransform` s `calcMode="discrete"` (kroky, ne plynulý pohyb), při omezeném pohybu bez animace.
- **Legenda při otevřené příšeře:** klik na sbalenou legendu list příšery zavře a legendu otevře, aby šlo vybrat jinou příšeru.
- **Každá příšera jiná kresba:** přibyly tři tvorové (`glyphs.tsx`): uroboros (Zopakuje se to?, had, který si kouše ocas), sépie (Co je člověk?, průsvitná, co nosí cizí tváře) a želva (Vina a změna, ta, která vyplave z paměti); v `sea-legends.json` změněno jen pole `creature`, schválené texty beze změny.
- Otázka pohledu: „Co si sousední světy vyprávějí podobně?“ (dřív „stejně“).
- **Kruhy jen po moři:** kruhy na vodě jsou menší (dosah nejvýš asi 115 jednotek mapy) a přeruší se, kde by vedly přes ostrov (pobřeží jako kruh kolem středu, `avoid` u příšery) nebo za okraj mapy.
- **Tajemství, okraj koule bílý** (majitel): obrysy podle držitele a jiskra dobíhajícího oblouku jsou bílé (`RIM`), koróna v tmavém motivu skoro bílá; barvu druhu tajemství nese jen znak, ostrov a záře. Ve světlém motivu má bílý okraj tenkou tmavou podložku, aby byl vidět i tam, kde lem koule řídne do papíru.

## B24. Vraky po testu majitele (2026-11-30)

- **Barvy pásem jako hloubka vody** (2026-12-01, majitel): Nedávno zelená mělčina · Dávno tyrkysová · Pradávno hlubinná modř · Mýtický čas fialová tma pod dnem (`LENS_HUES` v `sea-signs.ts`; dřív Nedávno oranžová, která z řady vybočovala).
- **Svítí jen linky s vrakem** (2026-12-01, majitel; nahradilo zesílení všech linek z 2026-11-30, které vypadalo zvláštně): linka hloubky, na které vrak leží (`ring` vraku), se rozsvítí v barvě jeho pásma stáří, u mýtu tečkovaná linka mýtického času; ostatní linky zůstanou tiše jako v ostatních pohledech. Filtr z legendy nechá svítit jen linky vybraného pásma. Otevřený ostrov (okno vraku nebo seznam vraků ostrova) ukáže všechny své vraky a linky i přes filtr, aby se při listování kroužek neztrácel u vraků mimo filtr (2026-12-01, majitel; `wreckLines` v `SeaChart.tsx`, `WreckMarks` v `depths.tsx`). Ostrov se v legendě počítá u každého pásma, ve kterém má aspoň jeden vrak, takže je pod víc pásmy zároveň; počty v legendě jsou vraky.
- **Nová kresba vraku** (`WreckGlyph`): potápějící se loď, záď pod hladinou, příď trčí z vody, nakloněný stěžeň s roztrhanou plachtou a praporkem v barvě stáří, pod hladinou tečkovaně zbytek trupu.
- **Víc mlhy kolem vraku:** širší zakalená voda v barvě stáří a tři chuchvalce kalu, které vrak pomalu obtékají (`paintWrecks`).
- **Okno vraku:** místo dvou čísel vedle sebe dva řádky se štítkem: Datace v kronice (letopočet z kroniky, když se liší od názvu) a Před přítomností hry (délka z Hlubiny času; u mýtu „Mýtický čas, mimo letopočet“, bez data „Kronika neuvádí“).
- Legenda s velkými písmeny a s „před přítomností hry“ u pásem stáří; v okně ostrova „Od nejstaršího záznamu · před přítomností hry“ (dřív „Na dně, od nejstaršího“); otázka pohledu „Co stojí v základech světa?“.

## B25. Úpravy podle testu majitele 2026-12-01

- **Okno vraku** začíná až za bublinou kalu kolem vraku (`reach` ve `WreckNote`: velikost kresby vraku v px × 1,25 + 14), takže bublina zůstane vidět celá.
- **Příšery:** okno ostrova místo „Ostrov patří k legendě“ říká „U ostrova žije jedna příšera.“ (dvě až čtyři příšery, pět a víc příšer, s tečkou; `monstersLine` v `lenses.tsx`).
- **Proudy:** v liště vedle Plavby (jen v pohledu Proudy mimo plavbu) „Proud ‹ Předchozí · Další ›“ (jdou po abecedním pořadí výběru tématu dokola, `stepCurrent`, `.sc-flow-steps`); jsou vidět i se sbalenou legendou (majitel nechtěl tlačítka jen v legendě). Druhý klik na ikonu pohledu dál losuje nový proud. Jméno proudu je větší (16 px) a jeho odstup od osy roste s šířkou proudu.
- **Plynulý proud zblízka:** čárky se kreslí přesně v libovolném místě trasy (interpolace mezi vzorky), ne po úsecích trasy; dřív byla po přiblížení čárka kratší než krok trasy a přeskakovala, proud blikal a nebyl vidět směr. Po přiblížení je trasa jemnější (krok 1 místo 2,5), otisky vody leží podle šířky pruhu (žádný zubatý okraj) a rozestup i vlnění proudnic rostou s pruhem, takže proud zblízka vypadá jako z dálky.
- **Témata v okně ostrova** (pohled Proudy) mají zřetelný rámeček i v tmavém motivu (inkoust 34 %, jemný podklad); vedle „Vše o ostrově“ odkaz „Co jsou témata?“ na `/notes/#temata` (řádek pojmu ve Vysvětlivkách dostal kotvu, `id` v `noteFields`).
- **Výběry na Moři** (Plavba, téma proudu) mají místo šipky prohlížeče vlastní tenkou šipku jako katalog a putování; šipka prohlížeče se v tmavém motivu pod kurzorem rozsvěcovala světlým polem.

## B26. Kompas s písmenem R (2026-12-01, majitel)

- **R místo severu:** nahoře nad růžicí stojí písmeno R (realismus) historickým písmem Cinzel Decorative v barvě stupně (`.sc-mark__rose-r` ve vrchní vrstvě SVG, poloha stejná jako růžice v plátně; v legendě a v pohledu z paluby glyf `Compass` také s R). Střelka, která R drží, ukazuje na realismus; čím víc od něj bloudí, tím blíž je svět metafyzičnu. Dřívější trojúhelník nahoře znamenal sever a nebyl srozumitelný. Legenda: „drží sever“ → „drží směr“.
- **Vějíř** (dvě rysky a oblouk kolem R) = výseč, kudy střelka bloudí (±7°, ±18°, ±40° podle stupně). Odchylka má v datech ostrova náhodné znaménko; malíř bere její velikost (`Math.abs`), dřív u záporné odchylky výseč chyběla a stejný stupeň vypadal jednou s výsečí a jednou bez ní (oprava 2026-12-02). U stupně 1 (drží směr) není, střelka stojí na R; u nejvyššího stupně také ne, protože se střelka točí dokola (výseč by lhala) a místo ní obíhá tečkovaný kruh.
- **Blíž k ostrovu:** bod kompasu leží těsně za skutečným okrajem pobřeží (v `islandShape` se hledá nejzazší bod pobřeží v pásu ±24 jednotek kolem směru kompasu, pak + 6; samotný poloměr ostrova nestačil u souostroví a výběžků, např. Disco Elysium, Death Stranding, StarCraft), ne až za všemi linkami hloubky; růžice se od něj odsune o svůj poloměr (`R × 1,15`).
- **Okno ostrova (Vody a Kompas):** slovo stupně kurzívou s velkým písmenem a tečkou (např. „Točí se dokola.“) a pětidílný pruh jako Profil světa na spisu (póly po stranách, ten, ke kterému se svět kloní, tučně; dílky 10 px s mezerou 3 px na `--color-bar`, zvýrazněný v barvě hodnoty); dole vedle „Vše o ostrově“ odkaz „Co jsou souřadnice?“ na `/notes/#stupnice`.

## B27. Počasí střídměji, filtr a pořadí pohledů (2026-12-02, majitel)

- **Slunce proráží mraky** bylo u světů jako Elden Ring nepatřičně bezstarostné. Teď: teplé světlo celkově o něco střídmější a u ostrova, jehož **vedlejší nálada je temná** (melancholie, zoufalství, útlak, strach, napětí, groteskno, cynismus, odcizení, dekadence; `GLOOMY_MOODS` v `SeaChart.tsx` → `overcast` ve `FxIsland`), slunce jen proráží těžký šedý mrak (`cloudBody`) přes horní půlku kotouče: slabší záře, paprsky jen zpod mraku, méně odlesků. Týká se 9 ze 14 ostrovů v tomto podnebí (Elden Ring, Xenoblade, Outer Wilds, Mass Effect, Pentiment, Undertale, Tides of Numenera, Baldur's Gate, Dragon Age). Humor do slunce nepřesouváme: v datech nemá žádný svět humor, ironii ani absurditu jako hlavní náladu, bludné větry nesou Cyberpunk 2077 (cynismus) a Warhammer 40 000 (groteskno), kde by slunce lhalo.
- **Filtr v legendě:** krycí skvrny (`wipe`) u ostrovů mimo filtr dřív nesly barvu hodnoty, takže rezavý mrak dusna (a indigo bouře) svítil, ať se vybralo cokoli. Ve stroji je teď `wipe` v tichém náčrtu slabý šedý otisk jako razítko.
- **Pořadí pohledů po skupinách** s tenkou svislou linkou mezi nimi: Ostrovy | Počasí · Moc · Řád (nad ostrovem: charakter) | Vody · Kompas (souřadnice) | Proudy (mezi ostrovy) | Vraky · Tajemství · Příšery (pod hladinou: co se stalo, co se neví, o čem se šeptá). Stejné pořadí má rozcestník v kartě ostrova. Linka mezi skupinami je výraznější než běžná linka (1,5 px, 45 % tuše), tenká nebyla vidět.
- **Rozcestník v kartě ostrova:** ikona pohledu stojí vždy u prvního řádku textu; když se hodnota zalomila na dva řádky (Témata, Realita na užší kartě), ikona se dřív posunula na střed a ujela od názvu.

## B28. Plavba ve scénách (2026-12-02, rozhodnutí majitele)

- **Proč:** plavba po nejkratší cestě s pár větami ze začátku oddílu eseje lámala text (výňatky odkazovaly na předchozí svět) a každá zastávka vypadala stejně (čtyři pohledy najednou, pohled z paluby a lodní zápis zdvojovaly pohledy). Nově je plavba **předehra k eseji ve scénách**: loď pluje v pořadí eseje a v každé scéně mapa ukáže nejvýš jeden pohled, ten, o kterém mluví text.
- **Text:** výklad (autor esejí, kontrola faktů proti kronikám, nejvýš 100 slov na scénu) a na konci jedna doslovná citace z eseje jako pointa. Scénář a dramaturgie: Claude Docs „Plavba po putování — scénář zkušební plavby“ (verze 2).
- **Data:** `data/meta/voyages/<slug>.json`, `src/lib/voyage-scenes.ts`, test `voyage-scenes.test.ts` (citace doslova a celými větami, bez spoilerů, délka výkladu, pořadí ostrovů = pořadí oddílů eseje, existence pohledů, proudů, vraků a tváří). Bez schváleného scénáře má plavba dál lodní deník.
- **Mapa:** pohled scény je skutečný pohled (stejné malíře, okna, barvy hodnot), jen omezený na ostrovy scény; po připlutí se otevře okno pohledu nebo vrak (na telefonu ne, list deníku zabírá spodek). Nový pohled **Tři tváře** existuje jen v plavbě: typologie eseje jako soustředné prstence vody v barvě tváře, po prstenci obíhá světlejší vlna; scéna má kroky po tvářích. Důkaz v závěru (Pět kompasů) rozsvítí ostrovy po řadě od nejnižší hodnoty. Když trasa vede přes celou mapu, smí se mapa při plavbě oddálit a ustoupit vedle deníku.
- **Zatím ne:** vyplutí od růžice (loď začíná u prvního ostrova), legenda Tří tváří vpravo dole (tváře jsou v deníku nad výkladem).
- **Úpravy po první zkoušce majitele (2026-12-02):** tlačítko deníku je tlumené zlatým rámečkem s jemným zlatým podbarvením, ne plnou zlatou plochou (v tmavém motivu svítilo); popisek říká, co se stane: *Plout dál*, když loď popluje, *Pokračovat*, když zůstává na kotvě, *Vyplout* z úvodu, *Přistát* před závěrem. Motto pod citací v prologu odkazuje na kroniku světa („Kronika Pláže · Death Stranding →“, pole `motto.world`). Kotvy přístavů zůstávají vidět i v pohledu scény. **Plynulost plavby:** kamera se při plavbě nastaví jednou na celý úsek a loď i brázda se pak hýbou jen přes atributy SVG, bez překreslení Reactu; přelet kamery jde přes `applyLive` (transformace vrstev), React dostane pohled až na konci. Dřív se při každém snímku měnil stav mapy, celá mapa se překreslovala a obraz blikal. Plavba mezi ostrovy ve scénáři je pomalá (7–12 s), aby se během ní dal číst text. Panel `?ladeni` měří i přelety kamery a plavby (`dbgAnim`, řádky „plavba“, „přelet“). **Druhá oprava (2026-12-02):** blikání nedělala loď, ale přelet kamery: při změně měřítka víc než dvakrát se vrstva SVG překreslovala skoro každý snímek (měření: 20 obnov vrstvy za přelet) a okraj mapy chvíli zel prázdnotou. Teď `flyTo` před prvním snímkem jednou nakreslí vrstvu přes celou dráhu přeletu v měřítku cílového pohledu (`flightRef`, `Drawn.flight`, nejvýš `FULL_LAYER_MAX` pixelů) a snímky ji jen posouvají a zvětšují; na konci se nic neskočí, jen na začátku přeletu se jména a linky jednou přepnou na cílové měřítko (2 obnovy vrstvy za přelet). **Trasy plaveb a kotvení:** úsek končí přesně na rejdě (dřív kus za ní, loď pak do kotviště skočila zpět); loď k rejdě připluje podél břehu a podél břehu odpluje (body `DOCK` kolem rejdy v `voyageLegs`), a když předchozí i další ostrov leží na stejné straně, u rejdy se stočí od břehu a obloukem se vrátí; křivka trasy má řídicí ramena podle délky úseku (`routePath`), takže se u krátkých úseků vedle dlouhých nezauzlí a loď nepluje pozpátku. **Třetí oprava (2026-12-02, problikávání při oddalování):** vrstva přeletu se kreslí v měřítku jemnějšího z obou pohledů, takže se během přeletu jen zmenšuje; zvětšená vrstva (oddalování v měřítku cíle) nutila prohlížeč rastrovat ji v mnohonásobném rozlišení a dlaždice nestíhaly. Kolečko myši jde mimo React jako tah prstem (`wheelOps`: `liveZoom` / `livePan`, stav se zapíše po 160 ms klidu) a při oddalování se nová vrstva kreslí rovnou přes dvojnásobek pohledu (`zoomingOut` ve výpočtu vrstvy), takže se při plynulém oddalování obnoví jednou za dvojnásobné oddálení, ne při každém zářezu. `?ladeni` měří i kolečko (řádek „kolečko“). **Čtvrtá úprava (2026-12-02, podle zkoušky majitele):** přelety kamery mezi stránkami plavby jsou pomalé s plynulým rozjezdem i dojezdem (`flyTo(…, { slow: true })`, `EASE_SLOW`, délka 1,5–3,4 s podle změny přiblížení a vzdálenosti, `slowFlight`; přelet se nespustí, když čtenář zrovna drží mapu, `pageFly`). Tlačítko deníku je během plavby aktivní a říká „Doplout hned“: loď skočí na konec úseku a kamera dojede rychle (`hurry`, `sailLeg` vrací, jestli čtenář spěchal). Klik, tah ani kolečko do mapy plavbu nezastaví: loď pluje dál a čtenář si mezitím prohlíží mapu (dřív se plavba zastavila a „Plout dál“ přeskočilo na další stránku). Doplnění: přerušený přelet (další klik během přeletu, „Doplout hned“, tah) zapíše, kde kamera stojí, hned do `viewRef`, takže další přelet naváže odtamtud (dřív skočil na začátek přerušeného přeletu); po „Doplout hned“ dojede kamera stejně pomalu jako jindy; šipky po směru plavby (`sailFlowLeg`, `FlowMarks`) jsou na každém úseku, po kterém loď pluje, a po připlutí zmizí (dřív jen na úseku s proudem). **Pohled patří scéně (rozhodnutí majitele 2026-12-02):** pohled scény se kreslí jen u jejích ostrovů a jeho okno se otevře samo; klik na kterýkoli ostrov během plavby ve scénách otevře vždy kartu ostrova (bez změny pohledu, kamery i plavby), takže nabídka se mezi scénami nemění. Lišta pohledů během plavby nic nezvýrazňuje. Po „Doplout hned“ začíná brázda další plavby znovu u lodi (dřív na první snímek čára k minulému přístavu).

**Deník, 2026-12-02 (majitel):** hlavní tlačítko deníku (`.sc-log__next`: Pokračovat · Plout dál · Vyplout · Doplout hned · Přistát) je zlatý štítek ze znaku jako hlavní výzva titulní strany (plná `--mark-glow`, noční písmo, vykrojení vpravo); dřívější rámeček se zlatým tónem se nelíbil. Kresba deníku je na telefonu na středu a širší (92 %, na telefonu na šířku 66 %); okraje `:first-child` ji dřív táhly doleva. Kresba stojí až pod nadpisem a otázkou (u zápisu ostrova pod podtitulem), ne nad nimi: nad nadpisem zabrala na telefonu celý list a deník vypadal prázdný. Na telefonu (i na šířku) deník nemá štítek „Lodní deník · plavba po putování“ (putování je napsané v liště) a křížek sedí v řádku s tečkami trasy.

## B29. Proč mapa při přibližování na počítači problikávala (2026-12-02, šetření na přání majitele)

Majitel: v celé obrazovce na počítači se mapa při rychlém přibližování a oddalování „divně překresluje“, na telefonu to tolik nevadí. Šetření v prohlížeči (stopa prohlížeče, strom skládaných vrstev, záznam změn DOM) našlo čtyři příčiny. První dvě jsou chyby, které dělaly viditelné bliknutí; další dvě dělaly mapu zbytečně těžkou.

**1. Nová vrstva se starou transformací (hlavní viník bliknutí celé obrazovky).** Kolečko a tah přepisují transformaci vrstev přímo v DOM (`applyLive`). React ale styl porovnává s minulým vykreslením, ne s DOM. Když po sobě přišly dvě vrstvy stejné velikosti (typicky při oddalování), měly stejný text transformace, React styl nezměnil a nová vrstva zůstala se starým posunem a zvětšením. Celá mapa se tak na 20 až 180 ms nakreslila ve špatné velikosti (měřeno: 0,7×, 1,4×, 1,7×), než ji opravil další krok kolečka nebo zápis pohledu. Oprava: po každém vykreslení se transformace zapíše do DOM natvrdo (`useLayoutEffect` u `layerStyle`).

**2. Rozpad mapy na desítky skládaných vrstev.** Mapa má mít pět skládaných vrstev: základ, tři sady vlnek a vrch. Ve skutečnosti jich po přiblížení bylo 15 (přes 100 Mpx), při hlubokém přiblížení přes 400 Mpx a při plavbě zblízka 55. Prohlížeč je při každé změně kreslil znovu, na velké obrazovce nestíhal a obraz problikával. Na přehledu celé mapy bylo vše v pořádku, proto to dřív nebylo vidět. Příčiny a pravidla, která z nich plynou:

- *Průhledná skupina s průhlednými dětmi daleko od sebe.* Jména krajů měla každé svou průhlednost a po přiblížení dostala průhlednost i celá skupina (`regionLabelOpacity`). Prohlížeč takovou skupinu neumí sloučit do vrstvy mapy, dá jí vlastní vrstvu a všechno, co se kreslí po ní, rozdělí na další (až 7 654 × 3 902 px). Oprava: skupina nese jen proměnnou `--sc-regions-fade` a jména mají `fill-opacity`, ne `opacity`. **Pravidlo:** průhlednost nedávat na skupinu, jejíž děti mají vlastní průhlednost; u textu v základní vrstvě `fill-opacity` místo `opacity`.
- *Text a vyhlazování písma na běžném monitoru.* Na obrazovce s měřítkem 100 % (počítač; při 125 % a víc a na telefonu ne) prohlížeč odmítne sloučit kresbu do jedné vrstvy, když by tím text přišel o podklad, o kterém ví, že je krycí. Týkalo se to textu za okrajem obrazovky (prohlížeč kreslí i kus mapy mimo vrstvu) a textu na vlastním krycím obdélníku (kartuše). Proto se to na telefonu skoro neprojevovalo. Oprava: výzdoba s textem (růžice, kartuše, měřítko, jména krajů, „zde budou světy“), která leží celá mimo vykreslenou vrstvu, se nekreslí (`inLayer`), a obdélník kartuše není úplně krycí (`fill-opacity: 0.99`).
- *Animace a přechody `transform` a `opacity` na prvcích SVG* (loď, bóje, šipky proudu, tlumení ostrovů a jmen). Každý takový prvek dostane vlastní skládanou vrstvu a kresba po něm se rozpadne (při plavbě 14 vrstev jen ze jmen). Oprava: `will-change: contents` na `.sc-svg` a `.sc-top`. Prohlížeč pak uvnitř nic neskládá zvlášť a animace počítá s kresbou vrstvy. **Pravidlo:** tu nápovědu neodstraňovat; platí dál, že plynulý pohyb patří do plátna a v SVG jen kroky.
- *Text uvnitř skupiny se `scale()`* (štítek „SVĚT DNE“ u majáku, štítek bóje). Po přiblížení rozdělil vrchní vrstvu na dvě. Oprava: štítky stojí mimo zvětšenou skupinu, v jednotkách mapy. **Pravidlo:** text nepatří do skupiny se `scale()`.
- *Vlnky s `overflow: visible`.* Skládaná vrstva každé sady měla velikost celé mapy v daném přiblížení (až 12 105 × 7 193 px, třikrát). Oprava: `overflow: hidden`. Animace vlnek navíc mění vlastní proměnné (`--sc-swell-x/y/o`, `@property`), ne přímo `transform`: animované vrstvě prohlížeč při každé změně přiblížení měnil měřítko rastru a kreslil ji znovu.
- Vrchní vrstva má neviditelnou podlahu přes celou plochu (`.sc-floor`), aby se do ní kresba vždy sloučila.

Kontrola: `npm run sea-layers` (skript `scripts/sea-layers.mjs`) projde 24 stavů mapy v celé obrazovce a selže, když se uvnitř mapy skládá něco navíc. **Po každé větší úpravě SVG mapy spustit.**

**3. Obnovy vrstvy za jízdy.** Každá obnova (nový výřez SVG) znamená rozvržení, kresbu a rastr celé mapy; obraz na okamžik zamrzne a věci se stálou velikostí skokem změní velikost. Při rychlém točení kolečkem jich bylo 4 až 6 za sekundu. Teď:

- Při rychlém přibližování (aspoň dva zářezy za 150 ms, `zoomRate`) se vrstva smí zvětšit až 6× (jinak 2×) a neobnovuje se; je chvíli neostrá a naostří se po zastavení (hodně zvětšená vrstva už za 50 ms po zápisu pohledu, jinak za 170 ms).
- Při oddalování leží nová větší vrstva kolem místa pod kurzorem ve stejném poměru jako pohled, takže vydrží celé oddálení na 2,1násobek.
- Vrstva celé mapy má rezervu o nejširší možný pohled: dřív ji každý krok kolečka na dorazu oddálení kreslil znovu.
- Klid kolečka se pozná až v dalším snímku. Když obnova zdržela hlavní vlákno, časovač dřív vypršel před zpracováním kroků čekajících ve frontě, mapa si myslela, že čtenář přestal, naostřila vrstvu a zdržela se znovu.
- Naostření se přeskočí, když má vrstva stejné měřítko a kolem pohledu zbývá aspoň 15 % rámu.
- Kreslit vrstvu předem hruběji (pro oddalování) nejde: prohlížeč vrstvu s `will-change: transform` vždy vyrastruje aspoň v měřítku obrazovky a při změně její velikosti v měřítku, které má právě na obrazovce. Zkoušeno a vráceno.

Měřeno v testovacím prohlížeči (1920 × 1080, celá obrazovka, měřítko 100 %), před → po. Obnovy vrstvy: volné točení tam a zpět 8 → 4, švihy s pauzou 8 → 3, z hloubky ven a zpět 13 → 9. Nejdelší snímek 833 → 150 ms. Špatná transformace po obnově: 5 výskytů → 0. Skládané vrstvy mapy po přiblížení 15 (103 Mpx) → 5 (25 Mpx), při hlubokém přiblížení 400 → 25 Mpx, při plavbě zblízka 48 → 5. Práce rastru při stejném točení kolečkem 1 909 → 1 092 ms. Testovací prohlížeč kreslí softwarově, na skutečném počítači jsou časy kratší; poměry platí.

**4. Zbytečná práce při každém kroku kolečka.** Čtení polohy rámu a rozměrů vrstvy z DOM nutilo prohlížeč hned přepočítat rozvržení (po změně měřítka se texty SVG rozvrhují znovu, 66 textů, 4 až 10 ms na krok); teď se poloha čte jednou na začátku točení a rozměry se berou z poslední vykreslené vrstvy. Najetí na ostrov se během tahu a kolečka jen pamatuje (`hoverHeld`) a zapíše se po zastavení: ostrovy projížděly pod stojícím kurzorem a každé najetí překreslilo celou mapu.

**Vedlejší nález:** po přepnutí do celé obrazovky z přehledu byla mapa posunutá dolů a dole uříznutá. Střed pohledu se při změně velikosti rámu počítal z nového poměru stran. Teď se počítá ze starého a celá mapa zůstane celou mapou.

**Co zůstává:** při rychlém přiblížení je mapa chvilku neostrá a pak se naostří (stejně se chovají rastrové mapy). Při oddalování přes víc než dvojnásobek se vrstva jednou až dvakrát obnoví. Kdyby to vadilo, další krok je stálá podkladová vrstva celé mapy v hrubším rozlišení pod vrstvou detailu (dvojí DOM základu, větší zásah).

**Otáčení lodi (2026-12-02, majitel: „trošku zdržení“):** příď míří tam, kam loď za chvilku popluje. Směr se čte z trasy kousek před lodí (10, 22, 40 jednotek), ne z toho, kolik už urazila do strany. Dřív se loď otočila až po 6 jednotkách pohybu do strany, a protože se plavba rozjíždí pomalu, plula na začátku úseku až sekundu zádí napřed. Teď je otočená hned při vyplutí a před každou zatáčkou; drobné kličky kolem ostrova ji neotáčejí (práh 2,5 jednotky, na posledních 12 jednotkách úseku 0,6, aby se otočila i při zatáčce ke břehu). Přechod otočení 0,2 s (dřív 0,45 s). Měřeno na plavbě Práce, která nikdy nekončí: loď plula delší chvíli opačně dvakrát (246 a 917 ms), teď ani jednou.

**Mapa vedle karty ostrova (2026-12-02, majitel):** jako při plavbě, kdy se při úplném oddálení celá mapa vejde vpravo vedle deníku, se teď v pohledu Ostrovy s otevřenou kartou ostrova vejde vlevo vedle karty (`padRightRef`: šířka karty s okrajem, 400 px, na telefonu na šířku 312 px; na úzkém displeji karta leží zespodu a mapa neustupuje). Nejširší pohled (`maxViewW`) je takový, aby celá mapa právě vyplnila volnou část rámu (na šířku nebo na výšku, co dojde dřív) s okrajem 2 % (bez panelu 5 %); majitel nechtěl, aby šlo vedle panelu oddálit víc, než je potřeba. Platí i pro kolečko a tlačítka přiblížení. Když se karta otevře nebo zavře při celé mapě, mapa plynule odjede vedle karty a zpět na střed; když kamera zrovna letí na vybraný ostrov, nic se neděje.

## B30. Počasí podle Vyhlídky (2026-12-03, rozhodnutí majitele)

Pohled Počasí už neukazuje náladu (21 nálad v pěti podnebích), ale souřadnici Vyhlídka: 1 Naděje = slunce, 2 = slunce za mraky (slunce proráží těžký šedý mrak, dřív jen u temné vedlejší nálady), 3 = mlha, 4 = dusno a nízká oblaka, 5 Zoufalství = bouře. Důvod: v plavbách se Počasí skoro vždy používalo jako důkaz Vyhlídky a výklad se musel omlouvat, že ukazuje něco jiného; nálady navíc do podnebí seděly jen přibližně (bludné větry pro ironii a absurditu). Rozložení na mapě je pestré (1 · 11 · 15 · 11 · 5 ostrovů). Počasí se v liště přesunulo do skupiny souřadnic (Počasí · Vody · Kompas), legenda má póly naděje a zoufalství, okno u ostrova pětidílný pruh, karta ostrova řádek Vyhlídka; nálada zůstala v kartě jako údaj bez pohledu. Bludné větry zůstaly jako kresba bez stupně. Barva slunce za mraky `zatazeno` šedozlatá (`LENS_HUES`).

## B31. Úvodní plavba, kompaktní karta, místo pro okno a scénáře až po vyplutí (2026-12-04, majitel)

- **Úvodní plavba „Jak plout po Moři“** (`data/meta/sea-intro.json`): průvodce mapou ve scénách přes pět ostrovů (velikost a souostroví, hloubka a kotvy, pohledy s důkazem Počasí, vraky, příšery, tajemství). Nespouští se sama (majitel: nápověda při první návštěvě by obtěžovala); spouští se z legendy Ostrovů, z velké nápovědy a z rejstříku plaveb (první řádek „Poprvé na Moři?“ na tři řádky). Vlastní rejdy, aby se kotvy putování neposunuly; vyplutí a přistání nad celou mapou.
- **Kompaktní karta ostrova:** řádky pohledů sbalené pod řádkem ikon „Ostrov v pohledech“ (rozbalení platí i pro další ostrovy), v pořadí lišty pohledů; místo pro posuvník vyhrazené, aby se po rozbalení obsah neposunul; putování jako řádek kotev. Na počítači se karta vejde bez posouvání.
- **Místo pro okno nad ostrovem:** okno pohledu leží nad ostrovem a překrývalo kouli tajemství nebo se zmenšovalo s posuvníkem. Okno teď počítá s tím, že koule a mraky sahají výš než pobřeží (`noteReach`), a když nad ostrovem není místo, kamera ostrov posune níž (`roomForNote`; klik v pohledu, řádek karty, scény plaveb). Ostrovy u horního okraje mapy posunout nejde, tam se okno otevře pod ostrovem.
- **Štítky důkazu** sousedních ostrovů se rozestoupí do stran (dřív se překrývaly, Hades a Bloodborne).
- **Lišta:** skupina Základ se jmenuje Na hladině (k Nad ostrovem · Mezi ostrovy · Pod hladinou); rozbalené výběry Plavba a Pohled mají jasný rám, aby nesplývaly s mapou.
- **Jména krajů zpět rovně:** jednořádkové jméno po oblouku ve volné vodě (2026-12-03) majitel vrátil, zakřivení nic nenese.
- **Scénáře až po vyplutí:** stránka dřív nesla všech 22 scénářů v datech ostrova React (asi 40 % dat ostrova, celá stránka 2,4 MB). Teď jde do prohlížeče jen seznam plaveb (jméno, otázka, ostrovy v pořadí, kresby) a scénář se stáhne po vyplutí ze `/more-svetu/plavby/<slug>.json` (při najetí na plavbu v rejstříku dopředu, tlačítko Plavba mezitím pulzuje). Stránka má 1,8 MB. Kód `src/lib/sea-voyages.ts`, `loadScript` v `SeaChart.tsx`, test `sea-voyages.test.ts`.

## B32. Vstup na Moře: pás s průvodcem, sbalená legenda, nápověda vlevo, lišta telefonu, hledání vrstev (2026-12-04, majitel)

- **Pás hlavičky:** úvod zkrácený na dvě věty (dřív vyjmenovával jen část pohledů) a pod ním „Poprvé tady? Jak plout po Moři →“ (tichý odkaz s růžicí jako Náhodný svět na titulní straně); klik sjede na rám mapy a spustí úvodní plavbu.
- **Legenda začíná sbalená i na počítači** (dřív otevřená zakrývala Cyberpunk, Fallout, SOMA a jméno Postapokalypsy). Sbalená má zlatou linku nahoře, u Ostrovů hlavičku „Legenda · Ostrovy“ a při první návštěvě dvakrát zabliká zlatým rámečkem (ne při vynoření mapy ani při `prefers-reduced-motion`). S prvním jiným pohledem než Ostrovy se rozbalí sama (je to filtr pohledu), dokud ji čtenář sám neotevřel nebo nezavřel (`keyTouched`); s `?pohled=` začíná rozbalená. Na telefonu zůstává sbalená.
- **Velká nápověda Jak mapě rozumět** je pás vlevo přes celou výšku rámu jako lodní deník (šířka jako deník, na nízkém okně 20 rem), mapa ustoupí do volné části (`padLeftRef`; když byla vidět celá mapa, vejde se celá vedle pásu a po zavření se vrátí). Legenda se při otevření nápovědy sbalí, řádek s ovládáním zmizí. Na telefonu dál list zespodu.
- **Hlavička legendy** se zalamuje zarovnaná vlevo; Tajemství měří „co svět neřekne“ (dřív zdvojené „Tajemství · hlavní tajemství“).
- **Telefon:** řádek s ovládáním je nahoře (dole ležel pod legendou); lišta v jednom řádku: Pohled · Plavba (popisky nad hodnotou) · lupa · celá obrazovka ikonou; lupa se po klepnutí roztáhne přes celý řádek; nabídky výběrů se kotví k liště. Mapa tak začíná hned pod ohybem.
- **Hledání na mapě** (pole „Hledat na mapě“, dřív „Najít svět“): pod světy skupina „Na mapě“ s pohledy podle jména, hodnotami pohledů (bouře, magie, …: zapne pohled s filtrem), tématy (proud), kraji a příšerami (podle motivu i jména tvora). Rejstřík jsou řádky legend všech pohledů (`layerIndex` v `SeaChart.tsx`), hledá od dvou písmen bez diakritiky.
- **Ostrovy podle krajů** pod mapou v sedmi sloupcích s krátkými jmény krajů (Historické světy, Metafyzické světy); na užším displeji čtyři, na telefonu dva.

## B33. Plakát a druhá vlna příšer (2026-12-04, majitel)

- **Plakát** (`/more-svetu/plakat/`, `SeaPoster.tsx`, `src/lib/poster-export.ts`): celá mapa v jednom SVG v poměru stran A-formátu, nahoře „Moře světů“, věta o tom, co mapa ukazuje, a adresa, dole legenda značek základní mapy (velikost, linky hloubky, mýtický čas); kartuše a měřítko jako na mapě. Ostrovy, rám, loxodromy a růžice jsou tytéž komponenty jako na mapě, takže plakát se mění s mapou (i s postupným odkrýváním, stránka se sestavuje každé ráno). Jména ostrovů pod ostrovem, a když by se překryla s jiným jménem, krajem nebo ostrovem, o kousek níž, nad ostrovem nebo vedle něj. Tisk: jen plakát na šířku přes celou stránku (A4 i A3 na jednu stranu), print.css přepne na světlý motiv; uložení do PDF dá vektorový soubor. Obrázek: PNG 5160 × 3648 ve světlém nebo nočním motivu, vzniká v prohlížeči (kopie SVG s vepsanými spočítanými styly, bez přechodů, písma stažená z Google Fonts a vložená jako data URL; tahy `non-scaling-stroke` převedené na jednotky plakátu, 1 px = 1,3 jednotky jako mapa na počítači). Bez připojení k Google Fonts dostane obrázek náhradní písma. Odkazy: konec velké nápovědy a nadpis seznamu ostrovů pod mapou.
- **Druhá vlna příšer** (čeká na schválení majitelem, `approved: false`, vidět s `?navrh`): pravidlo „jeden svět patří jen k jedné příšeře“ a blízkost na mapě dovolí ze 16 zbývajících světů jen tři trojice. *Siréna* (Ta, jejíž píseň zní jako vlastní vůle) = Svoboda, nebo správce: Assassin's Creed, BioShock, Control. *Hydra* (Hydra, které dorůstají hlavy) = Lidskost, nebo přežití: DOOM, StarCraft, Warhammer 40 000. *Hipokampus* (Kůň s rybím ocasem a udidlem v tlamě) = Tvor jako nástroj: Baldur's Gate, Pathfinder, Zaklínač. Nové kresby v `glyphs.tsx` (`hydra`, `sirena`, `hipokampus`). Zbylých sedm světů (Dark Souls, Elden Ring, Warcraft, Xenoblade, Resident Evil, Pentiment, Undertale) další trojici netvoří; Dark Souls a Elden Ring sdílejí hřích i dilema, třetí svět by ale musel patřit i k jiné příšeře.

## B34. Noční tisk plakátu, nová pravidla příšer, nálada v hledání (2026-12-04, majitel)

- **Tisk plakátu i v noci:** tlačítka „Tisk a PDF · Papír / Noc“ a „Obrázek PNG · Papír / Noc“. Noční tisk nastaví `data-print-theme="dark"` na `<html>`; skript tisku v BaseLayout pak přepne na noční místo světlého motivu a `print.css` nechá barvy noci (přepis na bílý papír platí jen bez toho atributu), pozadí se tiskne díky `print-color-adjust: exact`. Po tisku se atribut smaže.
- **Pravidla příšer** (majitel: „pravidla určujeme my“): příšera patří ke dvěma nebo třem světům a svět smí patřit nejvýš ke dvěma příšerám. Třetí vlna jsou dvojice, takže příšeru má teď každý svět: *Drak, kterému v tlamě dohasíná oheň* (Udržet, nebo nechat skončit: Dark Souls, Elden Ring) · *Lastura, ve které šumí, co se stalo* (Ztracená událost: Pentiment, Inscryption) · *Mořský mnich, který nemá tvář* (Postava bez tváře: Undertale, Planescape: Torment) · *Rejnok, který leží pod pískem* (Postava bez tváře: Resident Evil, Deus Ex) · *Velryba, kterou plavci mají za ostrov* (Síla bez jména: Warcraft, Dragon Age; Dragon Age je i u Hada) · *Hvězdice, ve které svítí cizí nebe* (Síla bez jména: Xenoblade, Outer Wilds; Outer Wilds je i u Medúzy). Warcraft s Xenobladem sdílí hřích i tajemství, ale jejich střed leží v nejhustším moři (Warhammer, Hydra) a příšera se tam nevešla, proto jiné dvojice. Místo: trojice beze změny, dvojice s menším odstupem od ostrovů (30) a příšer (115) a mimo jména ostrovů; bez volného moře místo s největším odstupem (dřív zůstala příšera na středu, i přes ostrov). Velká nápověda a úvodní plavba říkají „dva nebo tři sousední světy“. Majitel všech devět nových příšer schválil 2026-12-04.
- **Nálada v hledání** (majitel vybral variantu „jen hledání“): „Hledat na mapě“ najde i nálady (hlavní i vedlejší, s počtem ostrovů). Výběr přepne na Ostrovy, zvýrazní ostrovy s tou náladou a nad mapou ukáže štítek „Nálada · Melancholie 16 ×“ (Esc nebo × zruší; zruší ho i jiný pohled, kraj, proud nebo plavba). Nápad na později: nálada jako zvuková kulisa ostrova (stav.md).

## B35. Designová kontrola Moře (2026-12-04, majitel schválil body 1–6, 9 a 10)

- **Telefon: karta ostrova nezakryje ostrov.** Karta je list přes spodních 46 % rámu a kamera s ním počítá jako s deníkem plavby (`padBottomRef` i pro kartu a list příšery; `pick` a `openTale` nastaví okraje hned, ne až po vykreslení karty). List příšery na počítači leží vpravo jako karta (`padRightRef`).
- **Měřítko vedle kartuše** (vpravo dole leželo pod legendou a ovládáním), text zkrácený na „Poloha je přibližná.“. Kartuše i měřítko se při přiblížení schovají (`chartSigns`: pohled užší než 70 % šířky mapy; přes `display`, ne průhlednost, B29). Plakát má měřítko dál vpravo dole.
- **Přiblížená mapa vyplní rám.** `clamp` dřív hlídal jen střed pohledu, takže u okraje mapy zabral stůl půl obrazovky. Teď volná část rámu (vedle deníku, karty, listu) zůstane na archu, za okraj smí jen proužek `EDGE` = 8 jednotek. Volně (`loose`) jako dřív jen okna pohledů nad ostrovem (`roomForNote`) a scény plaveb (`pageFly`), aby se okno nad ostrovem u horního okraje vešlo.
- **Příšery v legendě podle tvora:** řádek = jméno tvora (`CREATURE_NAMES` v `glyphs.tsx`: Leviatan, Mořský had, Ďas, Medúza, Kraken, Hipokampus, Sépie, Uroboros, Želva, Siréna, Hydra, Drak, Oko, Lastura, Mořský mnich, Rejnok, Velryba, Hvězdice), motiv drobně pod ním, skupiny Prvotní hříchy · Ústřední dilemata · Hlavní tajemství (dřív se opakovaly řádky „Postava bez tváře“ a „Síla bez jména“). Jméno tvora je i pod vybranou příšerou na mapě a hledání najde tvora i motiv.
- **Stupeň příbuznosti u linek se nevypisuje** (popisky se opakovaly a křížily; stupeň nese tvar linky a karta).
- **Karta:** „Nálada“ místo „Nálada a estetika“ (lámalo se); nový oddíl **Příšery u ostrova** (kresba tvora, jméno, motiv; klik přepne na Příšery a otevře list).
- **Rytá poznámka u břehu:** při velkém přiblížení se pod jménem ostrova vypíše mono profil archetypu a kurzívou jádro (nejvýš pět řádků po 30 znacích, na telefonu 24), jako poznámky na starých mapách. Jen v pohledu Ostrovy mimo plavbu, ne u vybraného ostrova, jen u ostrovů s poloměrem na obrazovce aspoň 58 px (telefon 44 px), celá na obrazovce a jen kde nepřekryje jméno, jinou poznámku ani cizí ostrov (`engraves`).
- **Nedělalo se:** podklad pod jmény v Počasí (majitel jména vidí dobře).
- **Úprava po zkoušce majitele (týž den):** měřítko zpátky vpravo dole (vedle kartuše bylo nesouměrné), jen o kus výš, nad sbalenou legendou (x 1270–1490, y 862–898). Kartuše se schovává jen na telefonu, na počítači zůstává vždy. Rytá poznámka až při větším přiblížení (poloměr ostrova na obrazovce 86 px, telefon 62 px; dřív 58 a 44), aby se kresba ostrovů nejdřív ukázala bez textu.

## B36. Kontrasty bloků (2026-12-04, majitel: „aby víc pracovaly kontrasty, je to slité v jednolité grafice“)

- **Pohledy na pásu hlavičky:** řádek pohledů leží na pokračování pásu hlavičky stránky (`.sc-lensband`, pás přes celou šířku jako `.page-band`, hlavička nad ním bez dolního okraje), jako záložky na spisu světa; hledání, plavba a celá obrazovka jsou pod pásem na papíře. Na telefonu se řádek pohledů nahrazuje výběrem, pás tam není. V celé obrazovce pás začíná u horního okraje lišty (`--sc-bar-top`).
- **Panely nad mapou** (karta, deník, legenda, okna, nabídka hledání) mají vlastní plochu `--sc-panel` a linku `--sc-panel-line`; uvnitř mapy ji nese `--color-tile`. Ve světlém motivu beze změny (`--color-tile`), v nočním o stupeň světlejší modř a výraznější linka rámu (dřív #141b2f, skoro stejné jako arch).
- **Záhlaví karty ostrova** (archetyp, jméno, jádro; na telefonu i tlačítka mezi jménem a jádrem) je lehce v barvě kraje (9 % světle, 15 % v noci) a od zbytku karty ho dělí linka. Výšku měří SeaChart (`--sc-card-head`), podbarvení je pozadí karty, které se posouvá s obsahem.
- **Úprava po zkoušce majitele:** hlavička a pás pohledů už nesplývají, dělí je linka přes celou šířku (`.sc-lensband::after`, tuš 28 % do tónu pásu) a pod úvodem je kus vzduchu (`--band-pad: 1.6rem`). Řádek s hledáním, plavbou a celou obrazovkou je nižší (ovládání 29 px místo 34, menší mezery nad i pod).
- **Deník plavby:** záhlaví s trasou (`.sc-log__top`) a spodní řádek s počítadlem a tlačítkem jsou lehce do zlata plaveb (v noci tmavší než panel s nádechem zlata, zlato přes modř šedlo), text mezi nimi na čistém panelu.

## B37. Poslední dohlazení (2026-12-04, majitel schválil body 1, 3, 4, 6)

- **Celá obrazovka** v rohu mapy už není plný ultramarínový čtverec, ale stejný panel jako přiblížení; akcentem svítí jen ikona.
- **Karta ostrova, která pokračuje pod okrajem,** dole vybledne (`is-more`, lepivý přechod do plochy panelu), dokud není dočtená.
- **Nápověda k ovládání** („Táhni pro posun…“) jen při první návštěvě v relaci (`hbw_sea_hint` v sessionStorage), po prvním tahu nebo kliknutí už se neukáže; naskočí až po 0,9 s, aby nikomu neblikla.
- **Telefon:** lupa a celá obrazovka v liště mají jen linku dole jako pole Pohled a Plavba (dřív orámované čtverce).
- **Nedělalo se:** menší jména krajů při přiblížení (majitelovi nevadí), posun useknutých jmen u okraje dovnitř (majitel nechal).

## Příloha: podrobný popis stránky z CLAUDE.md (archiv k 2026-12-04)

Při úklidu 2026-12-04 se popis Moře v `CLAUDE.md` zkrátil na platný stav. Původní podrobný popis (se staršími vrstvami, např. o náladě v Počasí, mlze a úskalích etapy 2) je tady beze změny, aby se neztratily podrobnosti; kde odporuje oddílu „Platný stav“, platí ten.

**Moře světů** (jméno od 2026-11-29, rozhodnutí majitele; do té doby pracovně Mapa známých světů na `/navrh-mapy/`, která teď přesměrovává i s parametry; kartuše v rohu mapy dál nese podtitul „Mapa známých světů“). **Zveřejněno 2026-11-29** (analýza „Atlas jako skutečná mapa“ v Claude Docs): odkazy ze spisu světa (Příbuzenstvo: „Najít na Moři →“ na `?ostrov=<id>` vedle „Ukázat na mapě →“), ze stránky každého putování („Proplout po Moři světů →“ pod tématy v pásu, `?plavba=<slug>`), z Tří cest na titulní straně (místo Mapy souřadnic), z Dalších pohledů v atlasu, z patičky (Prozkoumat) a z lupy (Stránky); v hlavičce webu zatím není (majitel). Karta pro sdílení `public/og/more-svetu.jpg`; každý ostrov má vlastní kartu a sdílecí adresu `/more-svetu/ostrov/<id>/` (tlačítko „Sdílet ostrov“ vedle „Prozkoumat svět“ v kartě ostrova: na dotyku systémové sdílení, jinak zkopíruje odkaz). **Od 2026-11-29 čistý základ a pohledy (kostra hotová, pravidla v `docs/mapa-pohledy-a-grafika.md`):** základní mapa ukazuje jen ostrovy, linky hloubky, mýtický čas, kraje a kotvy; mlha, úskalí, dominanty, podnebí a kompas ze základu zmizely a patří **pohledům**, z nichž je zapnutý vždy jen jeden, v pořadí po skupinách oddělených tenkou linkou (2026-12-02, `group` v `LENSES`): Ostrovy (výchozí, interně `mapa`; dřív „Mapa“) | Moc (původ moci; v okně i upřesnění a „Kdo ji drží“ = klíčoví aktéři) · Řád (interně `rad`, struktura společnosti, 2026-11-30: šest řádů `ORDERS` se značkou `OrderGlyph` a pohybem `paintOrder`, B21 dokumentu) | Počasí (Vyhlídka, od 2026-12-03 na pokyn majitele; dřív nálada a ve skupině s Mocí) · Vody (Morálka) · Kompas (Realita) | Proudy (téma) | Vraky (fundamentální události) · Tajemství · Příšery (společný motiv tří ostrovů; jen když je aspoň jedna schválená, jinak s `?navrh`). **Pod hladinou (2026-11-29, návrh a rozhodnutí v B17 dokumentu):** *vrak* = co se stalo (fundamentální událost jednoho světa, fakt z kroniky), *tajemství* = co se neví (pohled Tajemství), *příšera* = o čem se šeptá (motiv, který sdílejí tři sousední světy). **Vraky** (`depths.tsx`, data `sea-wrecks.ts` + `sea-wrecks.json`, poloha `wreckSpots` v `sea-chart.ts`): vrak lodi (potápějící se loď se stěžněm a roztrhanou plachtou, od 2026-11-30) = událost v dějinách, zatopená svatyně = mýtický čas; leží na lince hloubky podle stáří (počet číslic let jako `depthLines`), mýtické na tečkované lince, nedatované mezi sousedy; v oblouku od západu přes sever k východu (jih patří jménu), nejstarší na západě; linky hloubky v tomto pohledu zůstanou tiše a rozsvítí se jen ta, na které vrak leží, v barvě jeho pásma (B24); ostrovy bez barvy, barvu nese vrak podle pásma stáří (Mýtický čas · Pradávno nad 10 000 let · Dávno 100–10 000 · Nedávno do 100 let, `LENS_HUES`), legenda je filtr pásma; plátno (`fx/paint-depths.ts`) dává pod vrak tmavší vodu a bublinky, nad svatyní občas kruh po hladině. Klik na vrak = okno (`WreckNote`): jméno, řádky Datace v kronice a Před přítomností hry, text z kroniky nebo Faktografie, „Číst v kronice →“ / „Časová osa ve Faktografii →“ a „Ve Hlubině času →“ (`/hlubina-casu/?svet=<id>` otevře průřez světa), šipky starší/mladší projdou vraky ostrova po řadě; klik na ostrov = seznam jeho vraků od nejstaršího; na telefonu okno přes celou šířku. **Příšery**: rytý tvor v moři mezi třemi ostrovy (poloha při sestavení: od středu trojice k nejbližšímu volnému moři), pohupuje se po krocích (SMIL, ne CSS, jinak se po přiblížení rozmazal), pod ním v plátně dýchá záře a po hladině se rozbíhají kruhy, které se u ostrovů a okraje mapy přeruší (`paintMonsters`, B23); klik na sbalenou legendu při otevřené příšeře list zavře a legendu otevře; najetí nebo výběr natáhne nitky k jeho ostrovům a ukáže jméno motivu; klik = list legendy (`TalePanel`, místo karty ostrova, na telefonu zespodu): motiv, jméno tvora, úvod, věta ke každému světu, závěr, odkaz do Galerie triád a „Srovnat tyto tři světy →“; legenda pohledu = seznam motivů, klik vybere příšeru (`?pohled=prisery&jen=<id>`). Místa ke klepnutí jsou v základní vrstvě (`WreckHits`, `LegendHits`, `data-wreck`, `data-legend`), kresba ve vrchní. Přepínač pohledů je řádek v liště (`LENSES` v `sea-signs.ts`, značky `LensIcon`), od 2026-12-03 po skupinách s mono nadpisem a linkou jako závorkou (`LENS_GROUPS`: Na hladině (do 2026-12-04 Základ, majitel: nejasné) · Nad ostrovem · Souřadnice · Mezi ostrovy · Pod hladinou; mezi skupinami svislá linka, po zalomení se první linka v řádku schová), na telefonu a telefonu na šířku místo řádku rozbalovací výběr „Pohled“ po skupinách s tím, co pohled měří (`LensPicker.tsx`); v plavbě ve scénách mají ostrovy scény jméno vždy (i když se nevejde); kraje z lišty zmizely a jsou řádky legendy pohledu Mapa. Zapnutý pohled ztlumí podklad (ostrovy bez barvy archetypu, kraje a kotvy pryč, jména zůstanou; třída `is-lens` a `data-lens` na rámu) a u každého ostrova ukáže značku na celé mapě hned, s nejmenší velikostí v pixelech (`LensMarks` ve **vrchní vrstvě SVG** `svg.sc-top`, kam se přestěhovala i jména, loď a brázda; mezi základ a vrch přijde plátno s kresbou pohledu). **Všech šest pohledů kreslí plátno** (od 2026-11-29; `canvas.sc-fx` mezi vrstvami, styl „noční monotypie“): obecný stroj `fx/engine.ts` (smyčka, barvy, měkká zrnitá razítka ve vlastní vrstvě obnovované 10× za sekundu, ostrá čára po dávkách podle barvy a síly) a malíři `fx/paint-weather.ts` (od 2026-12-03 pět stupňů Vyhlídky: 1 slunce · 2 slunce za mraky (`zatazeno` = slunce s `overcast`, proráží těžký šedý mrak) · 3 mlha · 4 dusno · 5 bouře, `CLIMATES` s `outlook` a `climateOf(hodnota)` v `sea-signs.ts`; bludné větry zůstaly jen jako kresba bez stupně; okno u ostrova ukazuje pětidílný pruh Naděje–Zoufalství; kresby přepracované 2026-11-30 podle testu majitele: slunce, které dýchá září (u slunce za mraky proráží těžký šedý mrak, `overcast`, B27) a občas se rozzáří, s dvěma mráčky bez obrysu těsně pod ním a pruhy světla jako kužely majáku, po kterých běží vlna oslnění (`pen.cone` ve stroji) · mlha bez čar jako krycí chuchvalce, pod kterými je z ostrova vidět jen tušený obrys · bouře s jednolitým mrakem bez obrysu (`cloudBody`), který zakryje čtvrtinu až polovinu ostrova a nechá ji lehce prosvítat, nárazovým deštěm krátkých kapek z různé výšky (rychlost podle velikosti mraku na mapě) a dvojím zábleskem, který rozsvítí mrak i ostrov · dusno jako hustý jednolitý rezavý mrak bez obrysu (`cloudBody`) přes horní část ostrova s visícími vaky a tetelením horka pod ním · bludné větry jako svazky vlnitých poryvů se závitkem na konci, hlavní směr bloudí) a `fx/paint-lenses.ts` (Moc: aura a pohyb kolem rytého znaku dominanty, který zůstal ve vrstvě SVG; Kompas: celá růžice s vějířem odchylky a toulavou střelkou, nahoře místo severu písmeno R jako realismus, růžice těsně u pobřeží, B26; Vody: tři linky z `waterRings`, pět kreseb od hladké linky po víry), a `fx/paint-sea.ts` (Tajemství: od 2026-11-30 černá mlhavá koule na severu ostrova se září v barvě držitele, mlhavým lemem a víry uvnitř (zamčeno tvůrci skoro stojí, čeká na pokračování pouští cáry tmy, otevřeno výkladu se přelévá), znak druhu tajemství uprostřed koule a pečeť nebo praporek na okraji ve vrchní vrstvě SVG; v tmavém motivu jako zatmění se světelným prstencem, zkušebně bílá mlha `?koule=mlha`; barva ostrova, záře a znaku podle druhu tajemství, bílý okraj koule podle držitele: zamčeno pevný dvojitý obrys, čeká oblouk dobíhající jako ručička hodin, otevřeno tři bloudící čárkované obrysy, B22 · Proudy: tři až čtyři proudnice po vyhlazené trase s plujícími čárkami, jméno proudu ve vrchní vrstvě; pohled Proudy hned ukáže jeden proud, náhodné téma se čtyřmi až devíti ostrovy; v liště vedle Plavby „Proud ‹ Předchozí · Další ›“; okno ostrova má odkaz „Co jsou témata?“ na `/notes/#temata`; čárky proudu se kreslí přesně i zblízka, B25), obal `fx/FxLayer.tsx`; po přepnutí pohledu se kresba rozběhne vlnou od středu obrazovky; u zastávky plavby naskočí vody, dominanta, počasí a kompas jeden po druhém (A5). **Barva hodnoty** (majitel 2026-11-29: animaci má podpořit barva): každá hodnota má svou barvu v `LENS_HUES` (`sea-signs.ts`, světlá a tmavá podoba; Moc výčtové barvy, Počasí, Vody a Kompas stupnice, u Tajemství od 2026-11-30 druh tajemství (dřív ten, kdo mezeru drží), Proudy jedna barva vody) a nese ji ostrov (`is-toned`), kresba v plátně i proužek a značka v legendě; ostrovy mimo filtr barvu ztratí; pravidla v oddílu B14 dokumentu. Linky hloubky ve všech pohledech ustoupí. **Plynulost (B13 dokumentu):** vrstvy SVG jsou o okraj větší než rám a při posunu a přiblížení se jen transformuje jejich obal `.sc-layer` (`OVERSCAN`), viewBox se mění až po vyjetí z okraje nebo po zastavení; tah prstem nebo myší jde mimo React (`applyLive`: rovnou transformace vrstev a `nudge()` plátna, React až po puštění nebo po vyjetí z vrstvy), po švihu mapa dojede setrvačností, na dotyku větší okraj `OVERSCAN_TOUCH`; když se celé dosažitelné území vejde do vrstvy do 4 096 px (`FULL_LAYER_MAX`, na telefonu vždy), kreslí se celé a posun výřez nikdy neobnovuje; vlnky jsou ve vlastní vrstvě `.sc-layer--waves` (pohupuje je skladatel, ne SVG mapy); **ladění** adresou `?ladeni` (panel `DebugPanel.tsx` měří každý tah, přelet kamery a plavbu a dá text ke zkopírování, přepínače vypnou části mapy; bez parametru se nic nepočítá); animace uvnitř SVG smí běžet jen v krocích (`steps()`), plynulý pohyb patří do plátna. **Skládané vrstvy (B29, 2026-12-02):** mapa smí mít v prohlížeči jen základ, vrch, tři sady vlnek a plátna; `will-change: contents` na `.sc-svg` a `.sc-top` brání tomu, aby se prvky SVG s animací nebo přechodem skládaly zvlášť (kresba se pak rozpadala na desítky obřích vrstev a mapa na počítači při přibližování problikávala). Pravidla: průhlednost nedávat na skupinu, jejíž děti mají vlastní průhlednost (jména krajů blednou přes `--sc-regions-fade` a `fill-opacity`), text nepatří do skupiny se `scale()`, výzdoba s textem mimo vykreslenou vrstvu se nekreslí (`inLayer`), obdélník kartuše není úplně krycí, vlnky jsou oříznuté na vrstvu a animují vlastní proměnné; po každém vykreslení se transformace vrstev zapisuje do DOM natvrdo (jinak nová vrstva zůstala se starým zvětšením); při rychlém přibližování se vrstva neobnovuje a naostří se po zastavení (`zoomRate`, `ZOOM_LOOSE_UP`). Kontrola `npm run sea-layers` (po větší úpravě SVG mapy spustit). **Úpravy podle testu majitele (2026-11-29):** okno mapy má **jasný rám** (2026-11-30: linka a slabší vnější linka kolem `.sc-frame`, uvnitř stůl `--sc-sea`; stůl přes celou šířku okna majitel zamítl, okraj okna nebyl vidět) a moře archu je o odstín chladnější než papír stránky (`--sc-chart`); kolečko nad prázdným stolem vedle archu posouvá stránku (rám nemá `overscroll-behavior`); růžice má uprostřed **čep střelky** (znak atlasu tam nebyl souměrný); lišta na počítači: vlevo Najít svět a Plavba, vpravo jen Celá obrazovka (CSS `order`); **linky k příbuzným nesou stupeň tvarem** (Sourozenci silná, Blízcí tenká plná, Spříznění čárkovaná, `is-level-N`) a popisek se zkusí posunout po lince, než se schová; **vržený stín** pod ostrovem na moře na jihovýchod ze tří posunutých vrstev (`.sc-cast`, 2026-11-30); ostrov je jinak kreslený jako dřív (šrafy svahů, lineární tón i modelaci kopce s hranou majitel po zkoušce zamítl: působilo to vrásčitě, pak jako vzhůru nohama); **život na hladině** (`SeaLife.tsx`: kruhy na hladině a záblesky na vlnách, které přijdou a odejdou, na noci měsíční; od 2026-11-30 ve všech pohledech, mimo Ostrovy tišeji) a vlnky s větším posunem; **pohled říká, co měří** (`LENSES[].measures`: hlavička legendy „Počasí · nálada“, okno u ostrova jen hodnota slovy atlasu; řádek „Na mapě: …“ majitel 2026-11-30 zrušil); **karta ostrova jako rozcestník pohledů**: Nálada a estetika a Paměť světa (odkaz do Hlubiny času) jako údaje a řádky Vyhlídka (od 2026-12-03, pruh) · Původ moci · Hlavní tajemství (+ „Triáda v Galerii triád →“) · Morálka · Realita (slovo a pětidílný pruh) · Témata · Fundamentální události (počet vraků) · Společný motiv, každý s ikonkou pohledu; klik přepne mapu do pohledu a otevře okno ostrova (`viewIn`). **Kompaktní karta** (2026-12-04, zkouška k posouzení majitelem): řádky pohledů jsou sbalené pod jedním řádkem „Ostrov v pohledech“ s ikonami pohledů a šipkou (klik rozbalí, rozbalení platí i pro další ostrovy, `hubOpen`), příbuzní těsněji, putování jako zalomený řádek kotev; na počítači se karta vejde bez posouvání, na telefonu jsou pohledy na konci listu; řádky pohledů i ikony jsou v pořadí lišty pohledů (`LENSES`), místo pro posuvník je vyhrazené (`scrollbar-gutter`), takže se po rozbalení nic neposune. **Místo pro okno nad ostrovem** (2026-12-04, majitel): okno pohledu (`LensNote`) leží nad ostrovem nad kresbou pohledu (`noteReach`: koule tajemství a mraky počasí sahají výš než pobřeží); když nad ostrovem není dost místa, kamera ho posune níž (`roomForNote`: klik na ostrov v pohledu, řádek karty `viewIn`, scény plaveb `sceneView`), spodek ostrova a jméno zůstanou na obrazovce; na telefonu se nic neposouvá. **Právě mapujeme a Nově zmapováno** (2026-11-29, `Charting.tsx`, postupné odkrývání): příští svět k odkrytí (`scheduledWorlds[0]`) leží na svém místě jako tečkovaný obrys bez jména a barvy v mlze (plátno `.sc-charting-fog`: šedý opar, chomáče papíru, pero kartografa obchází břeh), štítek „PRÁVĚ MAPUJEME“ a datum (`revealDate`); klepnutí = okno „Ostrov v mlze“ (kraj, datum, RSS); do prohlížeče jde jen obrys, ne id. Svět odkrytý v posledních 10 dnech (`FRESH_DAYS`) má zlatou bóji „NOVĚ ZMAPOVÁNO“ (`BuoyGlyph`, místo `buoySpot` v `sea-chart.ts`) a v kartě „· Nově zmapováno“; při první návštěvě po odkrytí se po úvodním vynoření mapy vynoří z mlhy (`hbw_sea_seen`, `EMERGE_MS`). Obojí jen v pohledu Ostrovy mimo plavbu, řádky v legendě a ve velké nápovědě. Náhled, dokud nic nečeká: `?navrh`. **Maják Světa dne a vynoření** (2026-11-29, `Beacon.tsx`): na ostrově, který je dnes Světem dne (`featuredWorldIndex` nad pořadím publikovaných světů `daily`, stejně jako titulní strana), stojí na skalce za pobřežím rytý maják se zlatou lucernou a štítkem „SVĚT DNE“ (místo vybírá `beaconSpot` v `sea-chart.ts`: strana s nejvolnějším mořem, mimo jih, sever a přístavy; test v `sea-chart.test.ts`); světlo kreslí vlastní plátno `.sc-beam` (dva protilehlé paprsky s rytými čárkovanými paprsky běžícími od lucerny, otáčka 13 s; rozsvěcování ostrovů v paprsku majitel 2026-11-30 zrušil, záře ležela jen přes půlku ostrova; při omezeném pohybu stojí); jen v pohledu Ostrovy mimo plavbu; klepnutí na věž otevře kartu ostrova (v kartě „· Svět dne“), legenda Ostrovů má řádek Maják · Svět dne, velká nápověda ho vysvětluje. **Vynoření** při první návštěvě v relaci (`hbw_sea_intro` v sessionStorage; ne při odkazu s `ostrov`, `plavba`, `kraj`, `pohled`, `jen`, `proud` ani při omezeném pohybu): skript stránky ještě před vykreslením nastaví `html.sc-intro` (skryje vrstvy, pojistka 5 s), plátno `SeaReveal` položí čistý papír s loxodromami a od lucerny majáku se rozběhne čelo se šrafovaným lemem jako rydlo a tenkou zlatou linkou (asi 8 s, `REVEAL_MS` 7 200, majitel chtěl pomalejší, aby si ho člověk užil; pojistka třídy 12 s); klepnutí, tah, kolečko nebo klávesa ho dokončí hned; pak se rozsvítí maják. Cestu mezi světy (vlákna příbuznosti přes mapu) majitel 2026-11-29 po zkoušce z Moře odebral: proti Srovnání nepřinášela nic navíc; výpočet `kin-path.ts` žije dál jako **most** na Srovnání. **Legenda vpravo dole** (`LensKey`, vlevo od ovládání, uvnitř `.sc-controls`) je vždy vidět: hodnoty pohledu se značkou a počtem ostrovů, najetí zvýrazní, klik filtruje (`?jen=`), druhý klik filtr zruší; u Mapy kraje a odkaz „Jak mapě rozumět“ (velká nápověda), u Proudů výběr tématu, při plavbě výklad značek plavby; s otevřenou kartou světa a na telefonu je sbalená do jednoho řádku. **Klik na ostrov** v pohledu otevře u ostrova malé okno s odpovědí pohledu (`LensNote`: nálada, původ moci s upřesněním ze spisu (`powerSub`), otázka tajemství s odkazem do Galerie triád, slovo a pětidílný pruh Morálky nebo Reality, témata) a tlačítkem „Vše o ostrově“ (do 2026-11-30 „Karta světa“; otevře kartu ostrova, „Prozkoumat svět“ zůstává odkazu na spis); plná karta patří pohledu Ostrovy. **Plavba ve scénách** (2026-12-02, `data/meta/voyages/`, `SceneView` a `goScene` v `SeaChart.tsx`): deník ukazuje scény scénáře (výklad, citace z eseje s linkou v barvě archetypu ostrova a štítkem „z eseje“, Číst v eseji · Kronika), loď pluje v pořadí eseje, pohled scény naskočí po připlutí jen u ostrovů scény (skutečný stav `lens`, omezení `sceneSet`), okno pohledu nebo vrak se otevře samo (ne na telefonu), u scény Tři tváře plátno kreslí soustředné prstence typologie (`paintFaces`, barvy `tvar0–2` v `LENS_HUES`), u důkazu (Pět kompasů) naskočí ostrovy po řadě od nejnižší hodnoty (`stagger: 'island'`); scéna u víc ostrovů dá kameru na všechny; při plavbě smí mapa ustoupit vedle deníku (`padLeftRef`, na telefonu nad list `padBottomRef`), aby se vešla celá trasa; stejně s otevřenou kartou ostrova (mimo plavbu, ne na úzkém displeji) ustoupí mapa vlevo vedle karty (`padRightRef`, nejširší pohled `maxViewW`, platí i pro kolečko); hádanky, láhve a pohled z paluby v ní nejsou. Na přistání pod „Vydat se na putování“ **Odtud dál** (2026-12-03, `onwardTrails`): nejvýš tři plavby, které vedou přes přístav, kde loď přistála (nejdřív ty, které z něj vyplouvají), klik rovnou vypluje. Tlačítko deníku říká, co se stane, a je to zlatý štítek ze znaku jako „Vydat se na putování“ (Plout dál / Pokračovat / Vyplout / Přistát; během plavby „Doplout hned“ = loď skočí na konec úseku, `hurry`); kamera mezi stránkami plavby jede pomalu (`pageFly`, `slowFlight`, `EASE_SLOW`); klik ani tah do mapy plavbu nezastaví; přerušený přelet naváže tam, kde kamera stojí; během každé plavby šipky po směru úseku (`sailFlowLeg`); pohled patří scéně: klik na ostrov během plavby ve scénách otevře vždy kartu ostrova (`pickIsland`), pohled scény ani kamera se nemění (majitel 2026-12-02); při plavbě se kamera nastaví jednou na úsek a loď se hýbe bez překreslení Reactu (plavba ve scénáři 7–12 s); přelet kamery kreslí vrstvu jednou přes celou dráhu v jemnějším z obou měřítek (`flightRef`) a pak ji jen transformuje, kolečko myši jde mimo React (`wheelOps`); trasa končí přesně na rejdě, loď kotví podél břehu (`DOCK`, `routePath` v `sea-chart.ts`); `?ladeni` měří i plavby a přelety. Loď se otáčí přídí po směru plavby hned, směr čte z trasy kousek před sebou (`faceAt` v `sailLeg`, `sc-boat__turn`, přechod 0,2 s), deník při otevřené kartě světa neprůhlední (na telefonu ho karta nahradí). Kód pohledů `src/components/seachart/lenses.tsx`. *Popis níže je z etapy 2; kde mluví o značkách na základní mapě a o přiblížení, platí pro pohledy.* `SeaChart` (`src/components/seachart/`, styly `sea-chart.css`, geometrie `src/lib/sea-chart.ts`): rytá námořní mapa, každý svět ostrov (tvar pobřeží ze semínka id; velikost = prostorový dosah, svět o více rovinách = souostroví; od 2026-12-03 má každé souostroví jinou tvář ze semínka id: tři až sedm ostrůvků, jeden větší, do kruhu, oblouku nebo dvou hloučků, počet nenese údaj, přístavy jen na hlavním ostrově a větších ostrůvcích; `pieces` v `sea-chart.ts`), kraje = archetypy (název kraje historickým písmem Cinzel Decorative v barvě archetypu: ozdobná iniciála a kapitálky, 2026-11-30; Berkshire Swash zkoušen a vrácen, rovně na místě ze `sea-chart.json`, delší jména na dvou řádcích (`regionLines`); zkouška s jednořádkovým jménem po oblouku ve volné vodě 2026-12-03 majitel 2026-12-04 vrátil: zakřivení nic nenese; jména ostrovů se vyhýbají jménům krajů), loxodromy z růžice se znakem atlasu, rám s dílky, kartuše, měřítko „blízko–daleko“ („blízko“ začíná s prvním dílkem, „daleko“ s posledním) s poznámkou o přibližné poloze, „zde budou světy“; mapa leží na tónu pásu jako na stole. **Co kresba kolem ostrova znamená (etapa 2, každý prvek nese jeden údaj):** *linky hloubky* = paměť světa, linek je tolik, kolik má paměť číslic v letech (`depthLines`: 78 let = 2, 10 000 let = 5, miliarda = 10; vnější linky se vyhlazují a blednou; linky mají výplň v barvě papíru a moře mělčích ostrovů se kreslí přes hlubší, takže se linky sousedů ani ostrůvků souostroví nekříží); *tečkovaná linka* za nimi = mýtický čas; *mlha / nezmapovaný břeh* na severu ostrova = hlavní tajemství (závoj v barvě papíru nechá kus země zmizet a pobřeží pod ním pokračuje jen tečkovaně; od 2026-11-28 velikost podle souřadnice Poznatelnost `fogSpan`, v mlze prosvítá znak druhu tajemství (kápě bez tváře · vír · trosky sloupů · okraj světa, přes který padá moře) a podle toho, kdo mezeru drží, ji kartograf zakreslil: pečeť v barvě archetypu = zamčeno tvůrci, praporek zeměměřiče na konci známého břehu = čeká na pokračování, dvě další čárkovaná pobřeží jiných kartografů = otevřeno výkladu); *dominanta* na nejvyšším místě ostrova = původ moci (šest rytých značek: zvonice = mysl, víra a duše · věž mága = magie · obelisk u kráteru padlé hvězdy = božská a kosmická esence · komín a stožár = technologie · hrad = lidské prostředky · obří kostra = biologie); *podnebí* nad ostrovem na straně bez mlhy = nálada (21 nálad v pěti podnebích: slunce proráží mraky · mlha · bouře · dusno a nízká oblaka · bludné větry; rozdělení je výklad atlasu, schválil majitel 2026-11-28, `CLIMATES` v `src/lib/sea-signs.ts`); *úskalí* (hvězdičky „skála pod hladinou“) = souřadnice Morálka (0 / 2 / 4 / 7 / 11, mimo jméno, přístavy a mlhu); *bludný kompas* západně od vybraného ostrova nebo zastávky plavby = souřadnice Realita (střelka se odchyluje 0–95°, u vyšších stupňů se chvěje, kývá, točí); Měřítko na mapě není (překrývalo by se s velikostí); Vyhlídku od 2026-12-03 ukazuje pohled Počasí místo nálady. Značky se od 2026-11-29 ukazují jen ve svém pohledu, a to na každém přiblížení (kotvy dál až po přiblížení, `is-detail`). Značky kreslí `src/components/seachart/glyphs.tsx` (ryté tahy stálé tloušťky), převodní tabulky a slovník `src/lib/sea-signs.ts` (test `sea-signs.test.ts`: každá nálada a každý původ moci má znak). **Mořské proudy** = témata: výběr „Proud“ v liště (témata se třemi a více ostrovy, `?proud=<slug>`), proud teče nejkratší cestou mezi ostrovy s tématem (jako plavba, obeplouvá ostrovy), široký pruh vody, čárkovaná linka a šipky, které se rozsvěcují po směru, jméno „proud · téma“ na nejdelším úseku; ostatní ostrovy ztlumí. Karta ostrova má navíc řádky Podnebí a Dominanta; legenda ukazuje sady značek. Lišta (od 2026-11-29): pohledy na vlastním řádku, pod nimi Plavba vlevo a Celá obrazovka · hledání vpravo. *kotva* = putování, které světem prochází (`harbourPlan`: přístav leží na straně, odkud plavba připlouvá a kam odplouvá, mimo jižní výseč vyhrazenou jménu; na celé mapě tečka, po přiblížení kotva; klik na kotvu spustí plavbu); stín pobřeží na jihovýchodě je jen rytecká kresba. **Plavby po putováních:** výběr v liště (od 2026-12-03 **rejstřík plaveb** `VoyagePicker.tsx`: tlačítko „Plavba“ otevře panel se všemi plavbami, u každé malá trasa po mapě, otázka eseje, počet ostrovů a doba čtení, nahoře „Ukončit plavbu“; Esc a klik mimo ho zavřou; dřív `<select>`), kotva na mapě nebo seznam putování v kartě ostrova; nakreslí se zlatá tečkovaná trasa mezi rejdami světů v pořadí nejkratší cesty po mapě (`windingPath`, `voyageLegs`: jedna hladká křivka, ostrovy obeplouvá, test hlídá, že žádná trasa nevede přes pevninu), ostatní ostrovy ztlumí; deník plavby vlevo (na telefonu list zespodu) ukazuje scény scénáře (viz Plavba ve scénách výše). Loď se pohupuje, za ní zlatá tečkovaná brázda, po celé mapě drobné rytecké vlnky, které se pomalu pohupují (`waves` z `navrh-mapy/index.astro`, mimo ostrovy a popisky); při plavbě jsou vidět jen kotvy aktivního putování; při `prefers-reduced-motion` bez pohybu. Zlato plaveb `--sc-gold` (na papíře ztmavené kvůli kontrastu, na noci `--mark-glow`). **Nápověda** „Jak mapě rozumět“ se otevírá z legendy pohledu Mapa (značky základní mapy, pohledy, plavba, proud). **Celá obrazovka** (2026-11-28): tlačítko „Celá obrazovka“ v liště (vedle Legendy) dá lištu a mapu přes celé okno (`.sc-stage.is-immersive`, `position: fixed`, stránka pod ní stojí díky `html.sc-locked`) a kde to prohlížeč umí, i do skutečné celé obrazovky (Fullscreen API, ne iPhone); v tomto režimu kolečko vždy ovládá mapu; „Zavřít“ nebo Esc (pořadí: legenda, karta, plavba, kraj, celá obrazovka) ho ukončí; po přepnutí se pohled znovu zaměří na zastávku nebo ostrov; na telefonu se do celé obrazovky přepne sama plavba a lišta má jen Plavbu, Legendu a Zavřít. Jeden panel na stranu: legenda zavře kartu ostrova a naopak, při plavbě je legenda vpravo. Tlačítko „Celá mapa“ v ovládání přiblížení má značku zaměřovače (dřív stejné rohy jako celá obrazovka). Celá obrazovka je zvýrazněná (2026-11-28): v liště akcentem s popiskem i na telefonu, na mapě plný akcentový čtverec nad přiblížením (`sc-controls`, vždy v pravém dolním rohu; karta ostrova končí nad ním), klávesa F. **Telefon na šířku** (`is-short`: nízké okno ≤ 540 px s dotykem na šířku): deník úzký sloupec 20 rem vlevo, lišta celé obrazovky na jednom řádku jen s Plavbou, Legendou a Zavřít, ovládání při otevřené kartě vedle ní; plavba se i tady přepne do celé obrazovky. Otočení si web nevynucuje (iOS to neumí); při první plavbě na výšku se jednou ukáže nabídka „Mapa je širší než telefon. Zkus ho otočit na šířku.“ (`hbw_map_rotate`). Ovládání: tah, kolečko (na celé mapě kolečko dolů posouvá stránku, mapa není past; v celé obrazovce ne), dva prsty, dvojklik, + − ⤢, šipky, + − 0, Esc (zavře kartu, pak plavbu, pak kraj); lišta krajů (najede na kraj, ostatní ztlumí) a hledání; klik na ostrov = karta (archetyp · profil, jádro, tři nejbližší příbuzní se stupněm slovy, paměť světa slovy, druh tajemství a kdo ho drží, putování, Prozkoumat svět) a čárkované linky k příbuzným; jména ostrovů mají stálou velikost a ukazují se jen bez překryvů; na telefonu úvodní pohled na výšku mapy a karta jako list zespodu. Adresa `?ostrov=<id>`, `?kraj=<archetyp>`, `?plavba=<slug putování>`, `?pohled=<id pohledu>` a `&jen=<hodnota z legendy>` (u Proudů slug tématu; staré `?proud=` se dál čte). Pod mapou seznam ostrovů po krajích. Zatím nehotové z analýzy: vrstvy (téma, síť příbuznosti), maják Světa dne, lodní deník, vynořování při odkrývání, plakát k tisku.
