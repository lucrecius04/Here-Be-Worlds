# Postupné odkrývání světů

Záměr majitele (2026-11-19): web nespustit se všemi 43 světy najednou. Na startu ukázat jen část a zbytek odkrývat v pravidelném rytmu, aby se čtenáři měli proč vracet a každé odkrytí šlo sdílet.

## Rozhodnuto

- **Varianta A** (majitel 2026-11-29): nejznámější světy na startu, 25 + 18 v pořadí níže. Den startu a rytmus ještě rozhodne; pak se zapíšou data `publishAt`.

- Odkrývat postupně, v pevném rytmu (týdně, nebo po 14 dnech).
- Na startu musí mít každý archetyp rozumný počet světů.

## Rozhodne se ke konci (teď se testuje celý web)

- **Kolik světů na startu.** Ve hře je 20; doporučení je 25 (viz níže).
- **Rytmus a den odkrývání** (týdně ve stejný den, nebo po 14 dnech).
- **Které světy skrýt.**

## Doporučení k počtu na startu

20 světů vychází zhruba na tři na archetyp, Historie a Horor by měly dva. Obloha by působila řídce, hádanka by se točila po 20 dnech a atlas by na první pohled vypadal tenký. 25 je rozumný kompromis a 18 světů v záloze vydrží při týdenním rytmu přes čtyři měsíce, k tomu přibývají nově psané kroniky.

Návrh rozložení pro 25 (dnes je 43):

| Archetyp | Celkem | Start | Záloha |
|---|---|---|---|
| Fantasy | 12 | 6 | 6 |
| Sci-fi | 7 | 4 | 3 |
| Postapokalypsa | 5 | 3 | 2 |
| Horor | 4 | 3 | 1 |
| Dystopie | 5 | 3 | 2 |
| Historie | 3 | 2 | 1 |
| Metafyzika | 7 | 4 | 3 |
| **Celkem** | **43** | **25** | **18** |

Zásada výběru: nejznámější tituly hned na startu (přivedou návštěvnost), pár silných jmen v záloze, aby mělo odkrývání tah.

## Jak je to postavené (hotovo 2026-11-29, zatím žádný svět datum nemá)

Majitel 2026-11-29: na start zhruba 25 světů, pořadí se rozplánuje později. Mechanika je připravená a dokud žádný svět nemá `publishAt`, web se chová jako dřív.

- **Datum odkrytí** `publishAt: "YYYY-MM-DD"` u světa v `data/worlds.json` (schéma `src/schemas/world.ts`). Do toho dne je svět draft: není v atlasu, na obloze, ve srovnání, na Moři, v hádance, hledání ani RSS a jeho stránka se nesestaví (`src/pages/worlds/[slug].astro` vynechá čekající světy). Ode dne odkrytí platí `addedAt` = `publishAt`, takže „Nově zmapováno“ na titulní straně ukáže poslední odkrytý svět.
- **Dnešek atlasu** = pražské datum v okamžiku sestavení (`src/lib/reveal.ts`, `ATLAS_TODAY`). Vite ho vloží do kódu spolu se seznamem skrytých světů (`scripts/reveal-define.mjs`, `__HBW_TODAY__`, `__HBW_HIDDEN__`; používá ho `astro.config.mjs` i `vitest.config.ts`), takže stránky, prohlížeč i testy vidí stejný stav. Zkouška budoucnosti: `HBW_TODAY=2026-12-24 npm run build`.
- **Denní sestavení:** `.github/workflows/deploy.yml` má cron `10 4 * * *` (5:10 v zimě, 6:10 v létě). Svět se objeví sám, bez commitu.
- **Putování se otevře až s posledním světem** (`TRAILS` v `src/lib/trails.ts` = jen putování, jejichž světy jsou všechny zveřejněné; všechna jsou v `ALL_TRAILS`). Esej mluví o všech světech putování, nedá se ukázat napůl. Odkrytí světa tak často otevře i putování.
- **Co musí být hotové předem** (testy to hlídají i pro čekající světy): karta pro sdílení světa a ostrova (`npm run og`; karta ostrova ukazuje Moře v den odkrytí, příbuzné bere jen ze světů zveřejněných do toho dne), místo na Moři (`npm run sea-chart` počítá i čekající světy přes `kinCharted`), vraky, hlubina času, poetika, triády. Kalibrace příbuznosti a kontroly dat běží nad celým atlasem (`kinCharted`, `narrToolsCharted`).
- **Moře světů** (`src/components/seachart/Charting.tsx`): příští svět leží na svém místě jako tečkovaný obrys v mlze bez jména, se štítkem „PRÁVĚ MAPUJEME“ a datem, po pobřeží obchází pero kartografa; klepnutí otevře okno „Ostrov v mlze“ s krajem a datem. Svět odkrytý v posledních 10 dnech (`FRESH_DAYS` v `src/pages/more-svetu/index.astro`) má zlatou bóji „NOVĚ ZMAPOVÁNO“ a při první návštěvě po odkrytí se vynoří z mlhy (`hbw_sea_seen` v localStorage). Náhled pro majitele, dokud nic nečeká: `/more-svetu/?navrh` (předposlední svět atlasu jako mapovaný, poslední jako nově zmapovaný).
- **O atlasu → Co se chystá:** „Další svět se z mlhy vynoří 6. prosince.“ s odkazem na Moře (jméno zůstává tajné).
- Pozor: ve veřejném repozitáři jsou skryté kroniky čitelné ve zdrojích. Na webu nebudou (kromě zmínek v esejích o metodě a ve vedlejších datech publikovaných světů).

## Pořadí (varianta A schválena 2026-11-29, data zatím nezapsaná)

Spočítáno nad daty: kolik putování je otevřených, když jsou na startu daná jména. Putování sdílejí hodně světů, takže s 25 světy jich bude otevřených jen pár; každé odkrytí pak některé otevírá, což dává odkrývání tah.

**Varianta A (schválená): nejznámější na startu (souhvězdí `ICONIC` + doplnění), otevřená 4 putování** (Ráj, který se nepovedl · Logo nad troskami · Mluví už jen mrtví · Kopie bez originálu).

| Archetyp | Start | Záloha |
|---|---|---|
| Fantasy | Baldur's Gate, Dark Souls, Diablo, Elden Ring, Elder Scrolls, Zaklínač | Dragon Age, Hades, Path of Exile, Pathfinder, Warcraft, Pillars of Eternity |
| Sci-fi | Doom, Halo, Mass Effect, StarCraft | Warhammer 40k, XCOM, Xenoblade |
| Postapokalypsa | Fallout, Horizon, Metro | Death Stranding, NieR |
| Horor | Resident Evil, Silent Hill, SOMA | Bloodborne |
| Dystopie | BioShock, Cyberpunk 2077, Deus Ex | Dishonored, Half-Life |
| Historie | Assassin's Creed, Disco Elysium | Pentiment |
| Metafyzika | Control, Outer Wilds, Pathologic, Undertale | Inscryption, Planescape, Tides of Numenera |

Příšery na Moři (všech 9 schválených 2026-11-29) se ukazují jen se všemi třemi světy venku: na startu je vidět jedna (Zopakuje se to: Fallout, Horizon, Metro), další se objevují s odkrytím (XCOM, Half-Life a Planescape otevírají po jedné, ostatní chtějí dva světy ze zálohy).

Pořadí zálohy (týdně, archetyp se neopakuje dvakrát po sobě, co nejdřív otevírat putování): 1 Warcraft · 2 Half-Life · 3 Pathfinder (otevře Nákazu s vlastní vůlí) · 4 Xenoblade (Křehká hranice svobodné vůle) · 5 Dragon Age · 6 Warhammer 40k · 7 Bloodborne (Na mrtvole boha, Pod lhostejnými hvězdami) · 8 NieR (Válka, kterou nikdo nevyhraje) · 9 Hades (Uvězněni v kruhu) · 10 Inscryption (Hra ví, že ji hraješ; Smích nad propastí) · 11 XCOM (Dům, ze kterého nejde odejít) · 12 Path of Exile (Prokleté dědictví) · 13 Death Stranding · 14 Pentiment (Práce, která nikdy nekončí) · 15 Pillars of Eternity (Bohové jako břemeno, Kdo drží kroniku) · 16 Dishonored (Kdo za to může?) · 17 Planescape (Netvor v zrcadle, Město, které dýchá) · 18 Tides of Numenera (Kdo se to probudil?, Jméno jako klíč i kletba). Při týdenním rytmu 18 týdnů, k tomu nové kroniky.

**Varianta B: víc putování na startu (7), ale v záloze Zaklínač, Elden Ring, Silent Hill, Doom a Half-Life.** Na start Bloodborne, NieR, Hades, Xenoblade, Warhammer, Pathfinder, Pillars, Tides of Numenera. Silná jména v záloze táhnou odkrývání, ale start bez Zaklínače asi přivede méně čtenářů.

Až majitel pořadí potvrdí: zapsat `publishAt` do `worlds.json` (start = bez data), spustit `npm run og` (nic nového, karty existují) a zkontrolovat `HBW_TODAY=<den startu> npm run build`.
