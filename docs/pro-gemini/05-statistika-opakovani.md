# Statistika opakování

Vygenerováno skriptem `npm run gemini`. Ukazuje, kde se slova a obraty opakují **hustě**: celkový počet v atlasu
nevadí, vadí, když čtenář potká totéž slovo několikrát na krátkém prostoru nebo ve stejném oddílu několika kronik
za sebou. Seznam je pomůcka, ne příkaz: rozhodni, kde opakování bije do očí, a jen tam navrhni drobnou změnu.
Počítá se kmen slova (temný, temnota, temně = temn), takže jsou mezi výskyty i oprávněná použití a vlastní jména.

## 1. Totéž slovo na krátkém prostoru (do 500 slov)

### Sledovaná slova (typická pro AI nebo nadužívaná), aspoň 3× do 500 slov

| Text | Oddíl | Slovo | Výskytů do 500 slov |
| --- | --- | --- | --- |
| Kronika Warcraft | Kosmos, Titáni a Prastaré zlo | věčnosti | 6 |
| Kronika Dark Souls | Strach ze tmy | temnotě, temnotu | 4 |
| Kronika Warcraft | Pád Lordaeronu | mrazivý, mrazivého, mrazivém | 4 |
| Esej Nákaza s vlastní vůlí | Šest tváří vědomé nákazy | mrazivý, mrazivému | 3 |
| Kronika BioShock | 4. Nosná mezera (co zůstává otevřené a výklady) | paradox, paradoxu | 3 |
| Kronika Diablo | Anu a Tathamet | temnotu, temnota, temnotou | 3 |
| Kronika Path of Exile | 5. Hlavní nástroje vyprávění | unikátní, unikátních | 3 |

### Ostatní přídavná jména a příslovce, aspoň 4× do 500 slov

Někdy jde o téma oddílu (pak opakování nevadí).

| Text | Oddíl | Slovo | Výskytů do 500 slov |
| --- | --- | --- | --- |
| Teoretické zázemí | Hrůza, posvátno a podivné | tísnivě, tísnivé, tísnivá | 9 |
| Kronika XCOM | Pomstitel a Projekt Avatar | psionický, psionickou, psionické, psionická | 6 |
| Kronika Resident Evil | Černá plíseň a Matka Miranda | plísně, plísní | 5 |
| Kronika XCOM | Odkaz | taktické, taktická | 5 |
| Esej Dům, ze kterého nejde odejít | Od kolébky k Panoptiku | tísnivě, tísnivý, tísnivá, tísnivé | 5 |
| Teoretické zázemí | Herní studia | ergodický, ergodickým, ergodického, ergodické | 5 |
| Kronika Mass Effect | Leviathani | organická, organický, organickou, organicko | 4 |
| Kronika Pathfinder | Světová rána a Architektka | démonické, démonická, démonický | 4 |
| Kronika Silent Hill | 5. Hlavní nástroje vyprávění | psychologického, psychologický, psychologickou, psychologickým | 4 |
| Kronika StarCraft | Stvořitelé a Pád Tarsonu | psionický, psionické, psionickou | 4 |
| Kronika Warcraft | Rozbití světa a Pakt krve | démonický, démonickou, démonické, démonického | 4 |
| Kronika XCOM | Hrozba z neznáma | telepatickou, telepatický, telepatického, telepaticky | 4 |
| Esej Kopie bez originálu | Filozofie bez duše a děs z dvojníka | tísnivě, tísnivým, tísnivého | 4 |
| Teoretické zázemí | Herní studia | procedurální | 4 |

## 2. Stejné slovo ve stejném oddílu napříč kronikami

Čtenář, který čte víc kronik za sebou, potká oddíly Úvodem, Odkaz a Rozbor vyprávění znovu a znovu. Tady jsou
sledovaná slova, která se v témž oddílu objevují v aspoň třech kronikách, a jiná přídavná jména a příslovce
v aspoň pěti.

| Oddíl | Slovo | Ve kolika kronikách | Kde |
| --- | --- | --- | --- |
| Odkaz | triumfu, triumf, triumfem | 12 | Cyberpunk 2077, Death Stranding, Disco Elysium, Dishonored, Dragon Age, Horizon, Inscryption, Outer Wilds, Pathfinder, Silent Hill, SOMA, Xenoblade |
| Úvodem | monumentální, monumentálním | 11 | BioShock, Death Stranding, Elden Ring, Halo, Pathfinder, Planescape: Torment, StarCraft, Zaklínač, Warcraft, Warhammer 40 000, Xenoblade |
| 6. Co na vyprávění kritici a hráči vytýkají | geniálním, geniální, geniálně | 10 | BioShock, DOOM, Halo, Horizon, Inscryption, Outer Wilds, Planescape: Torment, SOMA, Zaklínač, XCOM |
| Úvodem | hluboce, hlubokého, hluboko | 9 | Deus Ex, Disco Elysium, Hades, Halo, Horizon, Metro, Outer Wilds, Pentiment, XCOM |
| Odkaz | souběžně | 9 | Assassin's Creed, BioShock, Control, Cyberpunk 2077, Death Stranding, Horizon, Zaklínač, Undertale, Xenoblade |
| 4. Nosná mezera | nekonečném, nekonečných, nekoneční | 9 | Dark Souls, Halo, Mass Effect, NieR: Automata, Outer Wilds, Pentiment, Pillars of Eternity, Silent Hill, Tides of Numenera |
| 6. Co na vyprávění kritici a hráči vytýkají | filozofické, filozofického, filozofickou | 9 | BioShock, Death Stranding, Disco Elysium, Elder Scrolls, Metro, NieR: Automata, Pathologic, Pillars of Eternity, Planescape: Torment |
| 6. Co na vyprávění kritici a hráči vytýkají | politickou, politicky, politické | 9 | Deus Ex, Disco Elysium, Dragon Age, Halo, Metro, Pillars of Eternity, StarCraft, Zaklínač, Warhammer 40 000 |
| Úvodem | nekonečné, nekonečnému, nekonečného | 8 | Bloodborne, Dishonored, Elden Ring, Hades, NieR: Automata, Path of Exile, Pathologic, Xenoblade |
| 5. Hlavní nástroje vyprávění | zrcadlo, zrcadlí, zrcadle | 8 | Dark Souls, Death Stranding, Diablo, Dishonored, Half-Life, Halo, Pathfinder, Pentiment |
| 5. Hlavní nástroje vyprávění | vizuální, vizuálně | 8 | Deus Ex, Elden Ring, Half-Life, NieR: Automata, Outer Wilds, Pathfinder, Pentiment, Silent Hill |
| 2. Prvotní hřích | roviny, rovině | 7 | Diablo, Disco Elysium, DOOM, Inscryption, Silent Hill, StarCraft, XCOM |
| 3. Hlavní zvrat a jak přepisuje předchozí děj | politický, politickým, politickou | 7 | Cyberpunk 2077, Disco Elysium, Dishonored, Mass Effect, Pathologic, StarCraft, Zaklínač |
| 6. Co na vyprávění kritici a hráči vytýkají | extrémní, extrémně | 7 | Bloodborne, Pathfinder, Planescape: Torment, SOMA, Undertale, Warhammer 40 000, XCOM |
| Úvodem | gigantická, gigantických, gigantický | 6 | Assassin's Creed, Dishonored, Elden Ring, Pathfinder, Warcraft, Xenoblade |
| 3. Hlavní zvrat a jak přepisuje předchozí děj | drtivého, drtivý, drtivou | 6 | BioShock, Horizon, Metro, NieR: Automata, SOMA, Tides of Numenera |
| 3. Hlavní zvrat a jak přepisuje předchozí děj | zásadními, zásadních, zásadní | 6 | Deus Ex, Diablo, Dishonored, Elden Ring, Fallout, Half-Life |
| 5. Hlavní nástroje vyprávění | hluboké, hluboká, hluboký | 6 | Fallout, Halo, Metro, Outer Wilds, Path of Exile, XCOM |
| Úvodem | filozofická, filozofických, filozofickou | 5 | BioShock, NieR: Automata, Pathfinder, Planescape: Torment, Tides of Numenera |
| Úvodem | zrcadlově, zrcadla, zrcadlem | 5 | BioShock, Disco Elysium, Elden Ring, Silent Hill, Tides of Numenera |
| Úvodem | mrazivá, mrazivým, mrazivém | 5 | Deus Ex, Elder Scrolls, Halo, Inscryption, SOMA |
| Úvodem | politicky, politický, politické | 5 | Dragon Age, Fallout, Pathfinder, Pathologic, Zaklínač |
| Odkaz | dramatickou, dramaticky, dramatických | 5 | Assassin's Creed, Death Stranding, Disco Elysium, Pillars of Eternity, Undertale |
| Odkaz | zároveň | 5 | Assassin's Creed, Bloodborne, Dragon Age, StarCraft, Tides of Numenera |
| 2. Prvotní hřích | historickém, historickým, historický | 5 | Disco Elysium, Elden Ring, Elder Scrolls, Inscryption, Pentiment |
| 4. Nosná mezera | genetickými, geneticky, genetický | 5 | Assassin's Creed, Cyberpunk 2077, Deus Ex, Diablo, XCOM |
| 5. Hlavní nástroje vyprávění | filozofický, filozofické, filozofických | 5 | Cyberpunk 2077, Dragon Age, Path of Exile, Pathologic, Planescape: Torment |
| 5. Hlavní nástroje vyprávění | nespolehlivý, nespolehliví, nespolehlivého | 5 | Diablo, Dragon Age, Elder Scrolls, Half-Life, Tides of Numenera |
| 6. Co na vyprávění kritici a hráči vytýkají | výrazným, výrazně, výraznými | 5 | Baldur's Gate, Dishonored, Mass Effect, Path of Exile, Planescape: Torment |
| 6. Co na vyprávění kritici a hráči vytýkají | zásadní, zásadně, zásadních | 5 | Bloodborne, Cyberpunk 2077, Dragon Age, Mass Effect, Pathologic |
| 6. Co na vyprávění kritici a hráči vytýkají | naprosté, naprostá, naprosto | 5 | Half-Life, Halo, Mass Effect, NieR: Automata, Path of Exile |
| 6. Co na vyprávění kritici a hráči vytýkají | drtivá, drtivě, drtivého | 5 | Metro, Tides of Numenera, Warhammer 40 000, XCOM, Xenoblade |
| Úvodem | kultovním, kultovní | 4 | Metro, Planescape: Torment, Undertale, XCOM |
| Odkaz | kultovního | 4 | BioShock, Control, Metro, Tides of Numenera |
| Odkaz | mistrovským, mistrovský | 4 | BioShock, Bloodborne, Control, Warcraft |
| Odkaz | kultovní, kultovním | 4 | Dragon Age, Halo, NieR: Automata, Xenoblade |
| Odkaz | neuvěřitelně, neuvěřitelné, neuvěřitelnou | 4 | Halo, Metro, StarCraft, Zaklínač |
| 2. Prvotní hřích | nikoliv | 4 | Assassin's Creed, Baldur's Gate, Halo, Undertale |
| 3. Hlavní zvrat a jak přepisuje předchozí děj | mistrovsky, mistrovského, mistrovské | 4 | Baldur's Gate, Diablo, Path of Exile, Resident Evil |
| 3. Hlavní zvrat a jak přepisuje předchozí děj | zrcadlový, zrcadlo, zrcadle | 4 | Death Stranding, Path of Exile, SOMA, Xenoblade |
| 4. Nosná mezera | propastí, propast, propasti | 4 | Dark Souls, Mass Effect, Silent Hill, Tides of Numenera |
| 4. Nosná mezera | hluboce, hlubokých, hlubokého | 4 | Metro, Tides of Numenera, XCOM, Xenoblade |
| 5. Hlavní nástroje vyprávění | geniálně, geniální | 4 | BioShock, Bloodborne, Pathfinder, SOMA |
| 6. Co na vyprávění kritici a hráči vytýkají | nekonečně, nekonečná, nekonečnými | 4 | Assassin's Creed, Diablo, Tides of Numenera, XCOM |
| 6. Co na vyprávění kritici a hráči vytýkají | hluboký, hluboce, hlubokou | 4 | BioShock, Elder Scrolls, Half-Life, Tides of Numenera |
| Úvodem | klíčových, klíčového | 3 | Assassin's Creed, Bloodborne, Warcraft |
| Úvodem | propast, propasti | 3 | Baldur's Gate, Pathfinder, Undertale |
| Úvodem | naprostého, naprosté | 3 | Disco Elysium, Inscryption, Metro |
| Úvodem | mistrovské | 3 | NieR: Automata, Outer Wilds, Pentiment |
| Odkaz | mrazivě, mrazivý, mrazivém | 3 | Death Stranding, Outer Wilds, Warcraft |
| Odkaz | hlubokých, hluboký, hluboce | 3 | Dragon Age, Halo, XCOM |
| Odkaz | bezprecedentní | 3 | Elden Ring, Hades, Warcraft |
| Odkaz | klíčových, klíčovým | 3 | Metro, Warcraft, Xenoblade |
| 2. Prvotní hřích | zrcadlí | 3 | Diablo, Disco Elysium, DOOM |
| 4. Nosná mezera | výrazná, výrazně | 3 | Baldur's Gate, Mass Effect, Pathologic |
| 4. Nosná mezera | paradox, paradoxu | 3 | BioShock, NieR: Automata, Pathfinder |
| 4. Nosná mezera | mrazivě, mrazivou, mrazivá | 3 | Mass Effect, Zaklínač, Warhammer 40 000 |
| 5. Hlavní nástroje vyprávění | mrazivého, mrazivým | 3 | Control, Path of Exile, SOMA |
| 5. Hlavní nástroje vyprávění | nekonečnou, nekonečný | 3 | Dark Souls, Disco Elysium, Warhammer 40 000 |
| 5. Hlavní nástroje vyprávění | mistrně | 3 | Diablo, Half-Life, Path of Exile |
| 5. Hlavní nástroje vyprávění | ozvěnami, ozvěny, ozvěna | 3 | Half-Life, Tides of Numenera, Warcraft |
| 5. Hlavní nástroje vyprávění | propasti, propastí | 3 | Pathfinder, Silent Hill, SOMA |
| 6. Co na vyprávění kritici a hráči vytýkají | fascinující | 3 | DOOM, StarCraft, Warhammer 40 000 |

## 3. Sledované obraty v dlouhých textech

| Obrat | Eseje putování | Anatomie herního lore | Kroniky | Nejvíc v jednom textu |
| --- | --- | --- | --- | --- |
| v jadru | 3 | 0 | 4 | Kronika Halo (2) |
| nejde jen o | 1 | 0 | 0 | Esej Pod lhostejnými hvězdami (1) |
| neni to jen | 0 | 0 | 2 | Kronika Horizon (1) |
| neni jen | 6 | 0 | 3 | Kronika Pathologic (2) |
| a prave | 32 | 2 | 14 | Esej Křehká hranice svobodné vůle (5) |
| prave proto | 20 | 1 | 6 | Esej Křehká hranice svobodné vůle (3) |
| jinymi slovy | 0 | 0 | 0 | – |
| jako by | 3 | 0 | 4 | Teoretické zázemí (2) |
| svym zpusobem | 0 | 0 | 0 | – |
| v podstate | 0 | 0 | 4 | Kronika Elder Scrolls (1) |
| do jiste miry | 0 | 0 | 0 | – |
| nejen | 10 | 1 | 16 | Kronika Disco Elysium (2) |
| hraje klicovou roli | 1 | 0 | 0 | Esej Netvor v zrcadle (1) |
| stava se | 16 | 0 | 6 | Esej Logo nad troskami (3) |
| tim spis | 0 | 0 | 0 | – |
| nikoli jako | 3 | 0 | 0 | Esej Nákaza s vlastní vůlí (1) |
| ne jako | 5 | 1 | 2 | Kronika Path of Exile (1) |
| ale jako | 4 | 0 | 9 | Kronika Assassin's Creed (1) |
| v tom spociva | 1 | 0 | 0 | Esej Kopie bez originálu (1) |
| tady je | 2 | 0 | 0 | Esej Na mrtvole boha (1) |
| o to vic | 0 | 0 | 0 | – |

Stavba „není to X, ale Y“ a výčty po třech se strojově spolehlivě najít nedají; hledej je při čtení.

## 4. Sourodé krátké texty

| Soubor textů | Počet | S pomlčkou „ – a “ | S pomlčkou vůbec | Začíná „Od … po“ | S otazníkem | Nejčastější první slova |
| --- | --- | --- | --- | --- | --- | --- |
| Jádra světů | 43 | 4 | 4 | 0 | 0 | V 8×, Na 5×, Korporace 2× |
| Upoutávky kronik | 43 | 0 | 0 | 2 | 0 | Jak 4×, Od 3×, Čtvrt 2×, Pád 2× |
| Prvotní hříchy | 43 | 0 | 0 | 0 | 0 | Ze 3×, Před 2× |
| Ústřední dilemata | 43 | 1 | 1 | 0 | 43 | Co 5×, Jak 3×, Má 3×, Lze 2× |
| Hlavní tajemství | 43 | 2 | 2 | 0 | 43 | Kdo 10×, Co 5×, Je 5×, Jaká 4× |
| Čím je svět charakteristický | 172 | 0 | 0 | 0 | 0 | Válka 4×, Hra 3×, Bohové 2×, Příběh 2× |
| Výklady témat | 20 | 0 | 0 | 0 | 0 | Postavy 2×, Říše 2× |

Nejčastější slova v jádrech světů (kmen, ve kolika jádrech):

démoni/démonů 3×, korporace 3×
