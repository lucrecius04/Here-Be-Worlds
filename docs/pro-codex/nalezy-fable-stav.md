# Nálezy auditu Fable 5.2 a jejich stav

Audit „Here Be Worlds — strukturální audit (Fable 5.2)“ z 2026-12-17 (dokument v Claude Docs, majitel ho má i jako .docx). Stav doplnil Claude 2026-12-18 podle zapracovaných změn a měření na místním sestavení (počty zastávek tabulátoru, odkazy bez jména, posun rozvržení, chování bez skriptu). Text nálezu je zkrácený.

Stavy: **hotovo** · **otevřené (ověřeno 2026-12-18)** · **neověřeno, nejspíš otevřené** · **rozhodnuto majitelem, nechat** · **v plánu**.

| Č. | Nález (zkráceně) | Stav | Poznámka |
| --- | --- | --- | --- |
| T-1 | Titulek „Tajemství světů, které nikdy neexistovaly“ a podtitul „Průvodce herním lore…“ neřeknou, že jde o atlas 43 světů s kronikami a esejemi. Slovo atlas je jen v drobném nápisu u loga, který na telefonu chybí. | hotovo | nový podtitul „Kroniky 43 herních světů od Zaklínače po Outer Wilds…“ |
| T-2 | Mapa v úvodu se vykreslí až skriptem. Do té doby (a bez skriptů trvale) je pod hledáním prázdná tmavá plocha asi 400 px. | otevřené (ověřeno 2026-12-18) | bez skriptu je pod hledáním jen pár cest, mapa se kreslí v prohlížeči |
| T-3 | V HTML stránky je jako Putování dne „Bohové jako břemeno“ (první podle abecedy), prohlížeč ho po načtení přepíše na skutečné putování dne. Totéž nejspíš platí pro další denní prvky. | otevřené (ověřeno 2026-12-18) | v HTML je dál „Bohové jako břemeno“, den se přepíše skriptem |
| T-4 | 43 ostrovů úvodní mapy je 43 samostatných zastávek tabulátoru. Odkaz Přeskočit na obsah skáče před mapu, ne za ni. | otevřené (ověřeno 2026-12-18) | 51 zastávek tabulátoru v mapě titulní strany |
| T-5 | Rozcestník „Jak je atlas postavený“ je až v sedmé obrazovce (na telefonu v desáté), za poličkou 43 světů a kompasem. | neověřeno, nejspíš otevřené |  |
| T-6 | Hádanka po odpovědi ukáže jen ✓ nebo ✗ a odkaz. Chybí věta, proč je odpověď správná. Hádanky z doslovných textů obsahují vlastní jména (16. 12.: „Revacholskou komunu… Harry“). | hotovo | řádek Proč:, začernění jmen z Faktografie |
| T-7 | Odkaz „Prozkoumat Moře světů“ je uříznutý levým okrajem (začíná na −6 px). | hotovo |  |
| T-8 | Na telefonu jsou názvy krajů oříznuté okrajem mapy („Scie… Fic…“, „…etafyzické“). | hotovo |  |
| A-1 | Stránka vodorovně přetéká. Při okně 1440 px je široká 2780 px, při 1024 px 2008 px, při 390 px 1218 px. Zdroj jsou tmavé pásy skupin archetypů (Fantasy, Science fiction…). | hotovo |  |
| A-2 | Na telefonu se po klepnutí na Upřesnit stránka ztmaví, ale list filtrů se objeví mimo obrazovku (v emulaci 1893 px pod horním okrajem). Je to důsledek A-1. | hotovo |  |
| A-3 | „Otisk atlasu“ má 43 čtverečků 13 × 13 px jako odkazy. Zvýrazněný čtvereček (Svět dne) nemá vysvětlení. Před polem hledání je 69 zastávek tabulátoru, na stránce celkem 644. | otevřené (ověřeno 2026-12-18) | 50 zastávek tabulátoru v otisku atlasu |
| A-4 | Výchozí podoba Obrazy ukáže všech 43 velkých karet. Každá nese 10 až 12 odkazů a čtyři pojmy atlasu (prvotní hřích, ústřední dilema, paměť světa, nejbližší příbuzní). | rozhodnuto majitelem, nechat | štíhlá karta `?karta=stihla` zůstává zkouškou vedle výchozí |
| A-5 | Témata na kartě jsou odkazy, ale nevypadají tak (drobné bezpatkové písmo bez linky). „a další 2“ naopak vypadá jako odkaz a je to tlačítko. Ikona Srovnat (dva kruhy) nemá popisek. | hotovo | tečky jen pro pojmy, „+ 2 další“ jako akce |
| A-6 | Otázky „Začni otázkou“ vypadají jako knižní odkazy, ale nastavují filtry na téže stránce. | neověřeno, nejspíš otevřené |  |
| A-7 | Záložky archetypů používají zkratky Sci-fi, Historie, Metafyzika. Jinde jsou plné názvy Science fiction, Historické světy, Metafyzické světy. | neověřeno, nejspíš otevřené |  |
| A-8 | Po načtení poposkočí blok Svět dne (posun rozvržení 0,10 až 0,12). | neověřeno, nejspíš otevřené |  |
| S-1 | Kliknutí na záložku nezmění adresu. Odkaz ?view=chronicle při načtení funguje, ale po přepnutí záložky v adrese nic není. Když čtenář z kroniky odejde odkazem a dá Zpět, ocitne se na Charakteru světa. | hotovo | záložky v adrese a historii (`?view=`) |
| S-2 | Stránka světa nemá patičku ani blok Dál v atlasu. Hlavní hlavička není lepivá, při čtení ji nahradí pás se jménem světa a záložkami. | hotovo |  |
| S-3 | Při otevření odkazu přímo na kroniku se nejdřív vykreslí Charakter světa a teprve skript přepne na Kroniku. | otevřené (ověřeno 2026-12-18) | bez skriptu se na `?view=chronicle` vykreslí Charakter světa |
| S-4 | Jádro světa je vysázené asi 44 px a nová dvouvětá jádra zabírají šest řádků. První obrazovka je název, jádro a kresba, Profil světa začíná až pod ohybem. | hotovo | jádro menší, pod ním Číst Kroniku … |
| S-5 | Příšera z Moře světů stojí hned pod Triádou, před kapitolou Řád a paměť. | hotovo | příšera v Příbuzenstvu |
| S-6 | Pro tentýž text jsou tři jména: „Kronika Popela“ pod názvem světa, záložka „Kronika“ a nadpis „Příběh světa Dark Souls“ s podtitulem „svět, který se bál tmy“. | neověřeno, nejspíš otevřené |  |
| S-7 | Štítek „Temná fantasy · přesah: kosmický mýtus“ je první text stránky a slovo přesah nemá vysvětlení v místě. | neověřeno, nejspíš otevřené | štítek dál nese „· přesah: …“ |
| S-8 | Záložky jsou označené jako záložky, ale šipky mezi nimi nepřepínají, každá je samostatná zastávka tabulátoru a chybí vazba na panel. | otevřené (ověřeno 2026-12-18) | role tablist je, šipky nepřepínají |
| S-9 | Na telefonu se pátá záložka Putování nevejde (pruh je 415 px široký v okně 358 px) a čtvrtá je uříznutá. | hotovo |  |
| S-10 | Schémata v kronikách (zaoblené pastelové rámečky s barevnými okraji, jiné patkové písmo, text kolem 11 px) nemluví jazykem atlasu. | v plánu | překreslení schémat kronik odložené |
| S-11 | Pruh „Mezi všemi světy“ tvoří 42 teček o průměru zhruba 6 až 14 px. Každá je odkaz do Srovnání a zastávka tabulátoru. | otevřené (ověřeno 2026-12-18) | 42 zastávek tabulátoru v řadě Mezi všemi světy |
| S-12 | Tisk Charakteru světa má dvě strany. Druhá obsahuje jen tři jména příbuzných, oddíly od Čím je svět charakteristický po Putování chybí. | hotovo | list A4 na jednu stranu u všech 43 světů |
| S-13 | Nadpis Příbuzenstvo je ve stromu nadpisů dvakrát za sebou (pás i oddíl). | hotovo |  |
| P-1 | Putování se dá „Číst“ jako esej a „Proplout“ po Moři světů. Nikde není řečeno, čím se ty dvě cesty liší. | hotovo 2026-12-19 | druhá věta úvodu stránky Putování říká, čím se liší Číst a Proplout |
| P-2 | Esej nevysvětlí, co je putování. Nadřádek „Putování atlasem“ je odkaz na rejstřík. | částečně 2026-12-19 | co je putování říká úvod rejstříku; esej sama ne |
| P-3 | 23 obrázkových odkazů v rejstříku nemá přístupné jméno. | otevřené (ověřeno 2026-12-18) | 23 odkazů bez přístupného jména (obrázky mají záměrně prázdný alt, chybí jméno odkazu) |
| P-4 | V mapě „Plavby po Moři světů“ na rejstříku je v pravém dolním rohu velký znak lodi (odhadem 150 px). | hotovo 2026-12-19 | chyba stylu: loď u odkazu Proplout zdědila pravidlo mapy, má zase velikost písma |
| M-1 | Deset pohledů má obrazná jména (Moc, Řád, Počasí, Vody, Kompas, Proudy, Vraky, Tajemství, Příšery). Co který ukazuje, se čtenář dozví až po kliknutí z legendy („Počasí · vyhlídka“). | hotovo | drobné věcné slovo pod jménem pohledu |
| M-2 | Legenda je ve výchozím pohledu Ostrovy sbalená do tlačítka v rohu. | rozhodnuto majitelem, nechat | legenda začíná sbalená (rozhodnutí B32) |
| M-3 | Při 1440 × 900 zabere úvodní pás a lišta pohledů horních 450 px a z mapy je vidět polovina. | hotovo | krátký pás Moře, mapa začíná výš |
| M-4 | Nápověda k ovládání mapy je na telefonu vysázená 10 px („Táhni prstem, roztáhni dvěma prsty…“) a popisky ostrovů u okrajů jsou oříznuté (10 případů při 390 px, 11 při 360 px). | hotovo | drobné písmo podle mezí 13/12/11 px |
| M-5 | V plavbě šipka vpravo neposunula scénu a Esc plavbu nezavřel (v adrese zůstalo ?plavba=). | neověřeno, nejspíš otevřené |  |
| M-6 | Plavba má 21 scén na sedm ostrovů a neříká, jak dlouho trvá. | neověřeno, nejspíš otevřené |  |
| M-7 | Po výběru ostrova jsou ostatní ostrovy a jejich jména ve světlém motivu velmi bledé. | neověřeno, nejspíš otevřené |  |
| M-8 | Tlačítko „Pokračovat →“ v plavbě má šipku, jinde atlas šipky u ovládání nemá. | rozhodnuto majitelem, nechat | šipka u tlačítka deníku zůstává |
| C-1 | Se třemi světy je stránka na telefonu široká 504 px. Přetékají tlačítka „Vyměnit“ a „Odebrat“ u třetí karty. | hotovo |  |
| C-2 | Při 1024 px přetéká text ve vláknech příbuznosti (prvek sahá od 857 do 1037 px). | hotovo |  |
| C-3 | Pás verdiktu a linky vláken používají přechod z tyrkysové do purpurové. Je to jediný barevný přechod na webu. | neověřeno, nejspíš otevřené | otázka 4 pro majitele bez odpovědi |
| C-4 | Barvy srovnání (tyrkysová, purpurová) jsou blízko barvám archetypů Science fiction a Metafyzické světy. | neověřeno, nejspíš otevřené |  |
| AR-1 | Stránka Archetypy světů řadí pod sebe pět hustých grafů (rozpětí souřadnic, matice charakteru, pásy paměti, teplotní mapa příbuznosti, síť přesahů). Popisky v grafech se zmenšují s grafem: při 1440 px mají 12 px a víc, při … | neověřeno, nejspíš otevřené |  |
| AR-2 | Stránka Metafyzické světy přetéká o 11 px. | hotovo |  |
| AR-3 | Údaj „Sourodost: šestá ze sedmi“ na stránce archetypu neříká, co znamená první místo. | neověřeno, nejspíš otevřené |  |
| TE-1 | U každého tématu je řada čtverečků v barvách archetypů bez jmen. | neověřeno, nejspíš otevřené | jméno je v popisku při najetí |
| H-1 | Hlavní graf má 43 sloupců se jmény otočenými o 90° nahoře i dole a osm druhů značek. Při 1440 px má text grafu 12 px a víc, při 1024 px se ale jména a stupnice zmenší na 9 až 10 px (opraveno ve druhém kole, viz 10.0). | hotovo | při 761–1239 px graf v plné velikosti posuvný |
| H-2 | Na telefonu drží nahoře hlavička (55 px) a lišta řazení (90 px), dohromady 17 % výšky obrazovky. | neověřeno, nejspíš otevřené |  |
| G-1 | Na počítači je všech 19 typů rozbalených se všemi světy: 26,8 obrazovky při 1440 px, 38 při 1024 px. Na telefonu je totéž sbalené na 6,3 obrazovky. | hotovo | stěna typů pod lepivým pruhem |
| G-2 | Název typu se na telefonu láme na tři až čtyři řádky („Lék horší než nemoc“), protože vedle něj stojí počty „8 světů a 1 hraničně“. | neověřeno, nejspíš otevřené |  |
| G-3 | 54 obrázkových odkazů nemá přístupné jméno. | otevřené (ověřeno 2026-12-18) | 54 odkazů bez přístupného jména |
| PO-1 | Stránka má 25,8 obrazovky při 1440 px, 33 při 1024 px a 19,7 při 390 px. | hotovo | 2026-12-18 rozděleno na rozcestník a šest stránek kruhů |
| PO-2 | Popisek filtru vyčnívá vlevo za okraj (začíná na −59 px) a stránka je široká 1083 px. | hotovo |  |
| PO-3 | Filtr se jmenuje „Zvýraznit režim“. Slovo režim ve Vysvětlivkách není, jsou tam jen jeho hodnoty (Leží ve světě, Předvede ho hra, Vzniká až hraním). | hotovo 2026-12-19 | heslo Režim nástroje ve Vysvětlivkách (#rezim) |
| MS-1 | Název Mapa souřadnic slibuje mapu. Stránka je sada bodových grafů a tabulka profilů. Skutečná mapa je Moře světů. | rozhodnuto majitelem, nechat | název zatím zůstává (ve hře Souřadnice světů) |
| MS-2 | Po načtení poposkočí řádek výběru světů (posun rozvržení 0,12, v jednom měření 0,39). | otevřené (ověřeno 2026-12-18) | posun rozvržení 0,39 při 1440 px |
| MS-3 | Světy jsou čtverečky 10 až 12 px, na stránce je jich přes 300 jako samostatné cíle. | neověřeno, nejspíš otevřené |  |
| O-1 | Formulář po odeslání napíše „Zpráva byla úspěšně odeslána. Díky. Odpovíme na e-mail…“. Ze stránky přitom neodejde žádný požadavek. Podle podkladů formulář zatím neodesílá. | hotovo | formulář odesílá přes Web3Forms |
| O-2 | Autorský text je podepsaný „Tým Here Be Worlds“. Poznámka k AI říká, že AI je „pomocník a nástroj“, který pomáhá „shromažďovat, syntetizovat a vizualizovat data“. Jména, data textů ani seznam oprav na webu nejsou. | hotovo | jméno Ladislav Vávra, rozvedená poznámka k AI, modely se nejmenují (rozhodnutí) |
| O-3 | Vysvětlivky mají 15 obrazovek při 1440 px a 25 při 390 px. Čtenář se k nim dostane odkazy „Co je triáda?“, ale vysvětlení není v místě, kde pojem potká. | hotovo | lístky pojmů na místě |
| O-4 | Anatomie herního lore má 25 obrazovek při 1440 px a 37 při 390 px. 43 odkazů v ní nemá přístupné jméno. | otevřené (ověřeno 2026-12-18) | 43 odkazů bez přístupného jména |
| O-5 | Teoretické zázemí má na počítači 12 500 slov na jedné stránce (27 obrazovek). Na telefonu jsou hesla zkrácená na 3 300 viditelných slov, stránka má ale pořád 27 obrazovek (upřesněno ve druhém kole, viz 10.11). | hotovo | 2026-12-18 rozděleno na rozcestník a devět stránek oblastí |
| O-6 | Stránka 404 radí použít lupu v hlavičce, ale sama pole hledání nemá. | hotovo 2026-12-19 | pole hledání na 404, předvyplní slovo z adresy |
| O-7 | Sedm stránek „Vzorek · Fantasy“ až „Vzorek · Metafyzické světy“ (/worlds/vzorek-…/) je veřejně dostupných a nemají zákaz indexování. | hotovo |  |
| O-8 | Odkaz „Kraje na Moři světů“ v mapě na O atlasu je bezpatkový s obyčejným podtržením. | neověřeno, nejspíš otevřené |  |
| X-1 | Přepínač EN v hlavičce už funguje a přepíná jazyk na stejné adrese. Anglicky je rozhraní a krátké texty, česky zůstávají kroniky, eseje a titulek stránky. Anglická jádra jsou starší verze než česká (Dark Souls: „A world where … | hotovo | přepínač skrytý (`EN_ENABLED = false`) |
| X-2 | Adresy míchají jazyky: /worlds/, /chapters/, /compare/, /map/, /about/, /notes/, /contact/ anglicky, /putovani/, /temata/, /more-svetu/, /hlubina-casu/ česky. Archetyp má adresu /chapters/ (kapitola), svět Zaklínač … | v plánu | české adresy před angličtinou |
| X-3 | Atlas mluví asi 35 vlastními pojmy. Tři z nich mají víc jmen nebo významů: svět / vesmír / univerzum (záhlaví „Atlas herních vesmírů“, sdílecí karta „Atlas herních světů“, pole „Vesmír“ na stránce světa znamená jméno země), … | hotovo | částečně: Dějiště, Atlas herních světů, podoba jen u příbuznosti; lístky pojmů |
| X-4 | Totéž členění se opakuje v několika pohledech. Archetypy jsou na pěti místech (polička na titulní straně, záložky Atlasu, stránka archetypu, Archetypy světů, kraje na Moři). Souřadnice na čtyřech (stránka světa, Mapa … | neověřeno, nejspíš otevřené | strategické, majitel zatím nechal |
| X-5 | Klávesnice a čtečky: velké skupiny drobných odkazů jsou samostatné zastávky (T-4, A-3, S-11). Obrázkové odkazy nemají jméno: Galerie triád 54, Anatomie herního lore 43, rejstřík putování 23, téma Bohové 19, stránka archetypu … | otevřené (ověřeno 2026-12-18) | viz T-4, A-3, S-11, P-3, G-3, O-4 |
| X-6 | Odkazy a ovládání mají pět podob: knižní kurzíva se zlatou linkou, tečkované podtržení (pojmy i tlačítko Náhodný svět), bezpatkový modrý odkaz (Všechny výskyty, Kraje na Moři světů, Srovnat), odkaz bez jakéhokoli značení … | hotovo | knižní odkazy na celém webu, tečkovaná linka jen pro pojmy |
| X-7 | Opraveno ve druhém kole (10.0). Stupnice v CSS je čistá: do 19 px jen celé pixely. Výjimkou je devět míst s textem 10 až 11 px a dvě velikosti mimo stupnici (14,52 a 14,62 px). Základní text má podle stránky 15, 16, 17 nebo 18 … | hotovo |  |
| X-8 | Písma se načítají z Google Fonts, pět rodin: Brygada 1918, Source Serif 4, Public Sans, IBM Plex Mono a Cinzel Decorative. | hotovo | písma z @fontsource |
| X-9 | Obsah po načtení poposkočí na Mapě souřadnic, v Atlasu a ve Vysvětlivkách (posun rozvržení 0,07 až 0,12). Denní prvky se přepíšou až skriptem (T-3), záložka světa také (S-3). | otevřené (ověřeno 2026-12-18) | Mapa souřadnic 0,39; atlas a Vysvětlivky dnes 0,00 |
| X-10 | Sdílecí karty jsou čistě typografické a bez kresby. Osm stránek (Témata, Hlubina času, Galerie triád, Mapa souřadnic, Vysvětlivky, Anatomie, Kontakt, stránky témat) sdílí obecnou kartu webu. | hotovo 2026-12-19 | vlastní karty všech osmi (u témat 20 karet) |
| X-12 | V tmavém motivu mají kresby kolem sebe viditelný světlejší obdélníkový závoj. Přepínač vzhledu se na stránkách Kontakt a 404 ve stromu stránky hlásil jako stisknutý, i když stránka byla světlá. | neověřeno, nejspíš otevřené |  |
| N-1 | Tři vstupy podle čtenáře hned pod úvodem titulní strany, jako tři řádky textu s knižními odkazy: „Znáš hry: najdi svůj svět a jeho příbuzné. Hry neznáš: začni putováním. Máš pět minut: svět dne a hádanka.“ | hotovo | částečně: „Hry neznáš? Začni putováním“ v úvodu |
| N-2 | Pojem vysvětlený na okraji. První výskyt pojmu na stránce (triáda, přesah, paměť světa) dostane tečkované podtržení a po kliknutí krátkou poznámku na okraji, stejnou formou jako hesla v kronice. Text se bere z Vysvětlivek. | hotovo | lístky pojmů (zkouška schválená) |
| N-3 | Svět pro nehráče. Na stránce světa jeden řádek obyčejnou řečí: co je to za hru, kolik dílů a jak temný svět je (slovy z Vyhlídky a Nálady). | neověřeno, nejspíš otevřené |  |
| N-4 | Vlastní adresy záložek a kapitol. /worlds/dark-souls/kronika/ a kotvy knih. Prohlížeč si zapamatuje místo, kde čtenář skončil, a při návratu nabídne „Pokračovat v knize třetí“. | hotovo | částečně: `?view=` v historii; vlastní adresy záložek ne |
| N-5 | Jak citovat a kdy se text změnil. U kroniky a eseje datum poslední úpravy, trvalý odkaz a hotová citace. Na O atlasu seznam oprav. | hotovo | částečně: Naposledy upraveno u kronik a esejí; citace a seznam oprav ne |
| N-6 | Hádanka s pointou. Po odpovědi jedna věta z kroniky nebo z dat a odkaz na svět. Týdenní série se dál ukazuje jen čtenáři. | hotovo |  |
| N-7 | Tvůj bod na Moři. Kompas „Který svět je tvůj?“ po nastavení ukáže výsledek i jako místo na Moři světů, mezi ostrovy. | neověřeno, nejspíš otevřené |  |
| N-8 | Dvojice dne. K Světu dne přidat jednu nečekanou dvojici ze Srovnání (dnes jsou jako náměty jen na prázdné stránce Srovnání). | neověřeno, nejspíš otevřené |  |
