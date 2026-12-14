/**
 * Teoretické zázemí jako rejstřík pramenů (2026-12-14, rozbor „Teoretické zázemí — rozbor a návrhy“, odpovědi majitele:
 * zkusit rejstřík, V atlasu na rozklik, telefon co nejkratší). Jazyk stránky sdílí s Vysvětlivkami (`notes.css`):
 * hlavička s rejstříkem A–Z, lepivý obsah, oblast jako kapitola, heslo na liště. Vlastní styly `sources.css`.
 */
import { useEffect, useMemo, useState, type JSX } from 'react';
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
};

/** Výklad delší než tolik slov je na počítači sbalený na začátek (asi šest řádků). */
const LONG_WORDS = 110;

export default function SourcesPage({ base, title, kicker, areas, intro, method, biblio, authors, terms, nums, matrix, notes }: Props) {
  const locale = useLocale();
  const tr = (k: string) => uiT(`sources.${k}`, locale);
  const [azMode, setAzMode] = useState<'authors' | 'terms'>('authors');
  const [azOpen, setAzOpen] = useState(false);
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
      const id = decodeURIComponent(location.hash.slice(1));
      if (id) setOpen((cur) => (isPhone() ? new Set([id]) : new Set(cur).add(id)));
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // obsah: zvýrazní oblast, kterou čteš
  const tocIds = useMemo(() => ['uvodem', ...areas.map((a) => a.id), 'v-putovanich', 'zdroje'], [areas]);
  useEffect(() => {
    let frame = 0;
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
      return (
        <a href={internal ? withBase(base, href) : href} {...(internal || local ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>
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

  return (
    <article className="doc notes-page sources-page">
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
                    <a href={`#${item.id}`}>{item.label}</a>
                    {k < g.items.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
      </header>

      <nav className="notes-toc" aria-label={uiT('essay.toc', locale)}>
        <a href="#uvodem" aria-current={current === 'uvodem' ? 'location' : undefined}>{tr('tocIntro')}</a>
        {areas.map((a) => (
          <a key={a.id} href={`#${a.id}`} aria-current={current === a.id ? 'location' : undefined}>
            {shortArea(a.title)}
          </a>
        ))}
        <a href="#zdroje" aria-current={current === 'zdroje' ? 'location' : undefined}>{tr('tocBiblio')}</a>
      </nav>

      <section className="src-intro" id="uvodem">
        <div className="src-intro__text">
          <Md text={intro} />
        </div>
        <aside className="src-method">
          <h2 className="src-method__title">{tr('method')}</h2>
          <Md text={method} />
        </aside>
      </section>

      <section className="src-areas" aria-label={tr('areasTitle')}>
        <h2 className="src-areas__title">{tr('areasTitle')}</h2>
        <ul className="src-areas__grid">
          {areas.map((a) => (
            <li key={a.id} className="src-area">
              <a className="src-area__name" href={`#${a.id}`}>
                <span className="src-area__mark" aria-hidden="true">
                  <AreaMark id={a.id} />
                </span>
                <span className="src-area__title">{a.title}</span>
                <span className="src-area__count">{a.entries.length}</span>
              </a>
              <p className="src-area__q">{a.question}</p>
              <p className="src-area__who">
                {a.entries.map((e) => (
                  <a key={e.id} href={`#${e.id}`}>
                    {e.model ? tr('model') : e.who === 'Drobnější prameny k mýtu' ? tr('minorMyth') : e.who === 'Vizní dokument Planescape' ? 'Planescape' : e.who}
                  </a>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {areas.map((a) => (
        <section key={a.id} className="notes-section src-section" id={a.id}>
          <header className="notes-band src-chapter is-night">
            <div className="notes-band__text">
              <h2 className="notes-band__title">{a.title}</h2>
              <p className="notes-band__intro">{a.lead}</p>
            </div>
            <div className="notes-band__mark src-band__mark">
              <AreaMark id={a.id} />
              <span className="src-band__count">{a.entries.length} {tr(a.entries.length === 1 ? 'entries1' : a.entries.length < 5 ? 'entries2' : 'entries5')}</span>
            </div>
          </header>
          <dl className="notes-list src-list">
            {a.entries.map((e) => (
              <Entry key={e.id} e={e} />
            ))}
          </dl>
        </section>
      ))}

      {matrix.rows.length ? (
        <section className="notes-section src-section src-matrix-sec" id="v-putovanich">
          <header className="notes-band is-night">
            <div className="notes-band__text">
              <h2 className="notes-band__title">{tr('matrixTitle')}</h2>
              <p className="notes-band__intro">{tr('matrixIntro')}</p>
            </div>
          </header>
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
                      <a href={`#${r.id}`}>{r.label}</a>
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
        <header className="notes-band is-night">
          <div className="notes-band__text">
            <h2 className="notes-band__title">{tr('tocBiblio')}</h2>
            <p className="notes-band__intro">{tr('biblioIntro')}</p>
          </div>
        </header>
        <div className="src-biblio">
          <Md text={biblio} />
        </div>
      </section>
    </article>
  );
}

/** Znak oblasti tuší (2026-12-14): tvar, ne barva; zlato nese jeden prvek. */
function AreaMark({ id }: { id: string }) {
  const ink = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const gold = { fill: 'none', stroke: 'var(--color-gold-ink)', strokeWidth: 1.8, strokeLinecap: 'round' as const };
  let art: JSX.Element;
  switch (id) {
    case 'fikcni-svety': // svět a možný svět
      art = (<><circle cx="48" cy="36" r="22" {...ink} /><circle cx="72" cy="36" r="22" {...ink} strokeDasharray="3 4" /><path d="M60 18v36" {...gold} /></>);
      break;
    case 'fantastika': // práh, kterým vstupuje zázrak
      art = (<><path d="M38 62V32a22 22 0 0 1 44 0v30" {...ink} /><path d="M28 62h64" {...ink} /><path d="M60 26l2.6 6.4 6.4 2.6-6.4 2.6L60 44l-2.6-6.4-6.4-2.6 6.4-2.6z" fill="var(--color-gold-ink)" /></>);
      break;
    case 'herni-studia': // kruhy od slova k hráči
      art = (<>{[10, 18, 26, 34].map((r) => <path key={r} d={`M${60 - r} 60a${r} ${r} 0 0 1 ${2 * r} 0`} {...ink} />)}<path d="M18 60a42 42 0 0 1 84 0" {...gold} /><path d="M14 60h92" {...ink} /></>);
      break;
    case 'hruza-posvatno-a-podivne': // oko, které se dívá zpět
      art = (<><path d="M24 36c10-14 26-20 36-20s26 6 36 20c-10 14-26 20-36 20s-26-6-36-20z" {...ink} /><circle cx="60" cy="36" r="9" {...ink} /><circle cx="60" cy="36" r="3.4" fill="var(--color-gold-ink)" /></>);
      break;
    case 'mytus-obet-a-cas': // věčný návrat
      art = (<><path d="M84 36a24 24 0 1 1-8.2-18" {...ink} /><path d="M76 10l1.2 8.6-8.4 1.4" {...ink} /><circle cx="60" cy="36" r="4" fill="var(--color-gold-ink)" /></>);
      break;
    case 'pamet-a-nostalgie': // vrstvy paměti
      art = (<>{[22, 32, 42, 52].map((y, i) => <path key={y} d={`M${28 + i * 6} ${y}h${64 - i * 12}`} {...ink} />)}<path d="M54 60h12" {...gold} /></>);
      break;
    case 'osoba-a-identita': // kopie: dvě stejné postavy
      art = (<><circle cx="46" cy="24" r="7" {...ink} /><path d="M34 58c0-12 5-20 12-20s12 8 12 20" {...ink} /><circle cx="74" cy="24" r="7" {...ink} strokeDasharray="3 3" /><path d="M62 58c0-12 5-20 12-20s12 8 12 20" {...ink} strokeDasharray="3 3" /><path d="M60 14v48" {...gold} /></>);
      break;
    case 'moc-a-dohled': // panoptikon: věž uprostřed kruhu cel
      art = (<><circle cx="60" cy="36" r="26" {...ink} />{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${60 + Math.cos(a) * 18} ${36 + Math.sin(a) * 18}L${60 + Math.cos(a) * 26} ${36 + Math.sin(a) * 26}`} {...ink} />; })}<circle cx="60" cy="36" r="6" fill="var(--color-gold-ink)" /></>);
      break;
    default: // z dílny tvůrců: brk
      art = (<><path d="M40 62c8-12 22-30 44-46-4 18-18 34-36 40" {...ink} /><path d="M40 62l10-14" {...ink} /><path d="M30 64h22" {...gold} /></>);
  }
  return (
    <svg className="src-mark" viewBox="0 0 120 72" aria-hidden="true" focusable="false">
      {art}
    </svg>
  );
}
