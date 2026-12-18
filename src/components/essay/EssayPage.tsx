import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { slugifyChronicleHeading } from '../../lib/chronicle-toc';
import ReadingToc, { type ReadingTocItem } from '../reading/ReadingToc';
import TrailWorlds, { TRAIL_WORLDS_ID, TrailCast, TrailThemes } from './TrailWorlds';
import EssayEnd from './EssayEnd';
import { EssayNoteRef, EssayNoteSheet, useNotesFit } from './EssayNotes';
import { newNotesState, remarkEssayNotes } from '../../lib/remark-essay-notes';
import type { EssayNote, TrailNeighbour, TrailShelfBook, TrailVoyageChart } from '../../lib/trail-end';
import '../../styles/essay.css';
import { Finis, ShipMark } from '../i18n/ShipMark';
import { worldPath } from '../../lib/paths';

export type EssayWorldLink = { id: string; titles: string[]; accent?: { light: string; dark: string } };

/** Svět stezky pro blok „Světy stezky“ pod esejem. */
export type TrailWorldInfo = {
  id: string;
  title: string;
  core: string;
  archetype: string;
  /** Podžánr (profil archetypu), např. „Kosmický horor“. */
  genre: string;
  accent: { light: string; dark: string };
  axes: Record<string, number>;
  /** Typy triády (Galerie triád) pro rámeček Na kartě světa. */
  triad?: { sin: { id: string; label: string }; dilemma: { id: string; label: string }; mystery: { id: string; label: string } };
};

type Props = {
  base: string;
  markdown: string;
  title: string;
  kicker?: string;
  tagline?: string;
  worlds: EssayWorldLink[];
  /** Esej ke stezce: pod textem (před Zdroji) se vloží Světy stezky. */
  trail?: { worlds: TrailWorldInfo[]; themes?: { slug: string; label: string }[]; /** Plavba po tomto putování na Moři světů. */ sea?: string };
  /** Stránka stezky bez schválené eseje: bez doby čtení. */
  pending?: boolean;
  /** Datum poslední úpravy eseje slovy (revisions.ts). */
  edited?: string;
  /** Obrázek stezky (zatím jen náhled): široký pás pod hlavičkou, nebo na začátku textu. */
  hero?: { src: string; alt: string; dark?: string; ink?: string; inkLight?: string; mask?: string; width?: number; height?: number };
  /** Druhý obrázek stezky (náhled): uprostřed textu, před nadpisem nejblíž polovině. */
  hero2?: { src: string; alt: string; dark?: string; ink?: string; inkLight?: string; mask?: string; width?: number; height?: number };
  /** Další obrázky stezky (po prvním): rozložené rovnoměrně textem, každý před nadpisem ##. Má přednost před hero2. */
  heroMore?: { src: string; alt: string; dark?: string; ink?: string; inkLight?: string; mask?: string; width?: number; height?: number }[];
  /** Skutečná stránka (ne náhled): obrázky jen pod citátem a uprostřed, s maskami. */
  heroLive?: boolean;
  /** Marginálie: světy a prameny, které esej zmiňuje (dávka A, 2026-12-09). */
  notes?: EssayNote[];
  /** Konec eseje Kam dál: další putování, kroniky světů a plavba (dávka A, 2026-12-09). */
  end?: { name: string; neighbours: TrailNeighbour[]; shelf: TrailShelfBook[]; voyage: TrailVoyageChart | null };
  /** Vysvětlivky pro čtenáře, který hry nezná (dávka 7, 2026-12-18): věta pod Úvodem a krátká vysvětlivka
      pod nadpisem ### každého světa (klíč = nadpis před dvojtečkou). Zapíná je čtenář, adresa `?nehrac=1`. */
  newcomer?: { intro: string; sections: Record<string, string> };
};

/** Stabilní kotvy, na které odkazuje triáda na kartě světa. */
const ANCHOR_OVERRIDES: Record<string, string> = {
  'ustredni-otazka': 'ustredni-otazka',
  'prvotni-hrich': 'prvotni-hrich',
  'rizena-mezera': 'rizena-mezera',
};

/** Kapitoly bez čísla: úvod a seznam zdrojů. */
const UNNUMBERED = /^(úvodem|zdroje|světy stezky|na čem stezka stojí|světy putování|na čem putování stojí)$/i;

function textOf(children: ReactNode): string {
  if (children == null || typeof children === 'boolean') return '';
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(textOf).join('');
  if (typeof children === 'object' && 'props' in children) {
    return textOf((children as { props: { children?: ReactNode } }).props.children);
  }
  return '';
}

function anchorFor(text: string): string {
  const slug = slugifyChronicleHeading(text);
  return ANCHOR_OVERRIDES[slug] ?? slug;
}

function extractToc(markdown: string): ReadingTocItem[] {
  let n = 0;
  return [...markdown.matchAll(/^## (.+)$/gm)].map((m) => {
    const title = m[1].trim();
    const kicker = UNNUMBERED.test(title) ? undefined : String(++n).padStart(2, '0');
    return { id: anchorFor(title), title, kicker };
  });
}

/** Odhad doby čtení: 200 slov za minutu, stejně jako u kronik. */
function readingMinutes(markdown: string): number {
  const words = markdown
    .replace(/[#>*_`|[\]()-]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

type MdNode = { children?: MdNode[]; tagName?: string; type?: string; value?: string };

/** První tučný text v blockquote určuje typ bloku: „Spoiler · …“ = rozklikávací, jinak rámeček. */
function blockLabel(node: MdNode | undefined): string {
  const firstP = node?.children?.find((c) => c.tagName === 'p');
  const strong = firstP?.children?.[0];
  if (strong?.tagName !== 'strong') return '';
  return (strong.children ?? []).map((c) => c.value ?? '').join('');
}

/** U stezky se Zdroje oddělí, aby mezi text a prameny mohly přijít Světy stezky. */
function splitSources(markdown: string): [string, string] {
  const at = markdown.search(/^## (Zdroje|Na čem stezka stojí|Na čem putování stojí)\s*$/m);
  return at < 0 ? [markdown, ''] : [markdown.slice(0, at), markdown.slice(at)];
}

/** Masky obrázku stezky jako proměnné CSS (fresková maska, v tmavém motivu maska podle tuše). */
function heroImgProps(h: { ink?: string; inkLight?: string; mask?: string }, extraClass?: string) {
  const style: Record<string, string> = {};
  if (h.mask) style['--pv-mask'] = `url("${h.mask}")`;
  if (h.ink) {
    style['--pv-mask-ink'] = `url("${h.ink}")`;
    // širší maska pro světlý motiv (papír tam multiply schová, maska jen nesmí sníst slabé tahy)
    style['--pv-mask-ink-light'] = `url("${h.inkLight ?? h.ink.replace(/\.png$/, '-light.png')}")`;
  }
  const cls = [h.ink ? 'has-ink' : '', extraClass ?? ''].filter(Boolean).join(' ');
  return { style: style as CSSProperties, className: cls || undefined };
}

export default function EssayPage({ base, markdown, title, kicker, tagline, worlds, trail, pending, hero, hero2, heroMore, heroLive, notes, end, edited, newcomer }: Props) {
  const locale = useLocale();
  const [mainMd, sourcesMd] = useMemo(
    () => (trail ? splitSources(markdown) : [markdown, '']),
    [markdown, trail],
  );
  const toc = useMemo(() => {
    const items = extractToc(mainMd);
    if (trail) {
      items.push({ id: TRAIL_WORLDS_ID, title: uiT('trails.worldsHeading', locale) });
      items.push(...extractToc(sourcesMd));
    }
    return items;
  }, [mainMd, sourcesMd, trail, locale]);
  const minutes = useMemo(() => readingMinutes(markdown), [markdown]);

  const [active, setActive] = useState(toc[0]?.id ?? '');
  const proseRef = useRef<HTMLDivElement>(null);
  const [noteOpen, setNoteOpen] = useState<string | null>(null);
  /* vysvětlivky pro nehráče: vypnuté, zapne je volba v hlavičce nebo `?nehrac=1` (odkaz z titulní strany) */
  const [newOn, setNewOn] = useState(false);
  useEffect(() => {
    if (newcomer && new URLSearchParams(window.location.search).get('nehrac') === '1') setNewOn(true);
  }, [newcomer]);
  const toggleNew = () => {
    const next = !newOn;
    setNewOn(next);
    try {
      const url = new URL(window.location.href);
      if (next) url.searchParams.set('nehrac', '1');
      else url.searchParams.delete('nehrac');
      window.history.replaceState(window.history.state, '', url);
    } catch {
      /* adresa zůstane */
    }
  };
  const newNote = (text: string) => (
    <aside className="essay-newcomer">
      <span className="essay-newcomer__label">{uiT('essay.newcomerLabel', locale)}</span>
      <p>{text}</p>
    </aside>
  );
  const noteByKey = useMemo(() => new Map((notes ?? []).map((n) => [n.key, n])), [notes]);
  useNotesFit(proseRef, notes);

  const worldHref = useMemo(() => {
    const map = new Map<string, { href: string; accent?: { light: string; dark: string } }>();
    for (const w of worlds) for (const t of w.titles) map.set(t.toLowerCase(), { href: withBase(base, worldPath(w.id)), accent: w.accent });
    return map;
  }, [worlds, base]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      // Elementy hledáme pokaždé znovu: po hydrataci mohou být uzly nahrazené.
      const els = toc.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
      const line = window.innerHeight * 0.3;
      let current = els[0]?.id ?? '';
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) current = el.id;
        else break;
      }
      setActive(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onScroll);
    };
  }, [toc]);

  // Náhled obrázku „pod citát“: text rozdělený za úvodním citátem (první odstavec kurzívou po prvním ##).
  // Náhled obrázků: text rozdělený za úvodním citátem (první odstavec kurzívou po prvním ##)
  // a s druhým obrázkem před nadpisem ## nejblíž polovině textu.
  const extras = useMemo(() => heroMore ?? (hero2 ? [hero2] : []), [heroMore, hero2]);
  // Text rozdělený za úvodním citátem (první odstavec kurzívou po prvním ##) a dál před nadpisy ##
  // nejblíž rovnoměrnému rozložení dalších obrázků (jeden = polovina, dva = třetiny…).
  const quoteSplit = useMemo<string[] | null>(() => {
    if (!hero) return null;
    const m = /^## [^\n]*\n+(\*[^*\n][^\n]*(?:\n\*[^\n]*)*)\n/m.exec(mainMd);
    // (jen kapitola ## a kurzíva s jednou hvězdičkou: ### a tučný odstavec **…** nejsou úvodní citát)
    // Esej bez úvodního citátu (Anatomie herního lore): obrázek stojí na samém začátku textu.
    if (!m && !heroLive) return null;
    const end = m ? m.index + m[0].length : 0;
    const head = mainMd.slice(0, end);
    const rest = mainMd.slice(end);
    const heads = [...rest.matchAll(/^## /gm)].map((h) => h.index ?? 0).filter((i) => i > 0);
    const cuts: number[] = [];
    extras.forEach((_, k) => {
      const target = (mainMd.length * (k + 1)) / (extras.length + 1) - end;
      const free = heads.filter((i) => i > (cuts[cuts.length - 1] ?? 0));
      if (!free.length) return;
      cuts.push(free.reduce((a, b) => (Math.abs(b - target) < Math.abs(a - target) ? b : a)));
    });
    const parts = [head];
    let from = 0;
    for (const c of cuts) {
      parts.push(rest.slice(from, c));
      from = c;
    }
    parts.push(rest.slice(from));
    return parts;
  }, [hero, heroLive, extras, mainMd]);

  /* Marginálie: první zmínka se hledá napříč všemi kusy textu (text je rozdělený kolem obrázků), proto stav
     vzniká znovu při každém vykreslení a kusy se zpracují v pořadí. */
  const notesState = newNotesState();
  const notePlugin = notes?.length ? remarkEssayNotes(notes, notesState) : null;
  const mainPlugins = notePlugin ? [remarkGfm, notePlugin] : [remarkGfm];

  const mdComponents: Components = {
              span: ({ node, children, ...rest }) => {
                const props = rest as { className?: string; 'data-key'?: string };
                const note = String(props.className ?? '').includes('en-ref') ? noteByKey.get(props['data-key'] ?? '') : undefined;
                if (note) return <EssayNoteRef note={note} base={base} onOpen={setNoteOpen}>{children}</EssayNoteRef>;
                return <span className={props.className}>{children}</span>;
              },
              h2: ({ children }) => {
                const text = textOf(children);
                const id = anchorFor(text);
                const kickerNo = toc.find((h) => h.id === id)?.kicker;
                const intro = newOn && newcomer && text.trim() === 'Úvodem' ? newcomer.intro : '';
                return (
                  <>
                    <h2 id={id} className="essay-chapter">
                      {kickerNo ? <span className="essay-chapter__no">{kickerNo}</span> : null}
                      {children}
                    </h2>
                    {intro ? newNote(intro) : null}
                  </>
                );
              },
              h3: ({ children }) => {
                const text = textOf(children);
                const note = newOn && newcomer ? newcomer.sections[text.split(':')[0].trim()] : '';
                return (
                  <>
                    <h3 id={anchorFor(text)} className="essay-subhead">
                      {children}
                    </h3>
                    {note ? newNote(note) : null}
                  </>
                );
              },
              a: ({ href = '', children }) => {
                const internal = href.startsWith('/');
                /* odkaz v rámci stránky (#kotva) zůstává ve stejném okně (dřív se otevíral v nové záložce) */
                const local = href.startsWith('#');
                return (
                  <a
                    href={internal ? withBase(base, href) : href}
                    {...(internal || local ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                  >
                    {children}
                  </a>
                );
              },
              table: ({ children }) => (
                // široká tabulka se na telefonu posouvá do strany: oblast jde zaměřit a posouvat šipkami (audit Astra O-105)
                <div className="essay-table" tabIndex={0} role="region" aria-label={uiT('essay.tableRegion', locale)}>
                  <table>{children}</table>
                </div>
              ),
              td: ({ children }) => {
                const hit = worldHref.get(textOf(children).trim().toLowerCase());
                if (!hit) return <td>{children}</td>;
                // svět v tabulce s linkou v barvě archetypu, jako heslo ve Faktografii (dávka D, 2026-12-09)
                return (
                  <td className="essay-table__world" style={hit.accent ? ({ '--et-hue-l': hit.accent.light, '--et-hue-d': hit.accent.dark } as CSSProperties) : undefined}>
                    <a href={hit.href}>{children}</a>
                  </td>
                );
              },
              blockquote: ({ children, node }) => {
                const label = blockLabel(node as MdNode);
                if (/^spoiler/i.test(label)) {
                  return (
                    <details className="essay-spoiler">
                      <summary>
                        <span className="essay-spoiler__label">{label.replace(/^spoiler\s*·\s*/i, '')}</span>
                        <span className="essay-spoiler__hint" data-show={uiT('essay.spoilerShow', locale)} data-hide={uiT('essay.spoilerHide', locale)} />
                      </summary>
                      <div className="essay-spoiler__body">{stripLabel(children)}</div>
                    </details>
                  );
                }
                const kind = /^na (kartě|stránce) světa/i.test(label) ? 'card' : /^upozornění/i.test(label) ? 'note' : 'atlas';
                return (
                  <aside className={`essay-callout essay-callout--${kind}`}>
                    {label ? <p className="essay-callout__label">{label}</p> : null}
                    {stripLabel(children)}
                    {/* rámeček Na kartě světa ukáže i samotné karty: typy triády světů putování (dávka D, 2026-12-09) */}
                    {kind === 'card' && trail ? <TriadCards worlds={trail.worlds} base={base} /> : null}
                  </aside>
                );
              },
            };

  return (
    <article className="essay">
      <div className="essay__top page-band is-night">
      <header className="essay__head">
        {kicker ? (
          <p className="essay__kicker">
            {/* u putování je štítek cestou do rejstříku všech putování (2026-12-09, majitel) */}
            {trail ? <a href={withBase(base, '/putovani/')}>{kicker}</a> : kicker}
          </p>
        ) : null}
        <h1 className="essay__title">{title}</h1>
        {tagline ? <p className="essay__tagline">{tagline}</p> : null}
        {pending ? null : (
          <p className="essay__meta">
            {uiT('essay.readTime', locale).replace('{n}', String(minutes))}
            {/* plavba po Moři vedle doby čtení (2026-12-03, majitel) */}
            {trail?.sea ? (
              <a className="essay__sea" href={withBase(base, trail.sea)}>
                <ShipMark />
{uiT('trails.sailOnSea', locale)}
              </a>
            ) : null}
          </p>
        )}
        {newcomer && !pending ? (
          <p className="essay__newcomer">
            <button type="button" className="essay__newcomer-btn" aria-pressed={newOn} onClick={toggleNew}>
              <span className="essay__newcomer-sign" aria-hidden="true" />
              {uiT(newOn ? 'essay.newcomerHide' : 'essay.newcomerShow', locale)}
            </button>
          </p>
        ) : null}
      </header>

      {trail ? <TrailCast worlds={trail.worlds} base={base} locale={locale} /> : null}
      {trail?.themes?.length ? <TrailThemes themes={trail.themes} base={base} locale={locale} /> : null}
      </div>

      {hero && !heroLive ? (
        <figure className="essay-hero essay-hero--band">
          <img data-preview-img src={hero.src} alt={hero.alt} width={hero.width} height={hero.height} decoding="async" />
        </figure>
      ) : null}

      <div className="essay-layout">
        <aside className="essay-toc">
          <ReadingToc items={toc} active={active} label={uiT('essay.toc', locale)} />
        </aside>

        <div className="essay-prose" lang="cs" ref={proseRef}>
          {hero && !heroLive ? (
            <figure className="essay-hero essay-hero--inline">
              <img data-preview-img src={hero.src} alt={hero.alt} width={hero.width} height={hero.height} decoding="async" />
            </figure>
          ) : null}
          {hero && quoteSplit ? (
            <>
              <ReactMarkdown remarkPlugins={mainPlugins} components={mdComponents}>
                {quoteSplit[0]}
              </ReactMarkdown>
              <figure className={`essay-hero essay-hero--quote${heroLive ? ' essay-hero--live' : ''}`}>
                <img data-preview-img src={hero.src} alt={hero.alt} width={hero.width} height={hero.height} decoding="async" {...heroImgProps(hero)} />
              </figure>
              <ReactMarkdown remarkPlugins={mainPlugins} components={mdComponents}>
                {quoteSplit[1]}
              </ReactMarkdown>
              {quoteSplit.slice(2).map((part, k) => (
                <Fragment key={k}>
                  <figure className={`essay-hero essay-hero--quote essay-hero--mid${heroLive ? ' essay-hero--live' : ''}`}>
                    <img
                      data-preview-img2
                      src={extras[k].src}
                      alt={extras[k].alt}
                      width={extras[k].width}
                      height={extras[k].height}
                      decoding="async"
                      loading="lazy"
                      {...heroImgProps(extras[k], extras[k].dark ? 'is-light-only' : undefined)}
                    />
                    {extras[k].dark ? (
                      <img
                        className="is-dark-only"
                        src={extras[k].dark}
                        alt={extras[k].alt}
                        width={extras[k].width}
                        height={extras[k].height}
                        decoding="async"
                        loading="lazy"
                        style={{ '--pv-mask': `url("${extras[k].mask}")` } as CSSProperties}
                      />
                    ) : null}
                  </figure>
                  <ReactMarkdown remarkPlugins={mainPlugins} components={mdComponents}>
                    {part}
                  </ReactMarkdown>
                </Fragment>
              ))}
            </>
          ) : (
            <ReactMarkdown remarkPlugins={mainPlugins} components={mdComponents}>
              {mainMd}
            </ReactMarkdown>
          )}
          {/* koncová značka za dlouhým textem (2026-12-15, majitel) */}
          {edited && !pending ? <p className="essay__edited">{uiT('world.editedOn', locale).replace('{date}', edited)}</p> : null}
          {!pending ? <Finis /> : null}
          {end && trail?.sea && !pending ? (
            <EssayEnd base={base} name={end.name} neighbours={end.neighbours} shelf={end.shelf} voyage={end.voyage} seaHref={trail.sea} />
          ) : null}
          {trail?.sea && !pending && !end ? (
            // druhý a poslední odkaz na Moře: po dočtení eseje (2026-12-03, majitel: odkazů málo a na hlavních místech)
            <p className="essay__sea-end">
              <a href={withBase(base, trail.sea)}>
                <ShipMark />
{uiT('trails.sailOnSea', locale)}
              </a>
            </p>
          ) : null}
          {trail ? (
            <>
              <TrailWorlds worlds={trail.worlds} base={base} locale={locale} withList={!end?.shelf.length} />
              {/* Zdroje menším stupněm (dávka D, 2026-12-09) */}
              <div className="essay-sources">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>
                  {/* kroniky světů stojí na polici v Kam dál; ve Zdrojích je podruhé nevypisujeme (2026-12-09, majitel) */}
                  {end?.shelf.length ? sourcesMd.replace(/\n\*\*Kroniky atlasu\*\*\n+(?:- .*(?:\n|$))+/g, '\n') : sourcesMd}
                </ReactMarkdown>
              </div>
            </>
          ) : null}
        </div>
      </div>
      {noteOpen && noteByKey.get(noteOpen) ? (
        <EssayNoteSheet note={noteByKey.get(noteOpen)!} base={base} onClose={() => setNoteOpen(null)} />
      ) : null}
    </article>
  );
}

/** První odstavec s tučným štítkem v rámečku nevykreslujeme dvakrát. */
function stripLabel(children: ReactNode): ReactNode {
  const arr = Array.isArray(children) ? children : [children];
  let removed = false;
  return arr.filter((child) => {
    if (removed || !child || typeof child !== 'object' || !('props' in child)) return true;
    const kids = (child as { props: { children?: ReactNode } }).props.children;
    const first = Array.isArray(kids) ? kids[0] : kids;
    const isLabelOnly =
      first && typeof first === 'object' && 'type' in first && (first as { type: unknown }).type === 'strong' && textOf(kids).trim() === textOf(first).trim();
    if (isLabelOnly) {
      removed = true;
      return false;
    }
    return true;
  });
}

/** Typy triády světů putování (Galerie triád): řádek na svět, shodné typy podbarvené. */
function TriadCards({ worlds, base }: { worlds: TrailWorldInfo[]; base: string }) {
  const locale = useLocale();
  const rows = worlds.filter((w) => w.triad);
  if (rows.length < 2) return null;
  const cols = ['sin', 'dilemma', 'mystery'] as const;
  const count = (col: (typeof cols)[number], id: string) => rows.filter((w) => w.triad![col].id === id).length;
  const href = (col: (typeof cols)[number], w: TrailWorldInfo) =>
    withBase(base, col === 'mystery' ? `/galerie-triad/#t-${w.id}` : `/galerie-triad/#${w.triad![col].id}`);
  return (
    <div className="essay-triad">
      <table>
        <thead>
          <tr>
            <th scope="col"><span className="visually-hidden">{locale === 'cs' ? 'Svět' : 'World'}</span></th>
            <th scope="col">{uiT('card.originalSin', locale)}</th>
            <th scope="col">{uiT('card.centralDilemma', locale)}</th>
            <th scope="col">{uiT('card.ultimateMystery', locale)}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((w) => (
            <tr key={w.id} style={{ '--et-hue-l': w.accent.light, '--et-hue-d': w.accent.dark } as CSSProperties}>
              <th scope="row">
                <a href={withBase(base, worldPath(w.id))}>{w.title.replace(/(\d) (\d)/g, '$1\u00a0$2')}</a>
              </th>
              {cols.map((col) => (
                <td key={col} className={count(col, w.triad![col].id) > 1 ? 'is-shared' : undefined}>
                  <a href={href(col, w)}>{w.triad![col].label}</a>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
