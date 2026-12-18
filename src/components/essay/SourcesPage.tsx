/**
 * Teoretické zázemí jako rejstřík pramenů (2026-12-14, rozbor „Teoretické zázemí — rozbor a návrhy“, odpovědi majitele:
 * zkusit rejstřík, V atlasu na rozklik, telefon co nejkratší). Jazyk stránky sdílí s Vysvětlivkami (`notes.css`):
 * hlavička s rejstříkem A–Z, lepivý obsah, oblast jako kapitola, heslo na liště. Vlastní styly `sources.css`.
 */
import { useEffect, useMemo, useState, type JSX } from 'react';
import { NightChapter } from '../i18n/NightChapter';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { newNotesState, remarkEssayNotes } from '../../lib/remark-essay-notes';
import type { EssayNote } from '../../lib/trail-end';
import type { IndexLetter, SourceArea, SourceEntry } from '../../lib/sources-page';
import { EssayNoteRef } from './EssayNotes';
import '../../styles/essay.css';
import '../../styles/notes.css';
import '../../styles/sources.css';
import { safeHash } from '../../lib/safe-hash';

type Matrix = {
  cols: { id: string; label: string; trails: { slug: string; title: string }[] }[];
  rows: { id: string; label: string; slugs: string[] }[];
};

type Props = {
  base: string;
  title: string;
  kicker?: string;
  areas: SourceArea[];
  intro: string;
  method: string;
  biblio: string;
  authors: IndexLetter[];
  terms: IndexLetter[];
  nums: { entries: number; areas: number; terms: number; trails: number };
  matrix: Matrix;
  notes: EssayNote[];
  /** Stránka oblasti (id oblasti), nebo rozcestník (null). Od 2026-12-18 má každá oblast vlastní stránku. */
  area?: string | null;
};

/** Výklad delší než tolik slov je na počítači sbalený na začátek (asi šest řádků). */
const LONG_WORDS = 110;

export default function SourcesPage({ base, title, kicker, areas, intro, method, biblio, authors, terms, nums, matrix, notes, area: pageArea = null }: Props) {
  const locale = useLocale();
  const isHub = !pageArea;
  const areaK = pageArea ? areas.findIndex((a) => a.id === pageArea) : -1;
  const pageAreaData = areaK >= 0 ? areas[areaK] : null;

  /* ---------- adresy: rozcestník, stránky oblastí a hesla na nich ---------- */
  const hubPath = '/teoreticke-zazemi/';
  const hubHref = (anchor = '') => withBase(base, hubPath) + (anchor ? `#${anchor}` : '');
  const areaHref = (id: string) => withBase(base, `${hubPath}${id}/`);
  const areaOfEntry = useMemo(() => new Map(areas.flatMap((a) => a.entries.map((e) => [e.id, a.id] as const))), [areas]);
  /** Heslo: na stránce jeho oblasti jen kotva, jinak stránka oblasti s kotvou. */
  const entryHref = (id: string) => {
    const a = areaOfEntry.get(id);
    if (!a) return isHub ? `#${id}` : hubHref(id);
    return a === pageArea ? `#${id}` : `${areaHref(a)}#${id}`;
  };
  const tr = (k: string) => uiT(`sources.${k}`, locale);
  const [azMode, setAzMode] = useState<'authors' | 'terms'>('authors');
  const [azOpen, setAzOpen] = useState(false);
  // literatura na telefonu sbalená (dávka 1 Gemini, 2026-12-16): byla asi čtyři obrazovky dlouhá
  const [biblioOpen, setBiblioOpen] = useState(false);
  // otevřená hesla; na telefonu vždy jen jedno (2026-12-14, majitel: ať se stránka nenatahuje),
  // na počítači je dlouhý výklad sbalený na začátek a otevřít jde víc hesel najednou
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const isPhone = () => window.matchMedia('(max-width: 760px)').matches;
  const [uses, setUses] = useState<Set<string>>(() => new Set());
  const [current, setCurrent] = useState('');

  const toggle = (set: Set<string>, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };

  /** Po otevření nebo sbalení hesla drží stránku na jeho začátku (zavřené heslo nad ním by ji jinak posunulo). */
  const settleOn = (id: string) =>
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el || !isPhone()) return;
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) el.scrollIntoView({ block: 'start' });
    });
  const toggleEntry = (id: string) => {
    setOpen((cur) => (isPhone() ? new Set(cur.has(id) ? [] : [id]) : toggle(cur, id)));
    settleOn(id);
  };

  // příchod z odkazu (marginálie eseje, rejstřík, lupa): heslo se rozbalí
  useEffect(() => {
    const onHash = () => {
      const id = safeHash(location.hash);
      if (id) setOpen((cur) => (isPhone() ? new Set([id]) : new Set(cur).add(id)));
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // obsah: zvýrazní oblast, kterou čteš
  const tocIds = useMemo(() => (isHub ? ['uvodem', 'oblasti', 'v-putovanich', 'zdroje'] : []), [isHub]);
  useEffect(() => {
    let frame = 0;
    if (!tocIds.length) return;
    const update = () => {
      const line = window.innerHeight * 0.3;
      let cur = '';
      for (const id of tocIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) cur = id;
      }
      setCurrent(cur);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [tocIds]);

  /* světy v textu jako odkazy: první zmínka napříč celou stránkou */
  const notesState = newNotesState();
  const plugins = notes.length ? [remarkGfm, remarkEssayNotes(notes, notesState)] : [remarkGfm];
  const noteByKey = useMemo(() => new Map(notes.map((n) => [n.key, n])), [notes]);
  const md: Components = {
    span: ({ node, children, ...rest }) => {
      const props = rest as { className?: string; 'data-key'?: string };
      const note = String(props.className ?? '').includes('en-ref') ? noteByKey.get(props['data-key'] ?? '') : undefined;
      if (note) return <EssayNoteRef note={note} base={base} onOpen={() => {}}>{children}</EssayNoteRef>;
      return <span className={props.className}>{children}</span>;
    },
    a: ({ href = '', children }) => {
      const internal = href.startsWith('/');
      const local = href.startsWith('#');
      const to = local ? entryHref(href.slice(1)) : internal ? withBase(base, href) : href;
      return (
        <a href={to} {...(internal || local ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
          {children}
        </a>
      );
    },
  };
  const Md = ({ text }: { text: string }) => (
    <ReactMarkdown remarkPlugins={plugins} components={md}>
      {text}
    </ReactMarkdown>
  );

  const az = azMode === 'authors' ? authors : terms;
  const SHORT: Record<string, string> = {
    'Hrůza, posvátno a podivné': 'Hrůza',
    'Mýtus, oběť a čas': 'Mýtus',
    'Paměť a nostalgie': 'Paměť',
    'Osoba a identita': 'Identita',
    'Moc a dohled': 'Moc',
    'Z dílny tvůrců': 'Tvůrci',
  };
  const shortArea = (t: string) => SHORT[t] ?? t;

  const usesLabel = (e: SourceEntry) => {
    const parts: string[] = [];
    if (e.trails.length) parts.push(`${e.trails.length} ${tr('journeys')}`);
    for (const p of e.pages) parts.push(p.label);
    return parts.length === 2 ? `${parts[0]} ${tr('and')} ${parts[1]}` : parts.join(', ');
  };

  const Entry = ({ e }: { e: SourceEntry }) => {
    const isOpen = open.has(e.id);
    // na počítači se sbalí jen výklad delší než asi šest řádků
    const isLong = e.body.split(/\s+/).length > LONG_WORDS;
    const usesOpen = uses.has(e.id);
    const first = e.works[0];
    const hasUses = e.trails.length + e.pages.length > 0;
    const thumbs = e.trails.filter((t) => t.image).slice(0, 3);
    return (
      <div className={`notes-row src-row${isOpen ? ' is-open' : ''}${isLong ? ' is-long' : ''}${e.model ? ' is-model' : ''}`} id={e.id}>
        <dt className="notes-row__term src-row__term">
          <span className="src-row__name">{e.name}</span>
          <span className="notes-row__sub">{e.field}</span>
          {first?.title && e.who !== 'Herní vyprávění' ? (
            <span className="src-row__work">
              <em>{first.title.replace(/^„|“$/g, '')}</em>
              {first.year ? <span className="src-row__year">{first.year}</span> : null}
            </span>
          ) : null}
        </dt>
        <dd className="notes-row__body src-row__lead">
          {e.concept ? <p className="src-row__concept">{e.concept[0].toUpperCase() + e.concept.slice(1)}</p> : null}
          {e.works.length ? (
            <>
              <ul className="src-terms" aria-label={tr('terms')}>
                {e.works.flatMap((w) => w.terms).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              {e.works.map((w, i) => (
                <p key={i} className={`src-claim${i ? ' is-more' : ''}`}>
                  {e.works.length > 1 && w.title ? <span className="src-claim__work">{w.title.replace(/^„|“$/g, '')}{w.year ? `, ${w.year}` : ''}</span> : null}
                  {w.claim}
                </p>
              ))}
            </>
          ) : null}
        </dd>
        <dd className="src-row__text">
          <Md text={e.body} />
        </dd>
        <dd className="src-row__toggle">
            <button type="button" className="src-more" aria-expanded={isOpen} onClick={() => toggleEntry(e.id)}>
              <span className="notes-plus" aria-hidden="true" />
              {isOpen ? tr('collapse') : tr('readAll')}
            </button>
        </dd>
        <dd className="src-row__side">
          {hasUses ? (
            <div className={`src-uses${usesOpen ? ' is-open' : ''}`}>
              <span className="src-uses__label">{tr('inAtlas')}</span>
              <button type="button" className="src-uses__head" aria-expanded={usesOpen} onClick={() => setUses((s) => toggle(s, e.id))}>
                {thumbs.length && !usesOpen ? (
                  <span className="src-uses__thumbs" aria-hidden="true">
                    {thumbs.map((t) => (
                      <img key={t.slug} src={t.image} alt="" loading="lazy" decoding="async" />
                    ))}
                  </span>
                ) : null}
                <span className="src-uses__sum">
                  <span className="notes-plus" aria-hidden="true" />
                  {usesLabel(e)}
                </span>
              </button>
              {usesOpen ? (
                <ul className="src-uses__list">
                  {e.trails.map((t) => (
                    <li key={t.slug}>
                      <a className="src-trail" href={withBase(base, `/putovani/${t.slug}/`)}>
                        {t.image ? <img src={t.image} alt="" loading="lazy" decoding="async" /> : <span className="src-trail__blank" aria-hidden="true" />}
                        <span className="src-trail__name">{t.title}</span>
                      </a>
                    </li>
                  ))}
                  {e.pages.map((p) => (
                    <li key={p.href} className="is-page">
                      <a className="src-trail is-page" href={withBase(base, p.href)}>
                        <span className="src-trail__name">{p.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
          {e.caveat ? (
            <div className="src-caveat">
              <span className="src-caveat__label">{tr('caveat')}</span>
              <p>{e.caveat}</p>
            </div>
          ) : null}
        </dd>
      </div>
    );
  };

  /* ---------- obsah: rozcestník a stránky oblastí; na stránce oblasti je vybraná oblast podtržená ---------- */
  const toc = (
    <nav className="notes-toc src-toc" aria-label={uiT(isHub ? 'essay.toc' : 'sources.pagesLabel', locale)}>
      {isHub ? (
        <a href="#uvodem" aria-current={current === 'uvodem' ? 'location' : undefined}>{tr('tocIntro')}</a>
      ) : (
        <a href={hubHref()}>{title}</a>
      )}
      {areas.map((a) => (
        <a key={a.id} href={areaHref(a.id)} aria-current={a.id === pageArea ? 'page' : undefined}>
          {shortArea(a.title)}
        </a>
      ))}
      {isHub ? (
        <a href="#zdroje" aria-current={current === 'zdroje' ? 'location' : undefined}>{tr('tocBiblio')}</a>
      ) : (
        <a href={hubHref('zdroje')}>{tr('tocBiblio')}</a>
      )}
    </nav>
  );

  if (pageAreaData) {
    const a = pageAreaData;
    const step = (j: number, dir: 'prev' | 'next') => {
      const o = areas[j];
      if (!o) return <span className={`src-areanav__${dir} is-empty`} />;
      return (
        <a className={`src-areanav__${dir}`} href={areaHref(o.id)}>
          <span className="src-areanav__label">{tr(dir === 'prev' ? 'prevArea' : 'nextArea')}</span>
          <span className="src-areanav__name">{o.title}</span>
          {o.question ? <span className="src-areanav__q">{o.question}</span> : null}
        </a>
      );
    };
    return (
      <article className="doc notes-page sources-page is-area">
        <header className="doc-head page-band notes-head src-head src-areahead is-night">
          <div className="notes-head__main">
            <p className="doc-kicker">
              <a href={hubHref()}>{title}</a>
            </p>
            <h1 className="doc-title">{a.title}</h1>
            {a.lead ? <p className="doc-lead">{a.lead}</p> : null}
          </div>
          {/* hesla oblasti jako obsah stránky: jméno a pojem */}
          <ol className="src-areahead__list" aria-label={tr('inArea')}>
            {a.entries.map((e) => (
              <li key={e.id}>
                <a href={`#${e.id}`} title={e.concept && !e.model ? e.concept : undefined}>
                  <span className="src-areahead__who">{e.name}</span>
                  {e.concept && !e.model ? <span className="src-areahead__concept">{e.concept}</span> : null}
                </a>
              </li>
            ))}
          </ol>
        </header>

        {toc}

        <section className="notes-section src-section" id={a.id} aria-labelledby={`${a.id}-h`}>
          <h2 className="visually-hidden" id={`${a.id}-h`}>
            {`${a.entries.length} ${tr(a.entries.length === 1 ? 'entries1' : a.entries.length < 5 ? 'entries2' : 'entries5')}`}
          </h2>
          <dl className="notes-list src-list">
            {a.entries.map((e) => (
              <Entry key={e.id} e={e} />
            ))}
          </dl>
        </section>

        <nav className="src-areanav" aria-label={tr('areaNavLabel')}>
          {step(areaK - 1, 'prev')}
          {step(areaK + 1, 'next')}
        </nav>
      </article>
    );
  }

  return (
    <article className="doc notes-page sources-page is-hub">
      <header className="doc-head page-band notes-head src-head is-night">
        <div className="notes-head__main">
          {kicker ? <p className="doc-kicker">{kicker}</p> : null}
          <h1 className="doc-title">{title}</h1>
          <p className="doc-lead">{tr('lead')}</p>
          <p className="src-nums">
            <span><b>{nums.entries}</b>{tr('numEntries')}</span>
            <span><b>{nums.areas}</b>{tr('numAreas')}</span>
            <span><b>{nums.terms}</b>{tr('numTerms')}</span>
            <span><b>{nums.trails}</b>{tr('numTrails')}</span>
          </p>
        </div>
        <div className={`notes-az src-az${azOpen ? ' is-open' : ''}`}>
          <button type="button" className="notes-az__title" aria-expanded={azOpen} onClick={() => setAzOpen((v) => !v)}>
            <span className="notes-plus" aria-hidden="true" />
            {tr('azTitle')}
          </button>
          <div className="notes-az__label src-az__label">
            <span>{tr('azLabel')}</span>
            <span className="src-az__tabs" role="group">
              <button type="button" aria-pressed={azMode === 'authors'} onClick={() => setAzMode('authors')}>{tr('azAuthors')}</button>
              <button type="button" aria-pressed={azMode === 'terms'} onClick={() => setAzMode('terms')}>{tr('azTerms')}</button>
            </span>
          </div>
          <div className={`notes-az__list${azMode === 'terms' ? ' is-terms' : ''}`}>
            {az.map((g) => (
              <p key={g.letter} className="notes-az__group">
                <b>{g.letter}</b>
                {g.items.map((item, k) => (
                  <span key={`${item.label}-${item.id}`}>
                    <a href={entryHref(item.id)}>{item.label}</a>
                    {k < g.items.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
      </header>

      {toc}

      <section className="src-intro" id="uvodem">
        <div className="src-intro__text">
          <Md text={intro} />
        </div>
        <aside className="src-method">
          <h2 className="src-method__title">{tr('method')}</h2>
          <Md text={method} />
        </aside>
      </section>

      <section className="src-areas" id="oblasti" aria-label={tr('areasTitle')}>
        <h2 className="src-areas__title">{tr('areasTitle')}</h2>
        <ul className="src-areas__grid">
          {areas.map((a) => (
            <li key={a.id} className="src-area">
              <a className="src-area__name" href={areaHref(a.id)}>
                <span className="src-area__title">{a.title}</span>
                <span className="src-area__count">{a.entries.length}</span>
              </a>
              <p className="src-area__q">{a.question}</p>
              <p className="src-area__who">
                {a.entries.map((e) => (
                  <a key={e.id} href={entryHref(e.id)}>
                    {e.model ? tr('model') : e.who === 'Drobnější prameny k mýtu' ? tr('minorMyth') : e.who === 'Vizní dokument Planescape' ? 'Planescape' : e.who}
                  </a>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {matrix.rows.length ? (
        <section className="notes-section src-section src-matrix-sec" id="v-putovanich">
          <NightChapter title={tr('matrixTitle')} sub={tr('matrixIntro')} />
          <div className="src-matrix">
            <table>
              <thead>
                <tr className="src-matrix__groups">
                  <td />
                  {matrix.cols.map((c) => (
                    <th key={c.id} colSpan={c.trails.length} scope="colgroup">
                      {c.label}
                    </th>
                  ))}
                  <td />
                </tr>
                <tr>
                  <th className="src-matrix__corner" scope="col"><span className="visually-hidden">{locale === 'cs' ? 'Pramen' : 'Source'}</span></th>
                  {matrix.cols.map((c) =>
                    c.trails.map((t, i) => (
                      <th key={t.slug} className={`src-matrix__trail${i === 0 ? ' is-first' : ''}`} scope="col">
                        <a href={withBase(base, `/putovani/${t.slug}/`)} title={c.label}>
                          <span>{t.title}</span>
                        </a>
                      </th>
                    )),
                  )}
                  <th className="src-matrix__n" scope="col"><span className="visually-hidden">{locale === 'cs' ? 'Počet putování' : 'Number of journeys'}</span></th>
                </tr>
              </thead>
              <tbody>
                {matrix.rows.map((r) => (
                  <tr key={r.id}>
                    <th scope="row">
                      <a href={entryHref(r.id)}>{r.label}</a>
                    </th>
                    {matrix.cols.map((c) =>
                      c.trails.map((t, i) => (
                        <td key={t.slug} className={i === 0 ? 'is-first' : undefined}>
                          {r.slugs.includes(t.slug) ? <span className="src-dot" title={`${r.label} · ${t.title}`} /> : null}
                        </td>
                      )),
                    )}
                    <td className="src-matrix__n">{r.slugs.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <section className="notes-section src-section src-end" id="zdroje">
        <NightChapter title={tr('tocBiblio')} sub={tr('biblioIntro')} />
        <div className={`src-biblio${biblioOpen ? ' is-open' : ''}`}>
          <Md text={biblio} />
        </div>
        {biblioOpen ? null : (
          <button type="button" className="src-biblio__more" onClick={() => setBiblioOpen(true)}>
            <span className="th-journeys__plus" aria-hidden="true" />
            {tr('biblioAll')}
          </button>
        )}
      </section>
    </article>
  );
}
