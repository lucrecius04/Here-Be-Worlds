import type { LocalizedString } from '../../src/schemas/world';

/**
 * Vysvětlivky (/vysvetlivky/) jako legenda atlasu (2026-12-14, rozbor „Vysvětlivky — rozbor a návrhy“ v Claude Docs,
 * odpovědi majitele: stručně, ať se čtenář neutopí). Oddíly jdou v pořadí, jak čtenář věci potkává na stránce
 * světa; každé heslo má vlastní kotvu (`id`), volitelně značku (`mark`, kreslí `NoteMark.tsx`) a hodnoty, které
 * vedou do atlasu (`values`, počty a odkazy skládá stránka při sestavení).
 */

/** Značky hesel: malé kresby tak, jak je čtenář potká jinde na webu. */
export type NoteMarkId =
  | 'archetypes'
  | 'axis'
  | 'souvislost'
  | 'prumer'
  | 'kompas'
  | 'sin'
  | 'dilemma'
  | 'mystery'
  | 'memory'
  | 'deep-column'
  | 'deep-part'
  | 'deep-event'
  | 'deep-estimate'
  | 'deep-myth'
  | 'deep-scale'
  | 'deep-ours'
  | 'ring'
  | 'emergent'
  | 'modes'
  | 'signature'
  | 'halves'
  | 'island'
  | 'archipelago'
  | 'depth'
  | 'region'
  | 'anchor'
  | 'voyage'
  | 'current'
  | 'wreck'
  | 'monster'
  | 'journey';

/** Hodnoty pole, které stránka vypíše jako odkazy do atlasu s počtem světů. */
export type NoteValues =
  | 'archetypes'
  | 'atmosphere'
  | 'historicalDepth'
  | 'spatialScope'
  | 'societalOrder'
  | 'sourceOfPower'
  | 'perspective'
  | 'themes';

export type NoteTerm = {
  /** kotva hesla (`/vysvetlivky/#<id>`) */
  id: string;
  term: LocalizedString;
  help: LocalizedString;
  /** drobný řádek pod názvem hesla (póly, trojice příbuznosti…) */
  sub?: LocalizedString;
  mark?: NoteMarkId;
  values?: NoteValues;
  /** hodnoty jen jako text (příklady, které nejsou filtrem) */
  valuesText?: LocalizedString;
  links?: { href: string; label: LocalizedString }[];
};

/** Blok oddílu: hesla, nebo blok, který stránka skládá z jiných dat. */
export type NoteBlock =
  | { kind: 'terms'; title?: LocalizedString; terms: NoteTerm[] }
  | { kind: 'axes' }
  | { kind: 'scale' }
  | { kind: 'triadTypes' }
  | { kind: 'rings' }
  | { kind: 'kinLevels' }
  | { kind: 'canon' };

export type NoteSection = {
  id: string;
  title: LocalizedString;
  /** krátký název v obsahu */
  short?: LocalizedString;
  intro?: LocalizedString;
  blocks: NoteBlock[];
  foot?: { href: string; label: LocalizedString }[];
};

/** Upřesnění hodnot, které samy nestačí (v atlasu jen název); u prostorového dosahu není potřeba (2026-12-14, majitel). */
export const valueGloss: Record<string, LocalizedString> = {
  Generační: { cs: 'desetiletí, několik generací', en: 'decades, a few generations' },
  Historická: { cs: 'zaznamenaná staletí', en: 'recorded centuries' },
  Civilizační: { cs: 'říše a kultury v tisíciletích', en: 'empires and cultures across millennia' },
  Mytická: { cs: 'vznik světa, bohů a prvních civilizací', en: 'the making of the world, gods and first civilizations' },
  Kosmická: { cs: 'cykly přesahující jednotlivé civilizace', en: 'cycles beyond any one civilization' },
};

const SIN_HELP: LocalizedString = {
  cs: 'Dávné provinění proti řádu světa, z něhož vyrůstá všechno ostatní. Svět je jeho důsledkem, ne kulisou.',
  en: 'An ancient transgression against the order of the world from which everything else grows. The world is its consequence, not a backdrop.',
};
const DILEMMA_HELP: LocalizedString = {
  cs: 'Otázka, kterou svět klade svým obyvatelům i hráči a na kterou nemá jednoduchou odpověď. Každá frakce a postava je jednou z možných odpovědí.',
  en: 'The question the world puts to its inhabitants and to the player, with no simple answer. Every faction and character is one possible answer.',
};
const MYSTERY_HELP: LocalizedString = {
  cs: 'Co dílo záměrně nechává otevřené. Dobrá mezera má několik soudržných výkladů a každý se opírá o stopy ve hře.',
  en: 'What the work deliberately leaves open. A good gap allows several coherent readings, each resting on clues in the game.',
};

const ESSAY = { cs: 'V eseji', en: 'In the essay' };
const GALLERY = { cs: 'V Galerii triád', en: 'In the Gallery of triads' };

export const NOTE_SECTIONS: NoteSection[] = [
  {
    id: 'svet',
    title: { cs: 'Stránka světa', en: 'The world page' },
    blocks: [
      {
        kind: 'terms',
        terms: [
          {
            id: 'jadro-sveta',
            term: { cs: 'Jádro světa', en: 'Core of the world' },
            help: {
              cs: 'Několik vět o tom, čím svět je a oč v něm jde. Stojí nahoře na stránce světa a na kartách v atlasu.',
              en: 'A few sentences on what the world is and what is at stake in it. It opens the world page and the cards in the atlas.',
            },
          },
          {
            id: 'cim-je-svet-charakteristicky',
            term: { cs: 'Čím je svět charakteristický', en: 'What defines the world' },
            help: {
              cs: 'Krátký výčet rysů, kterými se svět liší od ostatních: místa, zvyky a pravidla, které si zapamatuješ.',
              en: 'A short list of the traits that set the world apart: places, customs and rules you will remember.',
            },
          },
          {
            id: 'kronika',
            term: { cs: 'Kronika', en: 'Chronicle' },
            help: {
              cs: 'Vyprávěné dějiny světa od počátku po poslední díl, rozdělené do knih. Stojí na kánonu her a oficiálních materiálech.',
              en: 'The told history of the world from its beginning to the latest game, divided into books. It rests on the games’ canon and official materials.',
            },
          },
          {
            id: 'faktografie',
            term: { cs: 'Faktografie', en: 'Factography' },
            help: {
              cs: 'Přílohy kroniky jako rejstřík: časová osa, hry, postavy, místa a pojmy. Na hesla vedou odkazy z kroniky i od klíčových aktérů.',
              en: 'The chronicle’s appendices as an index: timeline, games, characters, places and terms. Links from the chronicle and from the key actors lead to its entries.',
            },
          },
          {
            id: 'anatomie-vypraveni',
            term: { cs: 'Anatomie vyprávění', en: 'Narrative anatomy' },
            help: {
              cs: 'Rozbor toho, jak svět vypráví: triáda, otevřené otázky a hlavní nástroje vyprávění, ze kterých atlas skládá poetiku světa.',
              en: 'An analysis of how the world tells its story: the triad, the open questions and the main narrative tools from which the atlas builds the world’s poetics.',
            },
          },
          {
            id: 'mozne-vyklady',
            term: { cs: 'Možné výklady', en: 'Possible readings' },
            help: {
              cs: 'Rámeček v kronice pro výklady, které kánon nepotvrzuje. Odděluje fakta světa od domýšlení.',
              en: 'A box in the chronicle for readings the canon does not confirm. It keeps the facts of the world apart from conjecture.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'stupnice',
    title: { cs: 'Profil světa: pět souřadnic', en: 'World profile: five coordinates' },
    short: { cs: 'Souřadnice', en: 'Coordinates' },
    intro: {
      cs: 'Každý svět má své místo na pěti stupnicích od 1 do 5. Na stránce světa je každá stupnice pětidílný pruh a zvýrazněný dílek ukazuje, ke kterému pólu se svět kloní.',
      en: 'Every world has its place on five scales from 1 to 5. On the world page each scale is a five-part bar, and the highlighted part shows which pole the world leans to.',
    },
    blocks: [
      { kind: 'axes' },
      { kind: 'scale' },
      {
        kind: 'terms',
        terms: [
          {
            id: 'prumer-a-rozpeti',
            term: { cs: 'Průměr a rozpětí', en: 'Mean and range' },
            mark: 'prumer',
            help: {
              cs: 'U víc světů najednou (archetyp, téma, výběr v atlasu) je plný kosočtverec jejich průměr, prázdný průměr celého atlasu a pás rozpětí sahá od nejnižšího po nejvyšší svět.',
              en: 'For several worlds at once (an archetype, a theme, a selection in the atlas) the solid diamond is their mean, the hollow one the mean of the whole atlas, and the band spans from the lowest to the highest world.',
            },
          },
          {
            id: 'souvislost',
            term: { cs: 'Souvislost', en: 'Connection' },
            mark: 'souvislost',
            help: {
              cs: 'Jak často jdou dvě souřadnice spolu: silná, střední, slabá, nebo žádná. Silná znamená, že světy blízko jednoho pólu bývají blízko i určitého pólu druhé souřadnice. Je to sklon, ne pravidlo.',
              en: 'How often two coordinates go together: strong, moderate, weak or none. Strong means that worlds near one pole tend to lie near a particular pole of the other coordinate. It is a tendency, not a rule.',
            },
          },
          {
            id: 'kompas',
            term: { cs: 'Kompas a ladění', en: 'Compass and tuning' },
            mark: 'kompas',
            help: {
              cs: 'Kompas „Který svět je tvůj?“ na titulní straně, v atlasu i na Mapě souřadnic pracuje jen se souřadnicemi: najde svět nejblíž tvé volbě i ten nejvzdálenější. Příbuznost nepočítá, proto se může lišit od Srovnání.',
              en: 'The “Which world is yours?” compass and the “Where does your world lie?” picker work with the coordinates alone: they find the world closest to your tuning and the antipode farthest from it. They do not compute kinship, so they can differ from Compare.',
            },
          },
        ],
      },
    ],
    foot: [{ href: '/mapa-souradnic/', label: { cs: 'Mapa souřadnic', en: 'Coordinate map' } }],
  },
  {
    id: 'triada',
    title: { cs: 'Triáda', en: 'Triad' },
    intro: {
      cs: 'Triáda vypráví jádro příběhu ve třech větách. Říká, co se ve světě stalo na počátku, jakou otázku svět klade a co v něm zůstane otevřené. Typy, do kterých atlas triády řadí, jsou jeho výklad, ne kánon her, a hraniční svět může patřit i k druhému typu.',
      en: 'The triad tells the story core in three sentences. It says what happened in the world at the beginning, what question the world asks and what stays open in it. The types the atlas sorts triads into are its own reading, not the games’ canon, and a borderline world may belong to a second type too.',
    },
    blocks: [
      {
        kind: 'terms',
        terms: [
          {
            id: 'prvotni-hrich',
            term: { cs: 'Prvotní hřích', en: 'Original sin' },
            mark: 'sin',
            help: SIN_HELP,
            links: [
              { href: '/anatomie-herniho-lore/#prvotni-hrich', label: ESSAY },
              { href: '/galerie-triad/#prvotni-hrichy', label: GALLERY },
            ],
          },
          {
            id: 'ustredni-dilema',
            term: { cs: 'Ústřední dilema', en: 'Central dilemma' },
            mark: 'dilemma',
            help: DILEMMA_HELP,
            links: [
              { href: '/anatomie-herniho-lore/#ustredni-otazka', label: ESSAY },
              { href: '/galerie-triad/#ustredni-dilemata', label: GALLERY },
            ],
          },
          {
            id: 'hlavni-tajemstvi',
            term: { cs: 'Hlavní tajemství', en: 'Ultimate mystery' },
            mark: 'mystery',
            help: MYSTERY_HELP,
            links: [
              { href: '/anatomie-herniho-lore/#rizena-mezera', label: ESSAY },
              { href: '/galerie-triad/#hlavni-tajemstvi', label: GALLERY },
            ],
          },
        ],
      },
      { kind: 'triadTypes' },
    ],
  },
  {
    id: 'charakter',
    title: { cs: 'Charakter světa', en: 'World character' },
    short: { cs: 'Charakter', en: 'Character' },
    blocks: [
      {
        kind: 'terms',
        terms: [
          {
            id: 'archetyp',
            term: { cs: 'Archetyp', en: 'Archetype' },
            values: 'archetypes',
            help: {
              cs: 'Základní zařazení světa: jedna ze sedmi skupin podle toho, co svět určuje nejvíc. Archetyp dává světu barvu, kraj na Moři světů a místo v katalogu.',
              en: 'The basic placement of a world: one of seven groups, by what defines the world most. The archetype gives the world its colour, its region on the Sea of Worlds and its place in the catalogue.',
            },
          },
          {
            id: 'profil-archetypu',
            term: { cs: 'Profil archetypu', en: 'Archetype profile' },
            help: {
              cs: 'Podtyp uvnitř archetypu, pojmenovaný podle rysů konkrétního světa.',
              en: 'A subtype within the archetype, named after the traits of the given world.',
            },
            valuesText: {
              cs: 'Například Temná fantasy, Space opera, Kyberpunk, Kosmický horor nebo Metafikce.',
              en: 'For example Dark fantasy, Space opera, Cyberpunk, Cosmic horror or Metafiction.',
            },
          },
          {
            id: 'presah',
            term: { cs: 'Přesah', en: 'Overlap' },
            help: {
              cs: 'Kam svět sahá za své zařazení. Přesah archetypu míří do druhého archetypu, kam by svět mohl patřit také, přesah profilu k sousednímu podtypu. Cyberpunk 2077 má archetyp „Dystopie · přesah: Science fiction“ a profil „Kyberpunk · přesah: noir“.',
              en: 'Where a world reaches beyond its placement. The archetype overlap points to a second archetype the world could also belong to, the profile overlap to a neighbouring subtype. Cyberpunk 2077 has the archetype “Dystopia · overlap: Science fiction” and the profile “Cyberpunk · overlap: noir”.',
            },
          },
          {
            id: 'nalada',
            term: { cs: 'Nálada a estetika', en: 'Mood and aesthetics' },
            values: 'atmosphere',
            help: {
              cs: 'Hlavní nálada světa a nejvýš dvě vedlejší.',
              en: 'The main mood of the world and at most two secondary ones.',
            },
          },
          {
            id: 'historicka-hloubka',
            term: { cs: 'Historická hloubka', en: 'Historical depth' },
            values: 'historicalDepth',
            help: {
              cs: 'Jak daleko sahají známé dějiny světa, řečeno slovy. Délku v letech ukazuje paměť světa.',
              en: 'How far back the known history of the world reaches, in words. The length in years is shown by the memory of the world.',
            },
          },
          {
            id: 'prostorovy-dosah',
            term: { cs: 'Prostorový dosah', en: 'Spatial scope' },
            values: 'spatialScope',
            help: {
              cs: 'Kde se příběh hlavně odehrává, od jediného místa po víc rovin skutečnosti.',
              en: 'Where the story mainly takes place, from a single place to several planes of reality.',
            },
          },
          {
            id: 'struktura-spolecnosti',
            term: { cs: 'Struktura společnosti', en: 'Societal order' },
            values: 'societalOrder',
            help: {
              cs: 'Jak je svět uspořádaný a v jakém stavu je jeho civilizace napříč díly.',
              en: 'How the world is ordered and what state its civilization is in across the games.',
            },
          },
          {
            id: 'puvod-moci',
            term: { cs: 'Původ moci', en: 'Source of power' },
            values: 'sourceOfPower',
            help: {
              cs: 'Odkud ve světě pochází síla, která ho pohání.',
              en: 'Where the force that drives the world comes from.',
            },
          },
          {
            id: 'perspektiva-hrace',
            term: { cs: 'Perspektiva hráče', en: 'Player perspective' },
            values: 'perspective',
            help: {
              cs: 'Z jaké pozice svět typicky prožíváš.',
              en: 'From what position you typically live the world.',
            },
          },
          {
            id: 'klicovi-akteri',
            term: { cs: 'Klíčoví aktéři', en: 'Key actors' },
            help: {
              cs: 'Až pět sil, které svět určují: postavy, frakce, instituce nebo božstva. Jméno s heslem ve Faktografii je odkaz.',
              en: 'Up to five forces that shape the world: characters, factions, institutions or deities. A name with an entry in the Factography is a link.',
            },
          },
          {
            id: 'temata',
            term: { cs: 'Témata', en: 'Themes' },
            values: 'themes',
            help: {
              cs: 'Významná témata a konflikty světa, nejvýš šest. Každé téma má vlastní stránku.',
              en: 'The world’s significant themes and conflicts, at most six. Every theme has its own page.',
            },
          },
          {
            id: 'poetika-sveta',
            term: { cs: 'Poetika světa', en: 'Poetics of the world' },
            help: {
              cs: 'Způsoby, kterými svět vypráví a kterými při tom vyniká, podle hlavních nástrojů jeho kroniky. Vysvětluje je oddíl Poetika světů.',
              en: 'The techniques a world tells with and excels at, taken from the main tools of its chronicle. The Poetics of worlds section explains them.',
            },
          },
          {
            id: 'typicke',
            term: { cs: 'Typické pro archetyp a téma', en: 'Typical of an archetype or theme' },
            help: {
              cs: 'Na stránce archetypu a tématu to, co je tam častější než v celém atlasu: typ triády, téma nebo způsob poetiky. Neznamená to, že to mají všechny jeho světy.',
              en: 'On an archetype or theme page, what is more frequent there than across the atlas: a triad type, a theme or a technique of poetics. It does not mean all its worlds have it.',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'hlubina',
    title: { cs: 'Hlubina času', en: 'Deep time' },
    intro: {
      cs: 'Hlubina času převádí časové osy z Faktografie kronik na hloubku v letech. Každý svět je jeden sloupec. Čím hlouběji sahá, tím starší událost si jeho dějiny pamatují.',
      en: 'Deep time turns the timelines from the chronicles’ Factography into depth in years. Each world is one column. The deeper it reaches, the older the event its history remembers.',
    },
    blocks: [
      {
        kind: 'terms',
        terms: [
          {
            id: 'pamet-sveta',
            term: { cs: 'Paměť světa', en: 'Memory of the world' },
            mark: 'memory',
            help: {
              cs: 'Jak hluboko sahají datované dějiny světa, od přítomnosti po nejstarší událost s letopočtem. U odhadu se počítá jeho horní mez. Svět, který zná jen mýtický čas, paměť v letech nemá.',
              en: 'How deep the dated history of a world reaches, from the present to the oldest event with a date. For an estimate its upper bound counts. A world that knows only mythic time has no memory in years.',
            },
          },
          {
            id: 'sloupec-a-hladina',
            term: { cs: 'Sloupec a hladina', en: 'Column and surface' },
            mark: 'deep-column',
            help: {
              cs: 'Hladina je přítomnost světa, tedy poslední díl hlavní linie. Od ní se měří hloubka dolů k nejstarší události, o které kronika ví. Díly, které se odehrávají později, stojí nad hladinou.',
              en: 'The surface is the present of the world, the latest game of the main line. Depth is measured from it down to the oldest event the chronicle knows. Games set later stand above the surface.',
            },
          },
          {
            id: 'obdobi-her',
            term: { cs: 'Období her a rysky', en: 'Period of the games and ticks' },
            mark: 'deep-part',
            help: {
              cs: 'Sytá barva vede od nejstaršího datovaného dílu po přítomnost. Každý díl je ryska: dva zuby z boků sloupce a mezi nimi linka papíru. Díly bez data jsou jen v průřezu světa.',
              en: 'The full colour runs from the earliest dated game to the present. Each game is a tick: two teeth from the sides of the column with a paper line between them. Undated games appear only in the world’s cross-section.',
            },
          },
          {
            id: 'udalosti',
            term: { cs: 'Události a fundamentální události', en: 'Events and fundamental events' },
            mark: 'deep-event',
            help: {
              cs: 'Bledé vrstvy jsou dějiny před hrami. Událost z časové osy je klínek papíru zaříznutý od okraje sloupce. Fundamentální událost, která svět rozlomí, je černá spára přes celý sloupec.',
              en: 'Pale layers are the history before the games. An event from the timeline is a paper wedge cut in from the edge of the column. A fundamental event that breaks the world is a black seam across the whole column.',
            },
          },
          {
            id: 'odhad',
            term: { cs: 'Odhad', en: 'Estimate' },
            mark: 'deep-estimate',
            help: {
              cs: 'Šrafování tam, kde kronika udává jen přibližné období. Číslo se pak píše jako rozpětí, třeba 10–100 milionů let.',
              en: 'Hatching where the chronicle gives only an approximate period. The number is then written as a range, such as 10–100 million years.',
            },
          },
          {
            id: 'myticky-cas',
            term: { cs: 'Mýtický čas a cyklus', en: 'Mythic time and cycle' },
            mark: 'deep-myth',
            help: {
              cs: 'Události bez letopočtu leží pod měřitelným časem jako kroužky na tečkované niti. Smyčka označuje světy, jejichž dějiny se opakují.',
              en: 'Events without a date lie below measurable time as rings on a dotted thread. A loop marks worlds whose history repeats.',
            },
          },
          {
            id: 'stupnice-hlubiny',
            term: { cs: 'Stupnice Hlubiny', en: 'Deep time scale' },
            mark: 'deep-scale',
            help: {
              cs: 'Každý řád (10, 100, 1 000 let…) má stejnou výšku, takže blízká minulost je roztažená a hluboká stlačená. Mezi sto tisíci a milionem let je zlom.',
              en: 'Every order of magnitude (10, 100, 1,000 years…) has the same height, so the recent past is stretched and the deep past compressed. Between a hundred thousand and a million years the scale breaks.',
            },
          },
          {
            id: 'nase-casova-osa',
            term: { cs: 'Na naší časové ose', en: 'On our timeline' },
            mark: 'deep-ours',
            help: {
              cs: 'Druhý graf ukazuje jen světy, které počítají roky jako my, kolem dnešního roku: vlevo minulost, vpravo budoucnost. Měří se od dneška, ne od přítomnosti světa.',
              en: 'The second chart shows only worlds that count years as we do, around the present year: the past on the left, the future on the right. It is measured from today, not from the present of the world.',
            },
          },
        ],
      },
    ],
    foot: [{ href: '/hlubina-casu/', label: { cs: 'Hlubina času', en: 'Deep time' } }],
  },
  {
    id: 'poetika',
    title: { cs: 'Poetika světů', en: 'Poetics of worlds' },
    short: { cs: 'Poetika', en: 'Poetics' },
    intro: {
      cs: 'Poetika světa je soubor nástrojů, kterými svět vypráví a kterými při tom vyniká. Atlas je bere z rozboru v kronice a řadí do šesti kruhů podle toho, co z hraní potřebují.',
      en: 'The poetics of a world is the set of tools it tells with and excels at. The atlas takes them from the analysis in the chronicle and sorts them into six rings by what they need from play.',
    },
    blocks: [
      {
        kind: 'terms',
        terms: [
          {
            id: 'nastroj',
            term: { cs: 'Nástroj', en: 'Tool' },
            help: {
              cs: 'Konkrétní postup, který kronika u světa vyzdvihla: třeba deník hrdiny, popisky předmětů nebo smrt, která patří k příběhu. Co mezi nástroji chybí, svět umět může, jen tím nevyniká.',
              en: 'A specific device the chronicle singles out for a world: a hero’s diary, item descriptions or death that belongs to the story. A world may still use what is missing; it just does not stand out for it.',
            },
          },
          {
            id: 'zpusob',
            term: { cs: 'Způsob', en: 'Technique' },
            help: {
              cs: 'Typ nástroje, který se opakuje aspoň u dvou světů, například Postavy a rozhovory nebo Stopy v prostoru. Způsoby vidíš na stránce světa, ve filtru atlasu a ve Srovnání.',
              en: 'A type of tool that recurs in at least two worlds, such as Characters and conversations or Traces in space. You see techniques on the world page, in the atlas filter and in Compare.',
            },
          },
          {
            id: 'kruh',
            term: { cs: 'Kruh', en: 'Ring' },
            mark: 'ring',
            help: {
              cs: 'Jedna ze šesti skupin způsobů. Neříká, jak dobře svět vypráví, ale co by muselo zůstat, aby nástroj přežil převyprávění: text, obraz, místo, pravidla, zákulisí hry, nebo ty sám.',
              en: 'One of six groups of techniques. It does not say how well a world tells its story, but what would have to remain for the tool to survive a retelling: text, image, place, rules, the backstage of the game, or you yourself.',
            },
          },
          {
            id: 'z-hrani',
            term: { cs: 'Z tradičních umění a z hraní', en: 'From traditional arts and from play' },
            help: {
              cs: 'První tři kruhy vycházejí z literatury, filmu, architektury a archivu. Další tři stojí na tom, že hraješ, a převyprávěné by přišly o pointu.',
              en: 'The first three rings come from literature, film, architecture and the archive. The other three rest on the fact that you play, and retold they would lose their point.',
            },
          },
          {
            id: 'rezim',
            /* heslo pod slovem, které nese filtr Poetiky „Zvýraznit režim“ (Fable PO-3, 2026-12-19); dřív jen „Leží ve světě, Předvede ho hra“ */
            term: { cs: 'Režim nástroje', en: 'Mode of a tool' },
            sub: { cs: 'Leží ve světě, Předvede ho hra, Vzniká až hraním', en: 'Lies in the world, The game shows it, Arises in play' },
            mark: 'modes',
            help: {
              cs: 'Kdo rozhoduje, kdy se s nástrojem setkáš: ty, nebo hra. Leží ve světě: deník, popisek nebo stopa, na kterou narazíš, když se vydáš tím směrem. Předvede ho hra: rozhovor, scénu nebo hudbu ti hra ukáže sama. Třetí režim, Vzniká až hraním, má vlastní heslo.',
              en: 'Who decides when you meet a tool: you, or the game. Lies in the world: a diary, a description or a trace you find when you go that way. The game shows it: the game itself shows you a conversation, a scene or music. The third mode, Arises in play, has its own entry.',
            },
          },
          {
            id: 'vznika-az-hranim',
            term: { cs: 'Vzniká až hraním', en: 'Arises in play' },
            mark: 'emergent',
            help: {
              cs: 'Nástroj, jehož chvíle nikdo předem nenapsal. Vznikají z pravidel a z toho, jak hraješ: smrt a návrat v Hades, vzkazy cizích hráčů v Death Stranding, padlí vojáci v XCOM.',
              en: 'A tool whose moments nobody wrote in advance. They come from the rules and how you play: death and return in Hades, strangers’ messages in Death Stranding, fallen soldiers in XCOM.',
            },
          },
          {
            id: 'mimo-kruhy',
            term: { cs: 'Mimo kruhy', en: 'Outside the rings' },
            help: {
              cs: 'Zákony světa, jeho fyzika a metafyzika. Kronika je vyzdvihla, ale nevyprávějí: jsou tím, co se vypráví. Mezi způsoby se nepočítají.',
              en: 'The laws of a world, its physics and metaphysics. The chronicle singles them out, yet they do not tell: they are what is told. They are not counted among the techniques.',
            },
          },
          {
            id: 'podpis-sveta',
            term: { cs: 'Podpis světa', en: 'Signature of a world' },
            mark: 'signature',
            help: {
              cs: 'Šest půlkruhů, ve kterých svět má nástroje: čím víc nástrojů v kruhu, tím silnější oblouk.',
              en: 'Six half-rings in which a world has tools: the more tools in a ring, the heavier the arc.',
            },
          },
        ],
      },
      { kind: 'rings' },
    ],
    foot: [
      { href: '/poetika-svetu/', label: { cs: 'Poetika světů', en: 'Poetics of worlds' } },
      { href: '/anatomie-herniho-lore/#poetika-svetu', label: ESSAY },
    ],
  },
  {
    id: 'pribuznost',
    title: { cs: 'Příbuznost světů', en: 'Kinship of worlds' },
    short: { cs: 'Příbuznost', en: 'Kinship' },
    intro: {
      cs: 'Příbuznost počítá atlas jen ze svých údajů, v šesti pilířích. Stupňů je pět a každý má pevnou hranici, takže se nezmění, ani když do atlasu přibudou další světy. Procenta neukazujeme.',
      en: 'The atlas computes kinship from its own data alone, in six pillars. There are five degrees, each with a fixed threshold, so a degree does not change when more worlds join the atlas. We show no percentages.',
    },
    blocks: [
      { kind: 'kinLevels' },
      {
        kind: 'terms',
        title: { cs: 'Šest pilířů', en: 'Six pillars' },
        terms: [
          {
            id: 'podoba-a-povaha',
            term: { cs: 'Podoba a povaha', en: 'Look and nature' },
            mark: 'halves',
            help: {
              cs: 'Pilíře tvoří dvě trojice. Podoba říká, jak svět vypadá a zní, povaha, z čeho je postavený. Ve Srovnání má každá trojice vlastní stupeň.',
              en: 'The pillars form two groups of three. Look says how a world appears and sounds, nature what it is built from. In Compare each group has its own degree.',
            },
          },
          {
            id: 'pilir-archetyp',
            term: { cs: 'Archetyp', en: 'Archetype' },
            sub: { cs: 'podoba', en: 'look' },
            help: {
              cs: 'Stejný archetyp, nebo aspoň přesah do archetypu druhého světa, a stejný nebo příbuzný profil archetypu.',
              en: "The same archetype, or at least an overlap into the other world's archetype, and the same or a kindred archetype profile.",
            },
          },
          {
            id: 'pilir-souradnice',
            term: { cs: 'Souřadnice', en: 'Coordinates' },
            sub: { cs: 'podoba', en: 'look' },
            help: { cs: 'Jak blízko si světy leží v pěti souřadnicích.', en: 'How close the worlds lie in the five coordinates.' },
          },
          {
            id: 'pilir-charakter',
            term: { cs: 'Charakter', en: 'Character' },
            sub: { cs: 'podoba', en: 'look' },
            help: {
              cs: 'Nálada, původ moci, struktura společnosti, prostorový dosah, perspektiva hráče a paměť světa.',
              en: 'Mood, source of power, societal order, spatial scope, player perspective and the memory of the world.',
            },
          },
          {
            id: 'pilir-temata',
            term: { cs: 'Témata', en: 'Themes' },
            sub: { cs: 'povaha', en: 'nature' },
            help: { cs: 'Společná témata a konflikty.', en: 'Shared themes and conflicts.' },
          },
          {
            id: 'pilir-triada',
            term: { cs: 'Triáda (jádro příběhu)', en: 'Triad (story core)' },
            sub: { cs: 'povaha', en: 'nature' },
            help: {
              cs: 'Stejný typ prvotního hříchu, ústředního dilematu a druh hlavního tajemství.',
              en: 'The same type of original sin and central dilemma and the same kind of ultimate mystery.',
            },
          },
          {
            id: 'pilir-poetika',
            term: { cs: 'Poetika', en: 'Poetics' },
            sub: { cs: 'povaha', en: 'nature' },
            help: {
              cs: 'Společné způsoby poetiky. Počítá se jen to, co světy sdílejí: chybějící nástroj nic neznamená.',
              en: 'Shared techniques of poetics. Only what the worlds share counts: a missing tool means nothing.',
            },
          },
        ],
      },
    ],
    foot: [{ href: '/srovnani/', label: { cs: 'Srovnání', en: 'Compare' } }],
  },
  {
    id: 'more',
    title: { cs: 'Moře světů a putování', en: 'Sea of Worlds and journeys' },
    short: { cs: 'Moře a putování', en: 'Sea and journeys' },
    intro: {
      cs: 'Na Moři světů je každý svět ostrovem. Čím jsou si světy příbuznější podobou i povahou, tím blíž u sebe leží.',
      en: 'On the Sea of Worlds every world is an island. The more akin two worlds are in look and nature, the closer together they lie.',
    },
    blocks: [
      {
        kind: 'terms',
        terms: [
          {
            id: 'ostrov',
            term: { cs: 'Ostrov', en: 'Island' },
            mark: 'island',
            help: {
              cs: 'Jeden svět. Velikost ostrova odpovídá prostorovému dosahu světa.',
              en: 'One world. The size of the island follows the world’s spatial scope.',
            },
          },
          {
            id: 'souostrovi',
            term: { cs: 'Souostroví', en: 'Archipelago' },
            mark: 'archipelago',
            help: { cs: 'Svět, který se odehrává na víc rovinách skutečnosti.', en: 'A world set across several planes of reality.' },
          },
          {
            id: 'linky-hloubky',
            term: { cs: 'Linky hloubky', en: 'Depth lines' },
            mark: 'depth',
            help: {
              cs: 'Každá linka kolem pobřeží je další řád paměti světa: desítky, stovky, tisíce let. Tečkovaná linka je mýtický čas.',
              en: 'Each line around the shore is one more order of the world’s memory: tens, hundreds, thousands of years. A dotted line is mythic time.',
            },
          },
          {
            id: 'kraj',
            term: { cs: 'Kraj', en: 'Region' },
            mark: 'region',
            help: {
              cs: 'Archetyp na Moři světů. Jméno kraje je psané velkým písmem v barvě archetypu.',
              en: 'An archetype on the Sea of Worlds. The region’s name is set in capitals in the archetype’s colour.',
            },
          },
          {
            id: 'putovani',
            term: { cs: 'Putování', en: 'Journey' },
            mark: 'journey',
            help: {
              cs: 'Čtyři až sedm světů, které spojuje jedna otázka, a esej, která jimi provází.',
              en: 'Four to seven worlds joined by one question, and an essay that leads through them.',
            },
          },
          {
            id: 'plavba',
            term: { cs: 'Plavba a kotva', en: 'Voyage and anchor' },
            mark: 'voyage',
            help: {
              cs: 'Putování proplouté po Moři ve scénách s lodním deníkem. U ostrova kotví každé putování, které jím vede; klik na kotvu vypluje.',
              en: 'A journey sailed across the Sea in scenes with a ship’s log. Every journey that passes an island anchors there; clicking the anchor sets sail.',
            },
          },
          {
            id: 'proud',
            term: { cs: 'Proud', en: 'Current' },
            mark: 'current',
            help: {
              cs: 'Téma na Moři: teče mezi ostrovy, které ho sdílejí.',
              en: 'A theme on the Sea: it flows between the islands that share it.',
            },
          },
          {
            id: 'vrak',
            term: { cs: 'Vrak', en: 'Wreck' },
            mark: 'wreck',
            help: {
              cs: 'Fundamentální nebo mýtická událost z Hlubiny času, potopená u pobřeží svého ostrova.',
              en: 'A fundamental or mythic event from Deep time, sunk off the shore of its island.',
            },
          },
          {
            id: 'prisera',
            term: { cs: 'Příšera', en: 'Sea monster' },
            mark: 'monster',
            help: {
              cs: 'Motiv, který sdílejí dva nebo tři blízké ostrovy: stejný typ prvotního hříchu, ústředního dilematu nebo druh tajemství.',
              en: 'A motif shared by two or three nearby islands: the same type of original sin, central dilemma or kind of mystery.',
            },
          },
        ],
      },
    ],
    foot: [
      { href: '/more-svetu/?plavba=jak-plout', label: { cs: 'Jak plout po Moři', en: 'How to sail the Sea' } },
      { href: '/putovani/', label: { cs: 'Všechna putování', en: 'All journeys' } },
    ],
  },
  {
    id: 'kanon',
    title: { cs: 'Kánon, výklad a naše metoda', en: 'Canon, interpretation, and our method' },
    short: { cs: 'Kánon a metoda', en: 'Canon and method' },
    blocks: [{ kind: 'canon' }],
  },
];


/** Pět stupňů příbuznosti slovy (počítá compare.ts, procenta se neukazují). */
export const noteKinLevels: { level: 1 | 2 | 3 | 4 | 5; help: LocalizedString }[] = [
  {
    level: 5,
    help: {
      cs: 'Nejvzácnější stupeň: shoda podobou i povahou. Nestačí k němu dost bodů, aspoň čtyři ze šesti pilířů musí mít výraznou nebo silnou shodu.',
      en: 'The rarest degree: agreement in both look and nature. Enough points are not sufficient; at least four of the six pillars must show a marked or strong match.',
    },
  },
  { level: 4, help: { cs: 'Shodují se ve většině pilířů a liší se spíš v detailech.', en: 'They agree on most pillars and differ mostly in detail.' } },
  { level: 3, help: { cs: 'Mají společný základ, ale každý jde vlastní cestou.', en: 'They share a common ground, but each goes its own way.' } },
  { level: 2, help: { cs: 'Potkají se jen v jednom dvou rysech.', en: 'They meet in only one or two traits.' } },
  { level: 1, help: { cs: 'Skoro nic společného.', en: 'Almost nothing in common.' } },
];

export const noteScale: { value: string; label: LocalizedString }[] = [
  { value: '1', label: { cs: 'krajní levý pól', en: 'far left pole' } },
  { value: '2', label: { cs: 'zřetelně vychýlené k levému pólu', en: 'clearly leaning to the left pole' } },
  { value: '3', label: { cs: 'vyvážené nebo ambivalentní', en: 'balanced or ambivalent' } },
  { value: '4', label: { cs: 'zřetelně vychýlené k pravému pólu', en: 'clearly leaning to the right pole' } },
  { value: '5', label: { cs: 'krajní pravý pól', en: 'far right pole' } },
];

export const noteCanon: LocalizedString = {
  cs: `Každý profil v tomto atlase stavíme na pevných základech – vycházíme z hlavního herního kánonu, přímo vyprávěných událostí a oficiálních doprovodných materiálů (knih, kodexů či průvodců světem). Tam, kde tvůrci záměrně nechávají v dějinách bílá místa, si nehrajeme na všeznalé kronikáře. Nejednoznačné momenty formulujeme opatrně jako možný výklad a divočejší fanouškovské hypotézy či nepotvrzené spekulace striktně oddělujeme – v kronikách mají své vlastní místo ve speciálních rámečcích „Možné výklady“, aby bylo vždy jasné, kde končí fakta světa a začíná domýšlení.

Zároveň si plně uvědomujeme, že živoucí fiktivní vesmíry nelze změřit pravítkem ani uzavřít do neprodyšných škatulek. Profily světů, zařazení do kategorií i hodnoty pěti souřadnic proto nelze brát jako exaktní vědu nebo definitivní verdikt. Jde o orientační, často pocitové a interpretační záchytné body, které mají sloužit především jako kompas. Pokud by někdo u některého světa vnímal míru jeho metafyzična, epičnosti nebo morální šedi o dílek jinak než my, je to naprosto v pořádku – cílem této metody není světy sešněrovat do tabulky, ale nabídnout společný jazyk, díky kterému o nich můžeme přemýšlet v souvislostech.`,
  en: `Every profile in this atlas is built on firm ground – we start from the main game canon, directly told events, and official companion materials (books, codices, or world guides). Where the creators deliberately leave blank spaces in the history, we do not play at being all-knowing chroniclers. Ambiguous moments are worded carefully as a possible reading, and the wilder fan hypotheses or unconfirmed speculations we strictly separate – in the chronicles they have their own place in special “Possible readings” boxes, so it is always clear where the facts of the world end and conjecture begins.

At the same time we fully understand that living fictional universes cannot be measured with a ruler or sealed into airtight boxes. World profiles, category placements, and values of the five coordinates should therefore not be taken as exact science or a definitive verdict. They are orienting, often felt and interpretive landmarks, meant first of all as a compass. If for a given world you feel the measure of its metaphysics, epic scale, or moral grey a notch differently than we do, that is entirely all right – the aim of this method is not to lace worlds into a table, but to offer a shared language through which we can think about them in context.`,
};

