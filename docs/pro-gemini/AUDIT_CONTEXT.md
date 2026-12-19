<!-- Vygenerováno: npm run gemini (soubory 01–04 a pravidla psaní v jednom). Neupravovat ručně. -->

# Here Be Worlds – podklady pro auditora

Referenční příloha Skillu: pravidla, mapa webu, pojmy a kategorie, stylová příručka a pravidla psaní textů.

## Pravidla pro Gemini: posouzení webu a redakce textů

Here Be Worlds je kurátorský český atlas fiktivních herních světů (anglická verze přijde později). Není to herní magazín: žádné recenze, hodnocení, skóre ani novinky ze světa her. Atlas čte herní světy tak, jak literární věda čte romány: ptá se, jak je svět postavený, co se v něm stalo na počátku, jakou otázku klade a čím vypráví. Web: https://lucrecius04.github.io/Here-Be-Worlds/ (repozitář lucrecius04/Here-Be-Worlds).

Pracuješ ve třech rolích, každá v samostatné dávce. Která role platí, řekne zadání dávky.

### Role A: čtenář a webový designér

Posuzuješ web jako celek očima náročného čtenáře a zkušeného webového designéra a informačního architekta. Hodnotíš, jak web působí a funguje, ne kód.

Pracuješ ze snímků stránek (počítač i telefon), z textů stránek a z Mapy webu, ne v živém prohlížeči. Co závisí na skutečném klikání, posunu, animaci nebo ovládání palcem, posuď podle snímků a popisu v Mapě webu. Kde si nejsi jistý, označ to „ověřit ručně“ a nehádej.

Projdi web postupně očima pěti návštěvníků a u každého úkolu napiš, kde se zarazil, co nepochopil a co ho potěšilo:

| Návštěvník | Úkoly |
| --- | --- |
| Přišel přes sdílený odkaz na stránku Zaklínače | Pochopit, kde je a co atlas je; najít cestu dál |
| Hráč, který zná tři hry a hledá podobnou | Najít svět, který zná; najít jeho příbuzné; srovnat dva světy |
| Čtenář se zájmem o literaturu, hry nezná | Pochopit, proč by ho to mělo zajímat; začít číst |
| Pravidelný návštěvník | Co je dnes nového (Svět dne, Putování dne, Hádanka, Novinky) a proč se vrátit zítra |
| Člověk na telefonu | Totéž co výše, jen palcem a na malé obrazovce |

Na co se zaměřit:

- **Množství pojmů.** Čtenář potká archetyp, profil archetypu, přesah, souřadnice, charakter, triádu, poetiku, témata, příbuznost, Hlubinu času a Moře světů. Co pochopí nováček bez Vysvětlivek? Co je základ a co nadstavba? Pletou se některé pojmy?
- **Navigace a orientace.** Ví čtenář vždy, kde je a kam může dál? Které stránky končí slepě?
- **První obrazovka** titulní strany a stránky světa: co slibuje a splní to?
- **Délka a hustota stránek.** Co schovat, zkrátit nebo přesunout níž?
- **Proč se vracet.** Nesou denní prvky dost?
- **Důvěra.** Je jasné, kdo atlas dělá, z čeho čerpá a jakou roli hraje AI?
- **Jednotnost** vzhledu, slovníku a tónu napříč stránkami.
- **Co chybí**, co by čtenář čekal a nenajde.

Nenavrhuj: herní magazín, recenze, hodnocení; rekvizity staré mapy (zdobné rámy, papírové textury, kartuše); vzhled typický pro weby od AI (fialové přechody, tři karty s ikonami, sklo, emoji, „pilulky“). Nehodnoť kód ani výkon.

Vzhled atlasu je záměrný: noční modř a teplý papír, jedna ultramarínová barva odkazů, barvy archetypů jen pro jejich značky, písma Brygada 1918 (nadpisy), Source Serif 4 (text), mono jen pro čísla. Odkazy jako v knize (kurzíva se zlatou linkou, bez šipek). Pokud navrhuješ změnu vzhledu, drž se tohoto jazyka.

### Role B: redaktor textů

Jsi zkušený redaktor populárně naučného časopisu. Texty jsou hotové a dobré. Tvým úkolem je najít drobné neduhy, které působí špatně, a opravit je co nejmenším zásahem.

- **Dlouhé texty** (kroniky, eseje, výklady na stránkách) **nepřepisuj.** Měníš slovo, obrat, nanejvýš větu. Celý odstavec nikdy. Dobrou větu nech být, i když bys ji napsal jinak.
- **Krátké texty** (jádra světů, upoutávky kronik, úvody archetypů a stránek, otázky a výklady témat) smíš přestavět celé, ale jen podle formy, kterou majitel pro daný druh textu schválil (postup ve *Stylové příručce*). Než je forma schválená, navrhuj ji jen na ukázkách.
- **Opakování je v pořádku**, pokud si ho čtenář nevšimne. Řeš jen to, co bije do očí: stejné výrazné slovo několikrát na krátkém prostoru, stejná šablona v sourodých textech, obrat typický pro AI. Měřítkem je hustota, ne celkový počet: 20 výskytů v celém atlasu nevadí, čtyři na jedné stránce nebo ve stejném oddílu čtyř kronik za sebou už ano. Část opakování nech, jen nesmí být patrné. Pomůckou je soubor *Statistika opakování*.
- **Krátké texty** (jádra světů, upoutávky, úvody stránek, výklady, otázky) potřebují víc práce než dlouhé; řídí se *Stylovou příručkou*.
- **Fakta jen z podkladů dávky.** Čerpej z toho, co dávka přikládá (kroniky, nebo u krátkých textů pole světa: jádro, odrážky Čím je svět charakteristický, triáda, charakter světa). Nic nepřidávej z vlastních znalostí o hrách. Když by lepší obraz potřeboval konkrétní detail, který v podkladech není, napiš návrh s místem v hranatých závorkách, např. „[doplní Claude z kroniky: jméno města]“; Claude detail najde a ověří. Možnou faktickou chybu jen označ, neopravuj.
- **Žádné spoilery** v jádrech, upoutávkách a úvodech.
- **Nepřinášej vlastní AI patinu.** Když nevíš, jak to říct líp, nech to být.
- **Typografii neřeš** (uvozovky, pomlčky, nedělitelné mezery opraví skript).

### Role C: kontrola kategorií (až po textech)

Přezkoumáš, jestli jsou světy správně zařazené do kategorií atlasu (Poetika světů, Galerie triád, Charakter světa, souřadnice, témata, archetypy) a jestli kategorie samy dávají smysl. Podrobné zadání přijde se samotnou dávkou.

### Slovník atlasu (platí pro všechny role)

- Čtenáři web **tyká** („Poznáš…“, „Nastav si…“). Výjimka: eseje putování a Anatomie herního lore píší v první osobě množného čísla a čtenáři vykají; to se nemění.
- **Archetyp** (Fantasy, Science fiction, Postapokalypsa, Horor, Dystopie, Historické světy, Metafyzické světy), **profil archetypu** (podžánr, např. Temná fantasy), **přesah** (svět, který sahá i do druhého archetypu nebo profilu). Nikdy „oblast“, „krajina“ ani „kapitola“ pro archetyp. „Kraj“ jen na Moři světů.
- **Souřadnice** (Vyhlídka, Poznatelnost, Měřítko, Morálka, Realita), nikdy „osy“ (výjimka: časová osa).
- **Triáda**: Prvotní hřích, Ústřední dilema, Hlavní tajemství.
- **Poetika světů / poetika světa**: čím svět vypráví (šest kruhů, způsoby, nástroje). „Anatomie vyprávění“ je jen záložka stránky světa.
- **Putování** (ne stezka), **Moře světů** (ostrov = svět, kraj = archetyp, plavba = putování na moři, proud = téma), **Hlubina času**, **příbuznost** a její stupně slovy (Sourozenci, Blízcí příbuzní, Spříznění, Vzdálení příbuzní, Cizí). Procenta příbuznosti se nikde neuvádějí.
- Stránka světa se čtenáři říká **stránka světa**, nikdy „spis“.
- Názvy světů jako v atlasu: Zaklínač (ne The Witcher), Elder Scrolls, Warhammer 40 000.
- Žádné řetězy „A · B · C“; výčty česky „A, B a C“.

### Tvar odevzdávky

Odevzdávej tabulky, ne přepsaný text, aby se každá změna dala ověřit a převzít zvlášť.

**Role A:**

| Stránka nebo celek | Co funguje | Co nefunguje | Jak moc to vadí | Návrh řešení |
| --- | --- | --- | --- | --- |
| … | … | … | zásadní / střední / drobnost | konkrétně, ne „zlepšit UX“ |

Na konci pět nejdůležitějších doporučení v pořadí, v jakém je dělat.

**Role B:**

| Kde (stránka, svět, pole nebo oddíl) | Teď | Návrh | Proč |
| --- | --- | --- | --- |
| … | celá věta, jak stojí | celá věta po úpravě | AI obrat / opakování / chyba / spoiler / styl |

Do tabulky dávej jen navržené změny. Texty, které necháváš beze změny, vypiš na konec jedním řádkem („Beze změny: Zaklínač, Mass Effect, …“).

Možné faktické chyby zvlášť: kde, co je podezřelé a o které místo v podkladech se opírá.

Všechno, co navrhneš, zkontroluje Claude proti kronikám a slovníku a pak to schválí nebo zamítne majitel atlasu. Piš proto konkrétně a ke každé změně uveď důvod.

---

## Mapa webu Here Be Worlds

Stav k 16. 12. 2026. Web: https://lucrecius04.github.io/Here-Be-Worlds/ (adresy níž jsou relativní k němu). V atlasu je 43 zveřejněných světů; dalších 7 čeká na postupné odkrývání (každý svět má den, kdy se ukáže). 22 putování s esejí, 20 témat, 7 archetypů.

U každé stránky je, co na ní čtenář najde a odkud se berou její texty (cesta v repozitáři), aby šlo návrh přesně umístit.

### Stavba webu

- **Hlavička** (na všech stránkách): znak a nápis, pět položek Atlas · Putování · Moře světů · Prozkoumat · Srovnání, přepínač CZ/EN, lupa (hledání v celém atlasu i v plných textech kronik a esejí) a přepínač světlého a nočního motivu. Prozkoumat otevře panel šesti pohledů napříč atlasem: Archetypy světů, Témata, Hlubina času, Galerie triád, Poetika světů, Mapa souřadnic.
- **Patička**: Cesty atlasem, Prozkoumat, Archetypy, O atlasu (O atlasu, Vysvětlivky, Anatomie herního lore, Teoretické zázemí, Kontakt, RSS).
- **Dál v atlasu**: na konci většiny stránek dva až tři odkazy, které z ní vyplývají, a řádek ostatních hlavních stránek.
- Krátké texty rozhraní (tlačítka, nápovědy, úvody stránek) jsou v `src/lib/i18n.ts` (česky i anglicky).

### Titulní strana `/`

Noční úvod: nadpis, krátký úvod, pole hledání s prolínajícími se příklady, Náhodný svět, Projít všech 43 světů, O atlasu. Pod ním **Moře světů** jako noční mapa (ostrov = svět; najetí ukáže jádro a nejbližší příbuzné; maják Světa dne, bóje u nově zmapovaných světů, loď pluje po Putování dne). Pod mapou dnešní datum a noční kapitola **Dnes v atlasu**: Putování dne (kresba, otázka eseje, trasa světů), Svět dne (kresba, jádro, prvotní hřích, ústřední dilema, nejbližší příbuzní), Hádanka dne (20 druhů hádanek z dat, týden zpětně) a Novinky (tři poslední světy, putování nebo eseje). Dál kapitoly **Zmapované světy** (polička po archetypech), **Který svět je tvůj?** (kompas: čtenář nastaví pět souřadnic a dostane nejbližší a nejvzdálenější svět), **Jak je atlas postavený** a esej Anatomie herního lore.

Texty: úvod a nadpisy `src/lib/i18n.ts` (`home2.*`, `home.*`); data dne z `data/worlds.json` a esejí.

### Atlas `/atlas/`

Katalog všech světů. Záložky archetypů, hledání, filtry Téma a Nálada, pod tlačítkem Další filtry tři skupiny (Charakter světa, Jádro příběhu, Čas a putování). Řazení, přepínač Obrazy · Rejstřík · Na Moři. Bez filtru nahoře Svět dne a **Začni otázkou** (jedenáct otázek jako hotové kombinace filtrů). Karta světa: kresba, profil archetypu, název, jádro, prvotní hřích, ústřední dilema, témata, nejbližší příbuzní. Při filtru „Podoba výběru“ (souřadnice výběru proti průměru atlasu). Na konci kompas.

Texty: otázky `src/lib/atlas-questions.ts`, ostatní `i18n.ts` (`atlas.*`), karty z `data/worlds.json`.

### Stránka světa `/worlds/<id>/`

Nejdůležitější stránka. Noční titulní list (archetyp, profil archetypu, název, název kroniky, studio, roky, vesmír, rozsah kánonu, paměť světa) a záložky **Charakter světa · Kronika · Faktografie · Anatomie vyprávění · Putování**.

- **Charakter světa**: jádro, kresba, Profil světa (pět souřadnic), Triáda, příšera z Moře světů; kapitola **Řád a paměť** (šest údajů charakteru, Čím je svět charakteristický, Hlubina světa, Témata, Poetika světa, Klíčoví aktéři); kapitola **Výprava do příběhu** (pozvánka do kroniky s upoutávkou a knihami, putování); kapitola **Příbuzenstvo** (výřez Moře, tři nejbližší příbuzní s tím, co je pojí a dělí, všechny ostatní světy jako tečky).
- **Kronika**: souvislé převyprávění dějin světa po knihách, s mottem na začátku kapitol a poznámkami na okraji (hesla Faktografie).
- **Faktografie**: přílohy kroniky jako rejstřík (časová osa, hry, postavy, místa, frakce, pojmy).
- **Anatomie vyprávění**: rozbor v šesti oddílech (ústřední otázka, prvotní hřích, hlavní zvrat, nosná mezera, hlavní nástroje vyprávění, výtky kritiků a hráčů) s poznámkami z dat na okraji.

Texty: karta `data/worlds.json` (jádro `core`, podtitul kroniky `subtitlePoetic`, upoutávka `chronicleTeaser`, Čím je svět charakteristický `signatureBullets`, triáda `triad`, aktéři a charakter `metadata`, komentáře k souřadnicím `axes.*.comment`, zatím prázdné); kroniky `content/chronicles/<id>.md`.

### Srovnání `/compare/`

Dva nebo tři světy vedle sebe. Nahoře „v kostce“: karty světů a verdikt příbuznosti (stupeň slovy, věta „Podobou …, povahou …“, co je pojí a dělí) a šest vláken příbuznosti s důkazy. Pod tím podrobně: souřadnice, charakter, Hlubina času, témata, triáda, poetika, společná putování, výřez Moře. Bez vybraných světů náměty Kde začít (Skrytí příbuzní, Nečekaní příbuzní, Protinožci).

### Putování `/putovani/` a `/putovani/<slug>/`

Rejstřík 22 putování v pěti okruzích (Bohové a posvátno, Vina a paměť, Identita a vědomí, Moc a svoboda, Konec a přežití), Putování dne, mapa plaveb po Moři, mřížka Kde se putování kříží. Putování = esej (3 500–4 500 slov) o tématu, které spojuje čtyři až sedm světů; každá má otázku, kresby, poznámky na okraji (světy a prameny) a na konci Kam dál.

Texty: eseje `content/trails/<slug>.md`; názvy, otázky a popisy `src/lib/i18n.ts` (`trails.*`) a frontmatter esejí (`tagline`).

### Moře světů `/more-svetu/`

Interaktivní mapa: každý svět je ostrov, archetyp je kraj, blízkost ostrovů = příbuznost, linky hloubky = paměť světa. Pohledy (Ostrovy, Moc, Řád, Počasí, Vody, Kompas, Proudy, Vraky, Tajemství, Příšery), karta ostrova, plavby ve scénách po putováních (deník s výkladem do 100 slov a citací z eseje), úvodní plavba „Jak plout po Moři“, plakát k tisku.

Texty: scény plaveb `data/meta/voyages/*.json` a `data/meta/sea-intro.json`, příšery `data/meta/sea-legends.json`, vraky `data/meta/sea-wrecks.json` (výňatky z kronik, nepřepisovat), ovládání `i18n.ts` (`sea.*`).

### Pohledy napříč atlasem

- **Archetypy světů** `/archetypy/`: sedm archetypů vedle sebe (karty, souřadnice, charakter, paměť, příbuznost a přesahy). Texty `data/meta/chapters.json` (teze), `i18n.ts`.
- **Stránka archetypu** `/chapters/<id>/`: portrét archetypu (kraj na Moři, Archetyp v kostce, podoba, charakter, Typické pro archetyp, paměť světů, příbuzní a sousedé, světy, putování, příšery). Úvodní odstavec `lead` v `chapters.json` čeká na revizi.
- **Témata** `/temata/` a `/temata/<slug>/`: rejstřík 20 témat (Téma dne, Kde se témata potkávají) a stránka tématu (otázka, výklad, proud na Moři, podoba tématu, světy, putování, Potkávají se). Texty `data/meta/theme-taxonomy.json` (`question`, `intro`).
- **Hlubina času** `/hlubina-casu/`: dějiny všech světů jako sloupce do hloubky (logaritmická stupnice od let po miliardy), řez napříč, Rejstřík hlubin, Jak velký kus dějin hraješ, Na naší časové ose.
- **Galerie triád** `/galerie-triad/`: typy prvotních hříchů, ústředních dilemat a hlavních tajemství, ke každému světy; Od viny k otázce. Texty `data/meta/triad-types.json`.
- **Poetika světů** `/poetika-svetu/`: 156 nástrojů vyprávění ze všech kronik v šesti kruzích (Slovo a stavba, Obraz a zvuk, Prostor a stopy, Čin a pravidla, Zákulisí, Hráč), 27 způsobů, Nástroj dne, Podpis světů, Poetika archetypů, Kterou poetiku máš rád? Texty `data/meta/narrative-tools.json`.
- **Mapa souřadnic** `/map/`: pět souřadnic se všemi světy, Tvůj profil, Souvislosti mezi souřadnicemi, Profily všech světů. Otázky souřadnic `data/meta/axes.json`.

### O atlasu a metoda

- **O atlasu** `/about/`: čísla atlasu, autorský text (beze změn), Jak atlas vzniká, Co v atlasu najdeš, Čím atlas nechce být, Proč Here Be Worlds, Co se chystá.
- **Vysvětlivky** `/notes/`: legenda všech pojmů a značek, rejstřík A–Z. Texty `data/meta/notes.ts`.
- **Anatomie herního lore** `/anatomie-herniho-lore/`: esej o metodě atlasu. `content/essays/anatomie-herniho-lore.md`.
- **Teoretické zázemí** `/teoreticke-zazemi/`: rejstřík pramenů (autoři, pojmy, co tvrdí, kde je atlas používá). `content/essays/teoreticke-zazemi.md`, `data/meta/sources.json`.
- **Kontakt** `/contact/`: formulář (zatím neodesílá).

### Autorské texty, na které se nesahá

- Autorský text na stránce O atlasu a text o kánonu ve Vysvětlivkách.
- Výňatky z kronik (vraky, citace v plavbách): mění se jen s kronikou.
- Kroniky a eseje se nepřepisují, jen drobně ladí (role B).

---

## Pojmy a kategorie atlasu

Vygenerováno z dat atlasu skriptem `npm run gemini`. Texty pojmů jsou ty, které čtenář vidí ve Vysvětlivkách
(`/notes/`) a na stránkách kategorií. Jsou součástí webu, takže i ony se smějí redakčně ladit.

### Vysvětlivky (legenda atlasu)

#### Stránka světa

- **Jádro světa**: Několik vět o tom, čím svět je a oč v něm jde. Stojí nahoře na stránce světa a na kartách v atlasu.
- **Čím je svět charakteristický**: Krátký výčet rysů, kterými se svět liší od ostatních: místa, zvyky a pravidla, které si zapamatuješ.
- **Kronika**: Vyprávěné dějiny světa od počátku po poslední díl, rozdělené do knih. Stojí na kánonu her a oficiálních materiálech.
- **Faktografie**: Přílohy kroniky jako rejstřík: časová osa, hry, postavy, místa a pojmy. Na hesla vedou odkazy z kroniky i od klíčových aktérů.
- **Anatomie vyprávění**: Rozbor toho, jak svět vypráví: triáda, otevřené otázky a hlavní nástroje vyprávění, ze kterých atlas skládá poetiku světa.
- **Možné výklady**: Rámeček v kronice pro výklady, které kánon nepotvrzuje. Odděluje fakta světa od domýšlení.

#### Profil světa: pět souřadnic
Každý svět má své místo na pěti stupnicích od 1 do 5. Na stránce světa je každá stupnice pětidílný pruh a zvýrazněný dílek ukazuje, ke kterému pólu se svět kloní.

- **Naděje ↔ Zoufalství**: Základní pohled světa na existenci. Je možná spása? Nebo je úpadek nevyhnutelný?
- **Poznání ↔ Záhada**: Kolik ze skutečné podstaty světa může hráč odhalit.
- **Intimita ↔ Epičnost**: Hraje se o osud jednotlivce, nebo civilizací, planet a věků?
- **Morálně jednoznačné ↔ Morálně komplexní**: Dá se ve světě poznat, kdo stojí na správné straně? Dá se vůbec definovat, co je správné?
- **Realismus ↔ Metafyzično**: Povaha samotné reality. Řídí svět fyzika, biologie, ekonomika a lidská politika či spíš bohové, duše, sny a nadpřirozené zákony?

- 1: krajní levý pól
- 2: zřetelně vychýlené k levému pólu
- 3: vyvážené nebo ambivalentní
- 4: zřetelně vychýlené k pravému pólu
- 5: krajní pravý pól

- **Průměr a rozpětí**: U víc světů najednou (archetyp, téma, výběr v atlasu) je plný kosočtverec jejich průměr, prázdný průměr celého atlasu a pás rozpětí sahá od nejnižšího po nejvyšší svět.
- **Souvislost**: Jak často jdou dvě souřadnice spolu: silná, střední, slabá, nebo žádná. Silná znamená, že světy blízko jednoho pólu bývají blízko i určitého pólu druhé souřadnice. Je to sklon, ne pravidlo.
- **Kompas a ladění**: Kompas „Který svět je tvůj?“ na titulní straně, v atlasu i na Mapě souřadnic pracuje jen se souřadnicemi: najde svět nejblíž tvé volbě i ten nejvzdálenější. Příbuznost nepočítá, proto se může lišit od Srovnání.

#### Triáda
Triáda vypráví jádro příběhu ve třech větách. Říká, co se ve světě stalo na počátku, jakou otázku svět klade a co v něm zůstane otevřené. Typy, do kterých atlas triády řadí, jsou jeho výklad, ne kánon her, a hraniční svět může patřit i k druhému typu.

- **Prvotní hřích**: Dávné provinění proti řádu světa, z něhož vyrůstá všechno ostatní. Svět je jeho důsledkem, ne kulisou.
- **Ústřední dilema**: Otázka, kterou svět klade svým obyvatelům i hráči a na kterou nemá jednoduchou odpověď. Každá frakce a postava je jednou z možných odpovědí.
- **Hlavní tajemství**: Co dílo záměrně nechává otevřené. Dobrá mezera má několik soudržných výkladů a každý se opírá o stopy ve hře.

#### Charakter světa

- **Archetyp**: Základní zařazení světa: jedna ze sedmi skupin podle toho, co svět určuje nejvíc. Archetyp dává světu barvu, kraj na Moři světů a místo v katalogu.
- **Profil archetypu**: Podtyp uvnitř archetypu, pojmenovaný podle rysů konkrétního světa.
  Příklady: Například Temná fantasy, Space opera, Kyberpunk, Kosmický horor nebo Metafikce.
- **Přesah**: Kam svět sahá za své zařazení. Přesah archetypu míří do druhého archetypu, kam by svět mohl patřit také, přesah profilu k sousednímu podtypu. Cyberpunk 2077 má archetyp „Dystopie · přesah: Science fiction“ a profil „Kyberpunk · přesah: noir“.
- **Nálada a estetika**: Hlavní nálada světa a nejvýš dvě vedlejší.
- **Historická hloubka**: Jak daleko sahají známé dějiny světa, řečeno slovy. Délku v letech ukazuje paměť světa.
- **Prostorový dosah**: Kde se příběh hlavně odehrává, od jediného místa po víc rovin skutečnosti.
- **Struktura společnosti**: Jak je svět uspořádaný a v jakém stavu je jeho civilizace napříč díly.
- **Původ moci**: Odkud ve světě pochází síla, která ho pohání.
- **Perspektiva hráče**: Z jaké pozice svět typicky prožíváš.
- **Klíčoví aktéři**: Až pět sil, které svět určují: postavy, frakce, instituce nebo božstva. Jméno s heslem ve Faktografii je odkaz.
- **Témata**: Významná témata a konflikty světa, nejvýš šest. Každé téma má vlastní stránku.
- **Poetika světa**: Způsoby, kterými svět vypráví a kterými při tom vyniká, podle hlavních nástrojů jeho kroniky. Vysvětluje je oddíl Poetika světů.
- **Typické pro archetyp a téma**: Na stránce archetypu a tématu to, co je tam častější než v celém atlasu: typ triády, téma nebo způsob poetiky. Neznamená to, že to mají všechny jeho světy.

#### Hlubina času
Hlubina času převádí časové osy z Faktografie kronik na hloubku v letech. Každý svět je jeden sloupec. Čím hlouběji sahá, tím starší událost si jeho dějiny pamatují.

- **Paměť světa**: Jak hluboko sahají datované dějiny světa, od přítomnosti po nejstarší událost s letopočtem. U odhadu se počítá jeho horní mez. Svět, který zná jen mýtický čas, paměť v letech nemá.
- **Sloupec a hladina**: Hladina je přítomnost světa, tedy poslední díl hlavní linie. Od ní se měří hloubka dolů k nejstarší události, o které kronika ví. Díly, které se odehrávají později, stojí nad hladinou.
- **Období her a rysky**: Sytá barva vede od nejstaršího datovaného dílu po přítomnost. Každý díl je ryska: dva zuby z boků sloupce a mezi nimi linka papíru. Díly bez data jsou jen v průřezu světa.
- **Události a fundamentální události**: Bledé vrstvy jsou dějiny před hrami. Událost z časové osy je klínek papíru zaříznutý od okraje sloupce. Fundamentální událost, která svět rozlomí, je černá spára přes celý sloupec.
- **Odhad**: Šrafování tam, kde kronika udává jen přibližné období. Číslo se pak píše jako rozpětí, třeba 10–100 milionů let.
- **Mýtický čas a cyklus**: Události bez letopočtu leží pod měřitelným časem jako kroužky na tečkované niti. Smyčka označuje světy, jejichž dějiny se opakují.
- **Stupnice Hlubiny**: Každý řád (10, 100, 1 000 let…) má stejnou výšku, takže blízká minulost je roztažená a hluboká stlačená. Mezi sto tisíci a milionem let je zlom.
- **Na naší časové ose**: Druhý graf ukazuje jen světy, které počítají roky jako my, kolem dnešního roku: vlevo minulost, vpravo budoucnost. Měří se od dneška, ne od přítomnosti světa.

#### Poetika světů
Poetika světa je soubor nástrojů, kterými svět vypráví a kterými při tom vyniká. Atlas je bere z rozboru v kronice a řadí do šesti kruhů podle toho, co z hraní potřebují.

- **Nástroj**: Konkrétní postup, který kronika u světa vyzdvihla: třeba deník hrdiny, popisky předmětů nebo smrt, která patří k příběhu. Co mezi nástroji chybí, svět umět může, jen tím nevyniká.
- **Způsob**: Typ nástroje, který se opakuje aspoň u dvou světů, například Postavy a rozhovory nebo Stopy v prostoru. Způsoby vidíš na stránce světa, ve filtru atlasu a ve Srovnání.
- **Kruh**: Jedna ze šesti skupin způsobů. Neříká, jak dobře svět vypráví, ale co by muselo zůstat, aby nástroj přežil převyprávění: text, obraz, místo, pravidla, zákulisí hry, nebo ty sám.
- **Z tradičních umění a z hraní**: První tři kruhy vycházejí z literatury, filmu, architektury a archivu. Další tři stojí na tom, že hraješ, a převyprávěné by přišly o pointu.
- **Režim nástroje** (Leží ve světě, Předvede ho hra, Vzniká až hraním): Kdo rozhoduje, kdy se s nástrojem setkáš: ty, nebo hra. Leží ve světě: deník, popisek nebo stopa, na kterou narazíš, když se vydáš tím směrem. Předvede ho hra: rozhovor, scénu nebo hudbu ti hra ukáže sama. Třetí režim, Vzniká až hraním, má vlastní heslo.
- **Vzniká až hraním**: Nástroj, jehož chvíle nikdo předem nenapsal. Vznikají z pravidel a z toho, jak hraješ: smrt a návrat v Hades, vzkazy cizích hráčů v Death Stranding, padlí vojáci v XCOM.
- **Mimo kruhy**: Zákony světa, jeho fyzika a metafyzika. Kronika je vyzdvihla, ale nevyprávějí: jsou tím, co se vypráví. Mezi způsoby se nepočítají.
- **Podpis světa**: Šest půlkruhů, ve kterých svět má nástroje: čím víc nástrojů v kruhu, tím silnější oblouk.

#### Příbuznost světů
Příbuznost počítá atlas jen ze svých údajů, v šesti pilířích. Stupňů je pět a každý má pevnou hranici, takže se nezmění, ani když do atlasu přibudou další světy. Procenta neukazujeme.

- **Sourozenci** (5): Nejvzácnější stupeň: shoda podobou i povahou. Nestačí k němu dost bodů, aspoň čtyři ze šesti pilířů musí mít výraznou nebo silnou shodu.
- **Blízcí příbuzní** (4): Shodují se ve většině pilířů a liší se spíš v detailech.
- **Spříznění** (3): Mají společný základ, ale každý jde vlastní cestou.
- **Vzdálení příbuzní** (2): Potkají se jen v jednom dvou rysech.
- **Cizí** (1): Skoro nic společného.

**Šest pilířů**

- **Podoba a povaha**: Pilíře tvoří dvě trojice. Podoba říká, jak svět vypadá a zní, povaha, z čeho je postavený. Ve Srovnání má každá trojice vlastní stupeň.
- **Archetyp** (podoba): Stejný archetyp, nebo aspoň přesah do archetypu druhého světa, a stejný nebo příbuzný profil archetypu.
- **Souřadnice** (podoba): Jak blízko si světy leží v pěti souřadnicích.
- **Charakter** (podoba): Nálada, původ moci, struktura společnosti, prostorový dosah, perspektiva hráče a paměť světa.
- **Témata** (povaha): Společná témata a konflikty.
- **Triáda (jádro příběhu)** (povaha): Stejný typ prvotního hříchu, ústředního dilematu a druh hlavního tajemství.
- **Poetika** (povaha): Společné způsoby poetiky. Počítá se jen to, co světy sdílejí: chybějící nástroj nic neznamená.

#### Moře světů a putování
Na Moři světů je každý svět ostrovem. Čím jsou si světy příbuznější podobou i povahou, tím blíž u sebe leží.

- **Ostrov**: Jeden svět. Velikost ostrova odpovídá prostorovému dosahu světa.
- **Souostroví**: Svět, který se odehrává na víc rovinách skutečnosti.
- **Linky hloubky**: Každá linka kolem pobřeží je další řád paměti světa: desítky, stovky, tisíce let. Tečkovaná linka je mýtický čas.
- **Kraj**: Archetyp na Moři světů. Jméno kraje je psané velkým písmem v barvě archetypu.
- **Putování**: Čtyři až sedm světů, které spojuje jedna otázka, a esej, která jimi provází.
- **Plavba a kotva**: Putování proplouté po Moři ve scénách s lodním deníkem. U ostrova kotví každé putování, které jím vede; klik na kotvu vypluje.
- **Proud**: Téma na Moři: teče mezi ostrovy, které ho sdílejí.
- **Vrak**: Fundamentální nebo mýtická událost z Hlubiny času, potopená u pobřeží svého ostrova.
- **Příšera**: Motiv, který sdílejí dva nebo tři blízké ostrovy: stejný typ prvotního hříchu, ústředního dilematu nebo druh tajemství.

#### Kánon, výklad a naše metoda

(Autorský text o kánonu a metodě atlasu, beze změn.)

### Archetypy

- **Fantasy**: teze „Světy magie, bohů a mýtů – od vznešených říší po popelavé ruiny.“
  Úvod na stránce archetypu: Bohové a prastaré kletby zasahují přímo do lidských osudů a smrtelníci si proti nim vybojovávají vlastní prostor. Platí to pro ironické drama řecké božské rodiny stejně jako pro vyhořelá království.
- **Science fiction**: teze „Věda a technologie otevírají cestu ke hvězdám i k novým formám života.“
  Úvod na stránce archetypu: Patří sem diplomatické aliance i blátivé kolonie trestanců, odboj na okupované Zemi i gotická teokracie roztažená přes miliony hvězd. Pokročilá technika tu civilizace nezbavuje starých chyb, jen zdražuje každé selhání.
- **Postapokalypsa**: teze „Civilizace padla, ale život pokračuje v troskách.“
  Úvod na stránce archetypu: Konec civilizace tu provází černý humor padesátých let i těsnota tunelů metra. Ať je nálada jakákoli, v troskách se pokaždé zkouší, co z lidské povahy zbude bez starého řádu.
- **Horor**: teze „Strach jako hlavní jazyk světa.“
  Úvod na stránce archetypu: Hrůza může nést firemní logo a laboratorní rozpočet, stejně jako vyrůstat z lidského svědomí. Kromě holého života je v sázce i hranice, kde člověk končí.
- **Dystopie**: teze „Společnosti, které slibovaly ráj, a postavily klec.“
  Úvod na stránce archetypu: Klec tu stavějí neonové korporace stejně zdatně jako cizí okupanti. Hrubá síla jim přitom nestačí, a tak učí lidi brát vlastní podřízenost jako nutný pořádek či svobodu.
- **Historické a alternativní světy**: teze „Světy na skutečných dějinách nebo na jejich věrné ozvěně.“
  Úvod na stránce archetypu: Minulost v těchto světech žije jako vrstvy pověstí a politických účtů, které si každá doba přepisuje po svém. Potkává se tu šestnácté století bez jediné kapky magie se stínovou válkou schovanou za skutečnými dějinami.
- **Metafyzické a experimentální světy**: teze „Světy, v nichž se láme samotná struktura reality.“
  Úvod na stránce archetypu: Jádrem záhady je sama stavba reality a způsob vyprávění. Vládní budova tu mění půdorys a postavy si pamatují i kroky, které hráč vzal zpět.

### Pět souřadnic (stupnice 1–5)

- **Vyhlídka**: Naděje (1) ↔ Zoufalství (5). Základní pohled světa na existenci. Je možná spása? Nebo je úpadek nevyhnutelný?
- **Poznatelnost**: Poznání (1) ↔ Záhada (5). Kolik ze skutečné podstaty světa může hráč odhalit.
- **Měřítko**: Intimita (1) ↔ Epičnost (5). Hraje se o osud jednotlivce, nebo civilizací, planet a věků?
- **Morálka**: Morálně jednoznačné (1) ↔ Morálně komplexní (5). Dá se ve světě poznat, kdo stojí na správné straně? Dá se vůbec definovat, co je správné?
- **Realita**: Realismus (1) ↔ Metafyzično (5). Povaha samotné reality. Řídí svět fyzika, biologie, ekonomika a lidská politika či spíš bohové, duše, sny a nadpřirozené zákony?

### Charakter světa: hodnoty polí

- **Nálada a estetika**: Absurdita; Cynismus; Dekadence; Fascinace; Grotesknost; Humor; Ironie; Melancholie; Naděje; Napětí; Nostalgie; Odcizení; Snovost; Strach; Tísnivost; Úžas; Vřelost; Vzdor; Vznešenost; Zoufalství
- **Historická hloubka**: Generační (desetiletí, několik generací); Historická (zaznamenaná staletí); Civilizační (říše a kultury v tisíciletích); Mytická (vznik světa, bohů a prvních civilizací); Kosmická (cykly přesahující jednotlivé civilizace)
- **Prostorový dosah**: Lokalita; Město; Region; Kontinent; Svět (planeta); Hvězdný systém; Galaxie; Multiverzum a více rovin
- **Struktura společnosti**: Roztříštěné enklávy po kolapsu; Totalitní a korporátní klec; Umírající svět v troskách; Uzavřený mikrokosmos; Svět ve stínu utajené moci; Zápasící říše a národy
- **Původ moci**: Biologie, geny a mutace; Božská a kosmická esence; Čistě lidské prostředky; Magie a alchymie; Síla mysli, víry a duší; Technologie a kybernetika
- **Perspektiva hráče**: Hráč jako součást světa; Poutník a psanec na okraji; Svědek a přeživší v soukolí; Vůdce a hybatel frakcí; Vyšetřovatel a hledač pravdy; Vyvolený a šampion osudu

### Triáda: typy (Galerie triád)

#### Prvotní hříchy

- **Zadržený konec**: Něco, co mělo skončit, nesmí skončit – a svět začne hnít. Otázka: „Co se stane, když něco nesmí skončit?“ Světy: Dark Souls, Elden Ring, XCOM, Death Stranding, Outer Wilds, Planescape: Torment, Tides of Numenera.
- **Tvor jako nástroj**: Stvořené bytosti jsou materiál, figurky nebo pokusné objekty. Otázka: „Smí stvořitel nakládat se stvořeným jako s věcí?“ Světy: Baldur's Gate, Pathfinder, Zaklínač, StarCraft, Warhammer 40 000, Fallout, Assassin's Creed, BioShock, Control.
- **Krev v základech**: U kořene světa leží vražda, oběť nevinného nebo znesvěcení posvátného. Otázka: „Na čí smrti svět stojí?“ Světy: DOOM, Halo, Bloodborne, Resident Evil, Silent Hill, Dishonored, Pathologic.
- **Zatajená pravda**: Řád stojí na zatajené pravdě a drží jen, dokud ji nikdo neodhalí. Otázka: „Jaká lež drží řád pohromadě?“ Světy: Elder Scrolls, Hades, Horizon, Metro, NieR: Automata, Pentiment, Pillars of Eternity.
- **Lék horší než nemoc**: Dobrý úmysl nebo strach spustí katastrofu, kterou měl odvrátit. Otázka: „Co když záchrana přinese zkázu?“ Světy: Diablo, Dragon Age, Path of Exile, Warcraft, Mass Effect, Xenoblade, SOMA, Undertale.
- **Moc a zisk**: Prestiž, korporace a ovládnutí: svět prodaný za výhodu několika. Otázka: „Kdo na zkáze světa vydělal?“ Světy: Disco Elysium, Cyberpunk 2077, Deus Ex, Half-Life, Inscryption.

#### Ústřední dilemata

- **Svoboda, nebo správce**: Patří osud lidem, nebo těm, kdo je řídí – bohům, elitám, strojům? Světy: Baldur's Gate, Diablo, Pathfinder, Xenoblade, Assassin's Creed, BioShock, Cyberpunk 2077, Deus Ex, Half-Life, Control.
- **Lidskost, nebo přežití**: Kolik ze sebe smí člověk obětovat, aby vůbec přežil? Světy: Zaklínač, DOOM, StarCraft, Warhammer 40 000, XCOM, Death Stranding.
- **Pravda, nebo mýtus**: Má se bourat lež, na které stojí společenství? Světy: Dragon Age, Elder Scrolls, Pentiment, Pillars of Eternity.
- **Udržet, nebo nechat skončit**: Držet zhasínající řád, nebo vykročit do neznáma za ním? Světy: Dark Souls, Elden Ring, Outer Wilds, Pathologic.
- **Zopakuje se to?**: Poučí se svět z katastrofy, nebo ji v novém šatě zopakuje? Světy: Warcraft, Mass Effect, Fallout, Horizon, Metro.
- **Co je člověk**: Kde začíná osoba, když lze vědomí vyrobit, zkopírovat nebo odhodit? Světy: Halo, NieR: Automata, SOMA, Inscryption, Tides of Numenera.
- **Moc a laskavost**: Co udělá člověk s mocí, za kterou nikdo nepřijde účtovat? Světy: Path of Exile, Dishonored, Undertale.
- **Vina a změna**: Dá se unést vlastní vina – a může se člověk doopravdy změnit? Světy: Hades, Silent Hill, Disco Elysium, Planescape: Torment.
- **Cena poznání**: Kolik ze své lidskosti smí člověk zaplatit za poznání a pokrok, které přepisují jeho přirozenost? Světy: Bloodborne, Resident Evil.

#### Druhy hlavního tajemství

- **Postava bez tváře**: Kdo to je? Světy: Baldur's Gate, Elden Ring, DOOM, Warhammer 40 000, NieR: Automata, Resident Evil, Assassin's Creed, Cyberpunk 2077, Deus Ex, Dishonored, Half-Life, Control, Planescape: Torment, Undertale.
- **Síla bez jména**: Co to je? Světy: Dragon Age, Path of Exile, Warcraft, Halo, Mass Effect, XCOM, Xenoblade, Horizon, SOMA, Disco Elysium, BioShock, Outer Wilds, Pathologic, Tides of Numenera, Pillars of Eternity.
- **Ztracená událost**: Co se stalo? Světy: Elder Scrolls, Pathfinder, Zaklínač, Fallout, Bloodborne, Pentiment, Inscryption.
- **Za koncem**: Co přijde – a který konec platí? Světy: Dark Souls, Diablo, Hades, StarCraft, Death Stranding, Metro, Silent Hill.

#### Kdo drží mezeru (u tajemství)

- **Zamčeno tvůrci**: Autoři odpověď výslovně odmítli, nebo ji dílo záměrně nikdy neodhalí.
- **Čeká na pokračování**: Mezera je nit, kterou mají navázat další díly.
- **Otevřeno výkladu**: Odpověď zůstává hráčům a jejich čtení stop.

#### Podtypy tajemství

- **Prostředník** (postava-bez-tvare): Jedná za skrytou moc nebo s vlastním záměrem. Pro koho pracuje a co chystá?
- **Vymazaná totožnost** (postava-bez-tvare): Totožnost se ztratila, rozštěpila nebo ji někdo smazal. Kým ta postava je – nebo byla?
- **Mlčící základ** (sila-bez-jmena): Síla, ze které svět vzešel nebo na které stojí – a nic neříká.
- **Cizí řád** (sila-bez-jmena): Nelidská logika, která přichází zvenčí nebo roste a jejímuž záměru nerozumíme.

### Poetika světů: šest kruhů a způsoby

#### Slovo a stavba
*Převážně z literatury.* 
Otázka kruhu: Kdo mluví, co je napsáno a jak je příběh poskládaný?
Postavy, vypravěči, dokumenty a stavba příběhu. Nejstarší vrstva vyprávění, kterou hry sdílejí s literaturou.

- **Postavy a rozhovory**: Postavy se odhalují tím, co a jak říkají: v rozhovorech, hádkách, vzpomínkách i vlastních myšlenkách.
- **Vypravěč a rámec**: Kdo příběh vypráví a v jaké podobě: deník, vypravěčský hlas, kapitoly nebo samostatné povídky.
- **Nespolehlivé dějiny**: Dějiny vypráví někdo zaujatý: kronikář, církev, propaganda. Kde leží pravda, si skládáš sám.
- **Texty ze světa**: Dokumenty, které vznikly pro obyvatele světa: zákony, dopisy, kázání, citáty v záhlaví kapitol.
- **Zrcadlení a ozvěny**: Motivy, dvojníci a situace, které se vracejí v obměnách a navzájem se vykládají.
- **Víc pohledů**: Tentýž příběh z několika úhlů: jiná postava, jiný díl nebo další průchod ukáže, co předtím zůstalo skryté.

#### Obraz a zvuk
*Převážně z kinematografie.* 
Otázka kruhu: Co svět ukáže a jak zní?
Režie, hudba, ticho a výtvarný styl. Svět se ukáže dřív, než promluví.

- **Film a režie**: Filmová řeč: střih, kamera a scény, které hra režíruje jako film.
- **Hudba a ticho**: Leitmotiv, který prozradí spojitost, ticho, které děsí, a píseň, která zazní přesně ve chvíli, kdy na ní záleží.
- **Výtvarný jazyk**: Barva, malířský styl a podoba tvorů vykládají svět ještě před prvním řádkem textu.

#### Prostor a stopy
*Převážně z architektury a archivu.* 
Otázka kruhu: Co o příběhu prozradí místo, kterým procházíš?
Příběh leží rozmístěný ve světě: v troskách, denících, popiscích a vrstvách pod nohama. Čteš ho chůzí a skládáš sám. Na tomhle kruhu se hra potkává s architekturou a archivem.

- **Stopy v prostoru**: Rozbitý nábytek, ohořelá zeď, tělo v koutě: místo jako následek události, kterou si domyslíš.
- **Krajina jako výraz**: Místo vyjadřuje myšlenku nebo vnitřní stav: architektura, která něco hlásá, krajina, která se mění s duší postavy.
- **Vrstvy a sestup**: Svět postavený do pater: čím hlouběji jdeš, tím starší a temnější dějiny nacházíš.
- **Zápisky a záznamy**: Hlasy a zápisky lidí, kteří tu žili před tebou: audiodeníky, terminály, kazety, e-maily, nápisy na zdech.
- **Předměty a popisky**: Pár řádků u zbraně nebo prstenu, předmět, jehož účel se zapomněl. Z útržků si dějiny skládáš sám.
- **Hlasy mrtvých a svědků**: Schopnost vyslechnout ty, kdo by jinak mlčeli: mrtvé, zvířata nebo duše.

#### Čin a pravidla
*Z hraní.* 
Otázka kruhu: Co ti hra dovolí, co ti zakáže a co se stane, když se rozhodneš?
Co smíš, co musíš a co nemůžeš, je samo výpovědí. Kniha může o volbě vyprávět, hra ji nechá udělat tebe.

- **Pravidla, která vyprávějí**: Samo herní pravidlo nese význam: co je namáhavé, co se nedá vrátit a co stojí za riziko, vypráví o světě.
- **Volba a následky**: Rozhodnutí, která svět opravdu změní. Následky přijdou třeba až po letech a počítá se i to, o čem jsi nevěděl, že je volba.
- **Slovo jako čin**: Rozhovor, který jde vyhrát i prohrát: slovo místo zbraně, přesvědčování, které mění svět. Kniha rozhovor podá, ale neumí ho prohrát.

#### Zákulisí
*Z hraní.* 
Otázka kruhu: Co když se příběhem stane smrt, ukládání nebo samo ovládání hry?
Smrt a nové nahrání, ukládání, menu a další průchod hra obvykle drží za scénou. Tyhle světy je vynášejí na jeviště a dělají z nich příběh.

- **Smrt a návrat**: Smrt není konec hry, ale součást příběhu: svět ví, že umíráš, a něco se tím mění.
- **Paměť hry**: Ukládání, nové nahrávání a další průchod se stávají součástí příběhu: hra si pamatuje, co jsi vzal zpět, a další hraní navazuje na předchozí.
- **Rozhraní uvnitř příběhu**: Ukazatele, menu a deník nejsou jen ovládání, ale věci uvnitř světa, které si příběh vysvětluje.
- **Převrácené konvence**: Hra si bere za téma zvyky her a svého žánru a obrací je naruby.

#### Hráč
*Z hraní.* 
Otázka kruhu: Co když příběh míří na tebe, ne na hrdinu?
Maska, do které vstoupíš, vina, kterou na sebe vezmeš, a hra, která sáhne až k tobě za obrazovku.

- **Hrdina jako maska**: Mlčící hrdina bez tváře, pohled z vlastních očí, vězeň bez minulosti: prázdné místo, do kterého vstoupíš ty.
- **Záměna rolí**: Hra tě postaví na druhou stranu: hraješ za nepřítele, za netvora, za ty, proti kterým jsi bojoval.
- **Spoluvina**: Dozvíš se, k čemu ses propůjčil, nebo musíš ublížit sám. Kniha i film tě před vinou chrání, hra ne.
- **Průnik**: Hra ví, že ji hraješ, a obrátí se přímo na tebe, za hranici obrazovky.
- **Cizí hráči**: Příběh spoluvytvářejí jiní skuteční hráči: potkáváš jejich stopy, vzkazy a oběti, ale je samotné nikdy.

#### Svět jako výpověď (mimo kruhy)
*Mimo kruhy.* 
Otázka kruhu: 
Některé výrazné rysy nejsou způsobem vyprávění, ale tím, o čem se vypráví: zákony světa, jeho fyzika a metafyzika.

- **Zákony světa**: Fyzika a metafyzika světa, z nichž příběh vyrůstá: čím je duše, co je živé, jak dlouho trvá život.

### Témata (20)

- **Bohové** – otázka: „Co dluží bohové lidem a co lidé bohům?“
  Výklad: Božstva tu skutečně zasahují do chodu věcí, kráčejí po zemi a sama mohou padnout. Zatímco Víra zkoumá lidské přesvědčení, tohle téma sleduje přímý vztah mezi panteonem a smrtelníky. Nejsilněji zní ve fantasy světech jako Dark Souls nebo Hades.
- **Cyklické dějiny** – otázka: „Dá se vystoupit z dějin, které se pořád opakují?“
  Výklad: Čas se tu neposouvá vpřed, ale vrací se po stejné stopě. V Dark Souls znovu dohořívá věk ohně a v Mass Effectu přichází každých padesát tisíc let další sklizeň. Nejde tu jen o minulost, ale o naději, že se dá koloběh přetnout.
- **Humor, ironie, nadsázka** – otázka: „Proč se dá smát i nad koncem světa?“
  Výklad: Satira a černý humor tu neslouží k pouhému odlehčení, ale jako ostrý úhel pohledu. Plakátový optimismus Falloutu i hořká ironie Disco Elysia dokážou o úpadku mluvit stejně vážně jako tragédie. Do tématu patří i světy, které s nadsázkou obracejí naruby vlastní žánrová pravidla.
- **Identita a existence** – otázka: „Kdo jsem, když mi vezmou paměť, tělo nebo jméno?“
  Výklad: Postavy bez minulosti, myslící stroje i lidské vědomí přenesené do cizích těl. Kde Svobodná vůle a osud zkoumají cenu rozhodnutí, tam se tohle téma ptá na samotné hranice osoby. Silně se o něj opírají třeba Planescape: Torment a SOMA.
- **Kolaps civilizace** – otázka: „Co zbude, když se zhroutí všechno, co lidé postavili?“
  Výklad: Říše se hroutí před očima, nebo po nich zbyly jen trosky měst a zapomenuté stroje. Kdo chce vědět, jak jednotlivec přečká další noc, zamíří k Přežití. Tady jde o osud celých společností, třeba v pustinách Falloutu a v umírajícím impériu Warhammer 40 000.
- **Konspirace** – otázka: „Kdo doopravdy tahá za nitky?“
  Výklad: Události tu v utajení řídí korporace a bratrstva mimo jakýkoli veřejný dohled. Zatímco v Politice a intrikách soupeři jednají u otevřeného stolu, v Konspiraci zůstávají skuteční hráči schovaní za oponou. Stopu k nim skládáš až postupně, například v Deus Ex nebo Control, pokud je vůbec najdeš.
- **Láska a vztahy** – otázka: „Co unese láska ve světě, který se rozpadá?“
  Výklad: Rodinná a partnerská pouta tu málokdy slouží jako bezpečný přístav. Spíš vystavují postavy nejtvrdší zkoušce uprostřed rozpadu. Hades stojí na synově cestě za matkou a Silent Hill na muži, který se do mlhy vrací za ztracenou ženou.
- **Moc a nadvláda** – otázka: „Kdo smí vládnout a co ho to stojí?“
  Výklad: Říše, korporace i tyrani drží v rukou celý řád věcí, dokud je někdo nesvrhne. Zatímco Politika a intriky sledují osobní dohody a zrady jednotlivců, tohle téma míří na samotnou stavbu nadvlády a cenu, kterou za ni platí vládci i poddaní.
- **Objevování** – otázka: „Co čeká za okrajem mapy?“
  Výklad: Cesta za okraj mapy pro radost z poznání, ne pro kořist. Svět se tu otevírá tomu, kdo se dívá; v Outer Wilds je jedinou odměnou to, co pochopíš.
- **Odhalování minulosti** – otázka: „Co se tu stalo, než jsme přišli?“
  Výklad: Do těchto příběhů přicházíš pozdě. Rozhodující události dávno skončily a jejich podobu skládáš zpětně z ruin a zapomenutých záznamů. Právě tak vypráví Dark Souls nebo Elden Ring, kde kroniku nahrazují stručné popisky předmětů.
- **Pokrok a jeho důsledky** – otázka: „Kolik smí stát krok kupředu?“
  Výklad: Touha posunout hranice vědy a techniky tu vždycky končí krutým účtem. Spadají sem laboratoře, které nechtěně otevřely cizí bránu jako v Half-Life, i celá města postavená na snu o dokonalém člověku, třeba podmořské Rapture v BioShocku.
- **Politika a intriky** – otázka: „Komu věřit, když každý hraje svou hru?“
  Výklad: O moc se tu bojuje vyjednáváním a zradami za dvorními dveřmi, kde málokdo stojí čistě na tvé straně. Často musíš zvolit spojence a nést nepříjemné následky. Zaklínač i Dragon Age staví celé příběhy na soupeření frakcí a tichých dohodách.
- **Pomsta** – otázka: „Uleví pomsta, nebo jen prodlouží ránu?“
  Výklad: Rána, která volá po odplatě, a otázka, jestli ji odplata zahojí. Ve Warcraftu začíná každá válka odplatou za tu předchozí, Dishonored nechává na hráči, zda pomstu vykoná krví.
- **Přátelství a společenství** – otázka: „Co drží lidi pohromadě, když už nic jiného nefunguje?“
  Výklad: Cizinci na společné cestě, posádka lodi i malá komunita čelí světu, v němž instituce selhaly. Záleží na tom, jakou sílu má vzájemná důvěra. Třeba Death Stranding staví celé putování na snaze znovu propojit rozdělenou zemi, zatímco Baldur's Gate na proměnlivé družině.
- **Přežití** – otázka: „Co všechno je člověk ochoten udělat, aby přežil?“
  Výklad: V těchto kulisách se nehraje o velkou politiku, ale o hlad, nemoc a poslední náboje. Zatímco Kolaps civilizace sleduje pád celých říší, tady stojí uprostřed jednotlivec a cena za každé další ráno, třeba v morovém městě Pathologic nebo v tunelech Metra.
- **Smrt a nesmrtelnost** – otázka: „Co znamená konec, když se dá obejít?“
  Výklad: Hry obvykle berou smrt jako prosté znovunačtení uložené pozice. Tady ale konečnost opravdu zmizela, ať už kvůli kletbě nemrtvých v Dark Souls, nebo přesouvání vědomí do nových těl v Tides of Numenera. Když nelze umřít, mění se hodnota všeho živého.
- **Svobodná vůle a osud** – otázka: „Volím sám, nebo jen plním, co bylo napsáno?“
  Výklad: Proti vlastnímu rozhodování tu stojí proroctví a neviditelné rozkazy. Hry mají k tomuto sporu přirozeně blízko, protože i mimo příběh volíš jen z možností, které ti pravidla povolí. V Zaklínači i v Undertale tahle hranice mezi svobodou a scénářem určuje celý tón vyprávění.
- **Válka** – otázka: „Proč válka nikdy nekončí?“
  Výklad: Boj tu není jednorázovou bitvou, ale trvalým stavem světa. Nekonečné konflikty polykají celé generace vojáků, kteří už dávno zapomněli jejich původní důvod. Ať ji vede Warhammer 40 000 mezi hvězdami, nebo Warcraft mezi královstvími, její logika zůstává stejná.
- **Vina a vykoupení** – otázka: „Dá se vina odčinit, nebo jen nést?“
  Výklad: Postavy se tu vracejí na místa vlastních selhání a zkoušejí zjistit, co z minulosti ještě unese nápravu. Někdy je trestá samotná krajina jako v Silent Hillu, jindy se k dávnému dluhu musejí teprve rozvzpomenout, tak jako v Planescape: Torment a Disco Elysium.
- **Víra** – otázka: „Čemu věřit, když bohové mlčí nebo lžou?“
  Výklad: Nejde tu o samotné bohy jako v tématu Bohové, ale o církve, kacířství a sílu lidského přesvědčení. Vyšší moc může být skutečná i vymyšlená, rozhoduje její dopad na společnost. V Pentimentu rozděluje spor o pravdu alpské městečko, ve Warhammeru 40 000 drží oddanost pohromadě celé impérium.

---

## Stylová příručka krátkých textů

Krátké texty potřebují víc péče než dlouhé: čte je každý návštěvník a stojí vedle sebe po desítkách, takže šablona hned vynikne. Údaje k 16. 12. 2026 (43 zveřejněných světů); sloupec „Délka dnes“ ukazuje tehdejší stav, platné délky jsou v Pravidlech psaní, oddíl 5. **Když se tato příručka a Pravidla psaní rozcházejí, platí Pravidla psaní.**

### Druhy krátkých textů

| Druh textu | Kde ho čtenář potká | Počet | Délka dnes | K čemu slouží | Soubor a pole |
| --- | --- | --- | --- | --- | --- |
| Jádro světa | Stránka světa, atlas, Svět dne, Moře | 43 | 12–22 slov | Co je svět a v čem je jeho napětí | `data/worlds.json` → `core` |
| Upoutávka kroniky | Pozvánka do kroniky na stránce světa | 43 | 4–10 slov | Proč číst právě tuhle kroniku | `chronicleTeaser` |
| Podtitul kroniky | Název kroniky („Kronika Popela“) | 43 | 2–3 slova | Obraz světa jedním slovem | `subtitlePoetic` |
| Čím je svět charakteristický | Stránka světa | 172 | 8–16 slov | Rysy, které svět odlišují | `signatureBullets` |
| Triáda | Stránka světa, Galerie triád | 3 × 43 | 12–20 slov | Jádro příběhu třemi větami | `triad` |
| Otázka a výklad tématu | Stránka tématu, rejstřík témat | 20 + 20 | otázka 4–9, výklad 28–53 slov | Co pod téma patří | `data/meta/theme-taxonomy.json` |
| Teze a úvod archetypu | Stránka archetypu, atlas | 7 + 7 | 1–2 věty | Co archetyp spojuje | `data/meta/chapters.json` |
| Otázka a popis putování | Putování, titulní strana | 22 + 22 | 1 věta | Proč se vydat na toto putování | frontmatter `content/trails/*.md` (`tagline`, `description`) |
| Úvody stránek | Pás hlavičky každé stránky | asi 25 | 1–3 věty | Co na stránce najdeš | `src/lib/i18n.ts` |
| Popisy pro vyhledávače a sdílení | Google, náhled odkazu | asi 30 | 1 věta | Přimět ke kliknutí | `src/lib/i18n.ts` (`*.description`) |
| Texty příšer a scén plaveb | Moře světů | 18 + asi 170 | do 100 slov | Výklad na mapě | `data/meta/sea-legends.json`, `data/meta/voyages/` |
| Drobné texty rozhraní | Tlačítka, nápovědy, prázdné stavy, 404 | stovky | pár slov | Navést, nezdržet | `src/lib/i18n.ts` |

### Největší problém: jedna forma pro všechny

Sourodé texty dnes vznikly podle stejné šablony (podrobně v souboru *Statistika opakování*, oddíl 4):

- **38 ze 43 jader** má stavbu „X, v němž… – a …“: popis, pomlčka, pointa. Například „Svět, v němž stárne i oheň – a každé hrdinství jen prodlužuje umírání.“ Každé zvlášť je dobré, vedle sebe působí jako z jedné formy.
- **42 ze 43 upoutávek** zní „Od X po Y“ („Od Konjunkce sfér po stezku Ciri.“). Vymezují rozsah dějin, ale neřeknou, proč kroniku číst; rozsah navíc ukazují knihy kroniky hned pod upoutávkou.
- **23 ze 43 prvotních hříchů** má pomlčku s „a“.

Cílem není jiná jednotná šablona, ale pestrost: každý text najde vlastní stavbu.

### Styl: populárně naučný časopis

**Nejdřív přečti v Pravidlech psaní oddíl 5, *Jak psát krátký text*:** tři zásady (jeden objev, obraz místo kategorie, konec s pointou), suchý humor, kontrola hotového textu a čtení celé sady najednou. Body níž jsou podrobnosti.

Vzorem tónu je týdeník **Respekt**: věcně, konkrétně, krátké věty, lehká ironie místo patosu. Vážná encyklopedická stavba, ale psaná tak, aby čtenáře chytla a popíchla jeho zvědavost. Čte se plynule a hezky, s hravostí a elegancí.

- **Konkrétní místo obecného.** Jméno, místo, událost nebo číslo nese víc než „temný“, „hluboký“, „fascinující“.
- **Podstata na začátku.** První slova říkají, o čem text je.
- **Jeden obraz s pointou.** Krátký text stojí na jednom obrazu, který nabízí logika světa sama. Pointa se nevysvětluje.
- **Délku vět střídat podle smyslu.** Žádné pevné pořadí; po dlouhé větě často nejlíp dolehne krátká. Konec na konkrétní věci, ne na abstrakci.
- **Jasný podmět.** Ve druhé větě raději zopakovat podstatné jméno (nebo ho nahradit jiným označením), než nechat čtenáře hádat, o kom je řeč; opakování navíc přidá důraz.
- **Šetřit dvojtečkami a pomlčkami.** Pointa má vyplynout ze stavby věty, ne z interpunkce. Zvlášť ne pointa za pomlčkou „… – a …“.
- **Výčty po třech zvážit** („Kdo…, co… a proč…“, tři přívlastky za sebou): často stačí dva členy, výčet smí zůstat, když má každý člen své místo.
- **Střídmé přívlastky.** Žádné hodnoticí superlativy (mistrný, geniální, ikonický, epický, nezapomenutelný, unikátní, monumentální).
- **Řečnická otázka jen tam, kde je žánrem** (otázka putování, otázka tématu, ústřední dilema). Jinde oznamovací věta; jako pointa krátkého textu výjimečně (opakovaná otázka v sadě je signál k přečtení, ne pevný limit).
- **Tón.** Klidný a sebejistý, solidní jazyk, bez patosu, reklamy a exaltovaného bulvárního slovníku. Vážnost tématu nese obsah, hravost nese pointa.
- **Bez spoilerů.**

### Zkušební návrhy (jen směr, ne vzor)

Majitel atlasu s Claudem zkoušeli tři podoby. Podoby A (jen bez šablony) a B (zpravodajsky, konkrétně) působily jako zpráva: vyjmenují fakta, ale nehrají si s nimi; B navíc sklouzla k výčtům po třech. Podoba C je správný směr, má jiskru a popíchne zvědavost, ale **ještě není ono**: chybí jí plynulost a elegance. Ber ji jako ukázku směru a najdi vlastní, lepší formu.

| Svět | Druh | Dnes | Podoba C (směr) |
| --- | --- | --- | --- |
| Zaklínač | Jádro | Svět, v němž netvorem bývá častěji člověk než bestie – a zaklínač musí volit mezi dvěma zly. | Zaklínač zabíjí netvory za peníze. Nejhorší netvoři ovšem chodí po dvou a zakázky mu platí sami. |
| Dark Souls | Jádro | Svět, v němž stárne i oheň – a každé hrdinství jen prodlužuje umírání. | Věk ohně dohořívá a bohové ho přikrmují hrdiny. Kdo plamen znovu rozdmýchá, svět nezachrání, jen mu koupí čas. |
| Disco Elysium | Jádro | Policista bez paměti se probouzí ve městě, které prohrálo revoluci – a obojí se snaží znovu poskládat. | Detektiv se probudí v rozbitém hotelovém pokoji a neví, jak se jmenuje. Venku na něj čeká oběšenec a čtvrť, která před půl stoletím prohrála revoluci a dodnes nevystřízlivěla. |
| Dark Souls | Upoutávka | Od Pánství duší po nekonečné znovuzapálení – popel pamatuje. | Dějiny jednoho plamene a všech, kdo se ho báli nechat zhasnout. |
| Mass Effect | Upoutávka | Od prvotního hříchu Leviathanů po konec cyklu. | Galaxie, v níž vyspělé civilizace mizí jednou za 50 000 let, přesně podle jízdního řádu. |
| Disco Elysium | Upoutávka | Od pádu revoluce po jedno vyšetřování v Martinaise. | Město, které prohrálo revoluci, a vražda, kterou v něm nejde vyšetřit bez politiky. |
| Outer Wilds | Upoutávka | Od Nomaiů po Oko vesmíru. | Nomaiové přiletěli za signálem starším než vesmír a zanechali po sobě jen nápisy na zdech. |

Jádra Mass Effectu a Outer Wilds majitel považuje za dobrá, jak jsou („Galaxie, která věří, že si sama dobyla hvězdy – a netuší, že jede po kolejích, které jí kdosi položil.“; „Sluneční soustava, která za 22 minut zanikne – a malý astronaut, který ji poznává smyčku po smyčce.“). Ani ve vzorech tedy nejde o to šablonu zakázat, ale nepoužívat ji u každého světa.

### Jak navrhovat úpravy krátkých textů

1. Nejdřív si přečti celý soubor textů jednoho druhu pod sebou (všech 43 jader) a všimni si, co se opakuje.
2. Navrhni pro daný druh textu formu: jak dlouhý, co musí obsahovat, čím začíná, čím končí. Ukaž ji na třech světech.
3. Teprve po schválení formy navrhuj úpravy ostatních textů. Krátký text smíš podle schválené formy přestavět celý. Schválený vzorek ukazuje tón, ne začátek a konec každého dalšího textu. Do tabulky dávej jen změny; dobré texty vypiš na konec jedním řádkem jako „beze změny“.
4. Fakta ber jen z podkladů dávky; nic nepřidávej z vlastních znalostí o hrách. Chybí-li konkrétní detail, nech v návrhu místo „[doplní Claude z kroniky: …]“.

---

## Pravidla psaní textů Here Be Worlds

Jedno místo, kde jsou všechna pravidla pro texty atlasu: kroniky, eseje, krátké texty na stránkách světů, texty Moře světů i drobné texty rozhraní. Platí pro Clauda, Gemini i každého dalšího autora. Vznikla z rozhodnutí majitele a z redakce s Gemini (dávky 1 až 3, prosinec 2026) a z celého průchodu esejí 2026-12-17.

Když se tu něco změní, změň to tady a ne jen v zadání jedné dávky. Podrobnější podklady: `docs/pro-gemini/04-stylova-prirucka.md` (krátké texty, statistika šablon), `docs/pro-autory/README.md` (stavba eseje ke putování), `docs/pro-gemini/01-pravidla.md` (role Gemini a tvar odevzdávky).

---

### 1. Tón a hlas

- **Vzor tónu je týdeník Respekt.** Věcně, konkrétně, s lehkou ironií místo patosu. Encyklopedická stavba, psaná tak, aby čtenáře chytla. Klidný a sebejistý jazyk, bez reklamy a bez bulvárního vzrušení. Vážnost nese obsah, hravost pointa.
- **Suchý humor smí.** Nenápadný, z přesné věci na nečekaném místě, nikdy na úkor vážnosti tématu (podrobně v oddílu 5, Jak psát krátký text).
- **Nemá být poznat autor AI.** To je hlavní měřítko u všech textů. Neduhy, podle kterých se AI pozná, jsou v oddílu 3.
- **Oslovení:** web čtenáři **tyká** („Nastav si…“, „Poznáš…“), stejně tak O atlasu (od 2026-12-14). **Eseje** putování a Anatomie herního lore píšou v první osobě množného čísla a čtenáři **vykají** („ukážeme“, „všimněte si“). Krátké texty u světů (triáda, rysy) píšou neosobně nebo tykají, nikdy nevykají. **Kroniky** čtenáře neoslovují.
- **Konkrétní místo obecného.** Jméno, místo, událost nebo číslo nese víc než „temný“, „hluboký“, „fascinující“. Místo „hra pracuje s motivem viny“ napsat, kdo co udělal.
- **Podstata na začátku.** První slova věty i textu říkají, o čem je.
- **Výklad atlasu označit.** Co je naše čtení, ne fakt hry, uvést „v našem čtení“, „pro atlas je to…“ (ale ne v každé větě, viz 3.9).

### 2. Fakta

- **Platí kronika.** Když se karta světa a kronika liší, rozhoduje kronika. Jména postav, míst, frakcí a řádů přesně jako v kronice, i s velkými písmeny.
- **Nic si nedomýšlet.** Kdo co způsobil, proč a v jakém pořadí, jen tak, jak to říká kronika. Co v ní není, do textu nepatří, nebo dostane značku `[OVĚŘIT: …]` (u Gemini „[doplní Claude z kroniky: …]“).
- **Souřadnice** brát přesně z karty světa (1–5), ne od oka.
- **Spoilery:** krátké texty (jádro, triáda, rysy, upoutávky, příšery) nic neprozrazují. V esejích menší zmínky smí, velké zvraty a konce patří do spoilerového bloku. Kronika vypráví celý příběh (upozornění stojí nad ní).
- **Ověřená drobná fakta** (z redakce 2026-12): Ted Faro je kanonicky první *trillionaire* (česky bilionář), Far Zenith jsou miliardáři; Warhammer 40 000 v textu s mezerou, anglicky jen v názvech her; Tygl je mužského rodu.

### 3. Neduhy textu od AI (co hledat a opravovat)

Seřazeno podle toho, jak často je v našich textech potkáváme.

1. **Pointa za pomlčkou.** „… – a svět se zhroutil.“, „… – stačilo počkat.“ Jedna za čas nevadí; vadí, když jí končí každý odstavec. V esejích bylo na začátku 7,4 pomlčky na tisíc slov, po průchodu 1,6.
2. **„nýbrž“.** Knižní a v našich textech šablonové. Nahradit „ale“ (a hlídat, ať ve větě nevzniknou dvě „ale“).
3. **„právě proto“, „právě tady“, „právě tím“, věta začínající „Právě …“.** Většinou stačí „proto“, „tady“, „tím“, nebo slovosled: „Z pronásledování dělá past směs strachu a rozsudku.“
4. **„stává se / přestává být“, „přestává být X a stává se Y“.** Raději „stane se“, „změní se v“, „už není…, ale…“, nebo jiné sloveso („vyrůstá“).
5. **Antiteze jako šablona.** „Nejde o X, ale o Y“, „Není to jen X“, „nejen…, ale i“. Říct rovnou, co to je.
6. **Hodnoticí přívlastky místo faktu.** Mistrný, geniální, fascinující, monumentální, mrazivý, klíčový, zásadní, naprostý, jedinečný, legendární, ikonický, epický, nezapomenutelný. Škrtnout, nebo ponechat; **nenahrazovat slovem s jiným významem** („mrazivá“ ≠ „chladná“). Zůstává, co popisuje měřítko nebo skutečný status („monumentální scenérie“, „kultovní román“) a co je pojem tématu („dokonalá společnost“ v Ráji, který se nepovedl, Foucaultovo „dokonale spravované město“).
7. **Výčty po třech.** „Strach, pýcha a touha“, „kdo…, co… a proč…“, tři přívlastky za sebou. Často stačí dva členy nebo jeden konkrétní. Výčet smí zůstat, když má každý člen své místo („Zrod nebes, pekel i lidstva“ u Diabla).
8. **„spočívá v tom“, „v jádru“, „jinými slovy“.** Říct rovnou.
9. **„Pro atlas je to…“ několikrát za sebou.** Jednou v oddílu stačí.
10. **Dvojtečka uprostřed souvislého textu**, kde stačí tečka nebo čárka. Dvě dvojtečky v jednom odstavci už jsou moc.
11. **Jednotvárný rytmus a dlouhé věty.** Čtyři stejně dlouhé věty po sobě zní jako stroj. Věta nad 40–45 slov se vsuvkami ve vsuvkách se rozdělí.
12. **Stejný začátek vět** v odstavci („Hra…“, „Hra…“, „Hra…“).

- **„Ptá se / ptají se“ a „obě hry“** (2026-12-19, majitel u Překvapivých dvojic): hra ani svět se neptají, to je rámec textu od AI. Napiš rovnou, co hráč dělá nebo co svět nese. „Obě hry / oba světy“ nejvýš jednou na několik textů, jinak jmenovat hry nebo „v obou“. Kontrola `text-tics.py` (`pta-se`, `obe-hry`).

### 4. Jak neduhy opravovat (aby nevznikl nový)

Poučení z průchodu esejí a ze čtení Gemini (2026-12-17):

- **Pointu za pomlčkou nerozdělovat automaticky tečkou.** Tečka jen tam, kde druhá věta unese vlastní váhu. Jinak čárka, dvojtečka, závorka nebo spojka („ale“, „a“, „protože“, „takže“).
- **Nevyrábět šablonu „Není X. Je Y.“**, „Nevybírá jen X. Vybírá Y.“ Místo toho jedna věta: „…není X, ale Y“.
- **Hlídat krátké úsečné věty.** Dvě věty pod šest slov blízko sebe zní jako staccato. Po rozdělení zkontrolovat celý odstavec.
- **Jedna pomlčka v závěru odstavce nebo eseje smí zůstat.** Cílem není nula pomlček, ale aby nebyly pravidlem. Párové pomlčky kolem krátké vložky jsou v pořádku.
- **Vložku mezi pomlčkami** u dlouhého výčtu převést na závorku nebo čárky; u vysvětlení přidat „tedy“, aby se nespojila s výčtem.
- **Po rozdělení věty zkontrolovat podmět** (u nové věty často chybí, „Přepisuje DNA“ → „ADAM přepisuje DNA“), rod a číslo zájmen a čas (minulý a přítomný nemíchat).
- **Pomlčku ani dvojtečku nenahrazovat středníkem.** Nepřidávat knižní „jež“.
- **Nic věcného nesmí zmizet**: přívlastek, podmínka, příčina („– protože“ nahradit „totiž“, ne škrtnout).
- **Sloveso nenahrazovat podstatným jménem** („jak Úřad zareagoval“, ne „reakce Úřadu“).
- **Dobrý text nechat.** Zasahovat jen tam, kde neduh bije do očí. Pestrost vznikne i z toho, že část textů zůstane.
- **Fakta, jména, čísla, citace, názvy a markdown** (odkazy, tučné, kurzíva, anglické názvy v závorce) zůstávají přesně.

Druhé čtení Gemini po průchodu kronik (2026-12-17, vzorek Elden Ring a Mass Effect; první verze průchodu byla „jen napůl lepší“):

- **Odstraňovat jen dramatické pomlčky před pointou.** Vsuvka, která má uvnitř čárky nebo závorky, si pomlčky nechá, nebo se věta rozdělí. Nikdy z ní nedělat řetěz čárek ani závorku v závorce.
- **Dvě samostatné věty nespojovat čárkou** (vzniká nečitelný řetěz). Tečka, dvojtečka, nebo spojka.
- **Za tučným štítkem bodu** („**Název:** …“) nesmí v první větě stát druhá dvojtečka. Vysvětlení se připojí tečkou nebo vedlejší větou; výčet dostane sloveso („Využívá čisté zlato…“), nikdy holou větu bez přísudku.
- **Hodnoticí slovo nahradit konkrétní vlastností, nebo škrtnout.** Nevyměňovat ho za synonymum (geniální → skvělý, naprostý → bezvadný, rozsáhlý, výborný, strašlivý, znepokojivý, kultovní, přelomový, ultimátní, bezprecedentní, grandiózní jsou stejný neduh).
- **Pojmy uvnitř světa zůstávají**, i když zní jako hodnocení: božská dokonalost, dokonalé tělo, dokonalý dědic. Hodnotí je svět, ne autor.
- **Magazínové superlativy pryč** („jedna z nejlepších her všech dob“, „nejikoničtější“, „skvělé DLC“, „kultovní status“). Kde je fakt (ocenění, prodeje), nechat fakt.
- **Věty nad zhruba 45 slov, které nesou dvě a více dějů, rozdělit** na normálně dlouhé věty (ne do staccata). Výčet nebo jeden děj s přívlastky smí zůstat delší.
- **Po úpravě přečíst celou větu znovu**: opakovaný kořen („pro studio … pro studio“), chybějící mezera za tečkou, zdvojená věta. Zjevné chyby originálu (překlep, zdvojená věta) opravit hned.
- **Po rozdělení věty hlídat hranici:** nová věta potřebuje jasný podmět, když v předchozí vystupují dvě postavy („V rozhodující chvíli malý Temný vnikne…“, „Na podzim vlak vjíždí…“); stejné jméno přes tečku nahradit zájmenem („Chána. Ten…“); souběžné děje nechat se „zatímco“ nebo „přičemž“, ne s holým „a“.
- **Nic nepřidávat ani neubírat mimochodem:** omezující „jen“ do věty, kde v originále nebylo, mění význam; určení, která nesou kontrast („jediný dokonalý syn“) nebo příklad („jako rohaté děti“), musí zůstat.
- **Jedna perspektiva v odstavci:** v dějových kapitolách nepřeskakovat z postavy na „hráče“, v Rozboru vyprávění nestřídat „hráč“ a „vy“ v jedné větě.
- **Kroniky celé ve třetí osobě** („hráč“, „člověk“, u Undertale „dítě“ a „Frisk“), kapitoly i Rozbor vyprávění, ne „vy / jste / můžete“ ani míchání „milujeme … vás“. Platí i pro Undertale a Inscryption (2026-12-17, Gemini: výjimka se nedržela čistě a zvrat se dá vyprávět i ve třetí osobě: „Chara promluví přímo ke skutečnému hráči za monitorem“). Přímá řeč v uvozovkách zůstává. „Náš svět“, „naše realita“ = skutečný svět, ten zůstává.
- **Po převodu osoby zkontrolovat celé souvětí i předchozí větu:** shodu všech přísudků („Pokud jste prošli … střetne se“), cizí podmět v předchozí větě („Cizinec hráči dá … Pokud ale chce“ → „Pokud ale hráč chce“) a nové opakování kořene („hráč hraje … hraje“). Druhou osobu hledat i podle tvarů sloves (-ete, -íte, -áte), nejen podle zájmen.
- **Náhrada „stává se“ drží nedokonavý vid** („se mění v“, „jsou z nich“), ne „stanou se“, které z popisu stavu dělá budoucí děj.
- **Plán nebo podmínka po rozdělení věty zůstanou plánem** („chystala se … Až Corvo …, měla vládnout“, ne „bude vládnout“). Druhá dvojtečka nepatří ani do obyčejné věty, ani do závorky. Anglický název v závorce za českým se odděluje lomítkem („Slitků / Amalgamates“), ne čárkou; čárka zůstává jen u zkratky („Bridge Babies, BB“).
- **Výčet po rozdělení věty dostane spojku** („gryfové a wyverny“), sousední věty nezačínají stejným slovesem („Rozhoduje … Rozhoduje i to“). Po vedlejší větě s jiným podmětem („Jak ukázala upoutávka…“) vrátit do hlavní věty podmět („Ciri prošla…“).
- **Rozbor vyprávění stejně přísně jako kapitoly** (dlouhé věty, superlativy jako ikonický, kultovní, nejrevoluční, unikát, virální senzace).
- **Strojová kontrola po každé redakci:** vokalizace předložek (ve spotřební, se žoldnéřem, ke kolejím, ke dvěma, ke gotickému, ve slzách, ve zlatém, ve smrtelné; ustálené „v srdci“, „v srpnu“, „v zrcadle“ zůstávají), složené číslovky bez spojovníku (stopadesátihodinový, pětisetstránkový), dvojtvary uvnitř textu (kanonický, ne kánonický), zdvojená slova, chybějící mezera za tečkou. Hodnoticí kořeny hledat bez ohledu na velikost písmen a s předponou nej- (Nejgeniálnější, nejmrazivější, nejslavnější v herní historii), i v oddílu Zdroje a literatura (brilantní překlad, monumentální monografie).
- **Při přepisu nebo dělení věty nenahrazovat konkrétní fakt či děj volnější parafrází** (Gemini, šesté kolo): „s hlasem herce“ zůstane „zní v něm hlas herce“, ne „hraje v ní“; „seberete ikonu Nové hry“ zůstane „hráč sebere ikonu Nové hry“, ne „padne volba“. Pozor i na posunutý podmět („Grip jako pokračovatel témat“ místo „projekt navazuje na témata“) a přívlastek, který přeskočí k jiné osobě („snaží se mu potřást třesoucí se rukou“ = čí ruka?). Po škrtnutí hodnoticího slova přečíst větu znovu, jestli nevyniklo opakování („odhalila pointu … podle této pointy“).
- **Po převodu do třetí osoby hledat i zbytky množného čísla** („aby si vytrhl zub a hodili ho“) **a druhou osobu jednotného čísla** (hraješ, můžeš, vidíš, tvůj, tvoje, tě) mimo přímou řeč a motta; doplnit podmět, kde by splynul s jinou postavou („prosí, aby s ním hráč hrál dál“), a sousední věty nezačínat stejně („Hráč … Hráč“ → „Pak však vyjde najevo, že …“).
- **Vokalizace oběma směry:** s / z / v před sykavkou nebo stejnou hláskou vokalizovat („se živými“, „se železnou“, „ze živých“, „ze šedivých“, „ke hvězdám“), jinde ne („z databáze“, „z cely“, „v zeleném“).
- **Hovorové slovo nahradit spisovným** („schytat kritiku“ → „sklidit kritiku“) a **rod pojmu ve světě držet v celé kronice** (WAU je v SOMĚ ženského rodu, STARÁ_DATA středního).
- **Oslovení čtenáře v esejích** (Gemini, 2026-12-17): eseje si autorský hlas „my“ → „vy“ nechávají (kroniky jsou ve třetí osobě). „Hráč“ slouží obecné, rozborové kategorii (teorie, tabulky, hráč a postava, cizí hráči), „vy“ konkrétnímu prožitku u obrazovky. Sjednocuje se jen srážka u téže osoby: v jedné větě („jistotu hráče RPG: že … patří vám“), ve dvou sousedních větách a u ojedinělého „vy“ uprostřed pasáže psané ve třetí osobě.
- **Po rozdělení věty nebo zrušení pomlčky hlídat tři pasti:** vztažné zájmeno se po tečce váže na špatné slovo („nesmrtelní. Je to rodina rozvrácená starými křivdami, jejichž pýcha“), příklonka má stát hned za spojkou („takže se systém rozlomil“, „protože si společenství nedokáže“) a přístavek nebo výčet po zrušené pomlčce dostane dvojtečku, ne čárku („trojice dobrodruhů: válečník Bane…“, „instituce: usměvavým Vault Boyem…“); vsuvku s „a“ uprostřed věty dát do závorky („Pentiment (a v kosmickém měřítku i Vězeň…) obrací“), čárka nesmí oddělit podmět od jmenného přísudku.
- **Vokalizaci hledat i přes Markdown** mezi předložkou a slovem (`V *Falloutu*` → `Ve *Falloutu*`) a před skupinami souhlásek (ve srubu, ve Sněžíně, ve zvyk, ve službách, ve slepou).
- **Neutrální funkční slova a tučná záhlaví bodů nechat**: zásadní, klíčový, výrazný nejsou neduh. Kosmetická výměna (zásadní → velký, klíčový → důležitý) text nezlepší.

### 5. Druhy textů

#### Kroniky (`content/chronicles/*.md`)

- Autorský text, fakta ověřená. Při redakci **jen forma a rytmus**, nezkracovat, nepřepisovat obsah.
- Stavba: Úvodem, knihy (`##`), Epilog, Odkaz, Přílohy (Faktografie: tabulky), Rozbor vyprávění (oddíly 1–6, Možné výklady), Zdroje. Oddíl „5. Hlavní nástroje vyprávění“ má jeden odstavec na nástroj; počet odstavců se nesmí změnit (páruje se s `narrative-tools.json`).
- **Neměnit:** motta pod nadpisy (*„…“*, používá je Hádanka dne), tabulky Příloh (časová osa se páruje s `timeline-rows.json`), názvy her s rokem v závorce, nadpisy (kotvy).
- **Výňatky vraků** (`data/meta/sea-wrecks.json`, zdroj „kronika“) jsou doslovné celé věty z vyprávění: po úpravě věty srovnat (test `sea-wrecks.test.ts`).

#### Eseje putování, Anatomie herního lore, Teoretické zázemí (`content/trails/`, `content/essays/`)

- Stavba a kontrolní seznam: `docs/pro-autory/README.md`. Nejvýš 5 000 slov, jedna otázka, konec na ni odpovídá.
- **Tučná otázka putování** v úvodu a závěru je otázka z karty putování (`tagline`) a mění se jen spolu s ní.
- Odborník při prvním výskytu: obor, jméno, kniha kurzívou a rok. Výhrady k Girardovi, Eliademu, Suvinovi a Mendlesohn jednou zmínit, když o ně esej stojí.
- **Citace plaveb** (`quote` ve `data/meta/voyages/*.json`) jsou doslovné celé věty z esejí, ne ze spoilerů: po úpravě věty srovnat (test `voyage-scenes.test.ts`).
- Eseje jiných autorů (Gemini) Claude nepřepisuje, jen kontroluje proti kronikám a drobně opravuje.

#### Jak psát krátký text

Platí pro všechno, co čtenář přečte jedním pohledem: jádra, upoutávky kronik, dvojice světů na titulní straně, otázky putování, legendy příšer. Vzniklo 2026-12-19 z posudku Astry nad Překvapivými dvojicemi světů a upravené podle jejího posudku pravidel. Když se tento oddíl a stylová příručka pro Gemini (`04`) rozcházejí, platí tento oddíl; uvnitř něj rozhoduje účel pole (otázka putování je otázka, dilema zůstává otázkou).

**Nejdřív psát, potom kontrolovat.** Text se píše jen podle tří zásad níž, jako bys ho vyprávěl někomu, kdo se zeptal. Kontrolní seznam přijde na řadu až u hotového textu a není to recept. Když text splní všechno a přesto se nečte dobře, chyba je v textu, ne ve čtenáři. Potom ho napiš znovu od obrazu, ne po slovech.

Tři zásady (pořadí nezáleží, obraz může stát i na konci a sám být pointou: v Resident Evil má „každé monstrum vlastní rozpočet a firemní logo“):

1. **Jeden objev.** Co čtenáře na věci překvapí? Text nese jen to. Ostatní souvislosti patří na stránku, kam text vede. Kdo do krátkého textu převádí položky srovnání nebo kategorie atlasu, napíše výčet.
2. **Obraz, ne kategorie.** Začít něčím, co si čtenář představí: předmětem, scénou, člověkem. Dopis, táborák, pulec v oku, město na těle mrtvého obra. Postava místo pojmu („kyberneticky vylepšený agent“, ne „kybernetické augmentace“). Slovník atlasu (síla bez jména, paměť světa, kruhy poetiky, typy triády) do krátkého textu nepatří. Když na věci záleží, řekne se obyčejnými slovy.
3. **Konec má pointu.** Poslední věta něco otočí: protiklad, paradox, přesný detail, krátké konstatování, výjimečně otázka. Nesmí to být obecná pravda, kterou jde říct o stovce her („Bez přátel se daleko nedostaneš.“). Nejlepší je pointa, kterou si čtenář dovodí sám: „Jednoho žene láska z pekla ven, druhého rovnou do něj.“

**Humor.** Suchý, nečekaný a nenápadný. Vzniká z přesné věci postavené na nečekané místo, ne z vtipu: „V bavorském městečku z Pentimentu nikdo nekouzlí.“; civilizace mizí „přesně podle jízdního řádu“; čtvrť revoluci prohrála „a dodnes nevystřízlivěla“. Bez slovních hříček, vykřičníků, mrkání na čtenáře, herních memů a shazování hry. Vtip se nedovysvětluje: po „V bavorském městečku z Pentimentu nikdo nekouzlí.“ už nepatří „Ani místní farář.“, to by čtenáři ukazovalo, kde se má smát. Humor není úkol, většina textů ho mít nemusí. Nikdy u smrti dítěte, týrání nebo sebevraždy.

**Kontrola hotového textu:**

- Rozumí mu i ten, kdo zná jen jednu z her, nebo žádnou? Jméno postavy jen tehdy, když samo nese obraz.
- Sedí na kroniku? Společné nesmí smazat rozdíl (v Outer Wilds slunce vybuchne, protože zestárlo, ne kvůli něčí vině).
- Dá se něco ubrat? Krátký text se spíš zkracuje než prodlužuje.
- Neopakuje text, který stojí hned vedle? Jádro, upoutávka kroniky a triáda se čtou spolu a nemají říkat totéž jinými slovy.
- Ve druhé větě raději zopakovat podstatné jméno, než nechat hádat podmět. Délku vět střídat podle smyslu, žádné pevné pořadí krátká a dlouhá.
- Strojová kontrola neduhů: `python3 scripts/text-tics.py` (pomlčka s pointou, „nýbrž“, „navíc“, „ptá se“, „obě hry“, hodnoticí slova).

**Sada vcelku.** Texty stejného druhu stojí vedle sebe (osm dvojic, 43 jader), proto se nakonec čtou všechny najednou. Když po čtvrtém tušíš stavbu pátého, je to šablona, i když je každý text zvlášť dobrý. Jednotu nese grafika karet, texty se můžou lišit stavbou: jeden je scéna, druhý dilema, třetí paradox, čtvrtý krátký příběh dvou lidí. Opakované obraty („v obou“, „přesto“, „stejný“), stejné začátky a pointa otázkou jsou signál k přečtení, ne pevný limit. Záměrný souběh smí zůstat, když staví dvě věci vedle sebe („V Deus Ex… V Inscryption…“).

**Redakce cizího textu** (Gemini, Astra): oprav jen to, co porušuje zásady nebo fakta, a každou změnu označ. Když text potřebuje víc, napiš to majiteli a nepřepisuj ho.

#### Krátké texty u světa (`data/worlds.json`)

| Text | Délka | Forma |
| --- | --- | --- |
| **Jádro** (`core`) | 1–2 věty, asi 15–30 slov | Konkrétní obraz světa a jeho napětí. Šablona „Svět, v němž… – a …“ jen výjimečně (dnes Fallout, Mass Effect, Outer Wilds, Resident Evil). Slovo nebo obraz, který se opakuje ve víc jádrech, je signál ke čtení celé sady. |
| **Upoutávka kroniky** (`chronicleTeaser`) | 1 věta, 6–16 slov | Proč kroniku číst, ne rozsah dějin. „Od X po Y“ jen výjimečně (dnes Warcraft, XCOM, Xenoblade, DOOM). |
| **Podtitul kroniky** (`subtitlePoetic`) | 2–3 slova | Je to jméno („Kronika Popela“), neměnit. |
| **Prvotní hřích** | 11–22 slov, 1–2 věty | Počátek světa, ne jeho rozuzlení. Bez „… – a …“, bez vykání. |
| **Ústřední dilema** | 1 otázka, 10–20 slov | Zůstává otázkou. Hlídat opakované začátky („Dokáže člověk…“). |
| **Hlavní tajemství** | 1 otázka | Bez spoileru. |
| **Čím je svět charakteristický** (`signatureBullets`) | 4 rysy, 8–16 slov | „Heslo. Vysvětlení.“ (první věta se sází tučně). Bez slova „hrdina“, bez spoilerů, neopakovat jádro, čtyři rysy jednoho světa nezačínají stejně. |

Jak krátký text psát, je v následujícím oddílu.

#### Další krátké texty

- **Úvod archetypu** (`lead` v `chapters.json`): co teze neřekne, konkrétní světy místo obecného popisu.
- **Otázka a výklad tématu** (`theme-taxonomy.json`): výklad 28–50 slov, co pod téma patří a čím se liší od sousedního, dva světy jako příklad.
- **Otázka a popis putování** (frontmatter eseje): jedna věta.
- **Legendy příšer** (`sea-legends.json`): úvod jako námořnická pověst s obrazem tvora, do 45 slov, každá jinak; věta pro svět do 35 slov bez jmen ze spoilerů; závěr do 25 slov. Ne „Tři světy…“, ne „Plavci by řekli…“.
- **Výklady scén plaveb** (`voyages/*.json`): nejvýš 100 slov. Věty o poloze na mapě („na východě“) platí jen pro dnešní mapu, po přepočtu Moře zkontrolovat. Šablonu epilogu („X světů dává na úvodní otázku … odpověď“) nejvýš ve třech plavbách.
- **Úvody stránek, popisy pro vyhledávače, texty rozhraní** (`src/lib/i18n.ts`): krátce, navést a nezdržet. Bez vysvětlujících vět tam, kde stačí barva, osa nebo pozice.

### 6. Slovník a typografie

- **Archetyp** (ne oblast, krajina, kapitola), **profil archetypu**, **přesah**; „kraj“ jen na Moři světů.
- **Souřadnice** Vyhlídka, Poznatelnost, Měřítko, Morálka, Realita, nikdy „osy“ (výjimka: časová osa). V textu „s Vyhlídkou 3“, „na hodnotě 3“, ne „ve Vyhlídce 3“.
- **Triáda**: Prvotní hřích, Ústřední dilema, Hlavní tajemství. **Poetika světů** (čím svět vypráví), **Anatomie vyprávění** je jen záložka. **Putování** (ne stezka), **Moře světů**, **Hlubina času**, **stránka světa** (nikdy „spis“), příbuznost jen slovy (Sourozenci … Cizí), nikdy procenta.
- Názvy světů jako v atlasu: Zaklínač, Elder Scrolls, Warhammer 40 000.
- Výčty česky „A, B a C“, žádné řetězy „A · B · C“.
- Uvozovky „takto“, pomlčka s mezerami – takto, čísla s mezerou (40 000), letopočty bez mezery, výpustka jako jeden znak …, názvy děl kurzívou. Anglický originál nanejvýš v závorce kurzívou při prvním výskytu.
- **z / ze před číslem** podle výslovnosti (ze 2, ze 7, ze sta; `src/lib/cz-prep.ts`).

### 7. Postup redakce dlouhých textů

1. Najít místa: `python3 scripts/text-tics.py <soubor nebo maska>` vypíše věty se znaky z oddílu 3 (`--bloky` projde i spoilerové bloky a rámečky). Je to vodítko, ne příkaz.
2. Opravit větu po větě v kontextu odstavce, podle oddílu 4.
3. Srovnat citace plaveb a výňatky vraků, spustit `npx vitest run` a `npm run build`.
4. Na vzorku (dvě eseje, dvě kroniky) nechat přečíst druhé oko (Gemini): zní text přirozeně, nevzniklo nové staccato, nechybí návaznost?
5. Zapsat do `docs/stav.md`, co se změnilo, a nová poučení přidat sem.
