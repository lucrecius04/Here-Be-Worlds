# Here Be Worlds · druhé kolo auditu

18. prosince 2026 · pracovní kopie Windows · revize `97ae3c0`

## Shrnutí

1. Obě dávky jsou v pracovní kopii. Prošlo všech 353 testů a sestavení 245 stránek.
2. CRLF už nemění počty poznámek, hádanek, časových os ani her. Pomalý test v kopii s LF doběhl s delším limitem.
3. Kontakt už nevkládá zprávu do adresy a odmítne falešné potvrzení. Čtenář se stále nedozví, kdo zprávu doručuje.
4. Sdílení otevřelo správnou kapitolu ve všech šesti zkouškách. Přesné heslo Faktografie se cestou ztratí.
5. Tabulátor prochází grafy rychleji. Uživatel musí sám objevit šipky a na malý čtvereček se pořád stejně těžko trefuje.
6. Axe našel problém ve 36 z 252 ustálených stavů proti dřívějším 102. Na Mapě souřadnic vysvětluje úbytek malých cílů samotná změna tabindex.
7. Na Windows po načtení Public Sans přepadnou Metafyzika a Literatura na další řádek. Zmenšení mezer v prohlížeči odstranilo velký skok.
8. V Hlubině způsobují hlášení titulky událostí v SVG. Na Moři už legenda v původním testu kartu nezakrývá.
9. Doporučuji variantu 1. Charakter už umí uvést do světa, samostatné HTML nejvíc pomůže samotné četbě.
10. První tři měsíce bych věnoval jedné dobře průchozí eseji pro nehráče a jedné veřejně obhajitelné sporné volbě u Horizonu.

## A · Ověření oprav

### Co přesně jsem srovnal

Automatická kontrola oprávnění zamítla `git pull --ff-only` kvůli možné změně souborů webu. Ověřil jsem tedy `git ls-remote origin refs/heads/main` proti místnímu HEAD. Oba ukázaly `97ae3c0977e6b2350c2ecada81f6baab90efc270`, v historii jsou `e1f2229` i `9987306`. Předchozí stav jsem pro vybrané pokusy sestavil zvlášť z `5e4261e`. Zdrojové soubory v pracovní kopii jsem neupravoval.

**Test** znamená místní sestavení nebo průchod v Chromiu. **Kód** označuje závěr ze zdrojů. V částech C až E jsou doporučení a odhady, včetně modelových reakcí návštěvníků z prvního kola. Příklady adres začínají za základem `/Here-Be-Worlds/`. Použil jsem `npm ci`, `npm test`, `npm run build`, `HBW_SITE=https://lucrecius04.github.io`, místní server s gzip, Playwright 1.59.1, Chromium 147.0.7727.15 a axe-core 4.14.1. Testy formuláře používají fiktivní data a místní náhradu odpovědí. Schránku v testu nahrazuje zachycení argumentu `writeText`.

### Výsledek podle původních čísel

„Ano“ se vztahuje k uvedenému rozsahu opravy. „Částečně“ rozlišuji i tam, kde schválená změna funguje, ale část původního problému trvá.

| Nález | Opraveno | Čím jsem ověřil | Poznámka |
|---|---|---|---|
| O-101, K-3 | ano | Test bez JS a se zadrženými skripty, vyplnění zprávy a Enter v e-mailu | Formulář má POST, tlačítko je vypnuté, žádný požadavek při Enter, adresa beze změny. Po uvolnění JS se tlačítko zapnulo a text zůstal. |
| O-102 | částečně | Test textu na `/contact/` a kód `src/lib/site-config.ts:28` | Slib o nepředání zmizel. Věta o odpovědi a novinkách vyjadřuje účel, službu Web3Forms nezmiňuje. Přímý e-mail zůstal. Doplnil bych jméno služby vedle něj. |
| O-103 | ano | Test pěti odpovědí HTTP 200 | Text místo JSON, `{}`, `success: false` i řetězec `"true"` vedly k chybě se zachovanou zprávou. Teprve logická hodnota `true` zobrazila potvrzení. |
| K-4 | částečně | Test toku dat, kód `ContactPage.tsx:78–105` | Podmínka úspěchu sedí. Odkaz z Dark Souls nese `verze=17.%20prosince%202026`. V testu s číselným datem byl ve formuláři i v poli `world` údaj „Dark Souls (kronika, upraveno 17. 12. 2026)“. Omezení časovače níže. |
| S-101, K-8 | ano | Šest přenosů do čistého okna, tabulka níže | Přenáší se záložka a kapitola. `resume=1` zmizí správně. Jemnější cíl viz S-201. |
| S-103 | ano | Test odmítnutého zápisu do schránky | Nabídka ručního kopírování dostala celou adresu včetně `?view=chronicle#uvodem`. Nativní sdílení Androidu zůstává k ověření. |
| X-102, K-5 | ano | Test chybných kotev a kontrola všech míst dekódování | Obsah zůstal čitelný. `src/lib/safe-hash.ts:3–13` vrací u neplatné sekvence prázdný identifikátor. |
| K-6 | ano | Test výjimky při přístupu k oběma úložištím | Fungovala lupa, přechod do Kroniky, tmavý motiv i výběr ostrova. Bez trvalé paměti nelze čekat obnovení volby po návratu. |
| K-1 | ano | Dvě sestavení, srovnání po světech níže | `scripts/lf-raw.mjs` normalizuje vstupy i v již rozbalené kopii s CRLF. |
| K-2 | ano | Kód `.github/workflows/deploy.yml` a místní běh pořadí příkazů | Testy předcházejí sestavení. Vzdálené nasazení jsem nespouštěl. |
| T-3, K-24, X-9 | částečně | Test domovské stránky 18. 12. bez JS a s JS, zdroj `HomeIntro.tsx:114–146` | V obou případech pátek 18. prosince, Baldur’s Gate a Prokleté dědictví. První JPG je správná esej. Samotná hádanka a jiný den než při sestavení viz T-201. |
| T-101, K-25 | ano | Test chybné odpovědi Control, správně BioShock | „O světě“ přiléhavě pojmenovává popis. Původní tvrzení o vysvětlení odpovědi zmizelo. |
| T-102 | ano | Test tlačítka předchozího dne na 1440 px a axe | Naměřeno 28 × 51 px místo přibližně 17 px na šířku. |
| K-27 | částečně | Test jmen v DOM a přístupnostním stromu | „so, 12. prosince“, „dnes, 18. prosince“, „Zvýraznit v Poetice světů: Fantasy“. Všech sedm archetypů se liší. Zbývá H-101. |
| A-102, K-16 | ano | `?karta=stihla&hrich=zatajena-pravda`, doplnění `q=dark`, obnovení | Ve výsledné adrese zůstaly všechny tři hodnoty. |
| C-101, K-28 | ano | Stažený a prohlédnutý obrázek trojice Dark Souls, Elden Ring, Mass Effect | Vlevo „Vybraná dvojice“, první dvě jména a „Sourozenci“. Vpravo tři páry, dva s „Cizí“. Zlatá ryska spojuje výběr s řádkem. |
| M-101 | ano | Enter na Dark Souls, souřadnice z prvního kola | Výsledek a meze v B. |
| M-103 | ano | DOM plakátu a axe v šesti stavech | V kresbě je 43 ostrovů, v SVG s rolí obrázku žádný odkaz ani `tabindex="0"`. |
| O-105, K-13 | ano | Test Anatomie na 390 px, axe a kód `EssayPage.tsx:264` | Čtyři obaly tabulek mají šířku 358 px pro 640 px obsahu, roli oblasti a `tabindex=0`. V otevřené první i ve volné druhé tabulce přesunula ArrowRight obsah o 40 px. V zavřeném spoileru je první tabulka správně mimo dosah. |
| P-101 | ano | Všechny čtyři eseje na všech rozměrech a v obou motivech | Původních 12 výskytů u štítku Plavba zmizelo. |
| PO-102, K-15 | ano | Test 1024 px, oba motivy, zaměření posledního bodu | Nejzazší pravý okraj bublin 942,4 px místo 1 032,2 px. Po zaměření posledního odkazu 940,9 px. Moře viz B. |
| K-14 | ano | Axe, porovnání staré a nové Mapy, kontrola titulní nápovědy | Číslo v `map.css:615` má krytí 0,86 místo 0,7. V ustáleném stavu jsem nezopakoval problém nápovědy. Během prolínání text stále vizuálně slábne. |
| X-101, A-101, K-9 | ano | Tab, Shift+Tab, Esc, opětovné otevření | Lupa i Upřesnit na telefonu drží zaměření uvnitř a vrátí je na tlačítko. S dotazem „Gwyn“ první Esc vymaže pole, druhé zavře lupu. |
| G-101, PO-101, K-10 | částečně | Test Galerie a Činu a pravidel na 1440 a 390 px | Návrat funguje. Na počítači jde o záměrně nemodální listy. Na telefonu funguje oběh Tab, chybí vyjádření modality pro asistivní technologie, viz X-201. |
| S-8 | ano | Test šipek, Home, End, přechodu přes kraj a Tab | Výběr, adresa a `aria-labelledby` panelu se mění spolu. Pozor na Alt v S-202. |
| K-11 | částečně | Test záložek světa, Sdílet a obou sad záložek Archetypů | Sdílet stále vyžaduje Tab po otevření, ArrowDown nechá fokus na spouštěči a Esc z první položky jej vrátí na tělo stránky. V Archetypech všech 5 a 6 tlačítek v pořadí Tab, ArrowRight nepřepne. |
| T-4, A-3, S-11 | ano | Test mapy, otisku a příbuzných | Jedna zastávka na skupinu. V otisku zní jméno „Baldur’s Gate, Svět dne“. |
| K-12, X-5 | částečně | Průchod všemi skupinami níže | Ve Fantasy jsou jména sousedů a přemostění vysoká 24 px, odkazy v pásu 25 px. Způsob pohybu uvnitř grafu není oznámen. |
| AR-101, MS-101, MS-3 | částečně | Test rozměrů, kontrastu a změny samotného tabindex | Klávesnice výrazně lepší. Velikost cíle pro ukazatel zůstala problémem. |
| S-3, K-7 | částečně | Test přímé adresy na 390 px, odložení JS a vypnutý JS | Patička už nevyskočila do výřezu. HTML nabízí Charakter i při požadavku na Kroniku. |
| A-8, O-104, K-17 | ne | Opakovaná měření před dávkami i po nich | Přednačtení šesti písem je ve výsledku přítomné, zalomení zůstalo reprodukovatelné. Podrobnosti v B. |

**Redakce z kapitoly 11.** V prohlížeči jsem zastihl „Zkus jeden filtr odebrat“, „Bez hledaného výrazu“, „Esc vymazat“, „V rejstříku atlasu nic není. Zkus hledat i v textech kronik a esejí“ i „Co je spojuje, ukáže Srovnání“. Hádanka a Kontakt jsou v tabulce. Úvod Herních studií a „Zvýraznit režim“ byly z dávky výslovně vyňaty. S-102, M-102, TE-101 a ostatní návrhy mimo obě dávky nepočítám jako neúspěšné opravy.

### K-1 · Windows a obsah

Pracovní kopie měla všech 67 Markdownů v `content/` s CRLF. Ve zvláštní kopii stejných zdrojů jsem je převedl na LF a použil stejný základ adres. Obě sestavení doběhla, 245 stránek za 22,40 s a 31,87 s. Rozdíl času z těchto běhů nelze připsat koncům řádků.

| Co jsem spočítal | CRLF | LF |
|---|---:|---:|
| Eseje s odkazy na odborné poznámky | 22 | 22 |
| Výskyty `.en-anchor--source` v esejích | 208 | 208 |
| Další výskyty ve stránkách světů | 130 | 130 |
| Soubory hádanek celkem | 1 181 | 1 181 |
| Z toho typ `cover` | 37 | 37 |
| Osy `.tl` ve Faktografii | 44 | 44 |
| Řádky `.tl__row` | 456 | 456 |
| Výčty her `.ix-works` | 43 | 43 |
| Jednotlivé položky `.ix-work` | 285 | 285 |

Poznámky počítám jako výskyty odkazů, několik odkazů může mířit na týž pramen. Osy a hry jsem spočítal po vykreslení Faktografie ve všech 86 návštěvách. U všech 43 dvojic se shodují všechny čtyři počty podle ID světa. První kolo mělo s CRLF jen 1 144 hádanek a žádnou `cover`.

**K-201 · Pětisekundová mez testu** (nízká závažnost, malá práce). V pracovní kopii prošlo 353/353 v 49 souborech. V oddělené kopii s LF při běžném limitu opakovaně 352/353, `src/lib/trail-end.test.ts:14` vypršel čas při průchodu všemi putováními. Samostatně prošly 3/3 s limitem 20 s a celá sada 353/353 s `npm test -- --testTimeout=25000`. Nebyla to neshoda výsledků parseru. Před dalším rozšiřováním obsahu změřit opakované výpočty sousedů a rozdělit průchod po trasách, případně zvýšit limit jen zde.

### Sdílení, kotvy a odolnost

Na `/worlds/dark-souls/` jsem vstoupil do pohledu s `resume=1`, posunul se doprostřed textu a na telefonu krátce zpět, aby se ukázala horní lišta. Po zkopírování jsem otevřel přesný výsledek v novém kontextu bez paměti. Před všemi třemi řetězci je původ místního serveru, základ a `/worlds/dark-souls/`. Na obou šířkách se shodovaly aktivní záložka i kapitola.

| Řetězec za cestou ve schránce | Cíl v čistém okně | Horní hrana cíle při 1440 / 390 |
|---|---|---:|
| `?view=chronicle#kniha-treti` | Kniha třetí, při čtení oddílu Pouť v Lordranu | 132 / 131 px |
| `?view=appendices#hry-serie` | Hry série | 181 / 180 px |
| `?view=analysis#4-nosna-mezera-co-zustava-otevrene-a-vyklady` | Čtvrtá otázka Anatomie vyprávění | 132 / 132 px |

**S-201 · Přesné heslo ustoupí názvu oddílu** (střední, malá). Při otevření `?view=appendices#heslo-estus` stálo heslo na y 180 px. Bez posunu se zkopírovalo `?view=appendices#slovnicek-pojmu`. `src/components/world/WorldPageShell.tsx:414–423` upřednostní aktivní odkaz obsahu. Je-li konkrétní vstupní cíl stále v čtecím výřezu, zachovat jej. Po odchodu k jiné kapitole opět vybrat aktuální oddíl. Samostatnou akci u hesla pojmenovat „Odkaz na heslo“.

**K-5 a K-6.** V nových kontextech jsem nastavil vyvolání `SecurityError` už při čtení vlastností `localStorage` a `sessionStorage`. Otevření s `#%` a následnou změnu na `#%E0%A4%A` jsem zkoušel na titulní stránce, v Atlasu, na Charakteru a ve všech třech čtecích pohledech, v Galerii triád, Poetice a kruhu Čin a pravidla, v Teoretickém zázemí a Herních studiích, na Mapě souřadnic, Kontaktu, v Bozích a Srovnání včetně neplatného `w=%,elden-ring`. Na těchto 16 adresách zůstal hlavní obsah, bez zachycené výjimky stránky. Samostatně bez úložiště šel otevřít Dark Souls na Moři.

Kód pokrývá také druhé čtení v `AppendixIndex.tsx:362`, rozevření skupiny v `triads/parts.tsx:358` a oba přesměrovací skripty v `src/pages/{poetika-svetu,teoreticke-zazemi}/index.astro`. U lístku se čte cíl odkazu (`src/scripts/concept-sheet.ts:104`). Po změně odkazu v DOM na `/notes/#%` se otevřely Vysvětlivky, 17 410 znaků obsahu. Při navigaci se ohlásilo „Transition was skipped“, žádný `URIError`. Prosté předání fragmentu v přesměrováních samo nic nedekóduje.

**O-201 · Limit platí jen do příchodu hlaviček** (střední, malá). `src/components/contact/ContactPage.tsx:90–99` ruší časovač v `finally` u `fetch` ještě před `res.json()`. V testu s místní odpovědí 200 a otevřeným proudem bez konce bylo i po 20,5 s tlačítko vypnuté, stále „Odesílám…“, signál nebyl přerušen. Přesunout úklid časovače až za přečtení a kontrolu těla, do společného `finally`. Při neurčitém výsledku varovat, že potvrzení nedorazilo a zpráva už mohla odejít.

**T-201 · Datum je v HTML, otázka ještě ne** (nízká, malá). Bez JS zůstaly v `.hp-mystery` datum, dny a „Hádanka se načítá…“. Po spuštění JS jsem dostal otázku s majákem a tři odpovědi. `DailyMystery.tsx:84–106` si text dotahuje. Pro den sestavení předat i úvodní otázku, nebo bez skriptu nahradit příslib načítání odkazem na Svět dne. První snímek po půlnoci může pocházet z dřívějšího sestavení. `AtlasExplorer.tsx:150` a `TrailsIndex.tsx:80` pracují s vlastním datem. Test přes skutečnou půlnoc jsem nedělal.

### Klávesnice

**X-201 · Telefonní listy neoznamují modalitu** (střední, malá až střední). Enter nad odkazem Dark Souls v Galerii otevřel pojmenovaný dialog, po Esc byl aktivní stejný odkaz. Na telefonu Shift+Tab z panelu dosáhl posledního prvku, další Tab tlačítka Zavřít. V Poetice jsem na 390 px otevřel rejstřík, rozbalil první ukázku a list Baldur’s Gate. Pořadí bylo panel, Uložit obrázek, Zavřít a po Esc původní tlačítko. Na 1440 px Shift+Tab z panelu smí na stránku. Je to žádoucí u nemodálního listu. Při návratu z tlačítka panelu Esc obnovil původní prvek.

`TriadSheet.tsx:28,68` a `NarrSheet.tsx:44,66` používají do 720 px past, ale dialog v mobilním DOM neměl `aria-modal`. Práci virtuálního kurzoru fyzické čtečky jsem neměřil. Navázat na stejnou podmínku i modalitu a vyřazení pozadí z interakce, obnovit je při zavření a změně šířky. Na desktopu ponechat nemodální chování. V lupě i Upřesnit je `aria-modal=true` už dnes.

**S-202 · Alt+šipka přidává další návštěvu** (střední, malá, nově po dávce 2). Na Charakteru Dark Souls zaměřit aktivní záložku, stisknout End a poté Alt+vlevo. Místo návratu na Charakter se otevřela Anatomie a délka historie vzrostla ze 3 na 4. `WorldPageShell.tsx:541–551` provede `preventDefault()` a klik i s modifikátorem. Převzít kontrolu Alt, Ctrl a Meta z `use-roving.ts`, ponechat prohlížeči i modifikované Home a End. Po změně zkusit totéž a pak Alt+vpravo.

**Husté grafy.** Na 1440 px jsem v každé řadě použil vpravo, dolů, vlevo, End, Home, Tab a Shift+Tab. První tři pohyby všude vedly z první položky na druhou, třetí a zpět na druhou. End a Home šly na kraj skupiny. Tab ji opustil a Shift+Tab se vrátil. Počty jsou viditelné prvky daného výběru a počet vstupů Tabem. Na celé stránce mohou být další běžné odkazy.

| Místo | Prvky / vstupy | Co následovalo po Tab |
|---|---:|---|
| Titulní mapa, ostrovy a kraje | 50 / 1 | odkaz na Moře |
| Otisk Atlasu | 43 / 1 | aktivní archetyp |
| Mezi všemi světy na Dark Souls | 42 / 1 | jméno webu v patičce |
| Pás Hlubiny na Dark Souls | 3 / 1 | odkaz u události |
| Mapa souřadnic, pět pásů | 215 / 5 | první položka dalšího pásu |
| Souvislosti na Mapě | 43 / 1 | následující odkaz |
| Archetypy, čtverečky karet | 43 / 7 | Poetika první karty |
| Archetypy, matice Charakteru | 43 / 1 | navazující pohled |
| Fantasy, tečky příbuzných | 36 / 1 | další odkaz |
| Poetika, Podpis světů | 156 / 1 | následující tlačítko |

**X-202 · Směr a nápověda v grafu** (střední, střední). Ze všech zkoušených skupin jsem se dostal dál. V řadě je pohyb čitelný. V matici po stisku dolů pokračuji doprava. V Souvislostech šlo po prvních dvou krocích o x 949, 1 066 a 1 082 při stále stejném y 444. `src/lib/use-roving.ts:32–55` sleduje pořadí DOM. Ani jeden z deseti prvních bodů neměl `aria-describedby` se způsobem pohybu. Strom u Podpisu oznamuje jméno odkazu a způsob vyprávění, dál nic. V režimu čtení navíc mohou šipky zůstat čtečce.

Do popisu skupiny i k aktuálnímu vstupnímu bodu připojit krátkou instrukci, při prvním zaměření ji také ukázat. V řadě stačí „Mezi světy přejdeš šipkami, Tab pokračuje za graf.“ U mřížky hledat souseda podle řádku a sloupce, prázdná místa přeskočit. Pro nepravidelnou mapu pojmenovat pořadí a nabídnout stejný výběr přes jmenný seznam. Ověřit s NVDA v režimu čtení i ovládání. Nepřidával bych roli celé aplikace.

### Stejné adresy v axe

Vzal jsem přesně 42 řádků z [tabulky prvního kola](audit-astra.md#měření-přístupnosti-a-přenosu-podle-adres), včetně tří stavů Srovnání, šesti světů, čtyř esejí a místního `404.html`. Vždy 1440 × 900, 1024 × 768 a dotykových 390 × 844 ve světlém i tmavém motivu. Pravidla `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` a `wcag22aa`. Provedl jsem dva úplné průchody s odstupem 600 a 2 200 ms po načtení. V prvním bylo zasaženo 32 stavů, ve druhém navíc čtyři stavy Hlubiny. Níže používám druhý. Ani v jednom průchodu jsem při běžném vstupu nezachytil výjimku stránky, chybu konzole, místní 4xx/5xx ani přesah kořene dokumentu.

| Pravidlo | Stavů dříve | Stavů nyní | Výskytů uzlů dříve | Nyní |
|---|---:|---:|---:|---:|
| target-size | 76 | 32 | 3 796 | 38 |
| label-content-name-mismatch | 18 | 4 | 156 | 64 |
| color-contrast | 22 | 0 | 22 | 0 |
| nested-interactive | 6 | 0 | 6 | 0 |
| scrollable-region-focusable | 2 | 0 | 2 | 0 |
| **Alespoň jedno hlášení / všechny výskyty** | **102** | **36** | **3 982** | **102** |

Úplný seznam zbývajících hlášení je krátký. Oba motivy se shodly.

- Fantasy, Horor a Metafyzické a experimentální světy mají v každé šířce po jednom malém cíli u příbuzných. Ve Fantasy jde o Undertale.
- Na 390 px má každá z šesti stránek světů jeden malý cíl v pozvánce do Kroniky. Na Dark Souls jde o sedmé tlačítko `.wc-invite__stop`. Poetika má na téže šířce čtyři tlačítka `.nv-outside__world` u Pillars of Eternity, Zaklínače, Warhammeru 40 000 a Xenoblade.
- Hlubina má na 1440 a 1024 px po 16 neshodách jmen. Zbývajících 31 adres je v této sadě bez hlášení ve všech šesti stavech.

**Proč 3 796 → 38 není měření úspěchu na dotykové obrazovce.** Na staré Mapě našel axe 253 cílů, na nové nulu. Pouhé vrácení `tabIndex=0` bodům `.cm-dot` a `.cm-sq` v živém DOM obnovilo všech 253, aniž bych pohnul jediným čtverečkem. Body stále měří 14 a 13 px, dva sousední středy v pásu dělí 17 px. Pro myš a dotyk ověřovat i skutečná místa zásahu. Na klávesnici naopak úspora platí. Stejným orientačním součtem viditelných prvků na 1440 px vyšlo na titulní straně 220 → 171, v Atlasu 642 → 600, na Mapě 399 → 147 a na Dark Souls 160 → 113. Počet prvků v DOM s nezáporným tabindex není doslovný počet stisků Tab například u přepínačů.

## B · Co se podařilo rozhodnout

### A-8, O-104, K-17 · Za posunem jsou dvě krátké navigace

**Test na Windows.** Ve studených kontextech jsem přes `PerformanceObserver` četl události `layout-shift` a jejich zdroje, po vykreslených snímcích zaznamenával rozměry, `clientWidth`, stav písem a počet dosud nepřevzatých ostrovů Astro. Jeden běh nechal síť bez omezení, další oddělily dokončení písem od skriptů. Časy níže jsou od začátku navigace. Hodnota jednotlivé události a součet v okně CLS se mohou mírně lišit.

| Pokus | Atlas | Herní studia |
|---|---:|---:|
| Před opravami, 1024 px, bez zdržení, největší událost | 0,409 | 0,327 |
| Po opravách, 1024 px, bez zdržení, největší událost | 0,409 | 0,048 |
| Po opravách, 1024 px, písma +350 ms, JS +850 ms, součet blízkých událostí | 0,407 | 0,317 |
| Po opravách, 1009 px, písma +950 ms, největší událost | 0,458 | 0,333 |

- **Atlas.** Pro osm voleb je 942 px a sedm mezer po 28 px. Při výměně písma se šířka „Postapokalypsa 5“ změnila přibližně ze 139 na 145 px. V kontrolním běhu přešla poslední „Metafyzika 7“ z (850, 339) na (41, 380). V odděleném běhu se zpožděním se v 551 ms posunuly `.atlas-toolbar` z y 386 na 426, `.atlas-controls` ze 463 na 502 a `.atlas-today` z 552 na 591. Všech pět komponent Astro ještě čekalo na inicializaci. Viditelný skok textu dolů je asi 40 px, ale poslední volba současně urazí přes 800 px doleva. Proto vychází tak velká hodnota posunu.
- **Herní studia.** V `.notes-toc.src-toc` se dělí o prostor jedenáct odkazů, mezery 25,6 px. „Literatura“ se z konce řady (při náhradním písmu x 874) přesunula na x 40 a y 426 → 464. Výška lišty 48 → 86 px. V běhu se zpožděním první `.notes-section.src-section` v 418 ms klesla z y 516 na 555. Nad ní zůstala `.src-areahead` vysoká 300 px. Další menší pohyb v seznamu autorů je samostatný.
- **Vyloučení ostatních příčin.** V daném okně zůstaly `clientWidth` i výška hlavičky 60 px stabilní. Při zákazu všech JS a zadržení pouze souborů Public Sans do 300 ms po vstupu se skok dostavil po jejich uvolnění. Změnu jsem uměl zapínat a vypínat jen rozestupy navigace, bez práce s obrázky. Přednačtení v `BaseLayout.astro:82–87` pomáhá, stihne-li se písmo před první kresbou. Rozdílná metrika náhradního systémového písma nebo načasování je možné vysvětlení rozdílu proti Linuxu. Linux jsem neměřil.

**Pokus s opravou v paměti stránky.** Stejný test pouze s Public Sans, největší samostatná událost před a po zmenšení vodorovné mezery na 12 px.

| Šířka | Atlas | Herní studia | Fikční světy / Fantastika po změně |
|---|---|---|---|
| 1024 | 0,38947 → 0,00173 | 0,29174 → 0,00189 | 0,00189 / 0,00189 |
| 1009 | 0,39795 → 0,00180 | 0,29635 → 0,00195 | 0,00207 / 0,00195 |

Do `src/styles/atlas.css` za úpravy konzole kolem ř. 2200 a do `src/styles/sources.css` za poslední pravidla pro oblasti bych dal následující dvě deklarace, každou do příslušného souboru. Původ rozestupů je v `home.css:392` a `notes.css:149`. Otestované jsou obě uvedené šířky. Rozsah media query je návrh.

```css
@media (min-width: 960px) and (max-width: 1100px) {
  .atlas-console .atlas-tabs { column-gap: 0.75rem; }
  .sources-page .src-toc { column-gap: 0.75rem; }
}
```

Na užších tabletech může redukce mezer pouze přesunout mez zalomení jinam. Před sloučením projet pás 760–1150 px po 10 px, také s větším písmem. Tam, kde už jedna řada nevychází, rozdělit navigaci záměrně na dvě stabilní řady nebo převzít stávající mobilní posun s viditelným pokračováním. Vyhnout se ořezu a pevné výšce textu. Ověřit i při zapnutém JS, cílem je udržet celkové CLS pod 0,1.

### H-101 · Události uvnitř sloupce

Potvrzuji příčinu v `src/components/deeptime/DeepTime.tsx:625–631,719`. V ustáleném grafu bylo 26 vnořených `<title>` a 16 označených sloupců. Po odebrání jen těchto titulků v DOM klesl výsledek stejného pravidla z 16 na 0. Samotné `aria-hidden="true"` na titulcích ponechalo všech 16. U Outer Wilds je v textovém obsahu skupiny za názvem přilepené „Vzniká Oko vesmíru…“. V přístupnostním stromu Chromia je tlačítko „Outer Wilds: 100 000 let – 1 milion let“, viditelný název je na začátku. Po Enter se otevřel detail s událostí.

**Oprava.** Ponechat `role=button`, jméno začínající světem, délku období a stav výběru. Události předat vlastní bublině mimo skupinu. Vykreslený seznam událostí zpřístupnit přes pojmenovaný detail s vazbou `aria-controls` a krátkým popisem, jak jej otevřít. Odebrat vnořené titulky až po ověření nápovědy myší i klávesnicí. Nečíst všechny události v názvu každého tlačítka. Jde o potvrzenou příčinu hlášení axe. Selhání hlasového výběru jsem neprokázal.

### M-101 · Stejný ostrov, stejný bod

Na `/more-svetu/` při 1440 × 900 ve světlém režimu jsem po ustálení zaměřil `.sc-island[data-island=dark-souls]` a stiskl Enter. Při `--sc-vis-bottom: 238px` začínala karta na y 391,5 a končila na 709,0. Sbalená legenda začínala na 841,7. V bodě (1150, 853) je legenda, karta pod ní už není. Odečet v `src/styles/sea-chart.css:1071–1073` odpovídá příčině. Tím je rozhodnut původní případ. Při malé výšce okna bych hlídal dostupnost posledního odkazu posunem uvnitř karty.

### Další uzavřené otázky

- **K-26.** V `public/og/putovani/bohove-jako-bremeno.jpg` jsem přečetl 25 minut. Aktuální výpočet `trailEssay` v `scripts/og-images.mjs:573–580` vyšel nad dnešním souborem na 24, stejně jako `readingMinutes` v `src/lib/trail-pages.ts:50–55`. Poslední změna JPG byla 14. 12. (`f941d6b`), redakce eseje pokračovala do 17. 12. (`436cd34`). Příčinou je zastaralý výstup. Před vydáním obnovit náhledy a porovnat jejich vstup s posledním textem.
- **S-3.** Na mobilu se skripty zpožděnými o 420 ms se nejdřív zobrazil Charakter. V 1 480 ms přišlo „Načítám kroniku…“, patička na y 1 189, v 1 954 ms samotný text, patička na y 16 427. V okně vysokém 844 px tedy ani jednou neprobleskla patička či zpráva o chybějící kronice. Bez JS zůstal Charakter.
- **K-11.** U Archetypů jde o potvrzené chování, `ArchetypesIndex.tsx:719–722,786–789`. Sjednotit s klávesnicí záložek světa včetně ochrany modifikátorů. U `WorldActions.tsx:35–65` vystačí skupina běžných tlačítek s návratem na Sdílet.
- **C-201 · Adresa trojice ztrácí vybraný pár** (střední, malá až střední). Zvolil jsem druhou dvojici Dark Souls a Mass Effect. Druhý stažený obrázek správně ukázal vlevo „Cizí“. Akce „Sdílet toto srovnání“ ale zkopírovala jen `/compare/?w=dark-souls%2Celden-ring%2Cmass-effect`. Čisté okno vybralo Dark Souls a Elden Ring, „Sourozenci“. `src/components/compare/ComparePage.tsx:1090–1096,1239` pamatuje pár v komponentě a kopíruje současnou adresu. Pro trojici přenést i dvě ID v `pair`, při načtení ověřit, že patří výběru. Odkaz bez této volby může dál začít prvním párem.

Živou službu formuláře, doručení, vzdálené nasazení, skutečný stav 404 na Pages, fyzické telefony, čtečky, hlasové ovládání a jiné prohlížeče jsem tímto kolem neověřil. Testy rozhraní neříkají, kolik lidí se vrátí. Návrhy v D mají vlastní zkoušky právě pro tuto nejistotu.

## C · Kronika jako samostatná stránka

**Volím variantu 1.** Kdo přijde zvenčí na Dark Souls, potřebuje poznat svět a vybrat si četbu. Jádro, obraz, data, pozvánka do Kroniky a seznam esejí tuto práci na Charakteru dělají už dnes. Kdo přišel ke konkrétní kapitole, má první větu dostat rovnou. Přidaná úvodní stránka by prvnímu návštěvníkovi zdvojila rozhodování a druhý by ji obešel.

### Dvě varianty ve stejných podmínkách

V tabulce platí `S = /svety/dark-souls/`. Samostatná Anatomie vyprávění se musí názvem i adresou lišit od obecné eseje Anatomie herního lore.

| Rozhodnutí | 1 · Charakter je domov světa | 2 · Nový rozcestník |
|---|---|---|
| Adresy | `S`, `S + kronika/`, `S + faktografie/`, `S + anatomie-vypraveni/` a `S#putovani` | `S` s krátkým jádrem, obrazem a pěti cestami. Pod ním `charakter/`, stejné tři čtecí cesty a `putovani/` |
| Co se otevře z Atlasu | Přímo současný profil, aktivní Charakter | Krátká orientace. K profilu je třeba další rozhodnutí. Výhodou je malý vstupní dokument a prostor pro různé délky četby. |
| Hlavička | Čtyři odkazy stále na stejném místě, název světa vede domů. Z Charakteru jeden tichý odkaz na Putování. | Na rozcestníku pět textových pozvánek s větou o obsahu. Na podstránkách pět odkazů, jméno vede na rozcestník. Žádná šestá záložka. |
| Co by zmizelo | Samostatný pohled Putování. Přenést z něj ostatní zastávky a vstup do plavby. | Zkrátit opakované jádro a kresbu na Charakteru. Samostatná stránka Putování dává větší prostor trasám, u jednoho putování bude velmi krátká. |
| Zpět, vpřed, přechod | Nativní historie dokumentů, u `#putovani` návrat v témže dokumentu. Do sousedního čtení jedno načtení. | Totéž, ale při cestě přes nový úvod další položka historie a další načtení. |
| Staré odkazy | `?view=card` i holá stará adresa míří na `S`. `?view=journeys` na `S#putovani`. | Holá adresa na `S`, explicitní `card` nebo stará kotva profilu na `S + charakter/`. `journeys` na `S + putovani/`. |
| Tisk, vyhledávání | Čtyři dokumenty, seznam cest se vytiskne s Charakterem. Vyhledávání vrátí profil nebo konkrétní čtení. | Šest dokumentů, rozcestník by tiskl jen anotaci a seznam cest. Deduplikovat jádro profilu v rejstříku, samostatně rozhodnout o krátkých stránkách Putování. |
| Počet stránek bez nových aliasů | 245 + 43 × 3 = **374** | 245 + 43 × 5 = **460** |
| S 43 zachovanými starými cestami navíc | **417** | **503** |
| Položky sitemap při plném zveřejnění všech nových částí | 123 + 129 = **252** | 123 + 215 = **338** |

Počty jsou výpočet pro jeden jazyk. V dnešním sestavení je 123 položek `sitemap.xml` a u všech 43 světů jsem našel záložku i blok Putování. Úplná varianta 2 přidá proti první 86 dokumentů. Překlad nemusí vzniknout naráz. Při vypuštění slabých podstránek z mapy bude číslo nižší. U varianty 1 stojí za pozornost skutečný rozdíl mezi `WorldJourneys.tsx:26–100` a `CardJourneys` od ř. 109. Obě zobrazí všechny trasy, jen první ukáže ostatní světy na cestě i plavbu. V kompaktním seznamu bych pod otázku vložil rozbalitelné „Kudy cesta vede“ s těmito dvěma možnostmi. Staré `#wc-journeys-title` zachovat.

### Jak přejít bez ztráty rychlosti a místa

1. **Rozdělit obsah už při sestavení.** `src/pages/worlds/[slug].astro:90–101` má surový text a části umí určit už dnes. Vzít jeden normalizovaný vstup, jednou doplnit seznam her, rozdělit přes `splitChronicleMarkdown`, vypočítat ID, časy a revizi. Ze stejné struktury vyrobit samostatné HTML a vyhledávací záznamy. V každém dokumentu vykreslit jednu část. Nevkládat celou kroniku navíc do serializovaných parametrů ostrova. Text, odkazy, obsah a rozbalení přes `details` mají fungovat před spuštěním skriptů.
2. **Odkazy v dnešním řádku.** `nav` s běžnými odkazy, aktuální `aria-current="page"`, viditelný fokus, otevření do nového okna, kopírování cíle. Odstranit z tohoto řádku obsluhu rolí tablist a tabpanel. Na úzké obrazovce posunout do záběru aktivní odkaz. Při změně stránky podržet rozměry společné hlavičky, sdílet písma a CSS z mezipaměti. Při jasném záměru lze přednačíst jednu sousední stránku, hlídat datově úsporný režim.
3. **Přechod jen jako doplněk.** Vyzkoušet `@view-transition { navigation: auto; }` na obou dokumentech a krátce prolnout společný záhlavní pruh. Nesnímat opticky celou dlouhou stránku. Při omezení pohybu, skoku na kotvu nebo problémech s návratem přechod vypnout. Nezrychlí stažení HTML. Kritériem je čas k prvnímu čitelnému odstavci při studené návštěvě i přesnost návratu při teplé návštěvě. Kvůli animaci bych nepřidával nový klientský směrovač.
4. **Historii nechat dokumentu.** Z `WorldPageShell.tsx:131–196` odpadají `goView`, vlastní přepínání při `popstate` i obnova výšky mezi záložkami. Zůstane drobná obsluha zmenšující se hlavičky (dnes ř. 254–355), měření skutečné výšky, vyhrazené místo a `scroll-margin-top` nad nadpisy. Při návratu z mezipaměti znovu změřit hlavičku, vyhnout se novému skoku na začátek či příchozí fragment. Zachovat výšku obrázků už v HTML. Pokud se cíl skrývá v `details`, nejdřív otevřít předky.
5. **Rozlišit tři návraty.** Při Zpět a Vpřed je směrodatná obnovená poloha prohlížeče. Při novém vstupu má přednost platná kotva před `?resume=1`. Obnovení na výslovný pokyn použije uloženou kapitolu daného světa, případně relativní polohu. Při obyčejném příchodu začít nahoře. Z `src/lib/reader-desk.ts:5–29,124–144` zachovat poslední tři světy, jednu rozečtenou Kroniku, `headingId`, meze 5 a 95 i skrytý ukazatel. Zápis povolit až po ustálení cíle, aby výchozí nula nesmazala starou pozici. Klíče odvozovat od ID a jazyka, starý český záznam načíst jednou. Bez úložiště zůstane funkční kotva. Při změně domény se místní paměť sama nepřenese.
6. **Tisk.** Každé čtení má vlastní nadpis se světem, částí, datem úpravy a kanonickou adresou. V tisku skrýt plovoucí navigaci a akce, uvolnit vodorovné obaly a dlouhé tabulky, kontrolovat dělení stran a čitelnost pramenů. U uzavřených spoilerů nabídnout vědomou volbu, automatické rozevření by prozradilo děj. Stačí testovat tisk právě otevřeného dokumentu, společný mnohastránkový výtisk může počkat.

### Staré adresy a další jazyk

Zavedl bych jediný převod z `{locale, worldId, part, anchorId}` na cestu. `base-url.ts` připojí základ nasazení právě jednou. Zvolil bych české adresy bez jazykové předpony jako stabilní výchozí a později `/en/worlds/dark-souls/chronicle/`. Pokud má i čeština výslovně nést jazyk, vydat rovnou `/cs/svety/…`. Mezikrok se dvěma po sobě jdoucími přesuny stejné knihovny bych vynechal. U překladu propojit jen skutečné protějšky přes `hreflang`, samostatný `lang` a vlastní canonical. Překládaný nadpis má společný interní klíč kapitoly a mapu starých fragmentů. Chybějící překlad označit a odkázat na konkrétní české místo.

| Odkud vede dnes uložený odkaz | Cíl u varianty 1 za základem |
|---|---|
| `/worlds/dark-souls/?view=chronicle#kniha-treti` | `/svety/dark-souls/kronika/#kniha-treti` |
| `/worlds/dark-souls/?view=appendices#heslo-estus` | `/svety/dark-souls/faktografie/#heslo-estus` |
| `/worlds/dark-souls/?view=analysis#4-nosna-mezera-co-zustava-otevrene-a-vyklady` | `/svety/dark-souls/anatomie-vypraveni/#4-nosna-mezera-co-zustava-otevrene-a-vyklady` |
| `/worlds/dark-souls/?view=chronicle&resume=1` | `/svety/dark-souls/kronika/?resume=1` |
| `/worlds/dark-souls/?view=journeys` | `/svety/dark-souls/#putovani` |

**Na statických Pages** vytvořit pro každou starou cestu jeden malý dokument. Dnešní `src/layouts/RedirectPage.astro:22–30` předává celý dotaz za pevný cíl. Tady musí před navigací vybrat část z uzavřeného seznamu, odstranit `view` a ponechat jen podporované parametry podle cíle. Staré fragmenty přeložit slovníkem ID, již platné předat bez dvojího kódování. Při neznámé části použít známou kotvu, jinak domov světa. Při rozbité kotvě zachovat aspoň část. Provést jeden `location.replace` bez mezistanice a bez přijetí cizího cíle ze vstupu.

Statické HTML na stejné cestě neumí rozlišit hodnotu dotazu u čtenáře bez JS. V aliasu proto ponechat čitelné odkazy na všechny části a vynechat bezpodmínečné obnovení na Charakter. Alias mimo sitemap, s `noindex`, canonical na domov světa. Přesná stará záložka v klientu bez JS či bez vyhodnocení přesměrování zůstane omezením. U nových dokumentů vlastní absolutní canonical, titul, popis a `og:url` bez `resume` a fragmentu. Před spuštěním respektovat záměrné skrytí webu. `src/lib/sitemap.ts:29–32` má přidávat jen vydané kanonické dokumenty.

**Přepnout zdroje odkazů současně.** Vyhledávání názvu (`site-search-index.ts:35`) vede domů. Výsledek v textu (`text-search-index.ts:166–182` a skládání výsledku) vede podle části a stabilního ID přímo do kapitoly. Zachovat jediný průchod textem, rozlišit pole pro část, neduplikovat hlavičku a doporučení v každém záznamu. Samostatné indexy podle jazyka. Stejný převod používat v margináliích esejí, lístcích pojmů, odkazu z Poetiky, trasách a deníku plavby, v poslední četbě, obrázcích a Sdílet. U odkazů uvnitř Markdownu převádět při vykreslení cíle. V `src/lib/feed.ts:68–72` aktualizovat cesty, zachovat stálé `guid`, ať čtečky neohlásí všech 43 světů jako nové.

### Kolik se skutečně přenáší a v jakém pořadí postupovat

V této pracovní kopii je nejdelší zdroj včetně příloh a rozboru Half-Life s asi 8 418 položkami oddělenými bílými znaky. Před `## Přílohy` je maximum 4 863, počítáno i se značkami a metadaty. Desítky tisíc slov beru jako budoucí zátěžovou zkoušku. Dnešní vstupní HTML Dark Souls má 198 526 B, s gzip 43 010 B. Velikost již vykresleného vnitřku `#wp-panel` níže dává řádový odhad obsahu. Nezahrnuje okolní stránku a není měřením přenosu budoucí architektury.

| Obsah | HTML v bajtech | gzip v bajtech |
|---|---:|---:|
| Dark Souls, Kronika | 53 032 | 18 179 |
| Dark Souls, Faktografie | 22 683 | 4 427 |
| Dark Souls, Anatomie | 15 723 | 5 817 |
| Half-Life, Kronika | 86 392 | 28 712 |

Knihu bych kvůli těmto velikostem nedělil po kapitolách. Větší přínos má vynechat duplicitní data a dovoz celého Markdownu po spuštění klienta (`WorldPageShell.tsx:357–378`). Pro plánování při mechanickém násobení dnešních 22,40 s poměrem počtu stránek vychází asi 34 s proti 42 s bez aliasů. Je to hrubý rozpočet s nejistotou oběma směry. Sdílená kompilace, generování rejstříků, drahé parsování i levné aliasy mají různé náklady. Skutečný odhad získat ve stejné kopii ze tří sestavení každé zkoušky, zvlášť čas sestavení a bajty HTML.

1. Zamknout podobu cest, soupis dnešních cílů a mapu fragmentů. Přidat testy pěti převodů z tabulky, poškozené kotvy a základu `/` i `/Here-Be-Worlds/`.
2. Sestavit pilot Dark Souls a Half-Life, ověřit bez JS, ve vyhledávání, z lístku, v tisku, po obnovení a při Zpět z detailu. U dlouhého dokumentu přidat zátěžovou kopii v testu. Vyřešit případnou dvojí serializaci.
3. Rozšířit na 43 světů, před zveřejněním projít automaticky všechny místní odkazy i ID. Porovnat počty os, her a titulů mezi obrazovkou a statickým HTML. Staré adresy zachovat od prvního dne vydání.
4. Nakonec vyzkoušet přechod mezi dokumenty. Pokud zhorší příchod ke kotvě nebo návrat, vypustit jej. Další alternativní strukturu bych nezaváděl.

## D · Co bych udělal pro čtenáře během tří měsíců

Pořadí vyjadřuje očekávaný přínos. Nejvíc bych si cenil okamžiku, kdy člověk dovede vlastními slovy vysvětlit, proč se dva světy ocitly vedle sebe, a pošle někomu právě místo, kde o tom začal přemýšlet. Opravy z A a B bych řešil průběžně. Tady je devět zásahů do samotného čtení.

### 1 · Nechat nehráče dočíst Kopii bez originálu

**Pro koho a proč.** Učitelka literatury (1) a rodič (4) mohou o otázce totožnosti přemýšlet i bez jediné odehrané hodiny. Esej má účinný začátek. Představíte si, že někde běží další vydání vašich vzpomínek. Parfitův teleportér dodá společný příklad a šest světů dovolí vyzkoušet, kdy pomůže znalost hry a kdy stačí připomenout myšlenku z předchozí kapitoly. U šesti různých zkoušek téže otázky lze navíc pozorovat, zda už čtenář v šesté kapitole zvládne výklad sám. **Náročnost střední.**

**Jak by vypadala stránka.** Jedna esej a jedna adresa `/putovani/kopie-bez-originalu/`. Pod úvodní otázkou, nad začátkem prózy, vedle údaje o době čtení, jediná nenápadná textová volba „Hry neznáš? Ukázat krátké vysvětlivky“. Po zapnutí „Skrýt vysvětlivky“. Kdo přišel přímou cestou pro nehráče, dostane stejnou stránku s volbou zapnutou, například přes `?vysvetlivky=1`. Volba platí pro tuto esej a přežije návrat Zpět. Obyčejná adresa zůstane beze změny.

Na široké obrazovce využít místo dnešní první poznámky ke světu. Nahoře jméno světa, pod ním dvě věty o vztahu postav nebo o tom, čí rozhodnutí je ve hře, dole jediný odkaz do konkrétní části kroniky. Žádná další ilustrace ani sloupec. Na telefonu v režimu s vysvětlivkami krátký text po nadpisu příslušného světa, rozbalení jen pro další podrobnost. Při zapnutí uprostřed četby zachovat polohu odstavce. Při vypnutí odstranit i nadbytečné zastávky Tabem. V rozhraní zachovat tykání, v autorské poznámce oslovovat stejně jako v eseji.

**Kde se může čtení zastavit.** Následující místa vycházejí z průchodu `content/trails/kopie-bez-originalu.md`. Překážky jsou hypotézy pro zkoušku s lidmi. Prostřední sloupec popisuje úkol čtenáře. Vpravo je osnova minimální pomoci. Do prvního prototypu bych pustil jednu krátkou poznámku na svět a dvě redakční úpravy společné všem.

| Místo | Co musí čtenář udržet v hlavě | Co mu právě tady pomůže |
|---|---|---|
| Úvodem, ř. 16–24 | Kromě otázky kopie dostane šest her a odkaz na jiné putování. Má se nejdřív vrátit? | V režimu pro nehráče před výčtem jedna věta „Pro začátek si stačí představit, že se ráno probudíte vedle někoho, kdo si pamatuje celý váš včerejšek.“ Šest slovníkových poznámek by tady začátek zadusilo. |
| Teleportér, ř. 28–32 | Co je totožné a co pouze navazuje? | Teleportér nechat doznít. Pro pozdější připomenutí zachytit na ř. 30 cíl u vysvětlení vztahu R. Nevyžadovat odchod k Parfitovu medailonu. |
| Mass Effect, ř. 44–48 | Gethové, Legion, EDI a Shepard se objeví ve třech odstavcích. Kdo je tu s kým srovnáván? | V pořadí textu postavit vedle sebe dvě otázky. Kdy získá síť dělníků vlastní hlas? Je opravené tělo stále týž velitel? Legion je konkrétní Geth, EDI patří původně k lodi. Vynechat děj války. |
| Halo, ř. 58–60 | Klon dítěte a inteligence vzniklá ze skenu mozku se snadno slijí v jednu techniku. | Dva krátké řádky se stejnou stavbou. U dítěte má náhrada oklamat okolí. U Cortany se ptáme, co z předlohy přetrvalo v nové mysli. Vynechat vojenské zkratky. |
| Fallout, ř. 70–72, zpětně 36 | Syntetik vypadá jako člověk. Proč proti sobě stojí tři rozsudky a co je „druhý a čtvrtý postup“? | Institut vyrábí, Bratrstvo chce zničit, Železnice osvobodit. Ř. 36 žádné pořadí postupů nevypisuje. I v základním vydání místo čísel pojmenovat obě reakce, označení za nebezpečí a odstranění. |
| Horizon, ř. 80–84 | „Ve dvou dřívějších esejích“ zní jako povinná četba. Vztah R se vrací po desítkách odstavců. | Jedna předloha, Elisabet Sobecková, dvě odlišně vychované osoby, Aloy a Beta. U R krátce připomenout návaznost vzpomínek a záměrů. Nabídnout návrat k teleportéru. |
| Deus Ex, ř. 94–100 | JC a Paul jsou dvě osoby. Daedalus, Icarus a Helios tvoří jiný příběh. Kdo se vlastně s kým spojil? | Odlišit dvě fáze. Z Daedala a Ikara vzniká Helios. Teprve pak je ve hře možnost spojení s JC. Odlišit možnou volbu hráče od události před ní. Případ Adama zůstane zakrytý. |
| Cyberpunk 2077, ř. 108–114 | Ve dvou odstavcích musí čtenář oddělit postup, záznam, úložiště, nosič a dva lidi v jednom těle. | Uvést nejdříve V a Johnnyho. Pak stručně přiřadit Duševrahu pořízení kopie, Engramu záznam, Mikoshi úložiště a Relikvii čip. Pochybnost o pravdivosti vzpomínek neřešit za čtenáře. |
| Čtyři cesty a závěr, ř. 124–139, 149–153, 159–169 | Dlouhá tabulka a přechod k souřadnicím mohou zakrýt počáteční otázku. | Zachovat autorův závěr. U prvního čísla Vyhlídky použít stávající vysvětlení pólů. Na mobilu pojmenovat posuvnou tabulku podle jejího nadpisu. Po poslední větě už žádná další výkladová poznámka. |

Podklady k herním vztahům brát z `content/chronicles/`, zejména `mass-effect.md:93,152`, `halo.md` v oddílech o projektu SPARTAN-II a Cortaně, `fallout.md:180,234–235`, `horizon.md:107–134`, `deus-ex.md:137–143` a `cyberpunk-2077.md:46–84,121`. Výklad návaznosti osoby patří do eseje. Kdyby poznámka potřebovala další odborný pramen, vést ji přes stávající zpracování v `docs/prameny/`.

**P-201 · Co vyzradí zavřený blok** (střední, malá). Ř. 24 slibuje zakrytí největších odhalení a upozorňuje na menší zmínky. V prohlížeči bylo všech šest `details` zavřených. Přesto už jejich nadpisy ukazují „Nemesis jako sbor zavržených kopií“ a „Tělo v trezoru banky Palisade“. Tabulka na ř. 129–130 jmenuje databázi Nemesis i tělo v trezoru, ř. 135 a 139 dále rozvádějí podstatu Nemesis. Vyvrcholení obou scén zůstává skryté, motiv překvapení je ale předem znám. Použít neutrální titulky podle světa a otázky, v souhrnu ponechat jen mechanismus kopie, konkrétní výjimku vrátit do rozbalení. Tohle je druhá společná redakční úprava vedle odkazu na Douglasovou.

**Kde zasáhnout a co ubrat.** `src/lib/remark-essay-notes.ts:1–14` správně přeskakuje úvodní výčet, odkazy, tabulky a spoilery. Proto pilotní poznámku vázat na stabilní ID oddílu a ID světa. Nespoléhat na první výskyt jména uvnitř odkazu. `EssayPage.tsx:150–152,222–230,427–428` už zná marginálie a jejich otevření. Rozšířit obsah té stávající, nepřidávat vedle ní druhou. U nejdelšího odstavce hrozí, že čtenář bude luštit poznámku místo eseje. Jakmile potřebuje víc než dvě až tři krátké věty, zkrátit ji a odkázat na kroniku.

**Zkouška před rozšířením.** Dát několika nehráčům otevřít trasu bez předchozí instruktáže, střídat výchozí režim. Poznamenat první místo, kde potřebují jinou stránku, a zda se vrátí do věty. Po Horizonu se zeptat, proč totéž tělo nestačí k témuž životu. Na konci nechat čtenáře vybrat příklad pro někoho dalšího. Pokud ho od četby odvádějí spíš pojmy než hry, ponechat připomínku vztahu R a herní poznámky dál nešířit.

### 2 · Na Horizonu ukázat spor, který může autor prohrát

**Pro koho a proč.** Akademik (7), pochybovač (12) a datový vizualizátor (10) se potřebují dostat od slovního výsledku k rozhodnutí, na němž závisí. Nejpřesvědčivější ukázkou je svět, u kterého už data připouštějí druhou odpověď. **Náročnost střední.**

**Umístění.** `/about/#jak-atlas-vznika`, v `src/components/about/AboutPage.tsx:165–194` za čtvrtým krokem „Stránka světa“, před poznámkou o umělé inteligenci. Pod posledním odstavcem jediný rozbalovací řádek „Proč jsem u Horizonu váhal“ s trvalou kotvou `#spor-horizon`. Hned po otevření zopakovat ústřední dilema světa. Dále dvě krátké pasáže pod sebou, autorská volba a dvojice knižních odkazů. Na 390 px totéž pořadí. V Galerii u druhého zařazení a v profilu Horizonu pouze odkaz na tutéž ukázku. Přímý odkaz otevře i rozbalení.

**Co říkají data.** `data/worlds.json:5092–5093` se ptá, zda technologie svět uzdraví, nebo poslouží elitám jako zbraň. `data/meta/triad-types.json:63–65,83–85,154` u Horizonu uvádí hlavní `dilemma=zopakuje-se-to` a vedlejší `dilemmaAlso=cena-poznani`. Sporný je výběr hlavní otázky, existence obou čtení je v datech doložená.

**Osnova ukázky, nikoli hotový text.**

1. *Co se stalo.* Ve dvou větách vymezit Farův mor a obnovu světa pomocí GAIA. Dva odkazy do oddílů „Farův mor“ a „Projekt Zero Dawn“ (`content/chronicles/horizon.md:51–57,68–74`). Oddělit události od soudu nad nimi.
2. *Nejsilnější argument pro „Cenu poznání“.* Kolik ze své lidskosti smí člověk vyměnit za pokrok? Ukrýt konkrétní osud Teda Fara v Thébách (ř. 146) za upozornění na vyzrazení děje. Pokud by předmětem třídění byl osud jednotlivce, tento výklad by dostal přednost.
3. *Námitka proti vlastní volbě.* Samotný druhý výskyt vyspělé techniky ještě nedokazuje opakování chyby. GAIA právě technikou napravuje katastrofu. Čtenář musí mít možnost hlavní zařazení odmítnout.
4. *Proč přesto „Zopakuje se to?“* Změnit měřítko na dějiny světa. Co se po zničení APOLLA mohli lidé od předchůdců naučit (ř. 82)? Jak naložili s vlastní mocí Zenitové (ř. 128–136)? Uvést konkrétní kritérium autora, třeba kterou otázku potřebuje k výkladu první katastrofy i toho, co přijde po obnově. Závěr označit jako výklad.
5. *Co by autor změnil.* Kdyby hlavní jednotkou posouzení byl člověk měnící vlastní přirozenost, obě zařazení by si vyměnila místo. Ukázat přesně jeden důsledek této změny a jednu věc, která se jí nezmění.

**Dva skutečné odchody do Srovnání.** Otevřel jsem obě následující dvojice. Pod osnovou bych zobrazil odkazy „Co se vrací v Horizonu a Mass Effectu“ (`/compare/?w=horizon,mass-effect`) a „Co stojí pokrok v Horizonu a Resident Evilu“ (`/compare/?w=horizon,resident-evil`). V prvním srovnání má řádek Ústřední dilema dvakrát „Zopakuje se to?“. Ve druhém stojí vedle sebe „Zopakuje se to?“ a „Cena poznání“. Odkaz by měl vést přímo na pojmenovaný řádek triády, po Zpět ponechat ukázku otevřenou.

`src/lib/kin-worlds.ts:33–36` předává vedlejší hřích, vedlejší dilema vynechává. `src/lib/compare.ts:245–267,304–307` přidává shodu hlavních dilemat. Po myšlenkové výměně by tuto jednu shodu první dvojice ztratila a druhá získala. Motivy, souřadnice a nástroje vyprávění se tím nepohnou. Změnu celkového slovního verdiktu bez přepočtu neslibovat. V běžném Srovnání ponechat skutečná data.

**Cena pro stránku.** Delší metodická odbočka může oslabit osobní tón O atlasu. Zkrátil bych obecný výčet ve čtvrtém kroku, ponechal odkaz na Teoretické zázemí a ukázku nerozmnožoval na 43 světů. Zkouška uspěje, když čtenář dokáže s autorem nesouhlasit a zároveň správně předpoví, v jaké buňce se nesouhlas projeví.

### 3 · Dát zdroje k místu, kde se dá ohlásit chyba

**Znalec lore (3), novinář (6), pochybovač (12) · malá.** V `ChronicleReader.tsx:736–746` už vedle sebe stojí datum a možnost opravy. Mezi ně vložit „Zdroje této kroniky“, pokud v Anatomii skutečně existuje příslušný nadpis. Jeho ID převzít ze stejné funkce jako na ř. 403–425. Při příchodu ukázat nadpis a první položku. V opravě zachovat kromě data i známou kapitolu s možností ji odebrat. U skutečně opraveného sporného údaje připojit k datu jedinou větu, co se změnilo. Bez doložené opravy řádek vůbec nevznikne.

Dlouhé soupisy u každé věty by porušily rytmus kroniky. Vynechat opakovaný seznam literatury pod příběhem a neslibovat, že obecný seznam dokládá konkrétní větu. Ověřit, že od data lze zdroj otevřít jednou volbou a vrátit se k témuž odstavci.

### 4 · Z první obrazovky vést ke konkrétní otázce

**Učitelka (1), návštěvník na pět minut (5), typograf (8) · malá.** Titul, krátkou větu o 43 světech, hledání i kresbu bych zachoval. Dnešní „Hry neznáš? Začni putováním“ (`HomeIntro.tsx:234,1054–1056`) vede k dalšímu výběru ze 22 tras. Jakmile projde pilot, v témže místě zkusit „Hry neznáš? Když má někdo tvoje vzpomínky, je to ještě on?“ Otázka otevře přímo Kopii s vysvětlivkami. Pod ní stačí název eseje a čas z dat. U vstupu do rejstříku Putování ponechat možnost volit jinou otázku.

Na úzké obrazovce ohlídat nejvýše tři řádky navíc. Za místo bych zaplatil přesunem „Náhodný svět“ k procházení všech světů, pokud by první otázka jinak zmizela pod výřez. Měřítkem je, zda člověk během krátké návštěvy rozliší příběh jednoho světa od eseje napříč hrami. Nehodnotit podle počtu kliknutí na první odkaz.

### 5 · Odkaz má zopakovat výběr jeho odesílatele

**Student (2) a novinář (6) · střední.** Nejdřív S-201 a C-201. V řádku otevřeného hesla ukázat „Odkaz na heslo“, v trojici vedle aktivního páru nechat současný výběr a jedinou akci Sdílet. Na kartě po stažení i po otevření URL zvýraznit stejnou dvojici. U článku vycházet z jednoho data revize a jednoho odhadu času pro web i obrázek. Společný test vezme adresu z kopírování, otevře ji bez úložiště a porovná vybraný pár, nadpis či heslo.

Hrozí příliš mnoho ikon a parametrů. Nevkládat další sdílecí lištu, do odkazu poslat jen identitu cíle. Vynechat návratovou pozici, stav jiných filtrů a údaje z formuláře. Automatický obrázek pro každou kombinaci tří světů není třeba.

### 6 · Dovolit přesný výběr i bez trefení čtverečku

**Čtenář se slabším zrakem (11) a vizualizátor (10) · střední.** Začít u `CoordinateMap.tsx` a mřížky Souvislostí. Zachovat poměr velikostí a rozmístění bodů. Nad skupinou jediná instrukce z X-202. Při výběru obsazené buňky využít současný prostor pod mřížkou pro řádek obou hodnot a seznam plných jmen světů s většími cíli. Na telefonu dát seznam bezprostředně pod vybraný výřez a umožnit návrat na buňku. Klávesnicí jít po sousedních buňkách, Enter otevře stejný seznam. U jednotlivého bodu zachovat rychlou přímou volbu.

Zvětšení neviditelných zásahových ploch by mohlo vytvořit překryvy a falešná kliknutí. Uvnitř seznamu proto vypustit drobné duplicitní značky. Zkusit najít dva sousední světy se stejnými hodnotami prstem, při zvětšení 200 % a jen klávesnicí. Pokud by kroky přibyly i u osamoceného světa, zjednodušit otevření.

### 7 · Dát konci kroniky jeden srozumitelný další krok

**Student (2) a informační architekt (9) · malá.** V `src/components/chronicle/ChronicleEnd.tsx` využít už přítomnou dvojici příbuzných. U prvního souseda nahradit obecnou pobídku jedním důvodem, proč ho po právě přečtené kronice otevřít. U Dark Souls může čtenář začít od slovního vztahu „Sourozenci“ a jít rovnou na důkaz ve Srovnání s Elden Ringem. Důvod vybrat z konkrétní shody v `kinshipEvidence`, například z pojmenovaného společného tématu, po kontrole dat. Pokud žádný stručný a pravdivý důvod nevychází, nechat samotné jméno.

Vedle jména nabídnout volbu „Číst kroniku“ a pod důvodem „Porovnat s Dark Souls“. Na telefonu ukázat nejdřív jednu úplnou dvojici jména a důvodu. Ubrat obecný opakovaný štítek tam, kde nepřináší rozdíl. Hrozí řada zaměnitelných vět. Před nasazením projít pět sousedství napříč archetypy a vyřadit výklad, který by seděl i na náhodný pár.

### 8 · Rozlišit četbu a plavbu přímo při rozhodování

**Návštěvník na pět minut (5) a rodič (4) · malá až střední.** V `src/components/trails/TrailsIndex.tsx` a u dnešní trasy použít dvě přesné textové volby. Na příkladu Bohů jako břemene by pod otázkou stálo „Číst esej · 24 minut“ a „Proplout po Moři · 21 scén“. Počet scén vzít ze scénáře téže plavby, čas ze současných dat eseje. Při úzkém okně dva řádky se stejnou levou hranou. V záhlaví deníku zopakovat jméno trasy a současnou scénu, aby čtenář pochopil, kde je.

Opakování dlouhého popisu v každé položce by zhoršilo přehled. Nahradit dnešní obecné sloveso, vynechat časový odhad plavby, který závisí na čtenáři. Dokud adresa uchovává jen trasu, neslibovat návrat do konkrétní scény. Zkouška spočívá ve volbě krátké obrazové cesty bez předchozího otevření eseje.

### 9 · Zkrátit návrat k dnešní hádance

**Návštěvník na pět minut (5) a znalec lore (3) · malá.** V `HomeIntro.tsx:209–212,378–525` už jsou nahoře denní odkazy i dole `.hp-riddle`. Zkusit krátký odkaz „Hádanka dne“ u data v řádku pro dnešní obsah s cílem na nadpis hádanky. Po příchodu klávesnicí má další Tab patřit volbě dne či odpovědi. Po zodpovězení ponechat „O světě“ a tam, kde se hádá podpis, místo obecného odkazu nabídnout konkrétní ukázku nástroje ve světě. Pokud podklad chybí, zůstat u popisu.

Nevytvářet druhou kopii hádanky nad mapou. Prostor získat zkrácením opakované upoutávky na trasu lodi, nepřidávat další řádek při první návštěvě. Rizikem je vytlačení dlouhé četby ze vstupu. Lidé, kteří už hádanku znají, by ji měli otevřít jednou volbou a po odpovědi mít jasnou cestu k vysvětlení.

### Jak bych těch devět změn rozložil

| Kdy | Co skutečně dokončit | Podle čeho se rozhodnout dál |
|---|---|---|
| Týdny 1–4 | Ověřit místa zastavení u Kopie, vyrobit jednu trasu s pomocí. Připojit zdroje k revizi. Opravit přenos vybraného páru a hesla. | Pozorovat první místo, kde se lidé odpojí od argumentu. Příjemce odkazu v čistém okně musí vidět totéž. |
| Týdny 5–8 | Otevřít cestu z titulní stránky k ověřenému pilotu. Vydat spor o Horizon a prověřit jeden graf se skutečnou klávesnicí, čtečkou a telefonem. | Čtenář dokáže najít opačný výklad a ověřit jej. Uživatel grafu si dokáže zvolený svět znovu najít podle jména. |
| Týdny 9–12 | Upravit konec kroniky, volbu esej či plavba a návrat k hádance. Zopakovat návštěvu se stejnými lidmi po odstupu. | Nechat je bez nápovědy najít místo, ke kterému se chtějí vrátit, a doporučit je druhému. Pokud nic takového nenajdou, zjistit proč před dalším rozšiřováním. |

Do tříměsíčního plánu nezapočítávám plošný překlad ani současné přepsání celé prezentace. Rozhodnutí o cestách z C musí padnout před rozesíláním nových typů odkazů. Pilotní poznámky, rozbor i jádro navigace lze ověřit na dnešních stránkách. Pro zkoušky stačí dobrovolní čtenáři a zápis úkolu, místa zaváhání a výsledku. Počet návštěv jedné stránky by sám neřekl, jestli jí čtenář uvěřil.

## E · Před spuštěním a po přidání světa

### Pět věcí, které bych před spuštěním nedělal

1. **Nevyráběl bych 43 nových rozcestníků.** Dvojí vstup by zdržel čtenáře ještě před první kapitolou.
2. **Nepřepisoval bych všechny eseje pro začátečníky.** Jedna trasa ukáže, kdy problém vyřeší dvě věty a kdy je překážkou samotné pořadí argumentů.
3. **Neměnil bych váhy příbuznosti podle jediného sporu.** Zmizela by možnost názorně ukázat rozdíl mezi hranicí kategorie a výpočtem.
4. **Nespouštěl bych dlouhé animované přesuny mezi všemi stránkami.** Návrat ke konkrétnímu odstavci má větší cenu, obzvlášť na telefonu a při omezeném pohybu.
5. **Nedělal bych samostatné obrázky pro každou kombinaci světů.** Důležitější je aktuálnost existujících karet a stejné zadání ve sdíleném odkazu i na obrázku.

### Kontrolní seznam pro 44. a každý další svět

- [ ] ID, slug a `chronicleSlug` se nikde nekříží. Před `publishAt` se svět neprozradí v rejstříku, denní nabídce, mapě webu ani RSS. Po odkrytí vzroste každý relevantní součet právě jednou.
- [ ] V `data/worlds.json` sedí archetyp, přesah, pět souřadnic, témata a názvy. V `data/meta/triad-types.json` jsou hlavní i případná hraniční zařazení. Výklad odpovídá kronice.
- [ ] Vykreslí se všechny části kroniky, jedinečné kotvy, časová osa, právě jeden seznam her, slovníček a zdroje. Přímý odkaz na poslední heslo funguje i v mobilním zkráceném výpisu.
- [ ] Je připravena poloha a kresba na Moři, zkontrolovány překryvy jmen, ostrov na titulní mapě, plakát a trasy plaveb. Svět bez souřadnic nesmí tiše zmizet.
- [ ] Atlas, archetyp, témata, Hlubina, Galerie, Poetika a Mapa ukazují novou položku i správné počty. Přepočítat sousedy také u starých světů, otevřít jednu dvojici i trojici.
- [ ] Hledání názvu, vlastního jména a věty z kroniky vrátí správný cíl. Zpět, lístky, Putování, marginálie a uložené odkazy mají platné adresy i pod projektovým základem.
- [ ] Ověřit denní výběr, soubory hádanek včetně typu `cover`, platné možnosti odpovědi a případné opakování. Vyzkoušet den před a po odkrytí.
- [ ] Zkontrolovat poslední úpravu, údaje v opravě faktu, obrázky pro sdílení, titul a jazyk, canonical, sitemap a stabilní GUID v RSS. U chybějícího překladu nepředstírat hotovou jazykovou verzi.
- [ ] `npm test` a produkční sestavení. Porovnat obsah s LF i CRLF podle světů. Ve výstupu projít chybějící soubory a fragmenty, včetně tisku a první obrazovky bez JS.
- [ ] Na 390, 1024 a 1440 px oba motivy, klávesnice, velikosti cílů, zakázané úložiště, opožděná písma a axe po ustálení. Ověřit zejména nejdelší nový název, poslední sloupec, vysunutí legendy a konec tabulky.
