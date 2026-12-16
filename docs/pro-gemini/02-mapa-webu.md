# Mapa webu Here Be Worlds

Stav k 16. 12. 2026. Web: https://lucrecius04.github.io/Here-Be-Worlds/ (adresy níž jsou relativní k němu). V atlasu je 43 zveřejněných světů; dalších 7 čeká na postupné odkrývání (každý svět má den, kdy se ukáže). 22 putování s esejí, 20 témat, 7 archetypů.

U každé stránky je, co na ní čtenář najde a odkud se berou její texty (cesta v repozitáři), aby šlo návrh přesně umístit.

## Stavba webu

- **Hlavička** (na všech stránkách): znak a nápis, pět položek Atlas · Putování · Moře světů · Prozkoumat · Srovnání, přepínač CZ/EN, lupa (hledání v celém atlasu i v plných textech kronik a esejí) a přepínač světlého a nočního motivu. Prozkoumat otevře panel šesti pohledů napříč atlasem: Archetypy světů, Témata, Hlubina času, Galerie triád, Poetika světů, Mapa souřadnic.
- **Patička**: Cesty atlasem, Prozkoumat, Archetypy, O atlasu (O atlasu, Vysvětlivky, Anatomie herního lore, Teoretické zázemí, Kontakt, RSS).
- **Dál v atlasu**: na konci většiny stránek dva až tři odkazy, které z ní vyplývají, a řádek ostatních hlavních stránek.
- Krátké texty rozhraní (tlačítka, nápovědy, úvody stránek) jsou v `src/lib/i18n.ts` (česky i anglicky).

## Titulní strana `/`

Noční úvod: nadpis, krátký úvod, pole hledání s prolínajícími se příklady, Náhodný svět, Projít všech 43 světů, O atlasu. Pod ním **Moře světů** jako noční mapa (ostrov = svět; najetí ukáže jádro a nejbližší příbuzné; maják Světa dne, bóje u nově zmapovaných světů, loď pluje po Putování dne). Pod mapou dnešní datum a noční kapitola **Dnes v atlasu**: Putování dne (kresba, otázka eseje, trasa světů), Svět dne (kresba, jádro, prvotní hřích, ústřední dilema, nejbližší příbuzní), Hádanka dne (20 druhů hádanek z dat, týden zpětně) a Novinky (tři poslední světy, putování nebo eseje). Dál kapitoly **Zmapované světy** (polička po archetypech), **Který svět je tvůj?** (kompas: čtenář nastaví pět souřadnic a dostane nejbližší a nejvzdálenější svět), **Jak je atlas postavený** a esej Anatomie herního lore.

Texty: úvod a nadpisy `src/lib/i18n.ts` (`home2.*`, `home.*`); data dne z `data/worlds.json` a esejí.

## Atlas `/atlas/`

Katalog všech světů. Záložky archetypů, hledání, filtry Téma a Nálada, pod tlačítkem Další filtry tři skupiny (Charakter světa, Jádro příběhu, Čas a putování). Řazení, přepínač Obrazy · Rejstřík · Na Moři. Bez filtru nahoře Svět dne a **Začni otázkou** (jedenáct otázek jako hotové kombinace filtrů). Karta světa: kresba, profil archetypu, název, jádro, prvotní hřích, ústřední dilema, témata, nejbližší příbuzní. Při filtru „Podoba výběru“ (souřadnice výběru proti průměru atlasu). Na konci kompas.

Texty: otázky `src/lib/atlas-questions.ts`, ostatní `i18n.ts` (`atlas.*`), karty z `data/worlds.json`.

## Stránka světa `/worlds/<id>/`

Nejdůležitější stránka. Noční titulní list (archetyp, profil archetypu, název, název kroniky, studio, roky, vesmír, rozsah kánonu, paměť světa) a záložky **Charakter světa · Kronika · Faktografie · Anatomie vyprávění · Putování**.

- **Charakter světa**: jádro, kresba, Profil světa (pět souřadnic), Triáda, příšera z Moře světů; kapitola **Řád a paměť** (šest údajů charakteru, Čím je svět charakteristický, Hlubina světa, Témata, Poetika světa, Klíčoví aktéři); kapitola **Výprava do příběhu** (pozvánka do kroniky s upoutávkou a knihami, putování); kapitola **Příbuzenstvo** (výřez Moře, tři nejbližší příbuzní s tím, co je pojí a dělí, všechny ostatní světy jako tečky).
- **Kronika**: souvislé převyprávění dějin světa po knihách, s mottem na začátku kapitol a poznámkami na okraji (hesla Faktografie).
- **Faktografie**: přílohy kroniky jako rejstřík (časová osa, hry, postavy, místa, frakce, pojmy).
- **Anatomie vyprávění**: rozbor v šesti oddílech (ústřední otázka, prvotní hřích, hlavní zvrat, nosná mezera, hlavní nástroje vyprávění, výtky kritiků a hráčů) s poznámkami z dat na okraji.

Texty: karta `data/worlds.json` (jádro `core`, podtitul kroniky `subtitlePoetic`, upoutávka `chronicleTeaser`, Čím je svět charakteristický `signatureBullets`, triáda `triad`, aktéři a charakter `metadata`, komentáře k souřadnicím `axes.*.comment`, zatím prázdné); kroniky `content/chronicles/<id>.md`.

## Srovnání `/compare/`

Dva nebo tři světy vedle sebe. Nahoře „v kostce“: karty světů a verdikt příbuznosti (stupeň slovy, věta „Podobou …, povahou …“, co je pojí a dělí) a šest vláken příbuznosti s důkazy. Pod tím podrobně: souřadnice, charakter, Hlubina času, témata, triáda, poetika, společná putování, výřez Moře. Bez vybraných světů náměty Kde začít (Skrytí příbuzní, Nečekaní příbuzní, Protinožci).

## Putování `/putovani/` a `/putovani/<slug>/`

Rejstřík 22 putování v pěti okruzích (Bohové a posvátno, Vina a paměť, Identita a vědomí, Moc a svoboda, Konec a přežití), Putování dne, mapa plaveb po Moři, mřížka Kde se putování kříží. Putování = esej (3 500–4 500 slov) o tématu, které spojuje čtyři až sedm světů; každá má otázku, kresby, poznámky na okraji (světy a prameny) a na konci Kam dál.

Texty: eseje `content/trails/<slug>.md`; názvy, otázky a popisy `src/lib/i18n.ts` (`trails.*`) a frontmatter esejí (`tagline`).

## Moře světů `/more-svetu/`

Interaktivní mapa: každý svět je ostrov, archetyp je kraj, blízkost ostrovů = příbuznost, linky hloubky = paměť světa. Pohledy (Ostrovy, Moc, Řád, Počasí, Vody, Kompas, Proudy, Vraky, Tajemství, Příšery), karta ostrova, plavby ve scénách po putováních (deník s výkladem do 100 slov a citací z eseje), úvodní plavba „Jak plout po Moři“, plakát k tisku.

Texty: scény plaveb `data/meta/voyages/*.json` a `data/meta/sea-intro.json`, příšery `data/meta/sea-legends.json`, vraky `data/meta/sea-wrecks.json` (výňatky z kronik, nepřepisovat), ovládání `i18n.ts` (`sea.*`).

## Pohledy napříč atlasem

- **Archetypy světů** `/archetypy/`: sedm archetypů vedle sebe (karty, souřadnice, charakter, paměť, příbuznost a přesahy). Texty `data/meta/chapters.json` (teze), `i18n.ts`.
- **Stránka archetypu** `/chapters/<id>/`: portrét archetypu (kraj na Moři, Archetyp v kostce, podoba, charakter, Typické pro archetyp, paměť světů, příbuzní a sousedé, světy, putování, příšery). Úvodní odstavec `lead` v `chapters.json` čeká na revizi.
- **Témata** `/temata/` a `/temata/<slug>/`: rejstřík 20 témat (Téma dne, Kde se témata potkávají) a stránka tématu (otázka, výklad, proud na Moři, podoba tématu, světy, putování, Potkávají se). Texty `data/meta/theme-taxonomy.json` (`question`, `intro`).
- **Hlubina času** `/hlubina-casu/`: dějiny všech světů jako sloupce do hloubky (logaritmická stupnice od let po miliardy), řez napříč, Rejstřík hlubin, Jak velký kus dějin hraješ, Na naší časové ose.
- **Galerie triád** `/galerie-triad/`: typy prvotních hříchů, ústředních dilemat a hlavních tajemství, ke každému světy; Od viny k otázce. Texty `data/meta/triad-types.json`.
- **Poetika světů** `/poetika-svetu/`: 156 nástrojů vyprávění ze všech kronik v šesti kruzích (Slovo a stavba, Obraz a zvuk, Prostor a stopy, Čin a pravidla, Zákulisí, Hráč), 27 způsobů, Nástroj dne, Podpis světů, Poetika archetypů, Kterou poetiku máš rád? Texty `data/meta/narrative-tools.json`.
- **Mapa souřadnic** `/map/`: pět souřadnic se všemi světy, Tvůj profil, Souvislosti mezi souřadnicemi, Profily všech světů. Otázky souřadnic `data/meta/axes.json`.

## O atlasu a metoda

- **O atlasu** `/about/`: čísla atlasu, autorský text (beze změn), Jak atlas vzniká, Co v atlasu najdeš, Čím atlas nechce být, Proč Here Be Worlds, Co se chystá.
- **Vysvětlivky** `/notes/`: legenda všech pojmů a značek, rejstřík A–Z. Texty `data/meta/notes.ts`.
- **Anatomie herního lore** `/anatomie-herniho-lore/`: esej o metodě atlasu. `content/essays/anatomie-herniho-lore.md`.
- **Teoretické zázemí** `/teoreticke-zazemi/`: rejstřík pramenů (autoři, pojmy, co tvrdí, kde je atlas používá). `content/essays/teoreticke-zazemi.md`, `data/meta/sources.json`.
- **Kontakt** `/contact/`: formulář (zatím neodesílá).

## Autorské texty, na které se nesahá

- Autorský text na stránce O atlasu a text o kánonu ve Vysvětlivkách.
- Výňatky z kronik (vraky, citace v plavbách): mění se jen s kronikou.
- Kroniky a eseje se nepřepisují, jen drobně ladí (role B).
