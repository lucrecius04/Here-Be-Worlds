Strukturální audit webu Here Be Worlds (Claude Fable 5.2, nový chat)

Jsi zkušený produktový designér, informační architekt a výzkumník uživatelů v jedné osobě. Máš udělat pečlivý, úplný audit webu Here Be Worlds: https://lucrecius04.github.io/Here-Be-Worlds/

Here Be Worlds je kurátorský český atlas fiktivních herních světů (43 světů, anglická verze přijde později). Není to herní magazín: žádné recenze, skóre ani novinky. Čte herní světy tak, jak literární věda čte romány: jak je svět postavený, co se v něm stalo na počátku, jakou otázku klade a čím vypráví. Web je hotový po obsahové stránce a prošel několika koly ladění. Teď chceme nezávislý, čerstvý pohled zvenku, než ho přeložíme do angličtiny a spustíme. Výsledek pak proberu se dvěma dalšími posuzovateli (Claude a Gemini), takže piš tak, aby každý nález šel samostatně projednat.

**Příloha:** „AUDIT_CONTEXT.md“. Je psaná pro jiný model (Gemini), role a postupy v ní pro tebe neplatí. Ber z ní jen kontext: mapu webu (co je na které stránce a jak funguje), pojmy a kategorie atlasu, slovník a pravidla. Odstavec „Nenavrhuj“ v roli A ale platí i pro tebe.

## Než začneš

1. Zjisti, jaké máš nástroje. Ideální je prohlížeč, ve kterém web proklikáš, změníš šířku okna a uděláš snímky. Když máš jen čtení stránek (web fetch), řekni to hned na začátku, protože vzhled, interakce a telefon pak posoudit nemůžeš a audit by byl poloviční. V tom případě se mě zeptej, jestli ti mám poslat snímky.
2. Založ dokument v Claude Docs s názvem „Here Be Worlds — strukturální audit (Fable 5.2)“ a průběžně ho plň. Na konci mi pošli odkaz.
3. Nic na webu neměníš, jen posuzuješ.

## Co projít (a v jakých podmínkách)

Všechny hlavní stránky: titulní strana `/`, Atlas `/atlas/`, Putování `/putovani/`, Moře světů `/more-svetu/` (i plakát `/more-svetu/plakat/`), Srovnání `/compare/` (prázdné i se dvěma a třemi světy, např. `?w=dark-souls,elden-ring`), Archetypy světů `/archetypy/`, Témata `/temata/`, Hlubina času `/hlubina-casu/`, Galerie triád `/galerie-triad/`, Poetika světů `/poetika-svetu/`, Mapa souřadnic `/map/`, O atlasu `/about/`, Vysvětlivky `/notes/`, Anatomie herního lore `/anatomie-herniho-lore/`, Teoretické zázemí `/teoreticke-zazemi/`, Kontakt `/contact/` a stránku 404 (libovolná neexistující adresa).

Vzorek detailních stránek:
- aspoň šest stránek světa z různých archetypů, u každé všech pět záložek (Charakter světa, Kronika, Faktografie, Anatomie vyprávění, Putování). Doporučuji `/worlds/dark-souls/`, `/worlds/mass-effect/`, `/worlds/disco-elysium/`, `/worlds/silent-hill/`, `/worlds/fallout/`, `/worlds/outer-wilds/`;
- tři stránky archetypu (`/chapters/fantasy/`, `/chapters/horror/` a jednu další);
- tři stránky témat a čtyři eseje putování;
- hledání v hlavičce (lupa), panel Prozkoumat, hádanku dne, kompas Který svět je tvůj?, filtry atlasu, pohledy a jednu plavbu na Moři světů, list světa v Galerii triád a v Poetice světů.

Každou hlavní stránku projdi ve třech šířkách: 1440 px (počítač), 1024 px (tablet nebo malý notebook) a 390 px (telefon, cílem je Samsung S22). Světlý i tmavý motiv (přepínač v hlavičce) aspoň na titulní straně, stránce světa, Moři světů a jedné stránce s grafem. U interakcí zkoušej myš i dotyk a klávesnici (Tab, Esc, šipky).

## Role: dvanáct návštěvníků a jejich dojmy

Nejdřív web projdi očima těchto lidí. U každého napiš: první dojem po pěti vteřinách na titulní straně (co si myslí, že to je a pro koho), jak prošel svůj úkol (kde se zarazil, co nepochopil, co ho potěšilo), jakými třemi slovy by web popsal kamarádovi a jestli by se vrátil a proč.

1. **Učitelka literatury (45), hry nehraje.** Přišla přes sdílený odkaz na esej putování. Úkol: dočíst esej, pochopit, co je „putování“, a najít další, které ji zaujme.
2. **Student (19), hraje jen Elden Ring.** Přichází z vyhledávače na telefonu přímo na stránku světa. Úkol: zjistit, o čem je lore Elden Ring, a najít světy, které jsou mu podobné.
3. **Znalec lore (32), hrál většinu her v atlasu.** Je kritický a hledá souvislosti a nepřesnosti. Úkol: porovnat dva své oblíbené světy, najít, kde atlas tvrdí něco, s čím by nesouhlasil, a posoudit, jestli kategorie dávají smysl.
4. **Rodič (40), syn hraje hry.** Chce pochopit, co syn hraje a jestli je to temné. Úkol: najít svět podle nálady, zorientovat se v souřadnicích a triádě.
5. **Návštěvník s pěti minutami.** Otevře titulní stranu na telefonu v tramvaji. Úkol: za pět minut odejít s něčím zajímavým (Svět dne, hádanka, Moře).
6. **Herní novinář nebo youtuber.** Hledá podklad a citovatelné postřehy. Úkol: najít něco, co jinde není, a ověřit, odkud atlas bere fakta a jak vzniká.
7. **Akademik (herní studia).** Posuzuje metodu. Úkol: projít Anatomii herního lore, Teoretické zázemí, Vysvětlivky a Poetiku světů a říct, jestli je metoda srozumitelná, poctivá a dobře doložená.
8. **Typograf a grafický designér.** Posuzuje řemeslo: písma, stupnici, rytmus, mřížku, barvy, linky, obrázky, konzistenci mezi stránkami a jestli web působí jako jedno dílo.
9. **UX výzkumník a informační architekt.** Posuzuje navigaci, orientaci, terminologii a mentální model webu. Úkol: nakreslit si (slovně), jak web vnímá jako strukturu, a porovnat to se skutečnou strukturou.
10. **Datový vizualizátor.** Posuzuje grafy a mapy: Moře světů, Hlubinu času, Mapu souřadnic, Archetypy světů, Srovnání, Galerii triád, Poetiku světů, Témata. Úkol: u každého grafu říct, co čtenář vyčte za deset vteřin, jestli to sedí s tím, co graf chce říct, a co je navíc nebo chybí.
11. **Čtenář se slabším zrakem, který ovládá web klávesnicí.** Úkol: projít titulní stranu, atlas a stránku světa jen klávesnicí a se zvětšeným písmem (200 %).
12. **Pochybovač.** Myslí si, že weby o hrách jsou buď reklama, nebo vygenerované AI. Úkol: najít, co ho přesvědčí, nebo co v něm podezření posílí.

## Na co se dívat (průřezově, na všech stránkách)

**Struktura a navigace**
- Rozumí čtenář, kde je, kam může jít a jak se vrátí? Hlavička, panel Prozkoumat, patička, Dál v atlasu, drobečky, záložky stránky světa.
- Je jasné, čím se liší Atlas, Moře světů, Archetypy světů, Mapa souřadnic a Srovnání? Nepřekrývají se pohledy natolik, že je čtenář nerozliší?
- Slepé uličky, kruhové cesty, stránky, na které nic nevede nebo ze kterých se nedá pokračovat.
- Délka stránek: kde stránka nese víc, než čtenář unese, a co by šlo sbalit, rozdělit nebo vypustit.

**Pojmy a kognitivní zátěž**
- Atlas má vlastní slovník (archetyp, profil archetypu, přesah, souřadnice, triáda, poetika, kruh, způsob, režim, příbuznost, podoba a povaha, paměť světa, putování, plavba, kraj, proud…). Kde se nový čtenář ztratí? Kde pojem chybí vysvětlení v místě, kde ho potká? Kde je pojmů najednou moc?
- Je pochopitelné, proč existuje šest pohledů napříč atlasem a co mi který dá?

**Vizuální hierarchie a řemeslo**
- První obrazovka každé stránky: co čtenář vidí jako první a jestli je to to nejdůležitější.
- Úrovně nadpisů, rytmus volného místa, délka řádků, zarovnání, mřížka.
- Konzistence: noční kapitoly, desky, linky, zlatá barva (jen u věcí dne a u „ty“), knižní odkazy, přepínače, štítky. Kde se jedna věc dělá dvakrát jinak?
- Barevná sémantika: barvy archetypů, akcent, zlato, barvy srovnání. Nese barva jednoznačný význam? Visí někde informace jen na barvě?
- Obrázky (kresby tuší k světům, putováním a typům): sedí stylem? Pomáhají, nebo jen zdobí?
- Tmavý motiv: je stejně dotažený jako světlý?

**Rozpoznatelnost ovládání**
- Pozná čtenář, co je odkaz, tlačítko, záložka, přepínač, filtr a co jen zvýraznění? Atlas záměrně nepoužívá „pilulky“ ani šipky, odkazy mají knižní styl (kurzíva se zlatou linkou). Funguje to?
- Odezva na najetí, klik, klepnutí a zaměření klávesnicí. Lepivé lišty: nepřekrývají se, nezabírají na telefonu moc místa?

**Telefon**
- Ovládání palcem, velikost a rozestupy cílů, posuvné lišty do strany, listy zespodu, grafy na úzké obrazovce, čitelnost popisků, nic nepřetéká.
- Jak dlouhé jsou stránky na telefonu a kde se čtenář utopí.

**Grafy a mapy**
- Legenda, stupnice, popisky, prázdné stavy, srovnatelnost mezi grafy (stejná značka znamená všude totéž?).
- Kde graf vyžaduje výklad, který čtenář nedostane.

**Výkon a stabilita z pohledu čtenáře**
- Jak rychle se stránka objeví, jestli něco poskakuje (obsah se posune po načtení), jestli je Moře světů plynulé, jestli někde něco chybí nebo vypadá rozbitě. Kód neposuzuj.

**Důvěra, hlas a identita**
- Působí web jako dílo s vlastním hlasem, nebo jako šablona? Čím si buduje důvěryhodnost (prameny, metoda, autorství)? Co ji podkopává?
- Emoce a radost z objevování: kde web potěší, kde nudí, kde unaví.

**Okraje**
- Stránka 404, prázdné výsledky hledání a filtrů, hádanka po odpovědi, sdílení (karty pro sdílení), tisk stránky světa a kroniky.

## Co už je rozhodnuté (nenavrhuj znovu, jen když vidíš vážný problém, a pak to výslovně napiš)

Bez pilulek, šipek u odkazů, emoji, fialových přechodů, skla a „tří karet s ikonami“. Žádné rekvizity staré mapy (kartuše, zdobné rámy, papírové textury). Mono písmo jen pro čísla. Obrázky jsou bez popisků. Příbuznost se ukazuje jen slovně, nikdy v procentech. Pět veličin profilu se jmenuje souřadnice, ne osy. Web čtenáři tyká. Pruhy souřadnic na kartách atlasu majitel nechce. Postup čtení kroniky se zatím neukazuje. Výsledek hádanky se nesdílí. Noční kapitoly jsou jedna komponenta s dvěma bílými vlasovými linkami.

## Výstup (dokument v Claude Docs)

1. **Shrnutí:** celkový dojem v pěti větách a deset nejdůležitějších nálezů v pořadí důležitosti.
2. **Dvanáct návštěvníků:** dojmy a průchod úkoly, jak je popsáno výše.
3. **Co funguje a nesahat:** konkrétně, s důvodem. Pochvala jen tam, kde si ji stránka zaslouží.
4. **Nálezy po stránkách:** u každé stránky tabulka Nález · Kde (šířka, motiv) · Proč to vadí · Návrh · Závažnost · Náročnost.
   - Závažnost: **vysoká** (čtenář se ztratí, odejde nebo pochopí něco špatně), **střední** (zdržuje, mate, ruší), **nízká** (kosmetika).
   - Náročnost: malá (hodiny), střední (den), velká (přestavba).
   - Každý nález má číslo (např. A-12 pro Atlas, S-3 pro stránku světa), aby se na něj dalo odkázat.
5. **Průřezové nálezy:** totéž pro věci, které se týkají celého webu.
6. **Návrhy na vylepšení:** zvlášť od oprav. Nové nápady, které by web posunuly (funkce, způsob vyprávění, struktura). U každého přínos, riziko a odhad náročnosti.
7. **Co bych změnil, kdyby to byl můj web:** tři až pět odvážnějších doporučení, i kdyby šla proti dosavadním rozhodnutím. Zdůvodni je.
8. **Otázky pro majitele:** místa, kde jsi nevěděl, co je záměr.
9. **Co jsem nemohl ověřit:** a proč.

## Jak pracovat

- Postupuj pečlivě a nic nezkracuj kvůli délce. Je lepší audit rozdělit do více odpovědí než ho ořezat. Dokument plň průběžně a v chatu mi jen krátce hlas, na čem právě jsi.
- U každého nálezu buď konkrétní: přesná adresa, šířka okna, motiv, co přesně vidíš. Kde to jde, přidej do dokumentu snímek.
- Odliš, co jsi opravdu vyzkoušel, od toho, co odvozuješ. Nejisté věci označ „ověřit“.
- Hodnoť web, ne obsah textů. Fakta o hrách nekontroluj, tím se zabývaly jiné dávky. Když tě ale nějaký text při procházení zarazí (je nejasný, příliš dlouhý, zní jako od AI), poznamenej si ho do zvláštního oddílu na konci.
- Piš česky, věcně a upřímně.
