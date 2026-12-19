import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { exactTagline, matchRanges, searchSite, type SearchEntry } from '../../lib/site-search';
import { loadSiteIndex, type LoadedIndex } from '../../lib/site-search-load';

/**
 * Pole hledání v úvodu titulní strany (2026-12-15, závěrečný rozbor titulní strany).
 * Píše se přímo do něj (majitel 2026-12-15: otevírat panel v hlavičce bylo zvláštní) a pod polem
 * se ukáže nejvýš sedm výsledků z rejstříku lupy; poslední řádek otevře celé hledání v hlavičce
 * i s hledáním v textech kronik a esejí. Dokud je pole prázdné, střídají se v něm plynule nápovědy,
 * každá stejně dlouho.
 */

/** Kolik výsledků se ukáže pod polem. */
const LIMIT = 7;

const pick = (pair: { cs: string; en: string } | undefined, locale: Locale) => (pair ? pair[locale] || pair.cs : '');

function Highlight({ text, query }: { text: string; query: string }) {
  const ranges = query ? matchRanges(text, query) : [];
  if (!ranges.length) return <>{text}</>;
  const chars = [...text];
  const out: ReactNode[] = [];
  let at = 0;
  ranges.forEach(([from, to], i) => {
    if (from > at) out.push(chars.slice(at, from).join(''));
    out.push(<mark key={i}>{chars.slice(from, to).join('')}</mark>);
    at = to;
  });
  if (at < chars.length) out.push(chars.slice(at).join(''));
  return <>{out}</>;
}

type Hit = { entry: SearchEntry; group: string; first: boolean };

/** Části adresy, které o hledaném nic neřeknou (stránka 404 hledá podle zbytku adresy). */
const PATH_NOISE = new Set(['svety', 'worlds', 'kronika', 'faktografie', 'anatomie-vypraveni', 'temata', 'putovani', 'archetypy', 'chapters', 'navrh', 'en', 'index.html']);

/** Slovo z adresy, kterou web nezná (/svety/zaklinacc/ → „zaklinacc“), nebo prázdný řetězec. */
function wordFromPath(base: string): string {
  const b = base.replace(/\/$/, '');
  let path = window.location.pathname;
  if (b && path.startsWith(b)) path = path.slice(b.length);
  const parts = path.split('/').filter((x) => x && !PATH_NOISE.has(x.toLowerCase()));
  let word = parts.at(-1) ?? '';
  try {
    word = decodeURIComponent(word);
  } catch {
    return '';
  }
  word = word.replace(/\.html?$/i, '').replace(/[-_+.]+/g, ' ').trim();
  return word.length >= 3 && word.length <= 60 ? word : '';
}

export default function HeroFind({
  locale,
  examples,
  base,
  seedFromPath = false,
}: {
  locale: Locale;
  examples: string[];
  base: string;
  /** Stránka 404: předvyplní pole slovem z neznámé adresy a rovnou ukáže, co se k němu našlo. */
  seedFromPath?: boolean;
}) {
  const [value, setValue] = useState('');
  const [data, setData] = useState<LoadedIndex | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(true);
  const [hintAt, setHintAt] = useState(0);
  const boxRef = useRef<HTMLFormElement>(null);

  const label = uiT('home2.findLabel', locale);
  const hints = useMemo(
    () => [label, ...examples.map((q) => uiT('home2.findExample', locale).replace('{q}', q))],
    [label, examples, locale],
  );

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    setStill(reduce.matches || examples.length === 0);
  }, [examples.length]);

  useEffect(() => {
    if (!seedFromPath) return;
    const word = wordFromPath(base);
    if (!word) return;
    loadSiteIndex(base)
      .then((loaded) => {
        setData(loaded);
        // předvyplní se jen slovo, ke kterému rejstřík něco najde; náhodná adresa nechá pole prázdné
        if (!searchSite(loaded.index, word).some((g) => g.items.length > 0)) return;
        setValue(word);
        setOpen(true);
      })
      .catch(() => undefined);
  }, [seedFromPath, base]);

  const prefetch = () => {
    if (data) return;
    loadSiteIndex(base)
      .then(setData)
      .catch(() => undefined);
  };

  const q = value.trim();
  const hits = useMemo<Hit[]>(() => {
    if (!data || !q) return [];
    const out: Hit[] = [];
    for (const g of searchSite(data.index, q)) {
      g.items.forEach((entry, i) => {
        if (out.length < LIMIT) out.push({ entry, group: g.kind, first: i === 0 });
      });
    }
    return out;
  }, [data, q]);

  useEffect(() => setActive(0), [q]);

  // klik mimo pole a výsledky je schová
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e: PointerEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  /** Celé hledání v hlavičce (s texty kronik a esejí). */
  const openFull = () => {
    window.dispatchEvent(new CustomEvent('hbw:search', { detail: { q: value } }));
    setOpen(false);
  };

  const rows = hits.length + (q ? 1 : 0);
  const go = (i: number) => {
    if (i < hits.length) window.location.href = withBase(base, hits[i].entry.href);
    else if (q) openFull();
  };

  const showList = open && q !== '' && data !== null;

  return (
    <form
      ref={boxRef}
      className={`hp-find${showList ? ' is-open' : ''}`}
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (q) go(active);
      }}
    >
      <svg className="hp-find__glass" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="8.5" cy="8.5" r="5.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12.7 12.7 L17.4 17.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span className="hp-find__wrap">
        <input
          className="hp-find__input"
          type="search"
          aria-label={label}
          aria-expanded={showList}
          aria-controls="hp-find-list"
          aria-activedescendant={showList && rows ? `hp-find-${active}` : undefined}
          role="combobox"
          aria-autocomplete="list"
          value={value}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          onPointerEnter={prefetch}
          onFocus={() => {
            prefetch();
            setOpen(true);
          }}
          onChange={(e) => {
            setValue(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              if (value) setValue('');
              else (e.target as HTMLInputElement).blur();
            } else if (e.key === 'ArrowDown' && rows) {
              e.preventDefault();
              setOpen(true);
              setActive((i) => Math.min(rows - 1, i + 1));
            } else if (e.key === 'ArrowUp' && rows) {
              e.preventDefault();
              setActive((i) => Math.max(0, i - 1));
            }
          }}
        />
        {value === '' ? (
          // nápovědy se střídají prolnutím, každá stejně dlouho (jedna obrátka animace = jedna nápověda)
          <span
            key={still ? 'still' : hintAt}
            className={`hp-find__hint${still ? '' : ' is-cycling'}`}
            aria-hidden="true"
            onAnimationIteration={() => setHintAt((i) => (i + 1) % hints.length)}
          >
            {still ? label : hints[hintAt]}
          </span>
        ) : null}
      </span>

      {showList ? (
        <div className="hp-find__list is-night" id="hp-find-list" role="listbox">
          {hits.length === 0 ? <p className="hp-find__none">{uiT('home2.findNone', locale)}</p> : null}
          {hits.map((hit, i) => {
            const e = hit.entry;
            const hue = e.hue ? ({ '--hue-l': e.hue.light, '--hue-d': e.hue.dark } as CSSProperties) : undefined;
            const sub = exactTagline(e, q, locale) ?? (e.kind === 'world' || e.kind === 'chapter' || e.kind === 'term' ? pick(e.sub, locale) : '');
            return (
              <div key={`${e.kind}:${e.id}`} className="hp-find__row">
                {hit.first ? <p className="hp-find__group">{uiT(`siteSearch.groups.${hit.group}`, locale)}</p> : null}
                <a
                  id={`hp-find-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={`hp-find__item${i === active ? ' is-active' : ''}`}
                  href={withBase(base, e.href)}
                  style={hue}
                  onMouseMove={() => i !== active && setActive(i)}
                >
                  {hue ? <i className="hp-find__dot" aria-hidden="true" /> : null}
                  <span className="hp-find__title">
                    <Highlight text={pick(e.title, locale)} query={q} />
                  </span>
                  {sub ? <span className="hp-find__sub">{sub}</span> : null}
                </a>
              </div>
            );
          })}
          <button
            type="button"
            id={`hp-find-${hits.length}`}
            role="option"
            aria-selected={active === hits.length}
            className={`hp-find__all${active === hits.length ? ' is-active' : ''}`}
            onMouseMove={() => active !== hits.length && setActive(hits.length)}
            onClick={openFull}
          >
            {uiT('home2.findAll', locale).replace('{q}', q)}
          </button>
        </div>
      ) : null}
    </form>
  );
}
