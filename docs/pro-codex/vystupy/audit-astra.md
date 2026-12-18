# Here Be Worlds · audit před anglickým vydáním a spuštěním

18. prosince 2026 · místní větev main, revize `5e4261e` · Windows, Chromium 147

## 1. Shrnutí

Atlas má vlastní čtenářský slib a nejlépe ho plní ve chvíli, kdy vysvětlí, co dva zdánlivě vzdálené světy spojuje. Po pěti vteřinách vím, co tu najdu, ale při příchodu doprostřed kroniky obtížně hledám oporu pro jednotlivá tvrzení. Největší rozdíl v kvalitě je mezi tím, jak snadno se dá sledovat myšlenka očima a jak těžko se dá stejná cesta projít klávesnicí. Před zveřejněním bych opravil především zacházení se zprávou čtenáře, odkazy do rozečteného textu a ovládání vrstev nad stránkou. Překlad bych zahájil až po ustálení adres a po sjednocení zpracování Markdownu na Windows a při sestavení pro Pages.

### Deset priorit v pořadí

| Pořadí | Rozhodnutí | Jak poznat, že je hotovo |
|---|---|---|
| 1 | Zabezpečit Kontakt i před spuštěním skriptů a zpřesnit informaci o předání dat (O-101–103). | Bez skriptu nevznikne URL se zprávou, při chybě zůstane koncept a uživatel ví, kdo formulář zpracuje. |
| 2 | Zachovat záložku i kapitolu při sdílení (S-101). | Po otevření zkopírovaného odkazu v čistém okně čtu První plamen. |
| 3 | Opravit únik zaměření z lupy, filtrů a listů (X-101, A-101, G-101, PO-101). | Tab ani Shift+Tab neovládají překryté prvky a Esc vrací na spouštěč. |
| 4 | Umožnit přeskočit husté skupiny bodů a vybrat totéž ze seznamu (X-5 z minulého auditu, MS-101). | Od hlavičky dojdu rovnou k hledání, od názvu grafu k výběru světa i za graf. |
| 5 | Sjednotit konce řádků na vstupu (K-1). | Stejné testy, poznámky a zásobník hádanek v obou sestaveních. |
| 6 | Zajistit cestu ke kronice v prvním HTML (S-3, K-7). | Sdílený text je čitelný i při výpadku dynamického importu. |
| 7 | Ošetřit poškozené kotvy a nedostupné úložiště (K-5, K-6). | Porucha volitelné funkce nesmaže obsah. |
| 8 | Ustálit rozvržení kolem 1024 px (A-8, O-104). | Při prvním načtení se čtenáři nepohne pod rukou ovládání ani první heslo. |
| 9 | Zpřístupnit prameny z Kroniky a vést k nim i od sporných míst (S-102). | Čtenář je najde bez znalosti členění Anatomie vyprávění. |
| 10 | Oddělit adresu, jazyk a identifikátor před překladem (K-19–21). | Starý odkaz i jeho anglický protějšek zachovají svět, pohled a oddíl. |

**Jak číst důkazy.** „Test“ znamená pozorování v místním sestavení včetně obrazové kontroly, „kód“ závěr ze zdrojů, „ověřit“ zbývající nejistotu. Čtenářské scénáře jsou odborné průchody v rolích, bez náboru lidí a bez měření skutečné doby jejich rozhodnutí. Pět a deset vteřin jsou limity pro první dojem. Cesty začínají za základem `/Here-Be-Worlds/`. Staré problémy mají původní čísla v oddílu 6. V ostatních tabulkách se k nim vracím jen při novém důkazu, příčině nebo důsledku.

## 2. Dvanáct návštěvníků

### 1 · Učitelka literatury, 45 let

**Pět vteřin na titulní straně.** Slovo „kroniky“ mi něco říká, pojmenované hry méně. Zachytím větu pro nehráče pod hledáním. **Cesta.** Vstupuji přímo do *Bohů jako břemene*. Otázka o pěšácích je výborná zadávací věta pro seminář. Sedm vlastních jmen nad první větou mě zarazí, ale čas čtení, obsah a rozdělení na kapitoly mi dovolí pokračovat. Na konci rozlišuji další eseje, kroniky a zdroje. Teprve přes „Putování atlasem“ nahoře pochopím, že stejnou otázku mohu sledovat i na mapě. Ve Windows mizí část odborných vysvětlivek (K-1). V *Kopii bez originálu* už vím, jak číst trasu.
**Tři slova** knižní, mezioborové, náročné. **Návrat** ano, přes odkaz na konkrétní esej.

### 2 · Student, 19 let, Elden Ring

**Pět vteřin.** Hledal bych jméno hry, nepotřebuji znát archetypy. **Cesta.** Na telefonu přicházím rovnou na Elden Ring. Zaujme mě jméno kroniky, krátké jádro a viditelná možnost číst. Varování před vyzrazením děje dává smysl před první kapitolou. Pro podobné světy bych nejspíš zkusil Putování, zatímco skutečné Příbuzenstvo je až hluboko na Charakteru. Přes Dark Souls umím dojít k důkazům ve Srovnání. Příteli bych chtěl poslat přesně to, co čtu, což tlačítko Sdílet nezajistí.
**Tři slova** osobité, hluboké, propojené. **Návrat** ano po dohrání, hlavně ke kronice.

### 3 · Znalec lore, 32 let

**Pět vteřin.** Slib příbuznosti vyvolá otázku, kdo o ní rozhodl. **Cesta.** Na prázdném Srovnání vidím náměty, zkouším Dark Souls a Elden Ring. „Sourozenci“ je odvážný soud, který mohu rozebrat podle jednotlivých vláken. Přidám Mass Effect a zkoumám, zda se výrok vztahuje na všechny tři. V exportu dominuje jedna dvojice. Z výsledku hledání „Gwyn“ se dostanu k Prvnímu plameni. Pro sporný výklad chci citovat pasáž a najít literaturu, na konci Kroniky ale najdu především další čtení. Literatura je až v Anatomii vyprávění. Pravdivost tvrzení jsem neposuzoval.
**Tři slova** ambiciózní, diskutovatelné, podnětné. **Návrat** ano, pokud půjde závěr snadno doložit a sdílet.

### 4 · Rodič, 40 let

**Pět vteřin.** Nevím, jestli tu lze vybrat podle temnosti. **Cesta.** V Atlasu najdu Náladu, na telefonu ji hledám pod Upřesnit. U Silent Hill čtu jádro a profil. Vyhlídka říká, zda má svět naději, Nálada popisuje pocit při hraní. Ani jedna sama neříká, co dítě uvidí. Po otevření „Co je triáda?“ vím, proč je tu vedle otázky i dávná vina. Vrátil bych se k žánru a náladě, nikoli odvozoval vhodnost pro dítě z pěti dílků.
**Tři slova** krásné, temné, interpretační. **Návrat** spíš k jednotlivému světu, pro věkové doporučení jinam.

### 5 · Pět minut v tramvaji

**Pět vteřin.** Na 390 px vidím i dnešní svět a trasu lodi. **Cesta.** K hádance musím za dvě dnešní pozvánky. Po volbě Deus Ex dostávám křížek, správný Pathologic, větu o moru a odkaz na Poetiku. Chápu děj, ale nedozvím se, proč právě vystavené čtyři nástroje tvoří jeho podpis. Přes kompas najdu Hades už po jedné volbě. Tahle krátká cesta má jasný konec.
**Tři slova** hravé, překvapivé, dlouhé. **Návrat** ano kvůli hádance, pokud ji příště snadno najdu.

### 6 · Herní novinář nebo youtuber

**Pět vteřin.** Vizuální identita se dá okamžitě poznat i v malém náhledu. **Cesta.** Hlubina času nabídne téma článku, třeba rozdíl mezi stářím světa a dobou, kterou v něm hraji. Ve Faktografii dohledám období, v Anatomii interpretaci a prameny. Kartu světa i trojice mohu stáhnout. U konkrétní věty chybí krátká cesta od výkladu k podkladu a odkaz z nabídky ztrácí kapitolu. Datum revize pomáhá odlišit starší snímek od dnešní verze.
**Tři slova** citovatelné, obrazné, svébytné. **Návrat** ano jako zdroj otázek a srovnání.

### 7 · Akademik v herních studiích

**Pět vteřin.** Zaujme mě mapa vztahů, metodu bych hledal v O atlasu. **Cesta.** Anatomie vysvětlí práci s mezerou i čím může vyprávět hra. V Teoretickém zázemí přejdu mezi Fikčními světy, Fantastikou a Herními studii. Hesla vedou zpět k použití. Ve Vysvětlivkách oceňuji oddělení kánonu od čtení autora. V kruzích Čin a pravidla, Hráč a Prostor a stopy dokážu srovnat příklady, obtížněji rekonstruuji hranici mezi dvěma možnými zařazeními. Jedna podrobně rozebraná sporná klasifikace by ukázala víc než další seznam.
**Tři slova** systematické, autorské, otevřené. **Návrat** ano do výuky, s výhradou k reprodukovatelnosti třídění.

### 8 · Typograf a grafický designér

**Pět vteřin.** Nadpis se dvěma vyváženými řádky, nepatrná loď a hluboká modř dávají stránce sebevědomí. **Cesta.** Brygada 1918 unese velké nadpisy i kurzívu, Source Serif 4 dlouhou četbu a Public Sans drobné ovládání. Na 1440 px se opakuje levý okraj kolem 100 px a protější okraj kolem 1340 px. Vlasové linky a noční pásy vracejí rytmus po hustých tabulkách. Na 1024 px se u jednotlivých SVG propadá optická velikost písma, zatímco nadpisy si ji drží. V noci je kolem kresby Dark Souls patrný světlý čtvercový opar. Barevný verdikt Srovnání je mnohem hlasitější než důkazy pod ním.
**Tři slova** ukázněné, knižní, drobné. **Návrat** ano kvůli sazbě eseje a práci s kresbou.

### 9 · Informační architekt

**Pět vteřin.** Očekávám katalog, četbu, mapu a nástroj na porovnání. **Cesta.** Ve skutečnosti jsou tu ještě tři vrstvy. První tvoří šest průřezů pod Prozkoumat, druhou pět pohledů na jeden svět, třetí metoda a zdroje převážně v patičce. Dvě různá místa nesou jméno Putování, z nichž jedno filtruje trasy konkrétního světa. Návrat přes nadřádek funguje u eseje i oblasti teorie. Slabé místo je přechod od otázky „proč tomu věřit“ do metodické vrstvy. Větší přínos než nová položka v hlavičce má odkaz přímo u výroku.
**Tři slova** síťové, vrstevnaté, soudržné. **Návrat** ano a pokaždé jinou cestou.

### 10 · Datový vizualizátor

**Pět vteřin.** Tvar ostrova a vzdálenost lákají k přesnému čtení. **Cesta.** Poloha je přibližná, pro ověření vztahu potřebuji Srovnání. Níže odděluji první dojem od toho, co lze skutečně vyvodit. **Tři slova** vynalézavé, husté, průzkumné. **Návrat** ano, především pro Hlubinu.

| Obraz | Co odečtu za deset vteřin a zda to odpovídá účelu | Kde ubrat nebo co doplnit |
|---|---|---|
| Titulní mapa, výřezy krajů a příbuzenstva | Vidím shluky a zlatou cestu. Výřez u světa dává ostrovům jména a smysl. | U výřezu zvýraznit cestu k důkazům. Přesnou vzdálenost bych neměřil. |
| Otisk Atlasu, polička a Podoba výběru | Velikost skupin je zřejmá, po filtrování vidím, které skupiny mizí. | Otisk stačí jako souhrn, drobné odkazy zdvojují katalog. Vždy uvést počet členů počítaného výběru. |
| Profil, průměr a rozpětí, kompas | Dílky čtu jako polohu, kosočtverec jako průměr. Po volbě v kompasu ihned vidím příklady. | Při jediné zadané hodnotě odlišit shodu na této hodnotě od celkové podobnosti. |
| Triáda a řádek příbuzných na světě | Tři věty drží pohromadě. U teček odečtu rozložení, konkrétní jméno až po průzkumu. | Ponechat tři pojmenované příklady a nabídnout přímý přístup k dalším jménům. |
| Mapa plaveb a křížení putování | Trasa spojuje vzdálené světy. V matici najdu opakující se zastávky. | Velká černá loď konkuruje trase. Při posunu matice držet viditelná obě právě porovnávaná jména. |
| Moře, Ostrovy a plakát | Rozpoznám kraje, pak jednotlivé světy. Plakát výborně ukazuje celek. | Vysvětlit přímo u vybraného páru, proč vzdálenost nemusí odpovídat pořadí. Plakát zbavit skrytě aktivních prvků. |
| Moc a Řád | Piktogramy seskupí světy napříč kraji, význam jednotlivého znaku vyžaduje klíč. | U výběru zopakovat význam znaku slovy. |
| Počasí, Vody, Kompas | Vnímám změnu vyhlídky, morálky nebo reality díky popisu u názvu. Přesnou hodnotu ze scenérie neodečtu. | Po výběru doplnit příslušnou souřadnici i s póly. |
| Proudy, Vraky, Tajemství a Příšery | Proud čtu jako spojení tématem, vrak jako událost, mlhu jako mezeru. Tvor láká k příběhu více světů. | Při vstupu odkazem ukázat aktivní omezení i po sbalení ovládání. Nezahušťovat mapu další legendou. |
| Plavba | Deník vysvětlí, proč se přesouvám. Sedm přístavů není 21 scén. | U výběru rozlišit délku eseje a počet scén, u pokračování zachovat místo. |
| Srovnání, kruhy, vlákna, souřadnice, čas a podpis | Nejrychleji fungují slovní stupně a společný pruh s kosočtverci. Kružnice mohou působit jako přesný průnik množin. | U trojice držet jména páru u výroku i v exportu. Délku vlákna číst spolu s důkazem. |
| Archetypy, rozpětí a matice charakteru | Odhadnu rozdíly skupin. Z průměru dvanácti světů a tří světů se ale snadno stanou stejně pevné soudy. | Zachovat počty i v detailu buňky. Omezit zmenšování popisků SVG. |
| Paměť archetypů, matice příbuznosti a síť přesahů | Pásy ukazují extrémy, barevná pole hustotu vztahu a síť směry přesahů. Jde o různé otázky. | U vybraného spojení odlišit počet světů s přesahem od podobnosti dvojic. |
| Témata, čtverečky a trojúhelník souběhů | Počty společných světů jsou rychlejší než odstín. Výpis párů pomůže po ztrátě záhlaví. | Při výběru ukázat i obě velikosti skupin. Časté téma dostane víc příležitostí k souběhu. |
| Hlubina, řez, rejstřík, hratelný úsek a naše časová osa | První graf dobře ukáže rozdíl řádů. Řez odpoví, kam až paměť sahá. Další dva obrázky mění jednotku na podíl a historické datum. | U přechodu držet viditelnou změnu měřítka. Dvojnásobná výška sloupce neznamená dvojnásobek let. |
| Galerie, stěna typů, mapa tajemství, Od viny k otázce | Obrázky pomohou vybrat typ, matice ukáže obvyklé kombinace. Prázdné pole nejprve čtu jako nemožnost. | Odlišit „v tomto souboru žádný případ“ od nemožné kombinace a zachovat hraniční případy. |
| Poetika, půlkruhy, podpisy, matrice archetypů a vlastní volba | Oblouky ukazují postup od slova k hráči. Počet značek je čitelnější než plocha mezikruží. Podpis se nejlépe čte při porovnání dvou světů. | Delší vnější oblouk nesmí budit dojem větší četnosti. U výběru ukázat jeden konkrétní nástroj, který rozhodl. |
| Mapa souřadnic, pásy, Souvislosti a profily | Distribuce v pěti přihrádkách a čtvercová mřížka fungují. V tabulce najdu jméno. | Ke shluku nabídnout společný výběr jmen. Souběh dvou hodnot v kurátorském vzorku nevysvětluje příčinu. |
| Faktografie, schémata kronik, matice Anatomie a pramenů | Časovou posloupnost a vztahy čtu snáz v tabulce než ve zmenšeném schématu. Matice propojují příklady s metodou. | U širokých tabulek umožnit posun klávesnicí. Dokončit plánovanou revizi schémat až po funkčních opravách. |

### 11 · Slabší zrak, klávesnice, 200 %

**Pět vteřin.** Nadpis zůstává čitelný, viditelnou část stránky silně ovlivní hlavička. **Cesta.** Tab, Enter na „Přeskočit na obsah“ a další Tab vedou na titulní straně do hledání, v Atlasu na odkaz na putování, u světa na drobeček Atlas. Při šířce 720 px a kořenovém písmu 32 px zůstaly tyto tři stránky v šířce okna. Větší problém je přesun přes mapy a ztráta zaměření po zavření listu. Šipka doprava na Charakteru nevybrala Kroniku. Při Shift+Tab v lupě se ocitám na RSS za překryvem.
**Tři slova** čitelné, pracné, nepředvídatelné. **Návrat** k uložené eseji ano, k prohledávání grafů zatím ne.

### 12 · Pochybovač

**Pět vteřin.** Velký slogan a pečlivá výprava zatím mohou být obal čehokoli. **Cesta.** Autor, rozlišení výkladu od kánonu, osobité kresby, konkrétní vazby a datum poslední úpravy posilují důvěru. Poznámku o AI mohu posoudit podle toho, jak snadno dohledám podklady. Důvěru oslabí vysvětlení hádanky, které neodpovídá otázce, a slib v Kontaktu, jenž nepopisuje skutečný přenos. Přesvědčil by mě příklad veřejně přiznané a opravené chyby.
**Tři slova** promyšlené, autorské, ověřitelné. **Návrat** ano, pokud při dalším čtení půjde výklad zpochybnit u konkrétního místa.

## 3. Co funguje a nesahat

- **Věta o 43 kronikách a pozvánka pro nehráče.** První nahradí vysvětlování žánru webu, druhá dovolí začít bez znalosti jediného jména.
- **Prázdný výběr v Atlasu.** Po kombinaci zatajené pravdy a nesmyslného dotazu web nabídne odstranění právě dotazu a předem řekne, že vrátí sedm světů. Tento způsob zotavení bych převzal i jinam.
- **Čtení napříč knihou.** Lupa našla „Gwyn“ i v textech, nabídla 26 výskytů a dovedla mě na `?view=chronicle#prvni-plamen`, asi 132 px pod horní okraj. Zpět a Vpřed přepnuly správný obsah i titul okna.
- **Lístek triády.** Stručná definice, zřetelná cesta k celému heslu, Esc zpět na „Co je triáda?“. To je dobrý vzor návratu i pro větší listy.
- **Kombinace kresby, jádra a slovesného odkazu ke čtení.** Dark Souls, Mass Effect, Disco Elysium, Silent Hill, Fallout i Outer Wilds zároveň působí příbuzně a každý má vlastní obraz. Udržel bych jeden systém sazby nočních kapitol.
- **Konec eseje a kroniky.** Nabízejí přirozené pokračování právě přečtené myšlenky. Rozdělení teorie a Poetiky umožňuje poslat užší celek.
- **Moře jako samostatný způsob výkladu.** Zachovat věcné podřádky, sbalený klíč i celou obrazovku uvnitř stránky. Fungovala na 1440 × 900 i 390 × 844. Plavbu bylo možné dokončit všemi 21 scénami.
- **Tisk a obrázky.** Charakter Dark Souls se v Chromiu vešel na jednu A4. Exportovaný obrázek má jasný název, kresbu, polohu v profilu i adresu. Je to dobrá pozvánka ke čtení.

## 4. Nálezy po stránkách

S = světlý, T = tmavý, oba = obě provedení. Šířky jsou v CSS px. Závažnost označuje dopad při dané situaci, pořadí oprav výše zohledňuje i četnost. Malá práce znamená hodiny, střední přibližně den, velká přestavbu. Pokud se stejná příčina opakuje v technické části, náročnost se nesčítá.

| Č. | Nález | Kde a důkaz | Proč to vadí | Návrh | Závažnost | Náročnost |
|---|---|---|---|---|---|---|
| T-101 | Nápis „Proč“ u hádanky o podpisu vysvětlí mor, nikoli nástroje vyprávění. | / · 1440 S · test 18. 12., volba Deus Ex, odpověď Pathologic | Čtenář nepozná, jak mohl dojít k odpovědi. | Pro tento druh použít konkrétní vazbu nástroje na příklad. Pokud je k dispozici jen jádro, nadepsat ho „O světě“. | střední | malá |
| T-102 | Předchozí den má aktivní šířku asi 17 px, sousední dny jsou blízko. | / · 1440 a 1024 oba · axe a test | Chybné přepnutí dne zdržuje už při první návštěvě. | Rozšířit zásah kolem znaku na nejméně 24 px, pro prst raději víc. | střední | malá |
| A-101 | Upřesnit otevře list, zaměření zůstane na spouštěči. Shift+Tab přejde na hledání za listem. | /atlas/ · 390 S · dotyk a klávesnice | List se hlásí jako modální, ovládá se pozadí. | Přesunout zaměření na Zavřít, vyřadit pozadí, po zavření vracet na původní spouštěč včetně spodní lišty. | vysoká | střední |
| A-102 | Štíhlá karta se zobrazí, ale její přepínač zmizí z adresy. | /atlas/?hrich=zatajena-pravda&karta=stihla · 1440 S · test | Odkaz, který zkopíruje hodnotitel, už ukazuje jinou variantu. | Při serializaci zachovat známý parametr experimentu. | nízká | malá |
| S-101 | „Zkopírovat odkaz“ z Kroniky odstraní pohled i kotvu. | /worlds/dark-souls/?view=chronicle · 1440 S · test argumentu schránky, kotva a dotyk z kódu | Příjemce začne na Charakteru a musí pasáž hledat znovu. | Sdílet aktuální pohled a platnou kotvu. Samostatnou akci pro celý svět pojmenovat odlišně, pokud má zůstat. | vysoká | malá |
| S-102 | Zdroje a literatura jsou v Anatomii vyprávění, v závěru Kroniky chybí přímý odkaz. | /worlds/dark-souls/?view=chronicle a ?view=analysis · 1440 S · test | Čtenář má u revize možnost nahlásit chybu dřív, než může ověřit, z čeho text vyšel. | Vedle revize odkázat přímo na zdroje dané kroniky, když existují. | střední | malá |
| S-103 | Neúspěšné kopírování se navenek chová stejně jako zrušené nativní sdílení. | /worlds/dark-souls/ · všechny, oba · kód | Při zamítnutí schránky chybí alternativa. | Při chybě kopírování ukázat označitelnou adresu. Tiché zrušení nativního dialogu ponechat. | střední | malá |
| P-101 | Štítek „Plavba“ v závěru čtyř esejí má slabý kontrast. | /putovani/bohove-jako-bremeno/ a další tři z tabulky · všechny S · axe | Drobné písmo 14 px zaniká na kresbě. | Ztmavit štítek nebo sjednotit lokální podklad, přeměřit na skutečném obrázku. | střední | malá |
| M-101 | Sbalená legenda překrývá řádek „Ostrov v pohledech“ na kartě Dark Souls. | /more-svetu/ · 1440 × 900 S · Enter na ostrově, test bodu [1150,853] | Pod legendou je obsah karty a čtenář musí posunout kartu, aby jej přečetl. | Při pravé kartě přesunout legendu vlevo nebo vyhradit společný prostor pod kartou. Zkontrolovat i tlačítka přiblížení. | střední | malá |
| M-102 | Obnovení plavby z odkazu začíná vždy první scénou. | /more-svetu/?plavba=bohove-jako-bremeno · 1440 S · test scén 1–21, kód | Ani po přistání se adresa nezmění. Nelze poslat zastávku, na níž výklad stojí. | Volitelný parametr scény se stabilním klíčem, průběžně přepisovat bez 21 položek v historii. | střední | střední |
| M-103 | Plakát se prezentuje jako jediný obrázek, uvnitř má prvky dostupné Tabem. | /more-svetu/plakat/ · všechny oba · axe | Klávesnice narazí na ovládání uvnitř nedělitelného obrázku. | V tiskové variantě vynechat aktivní potomky, případné odkazy přesunout vedle náhledu. | střední | malá |
| C-101 | Na stažené kartě trojice je velké „Sourozenci“ pod seznamem všech tří, přesto dva páry vpravo mají „Cizí“. | /compare/?w=dark-souls,elden-ring,mass-effect · 1440 S · kontrola PNG | Při zmenšení na sociální síti se snadno přiřadí verdikt celé trojici. | Přímo nad velký verdikt dát jména vybrané dvojice, nahoře ponechat všechny tři. | vysoká | malá |
| AR-101 | V hustém souhrnu archetypů jsou vedle malého písma desítky těsných aktivních cílů. | /archetypy/ · všechny oba · 76 hlášení velikosti v každé variantě, Fantasy, Horor i Metafyzické světy viz měření | Ani zvětšení jednotlivé značky nemusí stačit k výběru správného světa. | Zvětšit aktivní plochu, sloučené pozice otevřít jako výběr jmen. | střední | střední |
| TE-101 | Čtenář vidí počet společných světů, sílu páru musí posoudit proti dvěma různě velkým množinám. | /temata/ · 1440 S · test matice, úsudek | Absolutní souběh zvýhodňuje častá témata. | Ve výběru dvojice uvést oba jmenovatele a společné názvy, výpočet ponechat. | nízká | malá |
| H-101 | U části sloupců neodpovídá podle axe viditelný text přístupnému názvu. | /hlubina-casu/ · 1440 a 1024 oba · 16 případů v každé variantě | Hlasový výběr podle viditelného jména může selhat. Rozdělení textu v SVG může být falešný poplach. | Ověřit konkrétní názvy v hlasovém ovládání, jméno světa na začátek, ostatní do popisu. | střední | malá |
| G-101 | Po otevření triády Dark Souls a Esc skončí zaměření na body. Shift+Tab z panelu dosáhne podkladu. | /galerie-triad/?svet=dark-souls · 1440 S · test z odkazu světa | V dokumentu s přes 500 ovládacími prvky se ztratí místo. | Uložit původní odkaz, vrátit na něj zaměření, při přímém vstupu nabídnout nejbližší nadpis. | vysoká | střední |
| PO-101 | List Outer Wilds pustí Shift+Tab do odkazu na Zákulisí, samostatné Esc vrací na body. | /poetika-svetu/cin-a-pravidla/?svet=outer-wilds · 1440 S · test | Dalším Enter lze místo listu opustit kruh. | Sjednotit obsluhu s Galerií včetně návratu. | vysoká | střední |
| PO-102 | Jedna bublina matice zasahuje za pravý okraj o 8 px. | /poetika-svetu/ · 1024 oba · měření pravého okraje 1032,2 | Kořen dokumentu přesah ořízne. Viditelné poškození textu ověřit při konkrétním zaměření. | Poslední sloupec kotvit bublinou dovnitř. | nízká | malá |
| MS-101 | Čtverečky ve dvou grafech mají nedostatečný rozestup. Číslo v tmavém poli má 4,48 ku 1. | /map/ · všechny oba · axe, 253 cílů a jedno číslo na stav | Větší množství světů v buňce přesnost výběru zhoršuje. | Nechat barvy a agregovat vstup po hodnotách, z buňky nabídnout pojmenovaný seznam. Číslo lehce zesvětlit. | vysoká | střední |
| O-101 | Odeslání bez JS vloží e-mail a obsah zprávy do adresy Kontaktu. | /contact/ · 1440 S · test s fiktivními daty | Zpráva neodejde autorovi, ale je v URL požadavku, v historii a potenciálně v protokolech. | Do připravenosti formuláře nabídnout e-mail. Zajistit bezpečné chování i při odeslání Enterem a při selhání skriptu. | vysoká | malá |
| O-102 | „Nikomu ho nepředám“ neuvádí skutečnou cestu přes Web3Forms. | /contact/ · 1440 S · test textu, kód požadavku | Návštěvník nedostává úplný popis předání údajů. | Před odesláním uvést službu, účel a alternativní přímý e-mail. | vysoká | malá |
| O-103 | I neočekávaná odpověď HTTP 200 s textem místo potvrzení skončí úspěchem a resetem. | /contact/ · 1440 S · simulovaná odpověď | Člověk přijde o text bez dokladu o přijetí. Skutečný výskyt u služby neznám. | Vyžadovat kladné potvrzení, jinak ponechat obsah a nabídnout opakování. | střední | malá |
| O-104 | První heslo po načtení výrazně poskočí. | /teoreticke-zazemi/herni-studia/, /fikcni-svety/ a /fantastika/ pod stejným rozcestníkem · 1024 oba · test | Čtenáři se posune řádek právě ve chvíli, kdy začíná číst. | Změřit první dvě výšky titulního listu při výměně písma a přechodu na tabletovou mřížku. | střední | střední |
| O-105 | V Anatomii zůstala široká tabulka bez dosažitelné oblasti posunu. | /anatomie-herniho-lore/ · 390 oba · axe | S klávesnicí nelze spolehlivě přečíst pravou část. | Při přetečení dát obalu jméno, viditelné zaměření a tabIndex 0. | střední | malá |
| X-101 | Shift+Tab z hledání přejde na RSS v patičce. Esc odsud ponechá lupu otevřenou. | / · 1440 S · myš a klávesnice | Čtenář ovládá neviditelné odkazy pod vrstvou. | Držet kurzor uvnitř dialogu, Esc obsloužit na celé vrstvě. U vyplněného dotazu popsat první Esc jako vymazání. | vysoká | střední |
| X-102 | Poškozená kotva smaže hlavní obsah. | /worlds/dark-souls/?view=chronicle#% a /galerie-triad/#% · 1440 S · test | I neúplně zkopírovaný odkaz musí otevřít alespoň stránku. | Neplatnou kotvu ignorovat, zbytek adresy zachovat. | vysoká | malá |

**Další průchody bez samostatné závady.** Ve všech třech šířkách jsem postupně zvolil Charakter, Kroniku, Faktografii, Anatomii a Putování u šesti požadovaných světů i u Elden Ringu. Všech 105 stavů mělo obsah a pořadí pohledů odpovídalo adrese. Na 390 px končilo páté tlačítko Dark Souls přibližně na 341 px. U tří světů ve Srovnání drží tlačítka uvnitř karet, nejdelší odkazy ke kronikám se na telefonu krátí. Detail témat Bohové, Víra a Přežití zachovává stejnou cestu přes archetypy a souřadnice k příkladům. Na O atlasu funguje podpis a oddělení stanoviska autora od metodiky. Ve Vysvětlivkách fungoval přímý vstup na `#triada`. Na 404 se dá pokračovat přes Atlas, Moře i titulní stranu. Samotnou existenci dalšího vyhledávacího pole zde nepovažuji za podmínku spuštění.

## 5. Technický audit

### Prostředí a opakovatelnost

- Windows, Node 24.13.0, npm 11.8.0, Playwright 1.59.1, Chromium 147.0.7727.15, axe-core 4.14.1, Lighthouse 13.9.0. Dostupný registr npm a místní Chromium. Závislosti obnoveny přes `npm ci`. Publikovaný web nebyl předmětem měření.
- Výchozí sestavení s `HBW_SITE=https://lucrecius04.github.io`, základ `/Here-Be-Worlds`, 245 stránek za 28,57 s. Dočasný server na loopbacku pod správnou cestou komprimoval HTML, JS, CSS, JSON a SVG přes gzip. Rozměry 1440 × 900, 1024 × 768, 390 × 844. Poslední rozměr s mobilním viewportem a dotykem. Motiv přes nastavení systému, čerstvé kontexty bez uložené volby.
- Druhá izolovaná kopie měla u Markdownu v `content/` LF, základ `/` a výchozí původ herebeworlds.org. Žádné přepsání zdrojů v pracovním stromu. Sestavena také na Windows. Relativní odkazy z fonts.css vyžadovaly i v kopii oba adresáře balíčků písem. Po jejich doplnění bylo v opakované kontrole devíti tras nula chybějících místních požadavků. Obsah jsem v Playwrightu podával z této kopie podle kořenové cesty.
- Běžné načtení 42 adres a stavů × 3 šířky × 2 motivy, celkem **252 měření**, žádná zachycená výjimka stránky, chyba konzole ani odpověď 4xx/5xx. Samostatně jsem otevíral soubor `404.html`, nikoli skutečnou odpověď Pages na neplatnou adresu. Chyby při úmyslně poškozených vstupech a nedostupném úložišti uvádím zvlášť.
- **Testy v pracovním stromu 346/351**, opakované selhání v 4 ze 48 souborů. S LF původních pět selhání zmizelo. Při souběžné zátěži v kopii nedoběhl jiný test konce eseje, při opakování s `npm test -- --testTimeout=25000` prošlo **351/351**. Změnu limitu jsem neuložil do projektu.

| Č. | Nález | Soubor:řádek | Dopad | Návrh | Závažnost | Náročnost |
|---|---|---|---|---|---|---|
| K-1 | CRLF mění parsování i při úspěšném sestavení. | src/lib/trail-end.ts:218, riddles.ts:201–203, timeline-axis.ts:46–52, games-list.ts:47–56, testy trail-end.test.ts:27,50, riddles.test.ts:20, timeline-axis.test.ts:27, games-list.test.ts:42 | 0 odborných poznámek v testu, 0 souborů cover proti 37 s LF, neshoda osy i opakovaného vložení seznamu her. Celkem 1 144 proti 1 181 souborům hádanek. | Normalizovat vstup hned po načtení Markdownu včetně raw importů. Do repozitáře zvážit pravidlo pro LF v Markdownu. Stejnou malou ukázku testovat s oběma konci. | vysoká | střední |
| K-2 | Nasazení po instalaci rovnou sestaví web. | .github/workflows/deploy.yml:29–38 | Stav „sestaveno“ nic neříká o výše uvedených testech. | Před publikací spustit testy a kontrolu úplnosti výstupu. Windows přidat do kontroly změn, pokud se tu bude dál tvořit. | vysoká | malá |
| K-3 | Formulář bez method a action spoléhá na preventDefault. | src/components/contact/ContactPage.tsx:55–58,130,219 | Reprodukce bez JS dala `/contact/?name=&email=test%40example.invalid&topicChoice=fact&message=Test123`. Stejné riziko před hydratací. | V HTML ponechat přímý kontakt, aktivovat formulář až s obsluhou. Pokud má fungovat bez JS, zajistit podporovaný POST včetně potvrzení a chyb. Samotné skrytí tlačítka nestačí. | vysoká | malá |
| K-4 | Přenos třetí straně a příliš benevolentní potvrzení. | src/lib/site-config.ts:28–32, src/lib/i18n.ts:1732, src/components/contact/ContactPage.tsx:70–92 | E-mail je v datech i replyto. HTTP 200 s neplatným JSON se změnil na hlášení úspěchu. Simulované success=false naopak vyvolalo chybu. | Popsat službu, vyžadovat success === true podle ověřené smlouvy API, přidat časový limit a zachovat koncept. | vysoká | malá |
| K-5 | decodeURIComponent volaný přímo nad uživatelskou kotvou. | src/components/world/WorldPageShell.tsx:137, triads/TriadGallery.tsx:147, triads/parts.tsx:357, compare/ComparePage.tsx:1047, narration/NarrationPage.tsx:482, essay/SourcesPage.tsx:98 | Na světě a v Galerii po `#%` hlásí Chromium „URI malformed“ a main má 0 znaků. Ve Srovnání se obsah zkrátil. Další místa jsou z kódu. | Sdílené bezpečné dekódování pouze fragmentu s návratem na prázdnou kotvu. Testovat i neúplné UTF-8. | vysoká | malá |
| K-6 | Prázdné úložiště funguje, zakázané úložiště může přerušit inicializaci. | src/layouts/BaseLayout.astro:81–89, src/lib/theme-store.ts:13,22,34, src/lib/locale-store.ts:13,29 | Při simulované výjimce getteru zůstávají na světě, Atlasu i Kontaktu neaktivované části HTML. | Ošetřit přístup i zápis. Při selhání dál používat stav v paměti a systémový motiv. Kontrolovat funkci, ne jen přítomnost HTML. | vysoká | malá |
| K-7 | Záložka se čte po načtení klienta a text se dováží až poté. | src/components/world/WorldPageShell.tsx:121–142,637–692, src/lib/chronicles.ts:41–57 | Po zdržení JS o 1,6 s na požadavek je vidět Charakter, bez JS trvale. Jeden mobilní běh při přímém otevření Kroniky měl součet posunů 0,970. | Staticky generovat alespoň čtecí adresu Kroniky, pro staré odkazy zachovat překlad view i fragmentu. Do té doby přidat viditelný stav načítání a opakování při výpadku. | vysoká | velká |
| K-8 | Sdílení skládá jen origin a pathname. | src/components/world/WorldPageShell.tsx:412–425 | Ztratí se informace, kterou goView správně uložil do historie. | Jediná funkce pro adresu sdílení, povolené parametry pohledu a fragment. Test argumentu schránky i navigator.share. | vysoká | malá |
| K-9 | Modální lupa řeší klávesy ve vstupu, filtr má pouze Escape. | src/components/i18n/SiteSearch.tsx:235–251,287–309, src/components/discovery/AtlasExplorer.tsx:233–239,534–546 | Oba dialogy deklarují modalitu, zaměření uniká. | Použít společný mechanismus dialogu, inertní podklad, nastavení i návrat zaměření. Ověřit také tlačítko zavření a klik mimo. | vysoká | střední |
| K-10 | Dva podobné efekty listů zaměří panel, při úklidu pouze odpojí posluchač. | src/components/triads/TriadSheet.tsx:24–32,68, src/components/narration/NarrSheet.tsx:40–49,66 | Přímé Esc vrací na body. Ztráta polohy při procházení rozsáhlého seznamu. | Sjednotit životní cyklus panelů. U nemodálního lístku ponechat návrat přes src/scripts/concept-sheet.ts:25–33. | vysoká | střední |
| K-11 | Role tab a menu neodpovídají šipkám a zaměření. | src/components/world/WorldPageShell.tsx:520–540, src/components/world/WorldActions.tsx:54–66, src/components/discovery/ArchetypesIndex.tsx:714,781 | Na světě jsou všechny záložky samostatně dosažitelné Tabem, šipka nereaguje. Sdílet používá menuitem bez obvyklé navigace menu. U archetypů ověřit stejně. | Jediný vstup do tablistu, šipky, Home/End, vazby panelu a výběru. U Sdílet stačí rozbalovací skupina běžných tlačítek. | střední | střední |
| K-12 | Velké množství samostatných drobných ovladačů. | src/components/discovery/AtlasImprint.tsx:43–54, CoordinateMap.tsx:537–560,908–938, HomeSea.tsx:802–820, src/components/world/SimilarWorlds.tsx:155 | Problém přesnosti i počtu zastávek. Role grid sama nezajistí pohyb mezi buňkami. | Graf po skupinách, vstup šipkami, vedle něj rovnocenný seznam, odkaz přeskočit. Neodebírat jedinou přístupnou cestu. | vysoká | velká |
| K-13 | Konflikt role obrázku a potomků plakátu, neposuvná tabulka z pohledu klávesnice. | src/components/seachart/SeaPoster.tsx:98–102, src/components/essay/EssayPage.tsx:263–264 | Samostatné problémy s přístupem k tištěné mapě a k datům na telefonu. | Čistý statický výstup plakátu a dosažitelný obal široké tabulky. | střední | malá |
| K-14 | Kontrast a animace ovlivňují výsledek měření. | src/styles/essay.css:1760, map.css:1265, home-page.css:2987,3195 | Plavba 3,71 ku 1, číslo 4,48 ku 1. Nápověda při prolínání i 1,03 ku 1. | Upravit první dvě barvy a přeměřit. U nápovědy ověřit ustálený snímek a ponechat trvalý název vstupu. | střední | malá |
| K-15 | Překryvy na okraji. | src/styles/sea-chart.css:949,1066,3205, src/styles/narration.css:852–890, src/styles/home-sea.css:776–803 | Legenda je nad kartou, bublina Poetiky přesáhne okno, mapa na titulní straně má na telefonu šířku 178 %. | Počítat volný obdélník pro prvky nad mapou a měřit viditelnou část popisku. U posuvné mapy omezit pouze částečně viditelná jména. | střední | střední |
| K-16 | Při zápisu filtrů se URL sestaví z omezeného výčtu voleb. | src/components/discovery/AtlasExplorer.tsx:134–137,209–229 | `karta=stihla` se načte, ale při replaceState zmizí. | Přidat do převodu známých voleb a ověřit načtení, změnu filtru i reload. | nízká | malá |
| K-17 | Posuny v tabletové sazbě. | src/styles/sources.css:1454–1460, src/components/essay/SourcesPage.tsx:310–333, src/styles/atlas.css:74–92, src/components/discovery/AtlasExplorer.tsx:148–150,471 | Zasaženy atlas-today, toolbar a notes-section. Samotné záznamy posunu neurčují příčinu. | Porovnat načtení bez výměny písem, se zpožděním písem a bez hydratace. Teprve podle příčiny upravit metriku náhradního písma či prostor záhlaví. | střední | střední |
| K-18 | CSS mnoha stránek a zkušební režimy jsou společné všem. | src/layouts/BaseLayout.astro:3–17,44–45,197–216, src/components/discovery/HomeIntro.tsx:119–148 | Zbytečný přenos na krátkých stránkách a větší riziko přepsání stylů. Obloha má vlastní časovač i při běžné mapě. | Oddělit stránkové importy, předem stanovit vrstvy kaskády, zkoušky a časovač spouštět jen ve zvoleném režimu. | střední | střední |
| K-19 | Základ webu a jazyk jsou různé věci, řetězce cest se skládají na mnoha místech. | src/lib/base-url.ts:2–10, sitemap.ts:9–39, src/components/triads/TriadSheet.tsx:42, src/scripts/concept-sheet.ts:97–106 | Hromadné přejmenování bez mapy cest mine odkazy v panelech, dotazech nebo regulárních výrazech. | Typované generování cesty podle druhu obsahu, ID a jazyka. Oddělit základ nasazení. Připravit manifest stará → nová adresa. | vysoká | velká |
| K-20 | Jazyk HTML, OG, texty lístků a vyhledávání jsou svázány s češtinou. | src/layouts/BaseLayout.astro:50–67, src/pages/index.astro:186–194, src/scripts/concept-sheet.ts:10,69–85, src/lib/text-search-index.ts:120–145 | WebSite už deklaruje i en, zatímco čtenář nemá samostatné anglické vydání. Přepnutí stavu po načtení nepřeloží první HTML. | Jazyk odvodit z cesty, samostatný index, pojmy, metadata a kanonickou URL pro každou verzi. | střední | velká |
| K-21 | Výchozí místní nastavení míchá finální host a projektovou cestu. | astro.config.mjs:6–11, .github/workflows/deploy.yml:35–37, src/layouts/BaseLayout.astro:39–42 | Při samotném npm run build bez proměnných může vzniknout herebeworlds.org/Here-Be-Worlds/. V aktuálním workflow je host vyplněn správně. | Testovat jen dvě podporované dvojice konfigurace a ověřovat absolutní adresy po sestavení. | střední | malá |
| K-22 | Svět bez souřadnic ostrova tiše odpadne z mapy. | src/pages/more-svetu/index.astro:31,41–44,141–143 | U 44. světa může počet v katalogu a na Moři nesouhlasit, může vypadnout i celá skupina příšery. Dnes žádný takový případ. | Před vydáním kontrolovat rovnost množin ID, překryvy jmen, vraky, vazby plaveb a přegenerované karty. | střední | malá |
| K-23 | Starší ruční vazby zůstávají ve schématu vedle výpočtu. | src/schemas/world.ts:66,84, src/lib/worlds.ts:21,31–59, src/lib/compare.ts:3,373 | Autor může upravovat pole, která nemění výběr nejbližších. Existuje i mechanismus výjimek, dnes prázdný. | Označit účel každého starého pole a jeho odběratele, nepoužívaná data nepřenášet do klienta. Před odstraněním prověřit importy a skripty. | nízká | střední |
| K-24 | Denní položky používají různé okamžiky inicializace. | src/components/discovery/HomeIntro.tsx:137–148, AtlasExplorer.tsx:148–150, src/components/trails/TrailsIndex.tsx:77–80, src/lib/calendar.ts:1–5 | Na titulní straně se stahuje i obrázek první eseje, která dnešní není. Po změně dne může být kurzor nad jiným odkazem. | Předat do všech komponent stejné datum sestavení a první výběr, po hydrataci porovnat s lokálním dnem. | střední | střední |
| K-25 | Vysvětlení odpovědí se skládá z obecného jádra. | src/lib/riddles.ts:587–605,671–682 | První věta nesouvisí nutně s důkazem v zadání. | Rozlišit typy s přímým důkazem a s pouhou pozvánkou ke čtení. | střední | malá |
| K-26 | OG náhledy mají vlastní text a výpočet doby čtení. | scripts/og-images.mjs:92,573–580, src/lib/trail-pages.ts:43–57 | V obrázku Bohové jako břemeno čtu 25 minut, v rozhraní 24. Obecný obrázek má stále starší podtitul „Průvodce herním lore…“. | Sdílet výpočet i podtitul a obnovit obrázky po posledních redakcích. Ověřit, zda rozdíl vznikl stářím obrázku či výpočtem. | nízká | malá |
| K-27 | Název dne je jen datum, sedm odkazů na Poetiku má stejné jméno. | src/components/discovery/DailyMystery.tsx:172–181, ArchetypesIndex.tsx:567, deeptime/DeepTime.tsx:627–631 | Viditelné „so“ chybí v názvu „12. prosince“. „Zvýraznit v Poetice světů“ samo nerozliší archetyp. Další případy jsou uvnitř SVG. | Začít viditelným označením, doplnit datum či archetyp. U SVG před úpravou porovnat jméno s obsahem v přístupnostním stromu. | střední | malá |
| K-28 | Export trojice bere aktivní dvojici a všechny obsazené pozice. | src/components/compare/ComparePage.tsx:1037–1054,1097–1125, src/lib/compare.ts:11 | Vizuální hierarchie na PNG nesděluje, kterou dvojici právě hodnotí. | Vložit jména aktivního páru přímo do hlavního nadpisu exportu, otestovat všechny tři volby i v miniatuře. | střední | malá |
| K-29 | Plavba zapisuje slug, při čtení vždy znovu startuje. | src/components/seachart/SeaChart.tsx:1463–1471,1778,2374–2379,2744–2754 | Nelze obnovit scénu. Šipky v mapě současně slouží posunu. | Vázat klávesy deníku jen na jeho oblast, Esc obsluhovat od nejvyšší vrstvy. Pro návrat použít ověřený identifikátor scény. | střední | střední |

U zkrácených cest v jednom poli platí adresář prvního souboru, u cest s názvem vedlejší složky komponent vycházím ze `src/components/`.

### Měření přístupnosti a přenosu podle adres

Axe běžel nad dokumentem po načtení, včetně společné hlavičky a patičky. Sada pravidel `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. V **102 z 252** stavů našel alespoň jeden problém. Nula v ostatních stavech nevylučuje chyby při interakci. V každém páru je vlevo světlý a vpravo tmavý motiv. Pomlčka znamená žádné automatické hlášení. Číslo je počet označených uzlů v daném běhu, nikoli počet nezávislých vad.

| Znak | Pravidlo | Stavů | Uzlů včetně opakování |
|---|---|---:|---:|
| C | target-size, velikost a odstup cíle | 76 | 3 796 |
| J | label-content-name-mismatch, viditelný text a jméno | 18 | 156 |
| B | color-contrast, kontrast písma | 22 | 22 |
| V | nested-interactive, aktivní potomci | 6 | 6 |
| P | scrollable-region-focusable, ovládání posuvu | 2 | 2 |

Poslední sloupec uvádí **HTML · JS · CSS · písma · vše** v KiB pro 1440 S. Získáno z encodedBodySize navigace a dokončených zdrojů přibližně 600 ms po load, bez posunu stránky, zaokrouhleno. Celkem zahrnuje i další přenosy včetně obrázků a JSON. Inline skripty a data komponent patří do HTML. Opožděné a líně načítané zdroje, obsah otevřený až interakcí a hlavičky nejsou plně zahrnuty. Jde o jeden místní snímek první návštěvy. Proto se součet může lišit od mobilního Lighthouse.

| Adresa | 1440 S / T | 1024 S / T | 390 S / T | KiB ve výše uvedeném pořadí |
|---|---|---|---|---:|
| / | J8 C1 / J8 C1 | B1 J8 C1 / B1 J8 C1 | B1 J8 / B1 J8 | 91 · 173 · 66 · 659 · 3218 |
| /atlas/ | C43 / C43 | – / – | – / – | 89 · 182 · 71 · 637 · 1911 |
| /putovani/ | – / – | – / – | – / – | 62 · 156 · 68 · 638 · 5164 |
| /more-svetu/ | – / – | – / – | – / – | 220 · 224 · 79 · 532 · 1055 |
| /more-svetu/plakat/ | V1 / V1 | V1 / V1 | V1 / V1 | 138 · 143 · 79 · 532 · 892 |
| /compare/ | – / – | – / – | – / – | 103 · 187 · 62 · 608 · 961 |
| /compare/?w=dark-souls,elden-ring | – / – | – / – | – / – | 103 · 187 · 62 · 623 · 1022 |
| /compare/?w=dark-souls,elden-ring,mass-effect | – / – | – / – | – / – | 103 · 187 · 62 · 623 · 1076 |
| /archetypy/ | J7 C76 / J7 C76 | J7 C76 / J7 C76 | C76 / C76 | 50 · 158 · 76 · 645 · 929 |
| /chapters/fantasy/ | C47 / C47 | C47 / C47 | C20 / C20 | 58 · 186 · 77 · 673 · 1422 |
| /chapters/horror/ | C24 / C24 | C24 / C24 | C20 / C20 | 41 · 186 · 77 · 660 · 1674 |
| /chapters/metaphysical/ | C32 / C32 | C32 / C32 | C28 / C28 | 48 · 186 · 77 · 673 · 1520 |
| /temata/ | – / – | – / – | – / – | 41 · 172 · 72 · 636 · 920 |
| /temata/bohove/ | – / – | – / – | – / – | 40 · 167 · 72 · 674 · 2886 |
| /temata/vira/ | – / – | – / – | – / – | 41 · 167 · 72 · 674 · 2018 |
| /temata/preziti/ | – / – | – / – | – / – | 36 · 167 · 72 · 674 · 2299 |
| /hlubina-casu/ | J16 / J16 | J16 / J16 | – / – | 96 · 174 · 68 · 636 · 974 |
| /galerie-triad/ | – / – | – / – | – / – | 67 · 163 · 70 · 637 · 4999 |
| /poetika-svetu/ | J4 C67 / J4 C67 | J4 C67 / J4 C67 | C4 / C4 | 80 · 160 · 75 · 623 · 2134 |
| /poetika-svetu/cin-a-pravidla/ | – / – | – / – | – / – | 67 · 160 · 75 · 623 · 1511 |
| /poetika-svetu/hrac/ | – / – | – / – | – / – | 62 · 160 · 75 · 623 · 1251 |
| /poetika-svetu/prostor-a-stopy/ | – / – | – / – | – / – | 70 · 160 · 75 · 623 · 1141 |
| /map/ | B1 C253 / B1 C253 | B1 C253 / B1 C253 | B1 C253 / B1 C253 | 116 · 155 · 62 · 623 · 957 |
| /about/ | – / – | – / – | – / – | 31 · 150 · 78 · 645 · 904 |
| /notes/ | – / – | – / – | – / – | 48 · 168 · 66 · 637 · 919 |
| /anatomie-herniho-lore/ | – / – | – / – | P1 / P1 | 67 · 205 · 68 · 581 · 1207 |
| /teoreticke-zazemi/ | – / – | – / – | – / – | 55 · 195 · 76 · 610 · 936 |
| /teoreticke-zazemi/herni-studia/ | – / – | – / – | – / – | 51 · 195 · 76 · 623 · 3174 |
| /teoreticke-zazemi/fikcni-svety/ | – / – | – / – | – / – | 46 · 195 · 76 · 623 · 3708 |
| /teoreticke-zazemi/fantastika/ | – / – | – / – | – / – | 45 · 195 · 76 · 623 · 2722 |
| /contact/ | – / – | – / – | – / – | 24 · 144 · 64 · 576 · 808 |
| /404.html | – / – | – / – | – / – | 18 · 141 · 62 · 567 · 788 |
| /worlds/dark-souls/ | – / – | C28 / C28 | C32 / C32 | 43 · 261 · 62 · 623 · 2045 |
| /worlds/mass-effect/ | C2 / C2 | C36 / C36 | C38 / C38 | 44 · 261 · 62 · 636 · 1979 |
| /worlds/disco-elysium/ | C3 / C3 | C35 / C35 | C46 / C46 | 44 · 261 · 62 · 636 · 2661 |
| /worlds/silent-hill/ | C2 / C2 | C29 / C29 | C52 / C52 | 44 · 261 · 62 · 636 · 2122 |
| /worlds/fallout/ | C3 / C3 | C29 / C29 | C50 / C50 | 44 · 261 · 62 · 623 · 2344 |
| /worlds/outer-wilds/ | C2 / C2 | C35 / C35 | C32 / C32 | 43 · 261 · 62 · 650 · 1948 |
| /putovani/bohove-jako-bremeno/ | B1 / – | B1 / – | B1 / – | 73 · 205 · 68 · 623 · 1504 |
| /putovani/hra-vi-ze-ji-hrajes/ | B1 / – | B1 / – | B1 / – | 71 · 205 · 68 · 623 · 1782 |
| /putovani/smich-nad-propasti/ | B1 / – | B1 / – | B1 / – | 78 · 205 · 68 · 623 · 1500 |
| /putovani/kopie-bez-originalu/ | B1 / – | B1 / – | B1 / – | 75 · 205 · 68 · 623 · 1448 |

**Ruční kontrola.** Na titulní straně bylo při 1440 px 220 viditelných prvků dosažitelných Tabem, v Atlasu 642, v Putování 453, v Galerii 532, na Mapě 399 a u Dark Souls 160. Jde o odhad ze skutečného DOM podle viditelnosti, disabled a tabIndex, nikoli záznam každého stisku. Pořadí jsem ověřil stisky ve vybraných úsecích. Před prvním vstupem Atlasu bylo na desktopu 67 takových prvků, na telefonu 20. Na Mapě tvoří prvních pět pásů samo o sobě 215 tlačítek. Axe zachytil také skupiny mimo pásy, proto jeho počet není počet světů krát pět. Před plošnou opravou rozlišit opravdu samostatné cíle a případy, kdy je dostupná rovnocenná větší cesta.

**Zvětšení a pohyb.** Zvlášť jsem zúžil okno na 720 × 450 jako přibližný ekvivalent dvojnásobného zvětšení 1440 × 900 a poté nastavil kořenové písmo na 200 % (32 px). Vstupy a zvýraznění zaměřeného prvku byly čitelné. V Atlasu zůstává řada položek mimo okamžitý výřez v posuvných lištách. Nejde o nativní nastavení zoomu ani systémové zvětšení Samsungu. S reduced motion se titulní mapa ukázala bez dlouhého nástupu a při kontrole neběžela nekonečná animace. Přepínač na Kontaktu i 404 ukazoval jako viditelnou vždy nevybranou cílovou volbu. U skrytého tlačítka je pressed=true pro právě aktivní motiv, což je očekávané.

### Rychlost a stabilita

Lighthouse ve výchozím mobilním nastavení, samostatné Chromium bez okna, jedna simulovaná navigace na adresu. Skóre jsou ze sta. TBT je součet blokujících částí dlouhých úloh, CLS je bez jednotky. SEO je ovlivněno záměrným zákazem indexace. Není to odhad pozice ve vyhledávači.

| Stránka | Výkon | Přístupnost | Doporučené postupy | SEO | FCP s | LCP s | TBT ms | CLS | Přenos KiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Titulní | 91 | 100 | 100 | 60 | 1,66 | 1,66 | 219 | 0,124 | 1 667 |
| Atlas | 98 | 100 | 100 | 60 | 1,81 | 1,81 | 103 | 0,003 | 1 047 |
| Moře | 90 | 100 | 100 | 60 | 2,41 | 2,41 | 255 | 0,047 | 1 068 |
| Dark Souls | 91 | 97 | 100 | 60 | 1,36 | 3,46 | 44 | 0,001 | 1 235 |
| Mapa souřadnic | 99 | 93 | 100 | 60 | 1,66 | 1,66 | 7 | 0,031 | 969 |

Druhé měření přes PerformanceObserver na místním serveru bez simulace sítě či CPU. Tři navigace s vyprázdněním síťové cache, stejná karta v rámci trojice, okno do přibližně sekundy po load. Zde uvádím součet posunů bez nedávného vstupu v krátkém okně, nikoli dlouhodobý CLS uživatelů. Místní nízké LCP nelze přenášet na skutečné připojení. Některé kontroly běžely souběžně na stejném PC.

| Stránka | LCP v ms, medián | Posuny, tři běhy | Počet úloh nad 50 ms po bězích | Nejdelší ms |
|---|---:|---|---|---:|
| / 1440 | 136 | 0 / 0 / 0 | 1 / 0 / 0 | 73 |
| Atlas 1440 | 164 | 0 / 0 / 0 | 1 / 1 / 0 | 106 |
| Moře 1440 | 128 | 0,004 / 0,002 / 0,004 | 2 / 1 / 1 | 65 |
| Dark Souls 1440 | 92 | 0,001 / 0,001 / 0,001 | 1 / 0 / 0 | 90 |
| Mapa 1440 | 112 | 0 / 0 / 0,001 | 1 / 0 / 0 | 84 |
| Atlas 1024 | 160 | 0,398 / 0 / 0,398 | 1 / 1 / 1 | 110 |
| Herní studia 1024 | 68 | 0,327 / 0,301 / 0,326 | 1 / 0 / 0 | 59 |
| / 390 | 108 | 0 / 0,015 / 0,013 | 1 / 0 / 0 | 70 |
| Dark Souls přímo na Kroniku 390 | 88 | 0 / 0,970 / 0,001 | 1 / 0 / 0 | 87 |

**Co optimalizovat jako první.** Největší potíž pro čtenáře není výsledek načtení krátké hlavičky. Mapa na první snímek teprve vzniká, při přímém vstupu do Kroniky se může nejprve zobrazit úplně jiný obsah. Samostatně měřit čas do viditelných ostrovů, první použitelné volby a cílového odstavce. Při střídání všech deseti pohledů Moře se změnila adresa i ovládání bez zaznamenané výjimky. Při prohlídce se na desktopu dalo plynule pokračovat, při prvním načtení jsem zachytil i prázdný rám. Plynulost během přiblížení na fyzickém S22 z toho neodvozuji.

- Na titulní straně se sešlo 112 záznamů včetně navigace a 14 fontů. Samotné čtyři soubory Source Serif 4 pro latinku a rozšířenou latinku v normálním a kurzivním řezu zabraly asi 453 KiB. Nejdřív změřit přínos jiného sestavení fontů se zachováním českých znaků. Nedoporučuji odstraňovat typografickou hierarchii. Zdroj `src/styles/fonts.css:4–22` a přednačtení `src/layouts/BaseLayout.astro:75–77`.
- Obrázky jsou větší příležitost. Titulní stránka stáhla i první kresbu Bohů (334 570 B) před dnešním Prokletým dědictvím (224 568 B). Rejstřík Putování i Galerie dosáhly přibližně 5 MiB. Zkontrolovat skutečné rozměry náhledů, varianty pro různé šířky a nepouštět do prvního přenosu nevybraný denní obrázek. Viz K-24, `src/components/trails/TrailsIndex.tsx:209–212`, `src/components/triads/parts.tsx:146–154`.
- V `src/styles/` je 1 307 896 B CSS v souborech přímo v adresáři. Největší jsou sea-chart 145 760, narration 106 219, world-card 105 761, home-page 102 497 a compare 83 302 B. Společný výstup BaseLayout měl 63 943 B gzip. Pořadí importů je písmo, tokeny, typografie, layout, karta, kronika, home, home-page, chapter, compare, map, links, print. Poslední dva importy v layoutu nezaručují poslední pozici vůči všem stránkovým stylům. Při dělení zachovat prioritu odkazů a tisku a ověřit tisk po sestavení.
- Pokrytí CSS v Chromiu při prvním zobrazení Kontaktu našlo použité rozsahy 18 340 z 378 472 znaků, Atlasu 39 769 ze 417 528, Moře 32 761 ze 465 166 a Dark Souls 55 990 ze 373 621. To je důvod oddělit styly. Samo o sobě to neopravňuje smazat pravidla pro ostatní rozměry, tisk či interakce. Kandidáty k oddělení jsou i experimentální `?obloha` a `?obrazky=rytina`, nikoli schválená štíhlá karta. Bez měření všech režimů neoznačuji skryté styly za mrtvé.

### Statické HTML, indexace a sdílení

| Vstup bez skriptu | Co skutečně zůstalo | Doporučená hranice statického obsahu |
|---|---|---|
| / | Nadpis, cesty do Atlasu, Putování a Moře, první náhradní esej. Ostrovy scházejí. | Při sestavení vybrat denní obsah a vložit jednu lehkou mapovou vrstvu s odkazem. |
| /atlas/ | Katalog s 635 odkazy v main, bez živého filtrování. | Zachovat seznam. Při výpadku nabídnout cestu k archetypům a přiznat neaktivní filtry. |
| /putovani/ | V rejstříku správně Prokleté dědictví a odkazy, na rozdíl od úvodu. | Použít stejný výběr na obou místech. |
| /more-svetu/ | Úvod, část textu a odkazy, ovládání nemění mapu. | Nabídnout přímý odkaz na statický plakát nebo zmenšený obraz a jmenný seznam. |
| /compare/?w=dark-souls,elden-ring | Výchozí výběr bez výsledku dvojice. | Nevyrábět všechny trojice. Zachovat serverové náměty a vysvětlit potřebu skriptu pro vlastní volbu. |
| /worlds/dark-souls/?view=chronicle | Charakter světa, bez požadovaného příběhu. | Vlastní statická čtecí cesta pro obsah, který má jít citovat a indexovat. |
| /poetika-svetu/ | Text rozcestníku a odkazy jsou dostupné, interaktivní výběr vyžaduje klienta. | Zachovat statické cesty do kruhů. |
| /contact/ | Aktivní formulář s rizikem GET. | Viz O-101. |

**Kontrola výstupu.** Sitemap má na obou základech 123 jedinečných URL. Součet odpovídá 16 hlavním stránkám, 43 světům, 7 archetypům, 20 tématům, 22 esejím, 6 kruhům a 9 oblastem. U všech 123 jsem našel jedinečný titulek i popis, shodu og:url s položkou a existující soubor og:image. V první statické kontrole 17 923 lokálních atributů href a src začínajících lomítkem pod projektovou cestou a 18 147 v kopii na kořeni nechyběl cíl po odstranění parametrů a fragmentu. To nekontroluje každou kotvu, CSS url() ani adresy vytvořené interakcí. Na kořeni následoval test /, Atlasu, Moře, Srovnání dvojice, Prvního plamene, Bohů, Galerie, hesla Triáda a Kontaktu. Hledání Gwyn odkazovalo na správnou kořenovou cestu.

**Dnešní skrytí.** Na stránkách ze sitemap je noindex, nofollow. Kanonické odkazy jsou při skrytí záměrně vynechané, robots.txt vrací Disallow pro celý web. Soubor pod projektovou cestou není pravidlem pro kořen github.io. Ani zákaz indexace nechrání veřejně známou adresu před návštěvou. Vzorky zůstávají náhledy s vlastním noindex. Na webu je v kontrolovaných HTML jediný blok JSON-LD, WebSite na titulní straně. Před překladem uvádět pouze skutečně dostupné jazyky. U eseje lze po ustálení adres doplnit Article s autorem a skutečnou revizí, u hierarchických detailů BreadcrumbList. Zdroj `src/layouts/BaseLayout.astro:50–73`, `src/pages/robots.txt.ts:8–12`, `src/pages/worlds/[slug].astro:178–180`.

**Obrázky.** Obecný site.jpg se používá 29krát včetně titulní strany, Atlasu a 20 témat. Poetika sdílí jeden obrázek sedmkrát, teorie desetkrát. Obecný obraz již má mapu, esej Bohové kresbu i trasu, OG Dark Souls zůstal typografický. Stažená karta světa je jiná a obsahuje kresbu. Vizuálně jsem kontroloval i exporty PNG Dark Souls a tří světů, oba široké 2400 px, 1 125 319 a 2 820 482 B. Na A4 vyšel Charakter na jednu stranu a trojice na šest. Počet stran sám o sobě nedokládá sazbu každého zlomu. Dynamickou OG kartu každého srovnání bych nyní nepožadoval.

### Data, údržba, jazyk a soukromí

- **Katalog.** Z 50 záznamů je 43 zveřejněných a 7 draftů vzorek-*. V aktuálních datech není sedm naplánovaných premiér, jak by šlo vyčíst ze starší mapy webu. upcoming.next je prázdný. Publikovaná ID i čísla jsou jedinečná. Každý chronicleSlug má Markdown a žádná kronika navíc nezůstala.
- **Vazby.** Množina 43 ID přesně odpovídá worlds v sea-chart, deep-time, sea-wrecks, timeline-rows a triad-types i assignments v narrative-tools. Bez chybějících či osiřelých ID v těchto šesti sadách. V 212 přiřazeních témat, 69 příslušnostech k archetypu včetně 26 přesahů, 215 souřadnicích a 95 starších přiřazeních narration jsem nenašel neznámou ani zcela nevyužitou hodnotu příslušného číselníku. Všech 215 hodnot je v rozsahu a má český komentář. Anglické komentáře čekají na překlad.
- **Výjimky.** games.json má po odečtení poznámky 26 doplnění pro kroniky bez vlastní tabulky. Zbylých 17 nepovažuji za díry. Odkazy legend na světy jsou platné. Všech 129 ručních odkazů příbuzných odpovídá pořadí v header.relatedWorldSlugs a míří na známá ID. Pořadí pro čtenáře vzniká samostatně výpočtem. kinship-overrides.pairs je prázdné. Úplnost jednotlivých textových vazeb dále pokrývají projektové testy, u plaveb a vraků se opírám také o ně. Neověřoval jsem kánon ani správnost přiřazení témat.
- **44. svět.** Kontrolovat katalog a publikaci ke stejnému pražskému dni, členství putování, pozici a kolize ostrova, typy triády, nástroje, časovou osu, vyhledávací index, obrázky, sitemap i RSS. V `src/lib/calendar.test.ts:25–29` je zkoušen cyklus 43. Přidat 44, malý soubor a přechod přes den vydání. Přepočet poloh může zneplatnit slovní popisy plaveb. Hranice příbuznosti nepřepočítávat automaticky s počtem světů.
- **Cesty a jazyky.** Prosté hledání worlds/, compare/ a /notes/ v komponentách a knihovnách vrátilo 169 řádků v 59 souborech včetně možných shod v komentářích a testech. Převést nejprve generátory odkazů, potom vyrobit staré statické přesměrovací stránky zachovávající search i hash, teprve pak přepnout navigaci. U `/chapters/fantasy/` ověřit soužití s rozcestníkem `/archetypy/`. Nechat interní ID stabilní. Lokalizovat také slugy esejí, kotvy, skloňování počtů, PDF a PNG, texty SVG, metadata, vyhledávací rejstříky a odkazy z lístků. Česká pravidla pro odvozování slovních kmenů nepoužívat pro angličtinu. Stav uloženého jazyka nesmí přepsat jazyk otevřeného odkazu. Pro dvojice hotových stránek doplnit vzájemné hreflang, vlastní canonical a odpovídající lang. U nepřeloženého obsahu zachovat jasně označenou cestu k českému originálu.
- **Soukromí.** Písma jsou místní. GoatCounter i Buttondown jsou prázdné v `src/lib/site-config.ts:12–13`. Aktivní je externí odeslání Kontaktu. Záměrně veřejný klíč nepovažuji za uniklé heslo. Kontrolovat zneužití formuláře včetně stávajícího botchecku, nepřidávat do analytiky obsah polí ani úplné dotazy. Na klientovi zůstávají volby motivu a jazyka, nedávná četba a srovnání, hádanky, stav Moře a experimentální obrázky, v relaci úvod mapy a nápověda. Čtenář na sdíleném zařízení může podle historie či výběru poznat předchozí návštěvu. Na nové doméně se tato místní paměť sama nepřenese. Filtry a hledání mohou být součástí sdílené URL. Před zapnutím volitelných služeb znovu zkontrolovat přenosy a popis nakládání s daty.

## 6. Ověření předchozího auditu Fable

V tabulce je všech **42** položek označených jako otevřené nebo neověřené a navíc dvě dříve uzavřené položky s reprodukovaným částečným přesahem. „Ano“ znamená, že jev nebo dosud nerealizovaný návrh trvá. Neznamená automaticky doporučení jej opravit. U přístupných jmen odlišuji dekorativní duplicitu od zastávky klávesnice.

| Č. | Trvá? | Poznámka |
|---|---|---|
| T-2 | ano | Bez JS zůstaly pod hledáním jen část kresby a odkaz na Moře, na prvním snímku s JS jsem zastihl skoro prázdnou plochu. |
| T-3 | ano | V HTML titulní strany bylo „Bohové jako břemeno“, po načtení „Prokleté dědictví“, které už bylo přímo v HTML rejstříku Putování. |
| T-4 | ano | Na 1440 px má mapa 52 viditelných odkazů, z toho 51 v pořadí Tab, a přeskočení na obsah míří před ni. |
| T-5 | ano | Nadpis „Jak je atlas postavený“ začíná na y 5 862 při výšce 900 a 7 019 při výšce 844, tedy na sedmé a deváté obrazovce. |
| T-8 | částečně | Při 390 px a omezeném pohybu je „Science fiction“ mezi x 359 a 442 a je vidět jen „Sci… / Fic…“, vodorovným posunem lze jméno dočíst. |
| A-3 | ano | Otisk má nyní 43 drobných odkazů, jméno zvýrazněného odkazu neříká „Svět dne“ a před hledáním jsem napočítal 67 dosažitelných prvků. |
| A-6 | ano | První kurzívní otázka po kliknutí nastavila hrich=zatajena-pravda se sedmi výsledky uvnitř katalogu. |
| A-7 | ano | Na liště zůstávají Sci-fi, Historie a Metafyzika, plné názvy jsou v pásech skupin. |
| A-8 | částečně | Při 1440 px byl posun téměř nulový, na 1024 opakovaně kolem 0,40 s atlas-today mezi zasaženými prvky. |
| S-3 | ano | Bez JS i při čekání na zpožděné skripty ukáže view=chronicle nejprve Charakter. |
| S-6 | ano | Na Dark Souls zůstávají Kronika Popela, Kronika a Příběh světa Dark Souls, jejich role však po otevření dávají smysl. |
| S-7 | ano | Štítek „Temná fantasy · přesah: kosmický mýtus“ nemá vysvětlení přímo u slova přesah. |
| S-8 | ano | ArrowRight nezměnila zaměření ani výběr a tlačítkům chybí vazba aria-controls na panel. |
| S-11 | ano | Na Dark Souls má řada kin-row přesně 42 odkazů na srovnání. |
| P-1 | částečně | „Vydat se na putování“ má vedle sebe čas eseje a „Proplout po Moři světů“ znak lodi, formát scén se dozvím až po vstupu. |
| P-2 | částečně | Úvod čtyř esejí ukazuje otázku, světy i čas, výslovný princip putování je až v rejstříku pod odkazem „Putování atlasem“. |
| P-3 | částečně | 23 obrazových odkazů zůstává bez vlastního jména, ale jsou skryté před čtečkou a vynechané Tabem, vedle nich jsem našel dosažitelné pojmenované cíle. |
| P-4 | ano | Vpravo dole pod trasami je na desktopu nápadná černá loď, samotný prvek SVG má při 1440 šířku asi 304 px včetně volného prostoru. |
| M-4 | částečně | V prvním výřezu na 390 px zasahovalo sedm jmen ostrovů přes boční okraj včetně Mass Effect a Warcraft, mapa je posuvná a nápověda už je čitelnější. |
| M-5 | ano | V plavbě otevřené URL zůstala po pravé šipce scéna 1/21 a po Esc parametr plavba, tlačítka deníku dovedla plavbu do konce. |
| M-6 | ano | Nabídka uvádí sedm ostrovů a esej na 24 minut, během plavby je 21 scén bez samostatného časového odhadu. |
| M-7 | ano | Po Enter na Dark Souls mají utlumené ostrovy ve světlém režimu opacity 0,28 a jejich jména vizuálně ustupují až na hranici čitelnosti. |
| C-3 | ano | U dvojice je patrný tyrkysovo-purpurový přechod a u trojice přibývá zelená, barevné propojení se opakuje u vláken. |
| C-4 | ano | Odstíny pozic v compare.ts:11 snadno připomenou barvy Science fiction a Metafyzických světů z chapters.json:21,93, byť se přesně neshodují. |
| AR-1 | částečně | Pět hustých vizualizací zůstává, nejmenší přepočtené popisky SVG vyšly přibližně 12, 8 a 10 px při 1440, 1024 a 390. |
| AR-3 | částečně | Fantasy má pod „třetí ze sedmi“ nápovědu o blízkosti světů uvnitř, směr pořadí lze odvodit, není vysloven. |
| TE-1 | částečně | Čtverečky jsou bez viditelných jmen, ale mají data-name a role img s aria-label, trvalé přečtení jména dotykem zůstává slabé. |
| H-2 | částečně | Po posunu dolů na 390 px zajela 55px hlavička nad obrazovku a zůstal pás vysoký 90 px, dohromady zaberou 17 % pouze při současném zobrazení. |
| G-2 | ano | „Lék horší než nemoc“ na 390 px zabral 83,6 px při výšce řádku 20,9 px, tedy čtyři řádky. |
| G-3 | ne | V aktuálním hlavním obsahu Galerie jsem na 1440 nenašel viditelný odkaz bez textu i aria-label a axe už link-name nehlásí. |
| PO-3 | ano | Na stránce kruhu je „Zvýraznit režim“, zatímco legenda vysvětluje jednotlivé hodnoty bez samostatného hesla Režim. |
| MS-2 | ne | Původních 0,39 jsem nezopakoval, ve třech desktopových bězích nejvýše 0,001 a v mobilním Lighthouse 0,031. |
| MS-3 | částečně | Pásy mají 215 samostatných cm-dot a axe napříč grafy označil 253 malých cílů, přes 300 samostatných čtverečků jsem nepotvrdil. |
| O-4 | částečně | Anatomie má 22 839 / 900 a 31 596 / 844 px, tedy 25,4 a 37,4 obrazovky, ale 43 nepojmenovaných odkazů se nepotvrdilo. |
| O-6 | ano | 404 stále odkazuje na lupu v hlavičce a nemá vlastní vstup do hledání. |
| O-8 | ano | „Kraje na Moři světů“ je v O atlasu samostatný odkaz s vypočteným Public Sans a obyčejnou linkou. |
| X-4 | ano | Archetypy i souřadnice se opakují v katalogu, portrétech a souhrnech, ale slouží odlišnému výběru, čtení a srovnání. |
| X-5 | částečně | Dlouhé řady zastávek trvají, ale axe nenašel link-name a například u Bohů má všech 19 skrytých obrazových odkazů pojmenovaný protějšek. |
| X-9 | částečně | Přepis dne a záložky trvá, výrazné posuny jsem našel zejména na tabletu v Atlasu a oblastech teorie, ve Vysvětlivkách nejvýš 0,003. |
| X-10 | částečně | Obecný obrázek má už mapu a esej kresbu, ale stejný site.jpg používá 29 adres a OG Dark Souls zůstává typografický. |
| X-12 | částečně | Na tmavém Dark Souls je patrné světlé pole kolem kresby, viditelné tlačítko motivu na Kontaktu i 404 ale odpovídalo dostupné volbě. |
| N-3 | ano | Studio, roky, profil, vyhlídka a nálada jsou na různých místech, samostatné věcné shrnutí pro nehráče jsem nenašel. |
| N-7 | ano | Po první volbě kompas ukázal Hades a další jména, vlastní pozici čtenáře na Moři jsem nedostal. |
| N-8 | ano | U denní kapitoly není samostatná dvojice dne, inspirace pro porovnání zůstává na prázdném Srovnání. |

## 7. Možnosti rozvoje po opravách

| Nápad | Co získá čtenář | Riziko a omezení | Náročnost |
|---|---|---|---|
| Odkaz na jednotlivý důkaz ve Srovnání | Do diskuse pošlu přesně vlákno, kde se názory rozcházejí. | Kotvy musí vydržet změnu pořadí a další jazyk. Začít šesti stabilními ID. | střední |
| Jeden komentovaný hraniční případ v každé metodické skupině | Na konkrétní dvojici pochopím, proč svět patří sem a co by změnilo výklad. | Příliš mnoho výjimek zastře systém. Ukázat vždy jen jednu. | střední |
| Při přechodu z grafu do jiného pohledu přenést výběr | Čtenář, který v Hlubině objevil dva extrémy, je rovnou porovná bez opisování. | Skrytý přetrvávající filtr mate. Přenášet jen po výslovné volbě a zobrazit ji v cíli. | střední |
| Čtenářská otázka pro krátkou návštěvu | Z jediné pozoruhodnosti v datech vznikne odkaz na již nastavený graf a konkrétní řádek. | Denní redakce je nákladná. Zkusit tři ručně vybrané otázky bez rotace. | malá |
| Odkaz na pasáž v hlášení chyby | Při opravě bude jasné, ke které verzi a kapitole se zpráva vztahuje. | Nepřenášet celé dotazy ani historii. Čtenář musí vidět, co odesílá. | malá |
| Příklady delších a kratších překladů v kontrole vzhledu | Ještě před překladem lze odhalit úzké buňky, chybějící znaky a přetékání exportů. | Umělé texty neověří skutečnou anglickou sazbu. Doplnit dvě celé zkušební stránky. | střední |

## 8. Co bych změnil, kdyby to byl můj web

1. **Dal bych každé kronice vlastní veřejnou čtecí adresu.** Kdyby měla přežít jediná část atlasu, byla by to knihovna textů citovatelných po kapitolách. Vzhled pěti záložek může zůstat. Uvnitř by čtenář přecházel mezi staticky dostupnými dokumenty. Cena je větší počet stránek a důslednější práce s návratem.
2. **Ukázal bych jednu poctivou neshodu s vlastním tříděním.** Na stránce metody bych předvedl dvě obhajitelná čtení téhož světa, výběr autora a jeho důsledek ve Srovnání. Tak se z čísel a kategorií stane otevřený argument a příbuznost může dál zůstat slovní.
3. **Zkusil bych vydání pro nehráče na jediné trase.** Vybral bych jednu esej a nechal někoho bez znalosti her dojít od její otázky k poslednímu odstavci. Při prvním zastavení bych nabídl právě tolik informací o hře, aby výklad pokračoval. Do všech 43 světů bych novou vrstvu rozšířil až podle výsledku.
4. **Dal bych čtenáři možnost projít týž výběr napříč mapami.** Začal bych vazbou Hlubina → Srovnání → Moře pro dvě jména. Úspěch bych měřil tím, zda člověk po návratu ví, proč je vybral. Nevytvářel bych další hlavní stránku ani povinný účet.

## 9. Před spuštěním v tomto pořadí

1. Uzavřít Kontakt včetně odeslání před načtením skriptů, návratu při chybě a pravdivé informace o službě. Se souhlasem vlastníka pak samostatně ověřit doručení do jeho schránky.
2. Sjednotit LF/CRLF a zařadit testy do publikace. Ověřit shodu počtů mezi lokálním a nasazovaným sestavením. Uzavřít revizi přiřazení témat před posledním přepočtem vztahů.
3. Ustálit české cesty, staré přesměrování, kotvy a adresy jazykových verzí. Opravit sdílení, neplatné fragmenty a chování při nedostupném úložišti. Ponechat skrytí i během překladu.
4. Opravit dialogy, záložky, hlavní skupiny malých cílů a tabletové posuny. Zopakovat klávesnici, kontrast, přiblížení, fyzický telefon a čtečku. Projít českou i anglickou cestu z hledání do kapitoly.
5. Po posledních změnách dat a plánovaném přepočtu Moře prověřit geografické věty a obnovit OG karty včetně esejí. Otestovat výstup s finálním hostem ještě bez zveřejnění. Zkontrolovat obrázky, odkazy ze starých zpráv, RSS, sitemap, noindex náhledů a vlastní 404.
6. V okamžiku spuštění nastavit v Pages Custom domain na herebeworlds.org, ve workflow `HBW_BASE=/` a `HBW_SITE=https://herebeworlds.org`, přepnout `SITE_HIDDEN=false` a nasadit sladěnou konfiguraci. Zachovat domluvené DNS only, ověřit certifikát a zapnout Enforce HTTPS. Neuvolňovat indexaci před ověřením cílového hostu.
7. Zvenčí zkontrolovat HTTP i HTTPS, www, původní github.io cestu, koncovou lomítkovou variantu, starý hluboký odkaz s parametrem a kotvou i skutečný stav 404. Na finálním hostu ověřit robots.txt v kořeni, kanonické adresy, jazykové protějšky a žádný plošný noindex. Přihlásit sitemap v Search Console, po dalším automatickém sestavení kontrolu zopakovat. Předem mít uloženou předchozí konfiguraci pro návrat.

## 10. Otázky pro majitele a meze kontroly

**Otázky, které ovlivní návrh**

1. Je pro sdílení důležitější přesné místo v textu, nebo vstupní list světa? Doporučuji první možnost, dokud akce nese jméno „Zkopírovat odkaz“.
2. Když se uživatel přepne do druhého jazyka z kapitoly, má se při chybějícím překladu vrátit na začátek světa, nebo zůstat u označeného českého originálu?
3. Který příklad hraničního zařazení nejlépe ukáže, co je na atlasu autorský výklad? To bude vhodný první příklad pro metodu a překlad.
4. Má se dnešní obsah řídit Prahou i pro anglické čtenáře, nebo místní půlnocí návštěvníka? Volba ovlivní výchozí HTML, změnu obsahu a návaznost hádanek.
5. Má mít čtenář při opravě možnost poslat také odkaz na konkrétní místo a datum verze? Potom je vhodné ukázat tyto položky přímo ve formuláři.

**Co jsem nemohl ověřit**

- Skutečné chování dvanácti lidí, fyzický Samsung S22, jeho výkon při vícedotykovém přiblížení, nativní sdílení Androidu, systémové zvětšení písma, NVDA, TalkBack, hlasový vstup, Safari a Firefox. Emulace a automatický audit neposkytují potvrzení shody celé služby s WCAG.
- Výkon z běžného mobilního připojení v Česku, skutečné metriky uživatelů, doručování z CDN, přesměrování a certifikát po změně domény, skutečné náhledy uložené v mezipamětech sociálních sítí. Lighthouse je laboratorní vzorek.
- Doručení Web3Forms, opatření na straně dodavatele a dobu uchování. Žádné skutečné odeslání formuláře, zásah do DNS, nastavení Pages ani publikace. Pro požadavky API jsem použil místní náhražku odpovědi. Posouzení soukromí popisuje pozorovaný tok dat, právní posouzení nebylo součástí práce.
- Finální angličtinu, hotové nové adresy, skutečné vydání 44. světa, správnost herních faktů a úplnost každého odborného odkazu. Nečetl jsem celé znění všech kronik. Kontroloval jsem jejich rozhraní, přechody, úseky a vazby.
- Prohlížečové testy zahrnuly hlavní výchozí stavy všech adres z tabulky. Axe neběžel opakovaně po každé jednotlivé interakci ani nad každou z 245 vytvořených HTML stránek. Tisk jsem zkoušel do PDF, bez fyzické tiskárny. V souladu s místním zadáním nejsou přiloženy snímky ani vytvořen pull request.

## 11. Texty, které mě zarazily

Výběr se týká srozumitelnosti rozhraní a očekávání čtenáře. Nevypovídá o autorství ani o herních faktech.

| Místo a znění | Kde se čtení zadrhne | Možné znění nebo zásah |
|---|---|---|
| Atlas při nulovém výsledku, „Výběr otevře, když povolíš jeden filtr“ | Není jasné, kdo co otevírá. „Povolit“ může znamenat také zapnout. | „Zkus jeden filtr odebrat.“ U textového dotazu raději „Bez hledaného výrazu“ než „Bez filtru“. |
| Lupa, „Esc zavřít“ | První Esc při vyplněném dotazu jen vymaže pole. | Dynamicky „Esc vymazat“ a u prázdného pole „Esc zavřít“. |
| Titulní hledání, „Nic jsme nenašli“ a hned poté „Všechny výsledky … i v textech kronik a esejí“ | První věta už zní jako výsledek úplného prohledání. | „V názvech nic nenalezeno“ jen pokud rozsah skutečně odpovídá, jinak „Zkus hledat i v kronikách a esejích“. |
| Hádanka, „Proč“ a věta o dvanáctidenním moru | Věta představí Pathologic, ale nevysvětlí „Víc pohledů“ ani „Průnik“. | Pojmenovat vazbu na ukázaný nástroj nebo nadepsat „O světě“. |
| Poetika, „Zvýraznit režim“ | Slovo může označovat i způsob zobrazení stránky. | U výběru vyzkoušet otázku „Jak se nástroj projeví?“ vedle tří skutečných hodnot. |
| Moře, „Které světy jsou si blízké? Proč jsou si dva světy blízké, rozebere Srovnání.“ | Těsné opakování a obrácený slovosled působí mechanicky. | „Které světy jsou si blízké? Co je spojuje, ukáže Srovnání.“ |
| Herní studia, „Čím se herní svět liší od knižního: hráč ho nečte, ale prochází, a pravidla v něm samy něco tvrdí.“ | V jedné větě se potkává otázka, kategorická odpověď a další teze. Přitom atlas sám krásně ukazuje čtení ve hrách. | „Jak se čte svět, kterým můžeš procházet? I pravidla hry o něm něco říkají.“ |
| Kontakt, „Nezveřejním ho, nikomu ho nepředám“ | Slib je širší než skutečné fungování formuláře. | „Zprávu a e-mail mi doručí služba Web3Forms. E-mail použiji jen k odpovědi.“ Ponechat přímý kontakt. |

Nejčastěji mechanicky působí opakované dvojice úvodní otázky a odkazu na sousední pohled. Nejlépe fungují tam, kde druhá věta přidá konkrétní rozdíl mezi dvěma činnostmi. Při další redakci bych začal těmito přechody a ostatní autorský hlas ponechal.
