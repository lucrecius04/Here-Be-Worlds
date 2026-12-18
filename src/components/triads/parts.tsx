import { Children, createContext, useContext, useEffect, useRef, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { t, uiT, worldCountLabel, type Locale } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { joinList } from '../../lib/list-join';
import {
  DILEMMA_TYPES,
  MYSTERY_KINDS,
  SIN_TYPES,
  type TriadPart,
  type TriadType,
} from '../../lib/triad-types';
import { CREATURE_NAMES, CreatureGlyph } from '../seachart/glyphs';
import { PartArt } from './glyphs';
import { typeInsights, zPrep, type Insight } from './insight';
import type { TrailImage } from '../../lib/trail-images';
import type { GalleryLegend, TriadChapter, TriadWorld, TypeFacts } from './shared';
import { safeHash } from '../../lib/safe-hash';

/* ---------- společný kontext galerie ---------- */
export type GalleryCtx = {
  base: string;
  worlds: TriadWorld[];
  chapters: TriadChapter[];
  legends: GalleryLegend[];
  facts: Record<string, TypeFacts>;
  /** ilustrace typů (triad-images.ts), jen typy, které obrázek mají */
  images: Record<string, TrailImage>;
  /** otevře list triády světa */
  openWorld: (id: string) => void;
  /** otevře typ (na telefonu rozbalí jeho záznamy) */
  openType: (id: string) => void;
};
export const Gallery = createContext<GalleryCtx | null>(null);
export const useGallery = () => {
  const ctx = useContext(Gallery);
  if (!ctx) throw new Error('Galerie triád: chybí kontext');
  return ctx;
};

export const TYPES: Record<TriadPart, TriadType[]> = { sin: SIN_TYPES, dilemma: DILEMMA_TYPES, mystery: MYSTERY_KINDS };
export const PART_LABEL: Record<TriadPart, string> = { sin: 'card.originalSin', dilemma: 'card.centralDilemma', mystery: 'card.ultimateMystery' };
export const typeOf = (part: TriadPart, id: string | undefined) => (id ? TYPES[part].find((x) => x.id === id) : undefined);
/** kotva typu v galerii (tajemství mají vlastní předponu, aby se nepletla s kotvami světů) */
export const typeAnchor = (part: TriadPart, id: string) => (part === 'mystery' ? `druh-${id}` : id);

/** text v překladu s místy pro prvky: „Nejčastěji vede {sin} k dilematu {dilemma}“ */
export function fill(template: string, parts: Record<string, ReactNode>): ReactNode[] {
  return template.split(/(\{\w+\})/).map((piece, i) => {
    const m = /^\{(\w+)\}$/.exec(piece);
    return m && m[1] in parts ? <span key={i}>{parts[m[1]]}</span> : piece;
  });
}

/** odkaz na svět, který otevře list jeho triády (adresa ?svet= se dá sdílet) */
export function WorldLink({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  const { openWorld } = useGallery();
  return (
    <a
      className={className}
      href={`?svet=${id}`}
      onClick={(e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        openWorld(id);
      }}
    >
      {children}
    </a>
  );
}

/** odkaz na typ v galerii */
export function TypeLink({ part, id }: { part: TriadPart; id: string }) {
  const locale = useLocale();
  const { openType } = useGallery();
  const type = typeOf(part, id);
  if (!type) return null;
  const anchor = typeAnchor(part, id);
  return (
    <a className="tg-typelink" href={`#${anchor}`} onClick={() => openType(anchor)}>
      {t(type.label, locale)}
    </a>
  );
}

/* ---------- obraz triády v hlavičce: tři vrcholy, vina vede k otázce a otázka k mezeře ---------- */
export function TriadFigure({ targets }: { targets: Record<TriadPart, string> }) {
  const locale = useLocale();
  const P = { sin: [34, 128], dilemma: [206, 128], mystery: [120, 24] } as const;
  const label = (part: TriadPart, note: string) => (
    <a className={`tg-fig__label tg-fig__label--${part}`} href={`#${targets[part]}`}>
      <span className="tg-fig__name">{uiT(PART_LABEL[part], locale)}</span>
      <span className="tg-fig__note">{uiT(note, locale)}</span>
    </a>
  );
  return (
    <figure className="tg-fig" aria-hidden="false">
      <svg className="tg-fig__svg" viewBox="0 0 240 152" aria-hidden="true">
        <path className="tg-fig__edge" d={`M${P.sin.join(' ')}L${P.dilemma.join(' ')}L${P.mystery.join(' ')}Z`} />
        {(Object.keys(P) as TriadPart[]).map((part) => (
          <g key={part} className="tg-fig__vertex" transform={`translate(${P[part][0]} ${P[part][1]})`}>
            <circle r="15" />
            <TypeGlyphCenter part={part} />
          </g>
        ))}
      </svg>
      {label('sin', 'triads.figureSin')}
      {label('dilemma', 'triads.figureDilemma')}
      {label('mystery', 'triads.figureMystery')}
    </figure>
  );
}

/* uvnitř vrcholu znak části: zlom, rozcestí, klíčová dírka (jiné než znaky typů) */
function TypeGlyphCenter({ part }: { part: TriadPart }) {
  return (
    <g transform="translate(-10 -10) scale(0.625)" className="tg-fig__glyph">
      <PartArt part={part} />
    </g>
  );
}

/* ---------- věty z dat pod typem ---------- */
function insightText(ins: Insight, locale: Locale, chapters: TriadChapter[], part: TriadPart): ReactNode {
  if (ins.kind === 'home') {
    const ch = chapters.find((c) => c.id === ins.chapter);
    return fill(uiT('triads.insightHome', locale), {
      arch: ch ? t(ch.title, locale) : ins.chapter,
      c: String(ins.c),
      z: locale === 'cs' ? zPrep(ins.n) : 'of',
      n: String(ins.n),
    });
  }
  if (ins.kind === 'spread' && ins.k >= ins.total) return uiT('triads.insightAll', locale);
  if (ins.kind === 'spread')
    return fill(uiT('triads.insightSpread', locale), { k: String(ins.k), z: locale === 'cs' ? zPrep(ins.total) : 'of', total: String(ins.total) });
  const nums = { c: String(ins.c), z: locale === 'cs' ? zPrep(ins.n) : 'of', n: String(ins.n) };
  if (ins.kind === 'holder')
    return fill(uiT(ins.type === 'zamceno-tvurci' ? 'triads.insightLocked' : 'triads.insightWaiting', locale), nums);
  const key = ins.kind === 'leadsTo' ? 'triads.insightLeadsTo' : 'triads.insightOpenedBy';
  return fill(uiT(key, locale), { x: <TypeLink part={part === 'sin' ? 'dilemma' : 'sin'} id={ins.type} />, ...nums });
}

/* ---------- ilustrace typu (triad-images.ts): viněta tuší, ve světlém motivu multiply přes tón desky,
   v tmavém maska podle tuše jako obrázky putování a světů ---------- */
export function TypeIllustration({ image, className }: { image: TrailImage; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      <img
        src={image.src}
        alt=""
        loading="lazy"
        decoding="async"
        className={image.ink ? 'has-ink' : undefined}
        style={
          {
            '--pv-mask': `url("${image.mask}")`,
            ...(image.ink
              ? { '--pv-mask-ink': `url("${image.ink}")`, '--pv-mask-ink-light': `url("${image.inkLight ?? image.ink}")` }
              : {}),
          } as CSSProperties
        }
      />
    </span>
  );
}

/** Tónová křivka (jako Putování dne): krémový papír kresby do bílé, aby po multiply splynul s podkladem. Jednou na stránce. */
export function IllustrationTone() {
  return (
    <svg className="tg-art-tone" focusable="false" aria-hidden="true">
      <filter id="tg-art-tone" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0" />
          <feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0" />
          <feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0" />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

/* ---------- telefon: nadpis seznamu světů a tlačítko Sbalit na konci otevřeného typu ---------- */
export function WorldsLabel() {
  const locale = useLocale();
  return <p className="tg-list__label">{uiT('triads.worldsLabel', locale)}</p>;
}

export function TypeClose({ anchor, onClose }: { anchor: string; onClose: () => void }) {
  const locale = useLocale();
  return (
    <button
      type="button"
      className="tg-type__close"
      aria-controls={`${anchor}-body`}
      onClick={() => {
        onClose();
        // po sbalení se vrátit k hlavě typu, jinak by čtenář skončil o kus níž v jiném typu
        requestAnimationFrame(() => {
          const el = document.getElementById(anchor);
          if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
        });
      }}
    >
      {uiT('triads.collapse', locale)}
    </button>
  );
}

/* ---------- hlava typu: znak, název, otázka, výklad, počet, věty z dat a mosty jinam ---------- */
export function TypeHead({
  part,
  type,
  count,
  also = 0,
  open,
  onToggle,
}: {
  part: TriadPart;
  type: TriadType;
  count: number;
  /** Hraniční případy navíc (filtr v atlasu je počítá s hlavními, proto jsou vidět u počtu; dávka 1 Gemini). */
  also?: number;
  open: boolean;
  onToggle: () => void;
}) {
  const locale = useLocale();
  const { base, worlds, chapters, legends, facts, images } = useGallery();
  const image = images[type.id];
  const anchor = typeAnchor(part, type.id);
  const insights = typeInsights(part, type.id, worlds, chapters.length);
  const fact = facts[`${part}:${type.id}`];
  const monsters = legends.filter((l) => l.part === part && l.type === type.id);
  const titleOf = (id: string) => {
    const w = worlds.find((x) => x.id === id);
    return w ? t(w.title, locale) : id;
  };
  // hřích nese otázku zvlášť, u dilemat a tajemství je otázkou už výklad
  const question = type.question ?? (part !== 'sin' ? type.desc : undefined);
  const desc = part === 'sin' ? type.desc : undefined;
  return (
    <div className="tg-type__head">
      <button
        type="button"
        className="tg-type__toggle"
        aria-expanded={open}
        aria-controls={`${anchor}-body`}
        onClick={onToggle}
      >
        <span className="visually-hidden">{uiT('triads.toggle', locale)}</span>
      </button>
      <div className={`tg-type__top${image ? ' has-art' : ''}`}>
        {image ? <TypeIllustration image={image} className="tg-art tg-art--head" /> : null}
        <div className={`tg-type__id${image ? ' has-thumb' : ''}`}>
          {/* telefon: v zavřeném typu malá viněta místo znaku */}
          {image ? <TypeIllustration image={image} className="tg-art tg-art--thumb" /> : null}
          <div className="tg-type__titles">
            <p className="tg-type__kicker">{uiT(PART_LABEL[part], locale)}</p>
            <h3 className="tg-type__name" id={`${anchor}-h`}>
              {t(type.label, locale)}
            </h3>
          </div>
        </div>
        {question ? <p className="tg-type__q">{t(question, locale)}</p> : null}
        {desc ? <p className="tg-type__desc">{t(desc, locale)}</p> : null}
        <p className="tg-type__count">
          {worldCountLabel(count, locale)}
          {also ? <span className="tg-type__also"> {uiT('triads.countAlso', locale).replace('{n}', String(also))}</span> : null}
        </p>
      </div>
      <div className="tg-type__more">
        {insights.length ? (
          <section className="tg-sec">
            <ul className="tg-facts">
              {insights.map((ins, i) => (
                <li key={i}>{insightText(ins, locale, chapters, part)}</li>
              ))}
            </ul>
          </section>
        ) : null}
        {monsters.length ? (
          <section className="tg-sec">
            <p className="tg-sec__label">{uiT('triads.monster', locale)}</p>
            {monsters.map((m) => (
              <a key={m.id} className="tg-monster" href={withBase(base, `/more-svetu/?pohled=prisery&jen=${m.id}`)}>
                <svg className="tg-monster__glyph" viewBox="-22 -22 44 44" aria-hidden="true">
                  <CreatureGlyph kind={m.creature as Parameters<typeof CreatureGlyph>[0]['kind']} x={0} y={0} size={36} />
                </svg>
                <span className="tg-monster__body">
                  <span className="tg-monster__name">
                    {t(CREATURE_NAMES[m.creature as keyof typeof CREATURE_NAMES] ?? { en: m.creature }, locale)}
                  </span>
                  <span className="tg-monster__epithet">{t(m.epithet, locale)}</span>
                </span>
              </a>
            ))}
          </section>
        ) : null}
        {fact?.trails.length ? (
          <section className="tg-sec">
            <p className="tg-sec__label">{uiT('triads.trailsLabel', locale)}</p>
            <ul className="tg-bridge__trails">
              {fact.trails.map((tr) => (
                <li key={tr.slug}>
                  <a href={withBase(base, `/putovani/${tr.slug}/`)}>{uiT(tr.nameKey, locale)}</a>
                  <span className="tg-bridge__share">
                    {fill(uiT('triads.trailShare', locale), {
                      c: String(tr.shared),
                      z: locale === 'cs' ? zPrep(tr.size) : 'of',
                      n: String(tr.size),
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {fact?.far ? (
          <section className="tg-sec">
            <p className="tg-sec__label">
              {uiT(part === 'sin' ? 'triads.farSin' : part === 'dilemma' ? 'triads.farDilemma' : 'triads.farMystery', locale)}
            </p>
            <a className="tg-bridge__far" href={withBase(base, `/srovnani/?w=${fact.far.a},${fact.far.b}`)}>
              {joinList([titleOf(fact.far.a), titleOf(fact.far.b)], locale)} <i>{uiT('triads.farCompare', locale)}</i>
            </a>
          </section>
        ) : null}
      </div>
    </div>
  );
}

/** „Patří hlavně k typu X“ u světa, který do typu patří jen hraničně */
export function AlsoMain({ part, main }: { part: TriadPart; main: string }) {
  const locale = useLocale();
  return <>{fill(uiT('triads.alsoMain', locale), { x: <TypeLink part={part} id={main} /> })}</>;
}

/** „Společné prvky i s typem Y“ u světa, který má hraniční typ jinde */
export function AlsoReach({ part, also }: { part: TriadPart; also: string }) {
  const locale = useLocale();
  return <>{fill(uiT('triads.alsoReach', locale), { x: <TypeLink part={part} id={also} /> })}</>;
}

/** skupina hraničních případů na konci typu: vlastní podbarvený blok s nadpisem a výkladem */
/**
 * Hraniční případy typu: sbalené pod nadpisem s počtem (dávka 1 Gemini, 2026-12-16; galerie byla 11 obrazovek dlouhá).
 * Kotva na svět uvnitř (např. #t-<svět>) blok rozbalí; tisk ukáže vše.
 */
export function AlsoBox({ children, list = 'ul' }: { children: ReactNode; list?: 'ul' | 'ol' }) {
  const locale = useLocale();
  const List = list;
  const ref = useRef<HTMLDetailsElement>(null);
  const n = Children.toArray(children).filter(Boolean).length;
  useEffect(() => {
    const openIfTarget = () => {
      const id = safeHash(window.location.hash);
      if (id && ref.current?.querySelector(`[id="${CSS.escape(id)}"]`)) ref.current.open = true;
    };
    openIfTarget();
    window.addEventListener('hashchange', openIfTarget);
    const beforePrint = () => {
      if (ref.current) ref.current.open = true;
    };
    window.addEventListener('beforeprint', beforePrint);
    return () => {
      window.removeEventListener('hashchange', openIfTarget);
      window.removeEventListener('beforeprint', beforePrint);
    };
  }, []);
  return (
    <details className="tg-alsobox" ref={ref}>
      <summary className="tg-alsobox__title">
        <span className="tg-alsobox__sign" aria-hidden="true" />
        {uiT('triads.alsoGroup', locale)} <span className="tg-alsobox__n">{n}</span>
      </summary>
      <p className="tg-alsobox__note">{uiT('triads.alsoGroupNote', locale)}</p>
      <List className="tg-list tg-alsobox__list">{children}</List>
    </details>
  );
}
