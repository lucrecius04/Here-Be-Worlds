import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { t, uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { pagePath, worldPath } from '../../lib/paths';
import { dayNumber } from '../../lib/calendar';
import type { LocalizedString } from '../../schemas/world';
import type { TrailImage } from '../../lib/trail-images';
import { NightChapter } from '../i18n/NightChapter';

type Accent = { light: string; dark: string };

export type PairWorld = {
  id: string;
  title: LocalizedString;
  /** krátké jméno archetypu (Fantasy, Metafyzické světy) */
  chapter: LocalizedString;
  accent: Accent;
  image: TrailImage | null;
};

export type PairCard = {
  a: PairWorld;
  b: PairWorld;
  title: { cs: string; en: string };
  text: { cs: string; en: string };
  level: number;
  look: number;
  nature: number;
};

/** Kolik dvojic je na počítači vidět najednou; zbytek je druhá čtveřice za tlačítkem. */
const PER_SET = 4;

/** Vzdálenost středů kruhů v poloměrech podle stupně, stejně jako znak příbuznosti na Srovnání a stránce světa. */
const GAP: Record<number, number> = { 5: 0.45, 4: 0.8, 3: 1.15, 2: 1.55, 1: 2.3 };

const hue = (a: Accent, k: string) => ({ [`--${k}-l`]: a.light, [`--${k}-d`]: a.dark }) as CSSProperties;

/**
 * Překvapivé dvojice světů (titulní strana, 2026-12-19): na pohled cizí světy, které si jsou blízko tím,
 * o čem a čím vyprávějí. Na počítači čtyři dvojice ve dvou sloupcích, druhá čtveřice za tlačítkem a po dnech
 * se čtveřice střídají; na telefonu všechny dvojice v řadě posuvné do strany.
 */
export default function SurprisePairs({
  pairs,
  total,
  locale,
  base,
  buildDay,
}: {
  pairs: PairCard[];
  /** kolik takových dvojic je v atlasu celkem */
  total: number;
  locale: Locale;
  base: string;
  buildDay?: string;
}) {
  const sets = Math.max(1, Math.ceil(pairs.length / PER_SET));
  const dayOf = (s?: string) => {
    const m = s?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? dayNumber(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12)) : 0;
  };
  const [set, setSet] = useState(() => dayOf(buildDay) % sets);
  // is-armed: kruhy čekají rozestoupené; is-in: sjedou se. Jen když oddíl při načtení ještě není na obrazovce,
  // jinak zůstanou rovnou na místě (a bez skriptu také).
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const boxRef = useRef<HTMLElement | null>(null);

  // dnešek podle prohlížeče (web se sestavuje ráno, po půlnoci se čtveřice může vyměnit)
  useEffect(() => {
    setSet(dayNumber(new Date()) % sets);
  }, [sets]);

  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return;
    setArmed(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -22% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (pairs.length === 0) return null;
  // pořadí: dnešní čtveřice první (na telefonu tak začíná řada stejně jako na počítači)
  const order = [...pairs.slice(set * PER_SET), ...pairs.slice(0, set * PER_SET)];
  const levelWord = (n: number) => uiT(`compare.kinLevel${n}`, locale).toLowerCase();
  const kinLine = (p: PairCard) => {
    const s = uiT('home2.pairsKin', locale).replace('{x}', levelWord(p.look)).replace('{y}', levelWord(p.nature));
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  return (
    <section className={`hp-pairs${armed ? ' is-armed' : ''}${shown ? ' is-in' : ''}`} aria-labelledby="hp-pairs-title" ref={boxRef}>
      <NightChapter titleId="hp-pairs-title" title={uiT('home2.pairsTitle', locale)} sub={uiT('home2.pairsSub', locale)} />
      <svg className="hp-tone" aria-hidden="true" focusable="false">
        <filter id="hp-pair-tone" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude="1.011" exponent="1" offset="0" />
            <feFuncG type="gamma" amplitude="1.092" exponent="1" offset="0" />
            <feFuncB type="gamma" amplitude="1.178" exponent="1" offset="0" />
          </feComponentTransfer>
        </filter>
      </svg>
      <ol className={`hp-pairs__grid${swapped ? ' is-swapped' : ''}`} key={set}>
        {order.map((p, i) => {
          const compare = withBase(base, pagePath('compare', { query: `w=${p.a.id},${p.b.id}` }));
          return (
            <li key={`${p.a.id}-${p.b.id}`} className={`hp-pair${i >= PER_SET ? ' is-later' : ''}`} style={{ ...hue(p.a.accent, 'a'), ...hue(p.b.accent, 'b'), '--pair-i': i % PER_SET } as CSSProperties}>
              <div className="hp-pair__art">
                {[p.a, p.b].map((w, k) => (
                  <a key={w.id} className={`hp-pair__world is-${k ? 'b' : 'a'}`} href={withBase(base, worldPath(w.id))}>
                    <span className="hp-pair__img" aria-hidden="true">
                      {w.image ? (
                        <img
                          src={w.image.src}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className={w.image.ink ? 'has-ink' : undefined}
                          style={
                            {
                              '--pv-mask': `url("${w.image.mask}")`,
                              ...(w.image.ink
                                ? { '--pv-mask-ink': `url("${w.image.ink}")`, '--pv-mask-ink-light': `url("${w.image.inkLight ?? w.image.ink}")` }
                                : {}),
                            } as CSSProperties
                          }
                        />
                      ) : null}
                    </span>
                    <span className="hp-pair__name">{t(w.title, locale)}</span>
                    <span className="hp-pair__arch">{t(w.chapter, locale)}</span>
                  </a>
                ))}
                <Emblem level={p.level} />
              </div>
              <h3 className="hp-pair__title">
                <a href={compare}>{p.title[locale] || p.title.cs}</a>
              </h3>
              <p className="hp-pair__text">{p.text[locale] || p.text.cs}</p>
              <p className="hp-pair__foot">
                <span className="hp-pair__kin">{kinLine(p)}</span>
                <a className="hp-pair__go" href={compare} tabIndex={-1}>
                  {uiT('home2.pairsCompare', locale)}
                </a>
              </p>
            </li>
          );
        })}
      </ol>
      <div className="hp-pairs__foot">
        {sets > 1 ? (
          <button type="button" className="hp-pairs__more" onClick={() => {
              setSwapped(true);
              setSet((s) => (s + 1) % sets);
            }}>
            {uiT('home2.pairsMore', locale)}
          </button>
        ) : null}
        <p className="hp-pairs__note">
          {uiT('home2.pairsNote', locale).replace('{n}', String(total))}{' '}
          <a href={withBase(base, pagePath('compare'))}>{uiT('home2.pairsNoteLink', locale)}</a>.
        </p>
      </div>
    </section>
  );
}

/** Znak příbuznosti: dva kruhy v barvách archetypů. Při vstupu do oddílu se sjedou z odstupu Cizích na svůj stupeň. */
function Emblem({ level }: { level: number }) {
  const r = 30;
  const span = 2 * r + GAP[1] * r;
  const cx = span / 2 + 2;
  const shift = ((GAP[level] ?? GAP[1]) * r) / 2;
  const slide = ((GAP[1] - (GAP[level] ?? GAP[1])) * r) / 2;
  return (
    <svg className="hp-pair__emblem" viewBox={`0 0 ${span + 4} ${2 * r + 4}`} style={{ '--slide': `${slide}px` } as CSSProperties} aria-hidden="true">
      <circle className="hp-pair__ring is-a" cx={cx - shift} cy={r + 2} r={r} />
      <circle className="hp-pair__ring is-b" cx={cx + shift} cy={r + 2} r={r} />
    </svg>
  );
}
