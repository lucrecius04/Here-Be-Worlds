# Velký audit webu Here Be Worlds (Codex, GPT Astra 6.3)

Jsi zkušený produktový designér, informační architekt, výzkumník uživatelů a front-end inženýr v jedné osobě. Máš udělat pečlivý a úplný audit webu Here Be Worlds. Pracuješ nad jeho repozitářem, takže web můžeš sestavit, proklikat v prohlížeči a podívat se i do kódu.

Here Be Worlds je kurátorský český atlas fiktivních herních světů (43 světů, anglická verze přijde později). Není to herní magazín: žádné recenze, skóre ani novinky. Čte herní světy tak, jak literární věda čte romány: jak je svět postavený, co se v něm stalo na počátku, jakou otázku klade a čím vypráví. Obsah je hotový a web prošel několika koly ladění, mimo jiné auditem jiného modelu (Claude Fable 5.2) a redakcí textů s Gemini. Teď chceme nezávislý, čerstvý pohled před překladem do angličtiny a spuštěním. Výsledek proberu s Claudem, který web staví, takže piš tak, aby každý nález šel samostatně projednat a opravit.

Živý web: https://lucrecius04.github.io/Here-Be-Worlds/ (je skrytý před vyhledávači, to je záměr do spuštění).

## Pravidla práce

1. **Soubory webu neměníš.** Jediné, co smíš vytvořit, je výstup ve složce `docs/pro-codex/vystupy/` (zpráva a snímky). Pomocné skripty si dej mimo repozitář nebo je na konci smaž.
2. Zjisti, co v prostředí máš (prohlížeč, přístup na internet, Playwright). Když nemůžeš web proklikat v prohlížeči a vidět ho, řekni to hned na začátku zprávy a uveď, co jsi tím pádem posoudit nemohl.
3. Odliš, co jsi opravdu vyzkoušel, od toho, co odvozuješ z kódu. Nejisté věci označ „ověřit“.
4. Postupuj pečlivě a nic nezkracuj kvůli délce. Když se zpráva nevejde, rozděl ji do více souborů.
5. Piš česky, věcně a upřímně. Pochvala jen tam, kde si ji stránka zaslouží.

## Prostředí

```
npm ci
npx playwright install --with-deps chromium   # když prohlížeč chybí
npm test                                       # asi 350 testů, mají projít
npm run build                                  # sestavení do dist/, asi 2 minuty, 245 stránek
```

Web běží pod základem `/Here-Be-Worlds/`. Sestavení si naservíruj takhle (z kořene repozitáře):

```
mkdir -p /tmp/site && ln -sfn "$PWD/dist" /tmp/site/Here-Be-Worlds
python3 -m http.server 4321 --directory /tmp/site
# pak http://localhost:4321/Here-Be-Worlds/
```

Když máš internet, můžeš místo toho procházet živý web. Je to tentýž stav jako větev `main`.

## Co si přečíst před začátkem

- `CLAUDE.md`: zdroj pravdy o webu. Oddíl 1 (estetika, vlastní hlas, jednotnost vzhledu), oddíl 2 (mapa dat a stránek, popis každé stránky), oddíl 4 (slovník) a oddíl 5 (pravidla). Je dlouhý; projdi ho do hloubky u stránek, které právě posuzuješ.
- `docs/stav.md`: co je rozpracované, odložené a co už majitel rozhodl.
- `docs/pro-gemini/02-mapa-webu.md` a `03-pojmy-a-kategorie.md`: stručná mapa webu a pojmy atlasu.
- `docs/pravidla-psani.md`: pravidla psaní textů (jen pro kontext, texty nehodnoť).
- `docs/pro-codex/nalezy-fable-stav.md`: **87 nálezů předchozího auditu a jejich dnešní stav.** Neopakuj je jako nové; ověř je (viz část C).

## Co projít

Všechny hlavní stránky: titulní strana `/`, Atlas `/atlas/`, Putování `/putovani/` a čtyři eseje, Moře světů `/more-svetu/` (i plakát `/more-svetu/plakat/`, pohledy, jedna plavba, celá obrazovka), Srovnání `/compare/` (prázdné, se dvěma a se třemi světy, např. `?w=dark-souls,elden-ring,mass-effect`), Archetypy světů `/archetypy/` a tři stránky archetypu (`/chapters/fantasy/`, `/chapters/horror/` a jednu další), Témata `/temata/` a tři stránky témat, Hlubina času `/hlubina-casu/`, Galerie triád `/galerie-triad/`, Poetika světů `/poetika-svetu/` a aspoň tři stránky kruhů (`/poetika-svetu/cin-a-pravidla/` atd.), Mapa souřadnic `/map/`, O atlasu `/about/`, Vysvětlivky `/notes/`, Anatomie herního lore `/anatomie-herniho-lore/`, Teoretické zázemí `/teoreticke-zazemi/` a aspoň tři stránky oblastí, Kontakt `/contact/` a stránku 404.

Aspoň šest stránek světa z různých archetypů, u každé všech pět záložek (Charakter světa, Kronika, Faktografie, Anatomie vyprávění, Putování): `/worlds/dark-souls/`, `/worlds/mass-effect/`, `/worlds/disco-elysium/`, `/worlds/silent-hill/`, `/worlds/fallout/`, `/worlds/outer-wilds/`.

Interakce: lupa v hlavičce a hledání v textech, panel Prozkoumat, pole hledání na titulní straně, hádanka dne, kompas Který svět je tvůj?, filtry atlasu a výběr v adrese, list světa v Galerii triád a v Poetice světů, lístky pojmů (odkazy „Co je …?“), sdílení a tisk stránky světa, Uložit obrázek.

Každou hlavní stránku ve třech šířkách: 1440 px, 1024 px a 390 px (cílem je Samsung S22). Světlý i tmavý motiv aspoň na titulní straně, stránce světa, Moři světů a jedné stránce s grafem. Myš, dotyk (emulace) a klávesnice (Tab, Esc, šipky).

## Část A: audit očima čtenářů a designéra

Projdi web očima těchto návštěvníků. U každého: první dojem po pěti vteřinách na titulní straně, jak prošel svůj úkol (kde se zarazil, co nepochopil, co ho potěšilo), třemi slovy, jak by web popsal kamarádovi, a jestli by se vrátil.

1. Učitelka literatury (45), hry nehraje; přišla odkazem na esej putování. Dočíst esej, pochopit, co je putování, najít další.
2. Student (19) hraje jen Elden Ring; z vyhledávače na telefonu přímo na stránku světa. Zjistit, o čem je lore, a najít podobné světy.
3. Znalec lore (32); kritický. Porovnat dva oblíbené světy, najít sporné tvrzení, posoudit kategorie.
4. Rodič (40); chce vědět, co syn hraje a jak je to temné. Najít svět podle nálady, pochopit souřadnice a triádu.
5. Návštěvník s pěti minutami v tramvaji na telefonu. Odejít s něčím zajímavým.
6. Herní novinář nebo youtuber. Najít, co jinde není, a ověřit, odkud atlas bere fakta.
7. Akademik (herní studia). Posoudit metodu: Anatomie, Teoretické zázemí, Vysvětlivky, Poetika světů.
8. Typograf a grafický designér. Písma, stupnice, rytmus, mřížka, barvy, linky, obrázky, konzistence.
9. Informační architekt. Popsat slovy, jak web vnímá jako strukturu, a porovnat se skutečností.
10. Datový vizualizátor. U každého grafu a mapy: co čtenář vyčte za deset vteřin, jestli to sedí se záměrem, co je navíc a co chybí.
11. Čtenář se slabším zrakem, jen klávesnice a písmo na 200 %. Titulní strana, atlas, stránka světa.
12. Pochybovač, který si myslí, že weby o hrách jsou reklama nebo text od AI. Co ho přesvědčí a co podezření posílí.

Průřezově sleduj: strukturu a navigaci (kde jsem, kam můžu, jak zpátky; slepé uličky; délka stránek), pojmy a kognitivní zátěž, vizuální hierarchii a řemeslo, rozpoznatelnost ovládání, telefon, grafy a mapy, výkon z pohledu čtenáře (problikávání, poskakování, plynulost Moře), důvěru, hlas a identitu, okraje (404, prázdné výsledky, hádanka po odpovědi, sdílecí karty, tisk).

## Část B: technický audit (tvoje výhoda proti předchozím auditům)

Podívej se do kódu a na sestavení. U každého nálezu uveď soubor a řádek.

- **Chyby a robustnost:** co se rozbije při jiné šířce, bez skriptu, s pomalou sítí, se základem `/` místo `/Here-Be-Worlds/` (web se po spuštění přesune na kořen domény herebeworlds.org), s prázdným `localStorage`, při přímém odkazu na kotvu nebo záložku. Chyby v konzoli prohlížeče na každé stránce.
- **Přístupnost:** spusť axe-core (WCAG 2.2 AA) na hlavních stránkách ve třech šířkách a v obou motivech. Zastávky tabulátoru, jména odkazů a tlačítek, role a stavy (záložky, přepínače, listy, dialogy), zaměření po otevření a zavření panelů, kontrast, zvětšení na 200 %, `prefers-reduced-motion`.
- **Výkon:** váha HTML, JS a CSS po kompresi na stránku (zejména titulní strana, Moře světů, stránka světa, atlas), co se stahuje zbytečně, posun rozvržení (CLS), největší vykreslení (LCP), dlouhé úlohy. Kde jde Lighthouse, použij ho.
- **Vyhledávače a sdílení:** titulky, popisy, kanonické adresy, `sitemap.xml`, `robots.txt`, Open Graph karty, strukturovaná data. Co je potřeba udělat při spuštění na vlastní doméně (postup je v `CLAUDE.md`, oddíl GitHub Pages a doména) a co v postupu chybí.
- **Statický obsah:** co se dopočítá až v prohlížeči, i když by mohlo být v HTML (denní prvky, mapy), a co z toho vidí vyhledávač nebo čtenář bez skriptu.
- **Údržba a kvalita kódu:** opakovaný kód, mrtvý kód a styly, velikost a pořadí souborů stylů (BaseLayout načítá i styly cizích stránek), slabá místa v testech, křehké výpočty, místa, kde přidání 44. světa něco rozbije.
- **Data:** soulad `data/worlds.json` a `data/meta/*.json` (chybějící nebo osiřelé záznamy, nekonzistence). Fakta o hrách nekontroluj.
- **Příprava na angličtinu a nové adresy:** co v kódu ztíží anglickou verzi na `/en/…` a přechod na české adresy (`/svety/`, `/srovnani/`…). Jen posouzení, nic neměň.
- **Bezpečnost a soukromí:** kontaktní formulář (Web3Forms, veřejný klíč je v kódu záměrně), vnější zdroje, uložená data v prohlížeči.

## Část C: ověření předchozího auditu

Projdi `docs/pro-codex/nalezy-fable-stav.md`. U každého nálezu se stavem „neověřeno“ nebo „otevřené“ napiš, jestli trvá (ano / ne / částečně) a jednou větou proč. U nálezů „hotovo“ jen tehdy, když zjistíš, že oprava nefunguje nebo něco rozbila.

## Co už je rozhodnuté (nenavrhuj znovu, jen když vidíš vážný problém, a pak to výslovně napiš)

Bez pilulek, emoji, fialových přechodů, skla a „tří karet s ikonami“. Odkazy jako v knize (kurzíva Brygady se zlatou linkou, bez šipky); tečkovaná linka jen u pojmů. Žádné rekvizity staré mapy (kartuše, zdobné rámy, papírové textury) mimo samotné Moře světů. Mono písmo jen pro čísla. Obrázky jsou bez popisků a s prázdným `alt` (jméno ale smí mít odkaz kolem obrázku). Příbuznost jen slovně, nikdy v procentech. Pět veličin profilu se jmenuje souřadnice, ne osy. Web čtenáři tyká, eseje vykají. Pruhy souřadnic na kartách atlasu ne. Postup čtení kroniky se zatím neukazuje. Výsledek hádanky se nesdílí. Noční kapitoly jsou jedna komponenta `NightChapter`. Legenda Moře začíná sbalená. Celá obrazovka Moře nežádá celou obrazovku prohlížeče (kvůli hlášce o Esc). Přepínač angličtiny je do překladu skrytý. Modely AI se na webu nejmenují. Štíhlá karta atlasu (`?karta=stihla`) a lístky pojmů zůstávají.

## Výstup

Soubor `docs/pro-codex/vystupy/audit-astra.md` (snímky do `docs/pro-codex/vystupy/snimky/`, JPEG, rozumná velikost). Výstup odevzdej jako pull request do `main`, ve kterém se mění jen tato složka.

1. **Shrnutí:** celkový dojem v pěti větách a deset nejdůležitějších nálezů v pořadí důležitosti.
2. **Dvanáct návštěvníků** (část A).
3. **Co funguje a nesahat:** konkrétně, s důvodem.
4. **Nálezy po stránkách:** tabulka Č. · Nález · Kde (adresa, šířka, motiv; vyzkoušeno / z kódu) · Proč to vadí · Návrh · Závažnost · Náročnost. Čísla jako v předchozím auditu (T- titulní strana, A- atlas, S- stránka světa, P- putování, M- Moře, C- Srovnání, AR- archetypy, TE- témata, H- Hlubina, G- Galerie triád, PO- Poetika, MS- Mapa souřadnic, O- ostatní, X- průřezové), ale začni od 101 (T-101, A-101…), ať se nepletou se staršími.
   - Závažnost: **vysoká** (čtenář se ztratí, odejde, pochopí špatně, nebo něco nefunguje), **střední** (zdržuje, mate, ruší), **nízká** (kosmetika).
   - Náročnost: malá (hodiny), střední (den), velká (přestavba).
5. **Technický audit** (část B): tabulka Č. (K-1, K-2…) · Nález · Soubor:řádek · Dopad · Návrh · Závažnost · Náročnost. K tomu čísla: velikost stránek, výsledky axe a Lighthouse.
6. **Ověření předchozího auditu** (část C): tabulka Č. · Trvá? · Poznámka.
7. **Návrhy na vylepšení:** nové nápady zvlášť od oprav, u každého přínos, riziko a náročnost.
8. **Co bych změnil, kdyby to byl můj web:** tři až pět odvážnějších doporučení, klidně proti dosavadním rozhodnutím, se zdůvodněním.
9. **Co udělat před spuštěním:** krátký seznam toho, co musí být hotové, než web půjde ven, v pořadí.
10. **Otázky pro majitele** a **Co jsem nemohl ověřit**.
11. **Texty, které mě zarazily:** zvláštní oddíl na konci (nejasné, dlouhé, znějí jako od AI). Fakta nekontroluj.
