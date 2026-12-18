import { useCallback, useEffect, useMemo, useState } from 'react';
import ViewLead from '../i18n/ViewLead';
import { NightChapter } from '../i18n/NightChapter';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { DILEMMA_TYPES, MYSTERY_KINDS, SIN_TYPES, WORLD_TRIAD_TYPES, alsoOf, type TriadPart, type TriadType } from '../../lib/triad-types';
import MysterySection, { MYSTERIES_ID } from './MysterySection';
import PairMap, { PAIRS_ID } from './PairMap';
import TriadSheet from './TriadSheet';
import { SectionMark } from './glyphs';
import { disputeFor, disputeTitle } from '../../lib/triad-disputes';
import TriadDisputeBox from './TriadDisputeBox';
import { AlsoBox, AlsoMain, AlsoReach, Gallery, IllustrationTone, TriadFigure, TypeHead, TypeClose, TypeIllustration, WorldLink, WorldsLabel, typeAnchor, type GalleryCtx } from './parts';
import type { TrailImage } from '../../lib/trail-images';
import { hueVars, type GalleryLegend, type TriadChapter, type TriadWorld, type TypeFacts } from './shared';
import '../../styles/triads.css';
import { fixZ } from '../../lib/cz-prep';
import { safeHash } from '../../lib/safe-hash';

export type { TriadChapter, TriadWorld };

type Props = {
  base: string;
  worlds: TriadWorld[];
  chapters: TriadChapter[];
  legends: GalleryLegend[];
  facts: Record<string, TypeFacts>;
  images: Record<string, TrailImage>;
};

/** Archetypová legenda jako na mapě souřadnic: zvýrazní světy jednoho archetypu, ostatní ztlumí. Na telefonu výběr. */
export function ArchetypeFilter({
  chapters,
  value,
  onChange,
  label,
}: {
  chapters: TriadChapter[];
  value: string | null;
  onChange: (id: string | null) => void;
  label: string;
}) {
  const locale = useLocale();
  const active = value ? chapters.find((c) => c.id === value) : undefined;
  return (
    <div className="tg-filter" role="group" aria-label={label}>
      <span className="tg-filter__label" aria-hidden="true">
        {label}
      </span>
      <button type="button" className="tg-filter__btn" aria-pressed={value === null} onClick={() => onChange(null)}>
        {uiT('triads.all', locale)}
      </button>
      {chapters.map((c) => (
        <button
          key={c.id}
          type="button"
          className="tg-filter__btn"
          style={hueVars(c.accent)}
          aria-pressed={value === c.id}
          onClick={() => onChange(value === c.id ? null : c.id)}
        >
          <span className="tg-dot" aria-hidden="true" />
          {t(c.short ?? c.title, locale)}
        </button>
      ))}
      {/* telefon: malá ikona vpravo v pruhu (čtverečky archetypů), vybraný archetyp jako jeho tečka a jméno */}
      <label className={`tg-filter__select${active ? ' is-active' : ''}`} style={active ? hueVars(active.accent) : undefined}>
        <span className="visually-hidden">{label}</span>
        <span className="tg-filter__icon" aria-hidden="true">
          {active ? (
            <span className="tg-dot" />
          ) : (
            chapters.slice(0, 4).map((c) => <span key={c.id} className="tg-dot" style={hueVars(c.accent)} />)
          )}
        </span>
        {active ? <span className="tg-filter__current" aria-hidden="true">{t(active.short ?? active.title, locale)}</span> : null}
        <select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)}>
          <option value="">{uiT('triads.allArchetypes', locale)}</option>
          {chapters.map((c) => (
            <option key={c.id} value={c.id}>
              {t(c.short ?? c.title, locale)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

const SECTIONS: { id: string; part: Exclude<TriadPart, 'mystery'>; titleKey: string; types: TriadType[]; text: 'originalSin' | 'centralDilemma' }[] = [
  { id: 'prvotni-hrichy', part: 'sin', titleKey: 'triads.sinsTitle', types: SIN_TYPES, text: 'originalSin' },
  { id: 'ustredni-dilemata', part: 'dilemma', titleKey: 'triads.dilemmasTitle', types: DILEMMA_TYPES, text: 'centralDilemma' },
];

export default function TriadGallery({ base, worlds, chapters, legends, facts, images }: Props) {
  const locale = useLocale();
  const [arch, setArch] = useState<string | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const order = useMemo(() => new Map(chapters.map((c, i) => [c.id, i])), [chapters]);
  const sorted = useMemo(
    () =>
      [...worlds].sort(
        (a, b) =>
          (order.get(a.chapterId) ?? 0) - (order.get(b.chapterId) ?? 0) ||
          t(a.title, locale).localeCompare(t(b.title, locale), locale),
      ),
    [worlds, order, locale],
  );

  /* list triády světa: adresa ?svet=<id> se dá sdílet */
  const openWorld = useCallback((id: string) => {
    setSheet(id);
    const url = new URL(window.location.href);
    url.searchParams.set('svet', id);
    url.hash = '';
    window.history.replaceState(null, '', url);
  }, []);
  const closeSheet = useCallback(() => {
    setSheet(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('svet');
    window.history.replaceState(null, '', url);
  }, []);
  /* typ: na telefonu rozbalí záznamy (na počítači jsou rozbalené vždy) */
  /* vždy jen jeden otevřený typ (2026-12-10, majitel): otevření dalšího zavře předchozí; když se tím obsah nad ním
     zkrátí, stránka se vrátí k hlavě nově otevřeného typu */
  const settleOn = (anchor: string) =>
    requestAnimationFrame(() => {
      const el = document.getElementById(anchor);
      if (!el || !window.matchMedia('(max-width: 760px)').matches) return;
      const top = el.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) el.scrollIntoView({ block: 'start' });
    });
  const openType = useCallback((anchor: string) => setOpen(new Set([anchor])), []);
  const toggleType = (anchor: string) => {
    const opening = !open.has(anchor);
    setOpen(opening ? new Set([anchor]) : new Set());
    if (opening && open.size) settleOn(anchor);
  };

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('svet');
    if (id && worlds.some((w) => w.id === id)) setSheet(id);
    // ?archetyp=<id> zvýrazní archetyp (odkaz ze stránky archetypu, 2026-12-12)
    const a = new URLSearchParams(window.location.search).get('archetyp');
    if (a && chapters.some((c) => c.id === a)) setArch(a);
    const fromHash = () => {
      const hash = safeHash(window.location.hash);
      if (!hash) return;
      // kotva tajemství světa (#t-<svět>) otevře jeho druh tajemství
      const kind = hash.startsWith('t-') ? WORLD_TRIAD_TYPES[hash.slice(2)]?.mystery : undefined;
      openType(kind ? typeAnchor('mystery', kind) : hash);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, [worlds, openType, chapters]);

  /* list zamkne posun stránky pod sebou */
  useEffect(() => {
    if (!sheet) return;
    document.documentElement.classList.add('tg-sheet-open');
    return () => document.documentElement.classList.remove('tg-sheet-open');
  }, [sheet]);

  // pořadí oddílů (2026-12-10, majitel): triáda vcelku, mřížka Od viny k otázce jako shrnutí na konci
  const jumps = [
    ...SECTIONS.map((s) => ({ id: s.id, title: uiT(s.titleKey, locale) })),
    { id: MYSTERIES_ID, title: uiT('triads.mysteriesTitle', locale) },
    { id: PAIRS_ID, title: uiT('triads.pairsTitle', locale) },
  ];

  // Který oddíl právě čteš: zvýrazní se v lepivém pruhu.
  const [current, setCurrent] = useState<string>(SECTIONS[0].id);
  useEffect(() => {
    const els = [...SECTIONS.map((s) => s.id), MYSTERIES_ID, PAIRS_ID]
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const line = window.innerHeight * 0.35;
      let id = els[0]?.id ?? SECTIONS[0].id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) id = el.id;
      setCurrent(id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const dim = (w: TriadWorld) => arch !== null && w.chapterId !== arch;
  const ctx: GalleryCtx = { base, worlds, chapters, legends, facts, images, openWorld, openType };

  return (
    <Gallery.Provider value={ctx}>
      <div className="tg-page">
        <IllustrationTone />
        <header className="atlas-page__head page-band tg-head is-night">
          <div className="tg-head__text">
            <h1 className="atlas-page__title display">{uiT('triads.title', locale)}</h1>
            <p className="atlas-page__lead">
              <ViewLead id="triads" base={base}>{uiT('triads.lead', locale)}</ViewLead>
            </p>
            <p className="tg-head__links">
              <a href={withBase(base, '/vysvetlivky/#triada')}>{uiT('triads.method', locale)}</a>
            </p>
          </div>
          <TriadFigure targets={{ sin: 'prvotni-hrichy', dilemma: 'ustredni-dilemata', mystery: MYSTERIES_ID }} />
        </header>

        <div className="tg-sticky">
          <nav className="tg-jump" aria-label={uiT('triads.onPage', locale)}>
            {jumps.map((s) => (
              <a key={s.id} href={`#${s.id}`} aria-current={current === s.id ? 'location' : undefined}>
                {s.title}
              </a>
            ))}
          </nav>
          <ArchetypeFilter
            chapters={chapters}
            value={arch}
            onChange={(v) => {
              setArch(v);
              const url = new URL(window.location.href);
              if (v) url.searchParams.set('archetyp', v);
              else url.searchParams.delete('archetyp');
              window.history.replaceState(null, '', url);
            }}
            label={uiT('triads.filter', locale)}
          />
        </div>


        {/* Stěna typů (audit Fable 10.4, 2026-12-17, majitel: ano): všech 19 typů triády na jedné až dvou obrazovkách,
            kresba, název, otázka a počet světů; klik skočí na typ a rozbalí ho. Mapy typů v oddílech jsou pryč. */}
        <section className="tg-wall" aria-label={uiT('triads.wallLabel', locale)}>
          {[
            ...SECTIONS.map((s) => ({ id: s.id, part: s.part as TriadPart, title: uiT(s.titleKey, locale), types: s.types.map((ty) => ({ id: ty.id, label: ty.label, q: ty.question ?? ty.desc })) })),
            { id: MYSTERIES_ID, part: 'mystery' as TriadPart, title: uiT('triads.mysteriesTitle', locale), types: MYSTERY_KINDS.map((k) => ({ id: k.id, label: k.label, q: k.desc })) },
          ].map((g) => (
            <div key={g.id} className={`tg-wall__group tg-wall__group--${g.part}`}>
              <h2 className="tg-wall__h">
                <a href={`#${g.id}`}>{g.title}</a>
              </h2>
              <ol className="tg-wall__list">
                {g.types.map((ty) => {
                  const anchor = typeAnchor(g.part, ty.id);
                  const members = sorted.filter((w) => WORLD_TRIAD_TYPES[w.id]?.[g.part] === ty.id);
                  const lit = members.filter((w) => !dim(w));
                  const art = images[ty.id];
                  return (
                    <li key={ty.id} className="tg-wall__item">
                      <a href={`#${anchor}`} onClick={() => openType(anchor)}>
                        {art ? <TypeIllustration image={art} className="tg-art tg-art--wall" /> : <span className="tg-wall__blank" aria-hidden="true" />}
                        <span className="tg-wall__name">{t(ty.label, locale)}</span>
                        <span className="tg-wall__q">{t(ty.q, locale)}</span>
                        <span className="tg-wall__n">
                          {arch
                            ? fixZ(uiT('triads.ofType', locale).replace('{n}', String(lit.length)).replace('{total}', String(members.length)))
                            : uiT(members.length === 1 ? 'triads.wallOne' : members.length < 5 ? 'triads.wallFew' : 'triads.wallMany', locale).replace('{n}', String(members.length))}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </section>

        {SECTIONS.map((s) => {
          const membersOf = (typeId: string) => sorted.filter((w) => WORLD_TRIAD_TYPES[w.id]?.[s.part] === typeId);
          return (
            <section key={s.id} className="tg-section" id={s.id} aria-labelledby={`${s.id}-h`}>
              <NightChapter
                titleId={`${s.id}-h`}
                icon={<SectionMark part={s.part} />}
                title={uiT(s.titleKey, locale)}
                count={uiT('triads.sectionTypes', locale).replace('{n}', String(s.types.length))}
              />


              {s.types.map((type) => {
                const members = membersOf(type.id);
                // hraniční případy: svět patří hlavně jinam, ale motiv tohoto typu nese také
                const alsoHere = sorted.filter((w) => alsoOf(WORLD_TRIAD_TYPES[w.id], s.part) === type.id);
                const anchor = typeAnchor(s.part, type.id);
                const isOpen = open.has(anchor);
                return (
                  <section
                    key={type.id}
                    className={`tg-type${isOpen ? ' is-open' : ''}`}
                    id={anchor}
                    aria-labelledby={`${anchor}-h`}
                  >
                    <TypeHead part={s.part} type={type} count={members.length} also={alsoHere.length} open={isOpen} onToggle={() => toggleType(anchor)} />
                    <div className="tg-type__body" id={`${anchor}-body`}>
                    <WorldsLabel />
                    <ul className="tg-list">
                      {members.map((w) => {
                        const also = alsoOf(WORLD_TRIAD_TYPES[w.id], s.part);
                        return (
                          <li key={w.id} className={`tg-entry${dim(w) ? ' is-dim' : ''}`} style={hueVars(w.accent)}>
                            <p className="tg-entry__world">
                              <WorldLink id={w.id}>{t(w.title, locale)}</WorldLink>
                            </p>
                            <p className={`tg-entry__text${s.part === 'dilemma' ? ' is-question' : ''}`}>{t(w[s.text], locale)}</p>
                            {also ? (
                              <p className="tg-entry__also">
                                <AlsoReach part={s.part} also={also} />
                              </p>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                    {alsoHere.length ? (
                      <AlsoBox>
                        {alsoHere.map((w) => (
                          <li key={`also-${w.id}`} className={`tg-entry tg-entry--also${dim(w) ? ' is-dim' : ''}`} style={hueVars(w.accent)}>
                            <p className="tg-entry__world">
                              <WorldLink id={w.id}>{t(w.title, locale)}</WorldLink>
                            </p>
                            <p className={`tg-entry__text${s.part === 'dilemma' ? ' is-question' : ''}`}>{t(w[s.text], locale)}</p>
                            <p className="tg-entry__also">
                              <AlsoMain part={s.part} main={WORLD_TRIAD_TYPES[w.id][s.part]} />
                            </p>
                            {(() => {
                              /* proč tu svět stojí jen hraničně (dávka 7, 2026-12-18) */
                              const d = disputeFor(w.id, s.part);
                              return d && d.alsoId === type.id ? <TriadDisputeBox dispute={d} title={disputeTitle(d, locale === 'en' ? 'en' : 'cs')} /> : null;
                            })()}
                          </li>
                        ))}
                      </AlsoBox>
                    ) : null}
                    <TypeClose anchor={anchor} onClose={() => toggleType(anchor)} />
                    </div>
                  </section>
                );
              })}
            </section>
          );
        })}

        <MysterySection sorted={sorted} arch={arch} title={uiT('triads.mysteriesTitle', locale)} open={open} onToggle={toggleType} />

        <PairMap sorted={sorted} arch={arch} title={uiT('triads.pairsTitle', locale)} />

        <nav className="tg-end" aria-labelledby="tg-end-h">
          <p className="tg-end__label" id="tg-end-h">
            {uiT('triads.endLabel', locale)}
          </p>
          <ul>
            <li>
              <a href={withBase(base, '/more-svetu/?pohled=prisery')}>{uiT('triads.endMonsters', locale)}</a>
            </li>
            <li>
              <a href={withBase(base, '/poetika-svetu/')}>{uiT('triads.endPoetics', locale)}</a>
            </li>
            <li>
              <a href={withBase(base, '/vysvetlivky/#triada')}>{uiT('triads.method', locale)}</a>
            </li>
          </ul>
        </nav>

        {sheet ? <TriadSheet id={sheet} onClose={closeSheet} /> : null}
      </div>
    </Gallery.Provider>
  );
}
