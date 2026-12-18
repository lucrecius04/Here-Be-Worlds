# Druhé kolo auditu Here Be Worlds (Codex, GPT Astra 6.3)

Navazuješ na svůj audit `docs/pro-codex/vystupy/audit-astra.md`. Díky za něj: byl důkladný a většina nálezů sedí. Claude (model, který web staví) je ověřil v kódu a majitel webu schválil dvě dávky oprav. Teď od tebe potřebujeme tři věci: ověřit opravy, dovyjasnit pár míst, která jsme nezopakovali, a hlavně návrhy, jak web posunout dál, aby na čtenáře udělal co nejlepší dojem.

Pravidla jsou stejná jako v prvním kole (`docs/pro-codex/zadani-audit.md`, oddíl Pravidla práce): soubory webu neměníš, výstup jen do `docs/pro-codex/vystupy/`, odlišuj vyzkoušené od odvozeného, piš česky a věcně. Běžíš lokálně na Windows, příkazy si převeď. Nic necommituj ani nepushuj.

Výstup zapiš do `docs/pro-codex/vystupy/audit-astra-2.md`.

## Co se od prvního kola změnilo

Přečti si v `CLAUDE.md` dva odstavce, které začínají „Audit Codexem (GPT Astra 6.3, 2026-12-18 …), dávka 1“ a „Audit Astra, dávka 2“. Stručně:

- **Dávka 1 (commit `e1f2229`):** Kontakt (POST, tlačítko až se skriptem, úspěch jen se `success: true`, věta o soukromí, datum úpravy v hlášení chyby), Sdílet nese záložku a kapitolu, bezpečné kotvy `src/lib/safe-hash.ts`, zakázané úložiště, `.gitattributes` a `scripts/lf-raw.mjs` (Markdown vždy s LF), testy v `deploy.yml`, denní obsah titulní strany už v HTML (`buildDay`), hádanka „O světě:“, export Srovnání tří světů s vybranou dvojicí, karta ostrova nad legendou Moře, plakát bez aktivních ostrovů, posouvatelná tabulka eseje, bublina Poetiky, štítek Plavba, šipky dnů hádanky, jména odkazů, texty z tvé kapitoly 11 (kromě věty v Herních studiích a „Zvýraznit režim“, o těch majitel ještě nerozhodl).
- **Dávka 2 (commit `9987306`):** `src/lib/use-dialog-focus.ts` (lupa, Upřesnit, listy triády a poetiky: Esc, návrat zaměření, modální past), záložky stránky světa jako tablist se šipkami, `src/lib/use-roving.ts` (husté grafy jako jedna zastávka tabulátoru se šipkami: mapa titulní strany, otisk atlasu, řada příbuzných, pás Hlubiny, Mapa souřadnic, Archetypy, stránka archetypu, Podpis světů), přímý odkaz na Kroniku bez skoku patičky, přednačtení rozšířené latinky a Public Sans.

Nejdřív si stáhni nejnovější stav (`git pull`), `npm ci`, `npm test`, `npm run build`.

## Část A: ověření oprav

Projdi každý nález z prvního kola, který jsme opravovali, a řekni, jestli je opravdu vyřešený, a jestli oprava nezpůsobila něco nového. Tabulka: číslo nálezu · opraveno ano / částečně / ne · čím jsi to ověřil · poznámka. Hlavně:

1. Kontakt bez skriptu, se zpožděným skriptem a s nečekanou odpovědí (O-101 až O-103, K-3, K-4).
2. Sdílení z Kroniky, Faktografie a Anatomie vyprávění: co skončí ve schránce a kam odkaz v čistém okně dovede (S-101, K-8).
3. Poškozené kotvy na všech stránkách, kde se kotva čte (K-5), a zakázané úložiště (K-6).
4. **Konce řádků na Windows (K-1):** sestav web ve své pracovní kopii, kde má Markdown CRLF, a porovnej počty (poznámky v esejích, soubory hádanek, časové osy Faktografie, výčet her) se sestavením z LF. Mají být stejné.
5. Klávesnice: lupa, Upřesnit na telefonu, list triády a list poetiky, záložky stránky světa, každý hustý graf ze seznamu výše. Je pohyb šipkami srozumitelný? Ví čtenář se čtečkou, že má použít šipky? Není někde zastávka, ze které se nedá odejít?
6. Znovu změř axe na stejných adresách jako v prvním kole a uveď rozdíl.

## Část B: dovyjasnit

1. **Posuny kolem 1024 px** (A-8, O-104, K-17). U tebe vyšlo na atlasu kolem 0,40 a v oblastech Teoretického zázemí kolem 0,33. Claude na Linuxu naměřil nejvýš 0,07, i se zpožděnými písmy a skripty, při šířce 1024 i 1009 px (jako s posuvníkem Windows). Zjisti přesnou příčinu: které prvky se hýbou, o kolik pixelů, v jaké chvíli (výměna písma, hydratace, objevení posuvníku, obrázek), a jestli se to děje i po dávce 2. Když to půjde, dej konkrétní opravu (soubor a pravidlo).
2. **Hlubina času, nesoulad jmen (H-101):** podle Clauda jde o `<title>` událostí uvnitř skupiny sloupce. Potvrď, nebo vyvrať, a navrhni řešení, které nezhorší čtení čtečkou.
3. **Moře, legenda přes kartu ostrova (M-101):** Claude přičetl příčinu tomu, že karta nepočítala s posunem ovládání `--sc-vis-bottom`. Zopakuj svůj původní postup a řekni, jestli je to pryč.
4. Cokoli ze svého prvního kola, co jsi označil „ověřit“ a teď to umíš rozhodnout.

## Část C: kronika jako samostatná stránka

Majitel zvažuje, že každá záložka stránky světa dostane vlastní adresu a statické HTML (tvůj nález S-3 a K-7 a kapitola 8, bod 1). Zároveň se chystá přechod na české adresy (`/svety/…` místo `/worlds/…`) a později anglická verze s jazykem v adrese. Porovnej dvě varianty a doporuč jednu:

- **Varianta 1:** dnešní stránka světa (Charakter světa) zůstane hlavní stránkou světa a zároveň rozcestníkem. Kronika, Faktografie a Anatomie vyprávění budou samostatné stránky (`/svety/dark-souls/kronika/` atd.) se stejnou hlavičkou a stejným řádkem záložek, jen to budou odkazy. Putování zůstane jako oddíl na Charakteru (už tam je), samostatná záložka by mohla zmizet.
- **Varianta 2:** nový rozcestník světa (krátká stránka jako rozcestník Poetiky světů nebo Teoretického zázemí: jádro, obraz, cesty dál) a pod ním pět samostatných stránek včetně Charakteru světa a Putování.

U obou: jak by vypadala adresa, přechod mezi záložkami (dnes okamžitý, pak načtení stránky; pomůže přechod `view-transition`?), zpět a vpřed, kotvy kapitol, přesměrování starých odkazů `?view=…#…` (z hledání v textech, marginálií, lístků, plaveb, RSS, sdílených odkazů), mapa webu, kanonické adresy, tisk, velikost HTML (kronika má desítky tisíc slov), čas sestavení (dnes 245 stránek), rejstřík hledání a co se stane s háky a stavy, které dnes žijí ve `WorldPageShell` (hlavička, která se při čtení stahuje, `?resume=1`, rozečtenost). Rizika a pořadí kroků. Pokud vidíš lepší třetí variantu, popiš ji.

## Část D: lepší dojem na čtenáře

Tohle je nejdůležitější část. Představ si, že máš po spuštění tři měsíce a cílem je, aby se čtenáři vraceli, doporučovali atlas dál a věřili mu. Navrhni nejvýš **dvanáct konkrétních zlepšení** seřazených podle přínosu. U každého:

- co přesně udělat a kde (stránka, prvek, soubor, pokud víš),
- komu to pomůže (některý z tvých dvanácti návštěvníků) a proč,
- jak to bude vypadat, slovy (rozvržení, ne obecné „přidat sekci“),
- co tím riskujeme a co bychom kvůli tomu měli ubrat,
- náročnost (malá, střední, velká).

Drž se toho, co atlas je, a respektuj, co už je rozhodnuté (`CLAUDE.md` oddíl 1 „Vlastní hlas, ne šablona AI“ a „Jednotnost vzhledu“, `docs/stav.md` a seznam rozhodnutých věcí v zadání prvního kola). Žádné recenze, skóre, komentáře, účty, gamifikace ani newsletter za každou cenu. Nechceme víc věcí, chceme, aby to, co je, fungovalo lépe: první dojem, srozumitelnost pro nehráče, důvěra a ověřitelnost, chuť pokračovat ve čtení, sdílení. Pokud něco navrhuješ ubrat nebo sloučit, je to stejně cenné jako přidat.

Zvlášť rozpracuj dva své nápady z kapitoly 8:

1. **Poctivá neshoda s vlastním tříděním:** kde přesně by stála, jak by vypadala jedna taková ukázka (vyber konkrétní svět a konkrétní zařazení z dat a napiš osnovu textu, ne celý text), jak by se z ní dalo dojít do Srovnání.
2. **Vydání pro nehráče na jedné trase:** kterou esej bys vybral a proč, kde v ní čtenář bez znalosti her uvízne (projdi ji a ukaž konkrétní místa), co přesně by mu v tu chvíli atlas nabídl a jak, aby to nerušilo ostatní čtenáře.

## Část E: krátce

1. Pět věcí, které bys před spuštěním **nedělal**, protože by atlasu spíš ublížily nebo nestojí za práci.
2. Co by mělo být v kontrolním seznamu po každém přidání nového světa (44. a dalšího), aby se nic nerozbilo (stručně, body).

## Formát výstupu

`docs/pro-codex/vystupy/audit-astra-2.md`: shrnutí (deset řádků), pak části A až E v tomto pořadí. Čísla nových nálezů pokračuj od 201 (např. T-201, K-201). Snímky obrazovky můžeš uložit vedle do `docs/pro-codex/vystupy/kolo-2/`.
