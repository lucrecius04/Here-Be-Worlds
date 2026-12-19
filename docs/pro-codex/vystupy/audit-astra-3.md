# Here Be Worlds · třetí průchod

Místní sestavení revize `c33c207`, 457 stránek. V Chromiu jsem prošel celou cestu na 1440 × 900 a na emulovaném dotykovém telefonu 390 × 844. Čitelnost a Archetypy jsem kontroloval také na 1024 × 768. Důvod pokračovat posuzuji jako čtenář, který zná Dark Souls a chce pochopit, proč se tenhle svět pořád vrací k ohni.

## 1. Od titulní stránky přes Dark Souls k závěru eseje

| Přechod | Je důvod? | Co chybí (jedna věta) | Návrh (jedna věta) |
|---|---|---|---|
| Titulní strana → Dark Souls přes hledání | Částečně | Jméno jsem zadal sám a výsledek „Dark Souls · Temná fantasy“ mi potvrdil správnou hru, ale neprozradil, co zajímavého o ní atlas řekne. | U přesné shody nahradit žánr v druhém řádku výsledku podtitulem kroniky „Svět, který se bál tmy“. |
| Dark Souls → Kronika Popela | Ano | Nic podstatného mi nechybělo, protože věta o hrdinství, které jen oddaluje konec, ve mně vyvolala otázku, proč tedy oheň vůbec zachraňovat. | Ponechat „Číst Kroniku Popela“ a údaj „11 min čtení“ hned pod úvodním odstavcem. |
| Kronika → dočtení a „Kam dál z Kroniky Popela?“ | Ano | Od cely v azylu k volbě u pece mě vedla otázka, zda má smysl oheň zachránit, ale těsně před „Kam dál“ mě z příběhu vytrhla zpráva o odkladu jiné hry. | Z oddílu Odkaz vypustit větu o odkladu The Duskbloods a ponechat poslední větu o uzavřené trilogii. |
| Kam dál → Srovnání s Elden Ringem | Částečně | U prvního ze tří „Sourozenců“ už je přímý odkaz, ale výčet „Odhalování minulosti, Víra, Moc a nadvláda, Bohové, 1 další“ mi neřekl, proč zrovna po konci Dark Souls otevřít Elden Ring. | Místo výčtu bych před „Srovnat oba světy“ dal otázku „Gwyn odmítl nechat vyhasnout oheň, Marika vyňala z Prstenu smrt – co tím každý z nich zachránil?“ |
| Srovnání → Bohové jako břemeno | Ano | Po shodě „Udržet, nebo nechat skončit“ mě láká zjistit, co zbývá smrtelníkům, jen ve Společných putováních je tato otázka schovaná v obecném popisu vesmírů. | Nahradit popis existující otázkou eseje „Co se musí stát s bohy, aby smrtelníci přestali být jejich pěšáky?“ a zachovat obě jména i 24 minut čtení. |
| Bohové jako břemeno → závěr a další četba | Ano | Nic zásadního nechybí, protože po Gwynovi a Marice mě překvapil Hades jako rodinná výjimka a u „Uvězněni v kruhu“ vzápětí čtu „Znovu potkáš Hades a Dark Souls“. | U této eseje bych jen prohodil pořadí dvou doporučení, aby „Uvězněni v kruhu“ stálo před „Kdo drží kroniku“. |

**Nejdřív bych upravil jediný řádek pod Elden Ringem.** V `.ce__why-text` lze ze stávajících dat sestavit „Společné dilema · Udržet, nebo nechat skončit“. Ve Srovnání jsem u obou světů našel i stejný prvotní hřích „Zadržený konec“. Obojí mi po dočtení připomene volbu u pece lépe než seznam témat. Ručně psanou otázku v tabulce bych vyzkoušel jen u této dvojice.

**Kontrola cesty.** V `/svety/dark-souls/kronika/` vede název *Kronika Mezizemí* na další knihu. Použil jsem odkaz *Srovnat oba světy* pod ní. V `/srovnani/?w=dark-souls,elden-ring` jsem ověřil i zkratku `#cmp-putovani`. Na telefonu mě posunula o více než 5 000 px k jediné společné eseji. V `/putovani/bohove-jako-bremeno/` je „Kam dál“ hned po autorském závěru. Pod ním ještě následují Světy putování a Zdroje. Kdo přeskočí rovnou na úplný spodek stránky, skončí u odkazů na metodu.

## 2. Třináct míst, kde se důležitá informace špatně čte

Šířky a velikosti jsou v CSS pixelech při běžném zvětšení ve světlém motivu. U textu v SVG uvádím velikost písma po přepočtu měřítkem vykreslené grafiky. U údajů v `title` rozlišuji, co vidí čtenář na obrazovce a co je dostupné čtečce. Pořadí odpovídá tomu, jak moc může přehlédnutí změnit pochopení grafu nebo výběr cíle.

| # | Stránka a prvek | Šířka okna | Co jsem naměřil nebo vyzkoušel | Proč to vadí |
|---|---|---|---|---|
| 1 | Moře světů · poznámka pod měřítkem `.sc-scale__note` | 390, 1024, 1440 | „Poloha je přibližná.“ má postupně 6,3 / 7,7 / 10 px a při otevření na 390 px začíná až na x 408. | Bez této výhrady vypadá vzdálenost ostrovů jako přesné měření příbuznosti. Věta patří k legendě mimo zmenšovanou kresbu. |
| 2 | Putování · Plavby po Moři světů, `.tsea__names text` | 390 | Jména ostrovů na trase Prokleté dědictví mají 5,6 px. | Pokyn pod mapou vybízí ke klepnutí na ostrov, ale jméno cíle před volbou sotva přečtu. |
| 3 | Fantasy · Paměť světů, `.ch-deep__ticklabel` | 390, 1024, 1440 | Čísla na stupnici mají 7,3 / 7,6 / 8,7 px, „teď“ na telefonu jen 5,3 px. | Stejný rozestup znamená desetinásobnou změnu času a bez číslic se dá délka pruhů snadno číst jako počet let v přímé úměře. |
| 4 | Dark Souls · Příbuzenstvo, `.kin-sea__other text` | 390, 1024 | Dragon Age a další okolní ostrovy mají 9,5 / 12,2 px a krytí 0,8, na vodě `#161f36` vychází kontrast přibližně 4,1 ∶ 1. | Vedle jasných jmen Elden Ring a Diablo vypadají ostatní pojmenované ostrovy jako neaktivní pozadí, ačkoli na ně lze přejít. |
| 5 | Srovnání Dark Souls a Elden Ringu · Pět souřadnic, `.cmp-axis__mark` | 390, 1440 | Kosočtverce u Poznatelnosti jsou kvůli překryvu od sebe odsazené, přesné hodnoty obou 5/5 nesou atributy `title` a přístupný název grafu. Klepnutí na značku číslo neukázalo. | Vidící čtenář může sousední kosočtverce vyložit jako rozdíl, přestože jde o úplnou shodu. |
| 6 | Bohové jako břemeno · Světy putování, `.trail-axis[title]` | 390, 1440 | Vysvětlení Poznatelnosti „Kolik ze skutečné podstaty světa může hráč odhalit“ je u řádku jen v `title`. Řádek nemá zastávku Tab a po klepnutí zůstaly pouze póly a jména. | „Poznání – Záhada“ samo nerozliší možnosti hráče od toho, kolik toho vědí obyvatelé světa. |
| 7 | Archetypy · Souřadnice, `.ar-axes__cell[title]` a `.ar-axes-phone__row` | 1024, 1440 a mobilní varianta 390 | Přesný údaj „Fantasy, Vyhlídka: 3,0 (1–5)“ je na počítači v `title` nezaměřitelné buňky. Mobilní řádek tento popisek nemá. | Čtenář vidí průměr atlasu vypsaný číslem, u jednotlivých archetypů musí odhadovat, jak se od něj liší a jak široké je jejich rozpětí. |
| 8 | Hlubina času · Jak velký kus dějin hraješ, `.dt-share__edge` a střed stupnice | 390 | „nejstarší vzpomínka“, „polovina“ a „teď“ mají přibližně 10,2 px. | Právě zde se čtenář musí přeorientovat z délky dějin v letech na podíl dějin, které odehraje. |
| 9 | Dark Souls · Hlubina světa, `.wd__scale.is-cropped > span` | 390 | Časové popisky mají 11 px a na telefonu zůstávají z čísel jen 100 000 let, 1 000 let a 10 let. | Přehlédnu-li střídání řádů, neumím přiřadit začátek vyšrafovaného období k přibližnému stáří světa. |
| 10 | Dark Souls · Faktografie, `.tl__legend li` | 390 | Šest významů značek pod názvem časové osy je vysázeno písmem 12 px. | Rozlišení „Odhad“, „Mýtický čas“ a „Přítomnost světa“ určuje, s jakou jistotou a vůči čemu lze události datovat. |
| 11 | Bohové jako břemeno · závěrečná nabídka plavby, `.ee-sea__names text` | 390, 1024 | Sedm názvů na mapce má 7,9 / 8,0 px. | Před vstupem na plavbu těžko spojím zastávky s tečkovanou trasou, zvlášť těsně vedle sebe ležící Dark Souls a Elden Ring. |
| 12 | Archetypy · Charakter, jádro a témata, `.ar-char__archname` | 390 | Sedm šikmých nadpisů má 12 px. Jméno „Metafyzické světy“ nahoře zasahuje do barevné linky. | U každého řádku musím přiřadit čtverečky ke správnému sloupci a chyba o jeden sloupec změní význam celého srovnání. |
| 13 | Archetypy · oblouky Přesahů, `.ar-arcs__node text` | 390, 1024 | Názvy u konců oblouků mají 9,7 / 9,5 px. | Ke čtení směru musím bezpečně poznat obě jména a současně sledovat šipku mezi křížícími se oblouky. |

## 3. Archetypy světů · co nechat, schovat a zrušit

**Nechal bych viditelné Souřadnice** (`.ar-axes-wrap`). Na úvodní otázku „Čím se od sebe liší fantasy, horor, dystopie a ostatní archetypy?“ odpoví i jediný sloupec. U Měřítka leží sci-fi u epičnosti s průměrem 4,9 a rozpětím 4–5. Fantasy má průměr 4,1, ale sahá od 2 do 5. Horor se kloní k intimitě s průměrem 2,5 a rozpětím 1–4. Na jednom místě tak vidím, co je pro skupinu typické i jak snadno bych ji mohl zobecnit příliš.

Pod úvodní otázkou bych nechal sedm textových odkazů na archetypy a hned za ně přesunul Souřadnice. Na 390 px bych jako první vybral **Měřítko**. U dnešní výchozí Vyhlídky se většina průměrů tísní kolem středu. Po přepnutí na Měřítko se rozdíl ukázal i na úzkém displeji. Vpravo u jména bych vypsal průměr a rozpětí, aby šlo číst i bez myši.

**Pod „Ukázat podrobnosti“** bych přesunul souhrn „Archetypy v kostce“, podrobné karty sedmi archetypů, matici Charakter, jádro a témata, Paměť světů a matici Příbuznost a přesahy s výpisem dvojic. Právě u Paměti světů bych zachoval mediány skupin, které nejsou samozřejmé z pouhého seznamu jednotlivých světů.

**Dvě vizualizace bych z této stránky odstranil úplně.**

1. **Oblouky Přesahů** (`.ar-kin__arcs`). Stejný vztah už nesou tečky v matici. Po výběru Dystopie × Science fiction jsem ve výpisu našel čtyři světy jedním směrem a XCOM opačným. Na telefonu s vybranou buňkou uprostřed obrazovky začínal výpis až na y 1 025 při výšce okna 844 px. Odstranění oblouků uvolní místo pro odpověď přímo pod legendou.
2. **Miniaturní Moře v záhlaví** (`ArchSea`, `.ar-sea`). Ukazuje, kde kraje leží, zatímco úvodní otázka se ptá, čím se liší. Na telefonu už sedm textových odkazů funguje bez mapy. Stejnou podobu bych použil i na počítači a ponechal odkaz „Kraje na Moři světů“. Zmizí možnost otevřít konkrétní ostrov přímo ze záhlaví, zůstane vstup do všech sedmi archetypů i na celou mapu.
