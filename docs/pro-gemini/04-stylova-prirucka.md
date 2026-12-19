# Stylová příručka krátkých textů

Krátké texty potřebují víc péče než dlouhé: čte je každý návštěvník a stojí vedle sebe po desítkách, takže šablona hned vynikne. Údaje k 16. 12. 2026 (43 zveřejněných světů); sloupec „Délka dnes“ ukazuje tehdejší stav, platné délky jsou v Pravidlech psaní, oddíl 5. **Když se tato příručka a Pravidla psaní rozcházejí, platí Pravidla psaní.**

## Druhy krátkých textů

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

## Největší problém: jedna forma pro všechny

Sourodé texty dnes vznikly podle stejné šablony (podrobně v souboru *Statistika opakování*, oddíl 4):

- **38 ze 43 jader** má stavbu „X, v němž… – a …“: popis, pomlčka, pointa. Například „Svět, v němž stárne i oheň – a každé hrdinství jen prodlužuje umírání.“ Každé zvlášť je dobré, vedle sebe působí jako z jedné formy.
- **42 ze 43 upoutávek** zní „Od X po Y“ („Od Konjunkce sfér po stezku Ciri.“). Vymezují rozsah dějin, ale neřeknou, proč kroniku číst; rozsah navíc ukazují knihy kroniky hned pod upoutávkou.
- **23 ze 43 prvotních hříchů** má pomlčku s „a“.

Cílem není jiná jednotná šablona, ale pestrost: každý text najde vlastní stavbu.

## Styl: populárně naučný časopis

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

## Zkušební návrhy (jen směr, ne vzor)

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

## Jak navrhovat úpravy krátkých textů

1. Nejdřív si přečti celý soubor textů jednoho druhu pod sebou (všech 43 jader) a všimni si, co se opakuje.
2. Navrhni pro daný druh textu formu: jak dlouhý, co musí obsahovat, čím začíná, čím končí. Ukaž ji na třech světech.
3. Teprve po schválení formy navrhuj úpravy ostatních textů. Krátký text smíš podle schválené formy přestavět celý. Schválený vzorek ukazuje tón, ne začátek a konec každého dalšího textu. Do tabulky dávej jen změny; dobré texty vypiš na konec jedním řádkem jako „beze změny“.
4. Fakta ber jen z podkladů dávky; nic nepřidávej z vlastních znalostí o hrách. Chybí-li konkrétní detail, nech v návrhu místo „[doplní Claude z kroniky: …]“.
