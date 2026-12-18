import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { matchesQuery, normText, type AppendixSection, type IndexEntry, type IndexKind, type IndexTableData } from '../../lib/appendix-index';
import { zPrep } from '../../lib/cz-prep';
import { safeHash } from '../../lib/safe-hash';

/* ---------- hledání v rejstříku: dotaz a počty shod pro oddíly ---------- */

export type AppendixQuery = {
  q: string;
  /** počet shod v oddílu (podle kotvy oddílu); bez dotazu prázdné */
  hits: Map<string, number>;
  /** hesla s první zmínkou v kronice a otevření kroniky na ní (odkaz „V kronice“, dávka J) */
  mentions?: Set<string>;
  /** adresa první zmínky v kronice (od dávky 4 vlastní stránka) */
  mentionHref?: (entryId: string) => string;
};

export const AppendixContext = createContext<AppendixQuery>({ q: '', hits: new Map() });

/** „V kronice“: z hesla zpět na první zmínku v příběhu (opak marginálií). */
function MentionLink({ id }: { id: string }) {
  const { mentions, mentionHref } = useAppendixQuery();
  const locale = useLocale();
  if (!mentions?.has(id) || !mentionHref) return null;
  return (
    <a className="ix-mention" title={uiT('world.inChronicleHint', locale)} href={mentionHref(id)}>
      {uiT('world.inChronicle', locale)}
    </a>
  );
}
export const useAppendixQuery = () => useContext(AppendixContext);

/** České tvary: 1 heslo, 2–4 hesla, 5 hesel. */
export function entriesWord(n: number, locale: 'cs' | 'en'): string {
  if (locale === 'en') return n === 1 ? 'entry' : 'entries';
  return n === 1 ? 'heslo' : n >= 2 && n <= 4 ? 'hesla' : 'hesel';
}

/* ---------- znaky oddílů (tuš, jako kresby oddílů na Srovnání) ---------- */

export function KindGlyph({ kind }: { kind: IndexKind }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg className="ix-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {kind === 'timeline' ? (
        <g {...common}>
          <path d="M12 4v16" strokeWidth={2.4} />
          <path d="M7.5 8h9M8.5 12.5h7M7.5 17h9" />
          <circle cx="12" cy="3.2" r="1.6" />
        </g>
      ) : kind === 'people' ? (
        <g {...common}>
          <circle cx="12" cy="8" r="3.6" />
          <path d="M4.8 20.2c1.1-4.1 3.9-6.3 7.2-6.3s6.1 2.2 7.2 6.3" />
        </g>
      ) : kind === 'places' ? (
        <g {...common}>
          <path d="M4.5 15.2c.6-3.3 2.6-5.4 5.3-5.6 1.6-.1 2.3-1.9 4.3-2.1 2.6-.2 4.8 1.9 4.8 4.4 0 1.9-1.2 3.3-3 3.3z" />
          <path d="M3 19.3c1.6-1.1 3.4-1.1 5 0s3.4 1.1 5 0 3.4-1.1 5 0 2.4.8 3 .4" />
        </g>
      ) : kind === 'terms' ? (
        <g {...common}>
          <path d="M12 6.3c-2.2-1.6-5.2-2-8-1.5v13.3c2.8-.5 5.8-.1 8 1.5 2.2-1.6 5.2-2 8-1.5V4.8c-2.8-.5-5.8-.1-8 1.5z" />
          <path d="M12 6.3v13.3" />
        </g>
      ) : kind === 'works' ? (
        <g {...common}>
          <path d="M4 5h3.6v15H4zM9.2 7.5h3.6V20H9.2z" />
          <path d="M14.6 7.9l3.5-.9 3.2 12.2-3.5.9z" />
          <path d="M4 8.5h3.6M9.2 10.5h3.6" />
        </g>
      ) : kind === 'factions' ? (
        <g {...common}>
          <path d="M6 3v18" strokeWidth={1.8} />
          <path d="M6 4.5h11.5l-3 3.8 3 3.8H6" />
        </g>
      ) : (
        <g {...common}>
          <path d="M12 4l7 8-7 8-7-8z" />
        </g>
      )}
    </svg>
  );
}

/* ---------- lišta rejstříku: oddíly a hledání ---------- */

type BarProps = {
  sections: AppendixSection[];
  counts: Map<string, number>;
  q: string;
  onQuery: (q: string) => void;
  total: number;
  found: number;
};

export function IndexBar({ sections, counts, q, onQuery, total, found }: BarProps) {
  const locale = useLocale();
  const [active, setActive] = useState('');
  const [more, setMore] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navRef = useRef<HTMLElement>(null);
  // přechod mezi nalezenými hesly (2026-12-06, majitel): šipky ↑ ↓ vedle pole, Enter a Shift+Enter
  const [hit, setHit] = useState(-1);
  useEffect(() => {
    setHit(-1);
    document.querySelectorAll('.is-current-hit').forEach((el) => el.classList.remove('is-current-hit'));
  }, [q]);
  const hits = () =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '.ix-section:not(.is-hidden) .ix-entry:not(.is-hidden), .ix-section:not(.is-hidden) .ix-work:not(.is-hidden), .ix-section:not(.is-hidden) .tl__row:not(.is-dim)',
      ),
    ].filter((el) => el.offsetParent !== null);
  const step = (dir: 1 | -1) => {
    const list = hits();
    if (!list.length) return;
    const next = hit < 0 ? (dir === 1 ? 0 : list.length - 1) : (hit + dir + list.length) % list.length;
    document.querySelectorAll('.is-current-hit').forEach((el) => el.classList.remove('is-current-hit'));
    const el = list[next];
    el.classList.add('is-current-hit');
    el.scrollIntoView({ behavior: 'auto', block: 'center' });
    setHit(next);
  };

  // řádek oddílů, který se nevejde, se na konci ztrácí (jen když opravdu pokračuje)
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const check = () => setMore(nav.scrollWidth - nav.scrollLeft - nav.clientWidth > 4);
    check();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null;
    ro?.observe(nav);
    nav.addEventListener('scroll', check, { passive: true });
    return () => {
      ro?.disconnect();
      nav.removeEventListener('scroll', check);
    };
  }, [sections]);

  // oddíl, který právě čteš: poslední, jehož nadpis je nad čarou pod lištou
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--wp-bar-h')) || 0;
      const line = bar + window.innerHeight * 0.3;
      let current = '';
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.offsetParent !== null && el.getBoundingClientRect().top <= line) current = s.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [sections, q]);

  // skok na oddíl: na hlavu oddílu (tónovaný blok se znakem), ne na nadpis pod ní
  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    (el.closest('.ix-section') ?? el).scrollIntoView({ behavior: 'auto', block: 'start' });
  };

  return (
    <div className={`ix-bar${q ? ' is-searching' : ''}`}>
      <nav ref={navRef} className={`ix-bar__nav${more ? ' is-more' : ''}`} aria-label={uiT('world.ixNav', locale)}>
        <ul>
          {sections.map((s) => {
            const n = counts.get(s.id);
            const off = q && !(n && n > 0);
            return (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className={`${active === s.id ? 'is-active' : ''}${off ? ' is-off' : ''}`}
                  aria-current={active === s.id ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    go(s.id);
                  }}
                >
                  <KindGlyph kind={s.kind} />
                  <span>{s.label}</span>
                  {n !== undefined && (q || s.kind !== 'timeline') ? <span className="ix-bar__n">{n}</span> : null}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="ix-bar__search" role="search">
        <svg className="ix-bar__lens" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M15 15l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          value={q}
          placeholder={uiT('world.ixSearch', locale)}
          aria-label={uiT('world.ixSearch', locale)}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && q) {
              e.preventDefault();
              onQuery('');
            } else if (q && (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
              e.preventDefault();
              step(e.key === 'ArrowUp' || (e.key === 'Enter' && e.shiftKey) ? -1 : 1);
            }
          }}
        />
        {q ? (
          <span className="ix-bar__found" aria-live="polite">
            {hit >= 0 && found ? `${Math.min(hit + 1, found)} / ${found}` : `${found} ${zPrep(total, locale)} ${total} ${entriesWord(total, locale)}`}
          </span>
        ) : null}
        {q && found ? (
          <span className="ix-bar__steps">
            <button type="button" className="ix-bar__step" aria-label={uiT('world.ixPrev', locale)} onClick={() => step(-1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 10l4.5-4.5 4.5 4.5" /></svg>
            </button>
            <button type="button" className="ix-bar__step" aria-label={uiT('world.ixNext', locale)} onClick={() => step(1)}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6l4.5 4.5 4.5-4.5" /></svg>
            </button>
          </span>
        ) : null}
        {q ? (
          <button
            type="button"
            className="ix-bar__clear"
            aria-label={uiT('world.ixClear', locale)}
            onClick={() => {
              onQuery('');
              inputRef.current?.focus();
            }}
          >
            ×
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- oddíl: znak, štítek a počet nad nadpisem kroniky; při hledání bez shod se schová ---------- */

export function SectionWrap({ section, count, children }: { section: AppendixSection; count?: number; children: ReactNode }) {
  const locale = useLocale();
  const { q, hits } = useAppendixQuery();
  const hidden = Boolean(q) && !(hits.get(section.id) ?? 0);
  return (
    <section className={`ix-section is-${section.kind}${hidden ? ' is-hidden' : ''}`} data-kind={section.kind}>
      <p className="ix-kicker" aria-hidden="true">
        <KindGlyph kind={section.kind} />
        {section.label !== section.heading ? <span>{section.label}</span> : null}
        {count !== undefined ? (
          <span className="ix-kicker__n">
            {count} {entriesWord(count, locale)}
          </span>
        ) : null}
      </p>
      {children}
    </section>
  );
}

/* ---------- hesla ---------- */

function Inline({ text }: { text: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ p: ({ children }) => <>{children}</> }}>
      {text}
    </ReactMarkdown>
  );
}

/** Heslo se zvýrazněnou shodou (heslo je krátký text, markdown se z něj vynechá). */
function Term({ text, q }: { text: string; q: string }) {
  if (!q) return <Inline text={text} />;
  const plain = text.replace(/\*\*|__|\*|_/g, '');
  const words = normText(q).split(' ').filter(Boolean);
  const norm = normText(plain);
  // normText zachová délku znaků (diakritika je jen odebraná značka), takže pozice sedí
  if (norm.length !== plain.length) return <>{plain}</>;
  const marks: Array<[number, number]> = [];
  for (const w of words) {
    let from = 0;
    for (;;) {
      const at = norm.indexOf(w, from);
      if (at < 0) break;
      marks.push([at, at + w.length]);
      from = at + w.length;
    }
  }
  if (!marks.length) return <>{plain}</>;
  marks.sort((a, b) => a[0] - b[0]);
  const out: ReactNode[] = [];
  let at = 0;
  marks.forEach(([s, e], i) => {
    if (s < at) return;
    if (s > at) out.push(plain.slice(at, s));
    out.push(<mark key={i}>{plain.slice(s, e)}</mark>);
    at = e;
  });
  out.push(plain.slice(at));
  return <>{out}</>;
}

function EntryBody({ entry }: { entry: IndexEntry }) {
  return (
    <>
      {entry.meta.length ? (
        <p className="ix-meta">
          {entry.meta.map((m, i) => (
            <span key={i} className="ix-meta__item">
              <span className="ix-label">{m.label}</span> <Inline text={m.value} />
            </span>
          ))}
        </p>
      ) : null}
      {entry.body.map((b, i) => (
        <p key={i} className={`ix-body${b.label ? ' is-labelled' : ''}`}>
          {b.label ? <span className="ix-label">{b.label}</span> : null}
          {b.label ? ' ' : null}
          <Inline text={b.value} />
        </p>
      ))}
    </>
  );
}

/**
 * Tabulka Faktografie jako rejstřík (dávka C, bod 19): hesla ve dvou sloupcích s linkami mezi nimi,
 * heslo Fraunces, výklad Source Serif; díla jako řada s rokem vydání vlevo. Každé heslo má kotvu
 * (`heslo-…`), na kterou mohou vést odkazy z karty světa a z kroniky.
 */
/** Na telefonu napoprvé dvanáct hesel oddílu (jen u oddílů nad šestnáct hesel) (2026-12-16, rozbor jednotnosti F); hledání a odkaz na heslo oddíl rozbalí. */
const PHONE_FIRST = 12;

export function IndexTable({ data }: { data: IndexTableData }) {
  const { q } = useAppendixQuery();
  const locale = useLocale();
  const shown = q ? data.entries.filter((e) => matchesQuery(e.search, q)) : data.entries;
  const listRef = useRef<HTMLElement | null>(null);
  const [all, setAll] = useState(() => {
    if (typeof window === 'undefined') return false;
    const id = safeHash(window.location.hash);
    const at = id ? data.entries.findIndex((e) => e.id === id) : -1;
    return at >= PHONE_FIRST;
  });
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const open = () => setAll(true);
    el.addEventListener('hbw:ix-open', open);
    return () => el.removeEventListener('hbw:ix-open', open);
  }, []);
  const clipped = !all && !q && data.entries.length > PHONE_FIRST + 4;
  const more = clipped ? (
    <button type="button" className="ix-more" onClick={() => setAll(true)}>
      {locale === 'cs' ? `Ukázat všech ${data.entries.length} ${entriesWord(data.entries.length, locale)}` : `Show all ${data.entries.length} entries`}
    </button>
  ) : null;
  if (data.layout === 'works') {
    return (
      <>
      <ol ref={(n) => { listRef.current = n; }} className={`ix-works${clipped ? ' is-clipped' : ''}`}>
        {data.entries.map((e) => (
          <li key={e.id} id={e.id} className={`ix-work${shown.includes(e) ? '' : ' is-hidden'}`}>
            <span className={`ix-work__year${/^\d{4}$/.test(e.year ?? '') ? '' : ' is-loose'}`}>{e.year}</span>
            <div className="ix-work__main">
              <p className="ix-term">
                <Term text={e.term} q={q} />
                <MentionLink id={e.id} />
              </p>
              <EntryBody entry={e} />
            </div>
          </li>
        ))}
      </ol>
      {more}
      </>
    );
  }
  return (
    <>
    <ul ref={(n) => { listRef.current = n; }} className={`ix-list${data.entries.length < 4 ? ' is-short' : ''}${clipped ? ' is-clipped' : ''}`}>
      {data.entries.map((e) => (
        <li key={e.id} id={e.id} className={`ix-entry${shown.includes(e) ? '' : ' is-hidden'}`}>
          <p className="ix-term">
            {e.num ? <span className="ix-num">{e.num}</span> : null}
            <Term text={e.term} q={q} />
            <MentionLink id={e.id} />
          </p>
          <EntryBody entry={e} />
        </li>
      ))}
    </ul>
    {more}
    </>
  );
}
