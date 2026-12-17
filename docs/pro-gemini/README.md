# Podklady pro Gemini

Tahle složka slouží k práci s Gemini na třech věcech. Každá je samostatná role:

- **A:** posouzení webu.
- **B:** redakce textů.
- **C:** kontrola kategorií, ta přijde později.

Zadání a rozhodnutí jsou v Claude Docs „Zadání pro Gemini — posouzení webu a redakce textů“ (https://claude.ai/artifact/MKhmMbbGaaJ9y8T5ZQFimx).

| Soubor | Co v něm je | Jak vzniká |
| --- | --- | --- |
| `SKILL.md` | **Jádro Skillu:** kdo je Gemini, role, jak spolupracujeme, co platí vždy | ručně |
| `AUDIT_CONTEXT.md` | **Příloha Skillu:** soubory 01–04 v jednom | `npm run gemini` |
| `01-pravidla.md` | Role, zásady, slovník atlasu a tvar odevzdávky | ručně |
| `02-mapa-webu.md` | Všechny stránky, co na nich je a odkud se berou texty | ručně, po větší změně webu upravit |
| `03-pojmy-a-kategorie.md` | Pojmy z Vysvětlivek, archetypy, souřadnice, charakter, typy triád, kruhy poetiky a témata | `npm run gemini` |
| `04-stylova-prirucka.md` | Druhy krátkých textů, styl a zkušební návrhy | ručně |
| `05-statistika-opakovani.md` | Kde se slova a obraty opakují hustě; přikládá se k dávce textů | `npm run gemini` |
| `zadani/` | Zadání jednotlivých dávek, celá, ke zkopírování | ručně |
| `vystupy/` | Výstupy Gemini, pokud je chceme mít v repozitáři | Claude |

Dávky (snímky stránek, rejstřík krátkých textů, kusy dlouhých textů) se neukládají do repozitáře. Skládají se do `bundles/gemini/` a majitel je dostane v konverzaci.

## Cesta: chat v Gemini se Skillem

### Jednou na začátku

1. V aplikaci Gemini (https://gemini.google.com) založ Skill **Here Be Worlds – Auditor**.
2. Do hlavních instrukcí vlož `SKILL.md`.
3. Jako přílohu (referenční soubor) přidej `AUDIT_CONTEXT.md`. Kdyby Skill přílohy neuměl, přikládej `AUDIT_CONTEXT.md` do každého chatu dávky.

### Po větší změně webu nebo textů

1. Spusť `npm run gemini`.
2. Ve Skillu vyměň přílohu za nový `AUDIT_CONTEXT.md`. `SKILL.md` se mění jen výjimečně.

### Každá dávka

1. Otevři **nový chat** se Skillem. Dlouhé chaty ztrácejí přehled.
2. Přilož soubory dávky. Dostaneš je od Clauda.
3. Vlož zadání dávky ze složky `zadani/`. V balíčku dávky je jako `ZADANI.md`.
4. Odpověď Gemini zkopíruj celou a pošli ji Claudovi.
5. Claude každý návrh ověří proti kronikám, slovníku a dopadům na zbytek webu. Vyhodnocení ti připraví v Claude Docs: u každého bodu převzít, upravit nebo zamítnout.
6. Ty odpovíš v dokumentu.
7. Claude schválené zapracuje a pošle snímky před a po.

Do webu jde jen to, co majitel schválí. Gemini sám do repozitáře nic nepíše.

## Volitelně: Google Antigravity

Antigravity je agentní editor od Googlu s vlastním prohlížečem. Hodí se jen tehdy, když má Gemini sám proklikat živý web, třeba vyzkoušet filtry, hledání nebo Moře světů. Postup:

1. Otevři v něm klon repozitáře. Nejdřív udělej `git pull` na `main`.
2. Agentovi dej zadání dávky s pokynem, ať výstup zapíše do `docs/pro-gemini/vystupy/` a nic jiného nemění.
3. Kdyby sáhl do jiných souborů, vrať je příkazem `git checkout -- .` (mimo složku `vystupy/`).

Gems pro osobní účty skončily: od 17. 11. 2026 jsou jen ke čtení a 17. 12. 2026 zmizí. Nahrazují je Skills.

## Dávka 2: krátké texty

Zadání `zadani/davka-2-kratke-texty.md`. Přílohy skládá `npx tsx scripts/gemini-batch-texts.ts` do `bundles/gemini/davka-2-kratke-texty/`: `ZADANI.md`, `texty-svetu.md` (texty k redakci a podklady s fakty), `archetypy.md` a `statistika-opakovani.md`. Pošli do nového chatu se Skillem.

Hotovo 2026-12-16 a zapracováno (vyhodnocení v Claude Docs, odkaz v `docs/stav.md`). Ověřilo se, že Gemini s podklady dávky dělá věcné chyby z neúplných výňatků (spojené družiny, obrácená příčina, čísla), a že tajemství musí znát druh z Galerie triád: příště ho dát do příloh rovnou.

## Dávka 2b: střední texty

Hotová a zapracovaná 2026-12-16 (vyhodnocení https://claude.ai/artifact/PGEoWm3w3rHfESAToDBFou). Gemini po Claudově kontrole ještě stylově přečetl jeho úpravy (soubor `bundles/gemini/davka-2b-claude-upravy.md`).

Prvotní hřích a ústřední dilema (43 + 43), Čím je svět charakteristický (172), legendy příšer (18) a otázky a výklady témat (20 + 20). Zadání `zadani/davka-2b-stredni-texty.md`, přílohy `npx tsx scripts/gemini-batch-medium.ts` do `bundles/gemini/davka-2b-stredni-texty/` (triády s typem z Galerie triád a začátkem rozboru kroniky, rysy, příšery s triádami jejich světů, témata se světy, statistika opakování). Typ triády, motiv a světy příšer a počet rysů se nemění. Výklady plaveb (asi 20 000 slov) přijdou zvlášť.

## Dávka 3: dlouhé texty a výklady plaveb

Připravená 2026-12-16. Majitel: velké zásahy do dlouhých textů nechceme, jen drobné neduhy ve formě a rytmu, aby se texty četly příjemněji a nebylo poznat, že je psala AI. Zadání `zadani/davka-3-dlouhe-texty.md`, přílohy `npx tsx scripts/gemini-batch-long.ts` do `bundles/gemini/davka-3-dlouhe-texty/`: `statistika-dlouhych-textu.md` (znaky textu od AI na 1 000 slov podle druhu a texty seřazené podle hustoty), `3a-plavby.md` (všechny výklady scén, asi 21 000 slov), `3b-kroniky-1.md` až `-4.md` a `3c-eseje.md` (z každého textu první odstavec Úvodem a nejhustší odstavce podle statistiky, doslova v markdownu, se značkou jako `K-dark-souls-14`). Každá část v novém chatu. Gemini vrací tabulku Značka · Původní znění · Nové znění · Proč s doslovnou původní větou, Claude úpravu podle ní dohledá, ověří fakta, jména a markdown a předloží majiteli.

Hotovo a zapracováno 2026-12-17: 334 úprav (94 plavby, 166 kroniky, 74 eseje), z toho 15 s drobnou úpravou Clauda a jedna nepoužitá (škrt položky výčtu). Co se osvědčilo: první odpověď s ukázkami a zpětná vazba k nim (pravidla jsou v zadání v oddílu „Upřesnění po ukázkách“); aplikace Gemini přepisuje odkazy v markdownu na adresy Google, při zapracování je vrátit; po úpravě esejí převzít nové znění i do citací plaveb (`quote`), hlídá to `voyage-scenes.test.ts`.

Pravidla psaní všech textů atlasu jsou souhrnně v `docs/pravidla-psani.md` (od 2026-12-17 i v příloze Skillu `AUDIT_CONTEXT.md`).

## Dávka 4: kontrola kategorií (role C)

Připravená 2026-12-17 po uzavření průchodu kronik a esejí. Zadání `zadani/davka-4-kategorie.md`, přílohy `npx tsx scripts/gemini-batch-categories.ts` do `bundles/gemini/davka-4-kategorie/`: `4a-prehled.md` (každá kategorie s hodnotami, počty a světy), `4b-svety-1.md` až `-4.md` (každý svět ve všech kategoriích s oporou z oddílů 1, 2 a 4 rozboru kroniky) a `4c-poetika-1.md`, `-2.md` (všech 160 nástrojů se způsobem, kruhem, režimem a prvními dvěma větami). Šest skupin: archetypy a přesahy, souřadnice, charakter, triáda, témata, poetika. Gemini nejdřív posoudí kategorie jako systém a vypíše nejzávažnější chyby, po „pokračuj“ dá tabulky jen se změnami (Svět · Kategorie · Dnes · Návrh · Proč · Opora · Jistota). K tomu otázka ke Zkoušce trav u Ciri (kronika Zaklínače, nosná mezera). Změny kategorií mění příbuznost, Moře světů, příšery a hádanky, takže Claude každý návrh ověří proti kronikám a dopadům a předloží majiteli v Claude Docs.
