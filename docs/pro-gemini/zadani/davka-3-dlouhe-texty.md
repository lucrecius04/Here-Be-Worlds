Dávka 3: jemná redakce dlouhých textů Here Be Worlds (role B, redaktor).

Navazuje na dávky 2 a 2b (krátké a střední texty jsou hotové a na webu). Tady je to jinak: **dlouhé texty se nepřepisují.** Kroniky a eseje jsou autorský text, majitel je schválil a fakta v nich jsou ověřená. Chceme jen odstranit drobné neduhy ve formě a rytmu, aby se četly příjemněji a aby z nich nebylo cítit, že je psala AI.

Dávka má tři části. Každou pošli v **novém chatu** (Skill „Here Be Worlds – Auditor“ ti dodá pravidla a slovník), vždy s tímto zadáním, se souborem `statistika-dlouhych-textu.md` a se souborem té části:

- **3a: výklady plaveb** (`3a-plavby.md`): všechny výklady scén plaveb po Moři světů, asi 20 000 slov. Čti je celé, jsou krátké a stojí vedle sebe.
- **3b: kroniky** (`3b-kroniky-1.md` až `3b-kroniky-4.md`, každý soubor v samostatném chatu): z každé kroniky první odstavec Úvodem a odstavce, kde se znaky textu od AI sejdou nejhustěji.
- **3c: eseje** (`3c-eseje.md`): totéž z esejí putování, Anatomie herního lore a Teoretického zázemí.

Odstavce v souborech 3b a 3c vybral stroj podle statistiky. Každý má značku (např. `K-dark-souls-14`) a pod ní, které znaky v něm stroj našel. Je to vodítko, ne příkaz: když je odstavec v pořádku, nech ho být.

**Co hledáme (to jsou ty neduhy)**

1. **Pointa za pomlčkou.** „… – a svět se zhroutil.“ Jedna za čas nevadí, vadí, když jí odstavec končí pokaždé.
2. **Výčet po třech.** „Strach, pýcha a touha“, „kdo…, co… a proč…“. Často stačí dva členy, nebo jeden konkrétní.
3. **Antiteze jako šablona.** „Nejen…, ale i“, „Není to X, ale Y“, „Nejde jen o…“. Řekni rovnou, co to je.
4. **Hodnoticí přívlastky místo faktu.** Mistrný, fascinující, monumentální, mrazivý, klíčový, zásadní. Nech fakt mluvit sám.
5. **Šablonové obraty.** „V jádru“, „právě proto“, „stává se“, „jinými slovy“, „v tom spočívá“.
6. **Jednotvárný rytmus.** Čtyři věty po sobě skoro stejně dlouhé zní jako stroj. Pomůže rozdělit jednu dlouhou, nebo spojit dvě krátké.
7. **Dlouhá věta, ve které se čtenář ztratí** (víc než 45 slov, vsuvky ve vsuvkách). Rozděl ji.
8. **Stejný začátek vět** v jednom odstavci („Hra…“, „Hra…“, „Hra…“).
9. **Dvojtečka uprostřed souvislého textu**, kde by stačila tečka nebo čárka.

**Co se měnit nesmí**

- **Fakta, jména, data, čísla, citace a názvy** (her, míst, postav, děl). Nic nepřidávej ani neubírej z obsahu.
- **Délka.** Text nezkracuj. Věta smí zkrátit o pár slov, odstavec o nic podstatného.
- **Styl a slovník autora.** Neměň dobré texty jen proto, že bys to napsal jinak. Zasahuj, jen kde neduh opravdu bije do očí.
- **Markdown.** Odkazy `[text](adresa)`, tučné `**…**`, kurzíva a anglické názvy v závorce musí v tvém znění zůstat tak, jak jsou.
- **U plaveb:** citace z esejí (pole `quote`) v souboru nejsou a nesahej na ně. Výklad scény má nejvýš 100 slov. Věty o poloze na mapě („na východě“, „jižní ostrovy“) nech, jak jsou.

**Kolik**

Málo a cíleně. Typicky jedna až dvě věty v odstavci, který opravdu potřebuje pomoc. U plaveb odhadem nejvýš třetina scén. Celý odstavec přestav jen výjimečně a napiš proč.

**Postup a podoba odpovědi**

*První odpověď (pak počkej, až napíšu „pokračuj“):*
- Napiš, co se v textech této části opakuje nejvíc (podle statistiky i podle svého čtení) a co z toho opravdu ruší.
- Ukaž to na pěti úpravách z různých textů, ať vidíme, jak hluboko sahat.

*Další odpovědi:*
- Tabulka jen se změnami: **Značka · Původní znění · Nové znění · Proč** (krátce, např. „pointa za pomlčkou“, „výčet po třech“, „rytmus“).
- Do sloupce Původní znění **zkopíruj celou větu nebo souvětí přesně tak, jak stojí v souboru**, včetně markdownu. Podle něj Claude úpravu v textu dohledá; když se znaky neshodují, úprava se nedá použít.
- Když změníš víc vět jednoho odstavce za sebou, dej je do jednoho řádku jako jeden úsek.
- Na konci každého souboru řádek „Beze změny: …“ se značkami odstavců, které jsou v pořádku.
- Když se to nevejde do jedné odpovědi, skonči po celém textu (kronice, eseji, plavbě) a napiš, že pokračuješ.

**Co bude dál**

Claude každou úpravu ověří proti originálu (fakta, jména, markdown) a předloží majiteli. Nejistá místa může vrátit k tobě.
