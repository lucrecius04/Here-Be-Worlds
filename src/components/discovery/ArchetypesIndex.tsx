/**
 * Stránka Archetypy světů (/archetypy/, 2026-12-13) podle rozboru „Srovnání archetypů — rozbor a návrh stránky“
 * v Claude Docs (https://claude.ai/artifact/XH87S2FiCjVgDBcyTcJPE5) a odpovědí majitele: rozcestník sedmi archetypů
 * a jediné místo, kde jdou archetypy porovnat mezi sebou. Hlavička se sedmi kraji na Moři světů, karty archetypů,
 * Souřadnice (archetyp na řádku, pět stupnic), Charakter světů (vybrané pole: hodnoty × archetypy, čtverečky světů),
 * Paměť světů (každý svět ryskou na jedné stupnici) a Příbuznost a přesahy (mřížka 7 × 7 s tečkami přesahů).
 * Jazyk oddílů sdílí se stránkami tématu a archetypu (třídy `th-*`), vlastní styly `ar-*` v archetypes.css.
 */
import { onTablistKey } from '../../lib/tablist-keys';
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import ViewLead from '../i18n/ViewLead';
import { NightChapter } from '../i18n/NightChapter';
import { t, uiT, worldsCountLabel } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { useRoving } from '../../lib/use-roving';
import { withBase } from '../../lib/base-url';
import { joinList } from '../../lib/list-join';
import { AXIS_KEYS } from '../../lib/axes';
import type { ArchetypesPageData, KinCell } from '../../lib/archetypes-page';
import axesMeta from '../../../data/meta/axes.json';
import { axisPoleLabel } from './MiniAxes';
import { ShareGlyph } from '../narration/glyphs';
import { overRings } from '../../lib/archetype-poetics';
import ArchSea from './ArchSea';
import '../../styles/themes.css';
import '../../styles/archetypes.css';
import { worldPath } from '../../lib/paths';

type AxisKey = (typeof AXIS_KEYS)[number];
type Props = { base: string; data: ArchetypesPageData; ownFrom: number };

const hueVars = (accent: { light: string; dark: string }) => ({ '--ar-hue-l': accent.light, '--ar-hue-d': accent.dark }) as CSSProperties;
const AXIS_NAME: Record<AxisKey, string> = {
  hopeDespair: 'map.nameHopeDespair',
  knownUnknown: 'map.nameKnownUnknown',
  intimateEpic: 'map.nameIntimateEpic',
  moralClarityAmbiguity: 'map.nameMoralClarityAmbiguity',
  realismMetaphysical: 'map.nameRealismMetaphysical',
};
/** Odchylka průměru archetypu od atlasu, od které je pól vypsaný pod stupnicí (jako na stránce archetypu). */
const LEAN = 0.5;

/** Stupnice 1–5 jedné souřadnice: pás rozpětí, kosočtverec průměru archetypu, čárkovaný průměr atlasu. */
function AxisCell({ mean, min, max, atlas }: { mean: number; min: number; max: number; atlas: number }) {
  const x = (v: number) => 8 + ((v - 1) / 4) * 104;
  return (
    <svg className="ar-axis" viewBox="0 0 120 24" aria-hidden="true">
      <line className="ar-axis__base" x1={x(1)} x2={x(5)} y1={12} y2={12} />
      {[1, 2, 3, 4, 5].map((v) => (
        <line key={v} className="ar-axis__tick" x1={x(v)} x2={x(v)} y1={10} y2={14} />
      ))}
      <line className="ar-axis__atlas" x1={x(atlas)} x2={x(atlas)} y1={0} y2={24} />
      <rect className="ar-axis__range" x={x(min)} y={8.5} width={Math.max(1.5, x(max) - x(min))} height={7} />
      <path className="ar-axis__mean" d={`M${x(mean)} 5.5l6.5 6.5l-6.5 6.5l-6.5 -6.5z`} />
    </svg>
  );
}

/**
 * Přesahy jako oblouky mezi archetypy (2026-12-13, majitel: oblouky místo teček v mřížce). Archetypy stojí na
 * kruhu v pořadí atlasu, oblouk vede od hlavního archetypu světa k jeho přesahu, tloušťka = počet světů, barva =
 * hlavní archetyp, šipka u přesahu. Najetí na oblouk ukáže ve výpisu vedle dvojici archetypů.
 */
function OverlapArcs({
  nodes,
  flows,
  on,
  onHover,
  onPick,
  label,
}: {
  nodes: Array<{ id: string; name: string; accent: { light: string; dark: string } }>;
  flows: Array<{ from: string; to: string; n: number; names: string }>;
  on: { a: string; b: string } | null;
  onHover: (f: { from: string; to: string } | null) => void;
  onPick: (f: { from: string; to: string }) => void;
  label: string;
}) {
  const cx = 190;
  const cy = 165;
  const R = 112;
  const pos = new Map(
    nodes.map((n, k) => {
      const a = -Math.PI / 2 + (k * 2 * Math.PI) / nodes.length;
      return [n.id, { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), a }];
    }),
  );
  const touches = (f: { from: string; to: string }) => on && ((f.from === on.a && f.to === on.b) || (f.from === on.b && f.to === on.a));
  return (
    <svg className={`ar-arcs${on ? ' has-focus' : ''}`} viewBox="-50 0 480 330" role="img" aria-label={label}>
      {flows.map((f) => {
        const A = pos.get(f.from)!;
        const B = pos.get(f.to)!;
        const mx = (A.x + B.x) / 2;
        const my = (A.y + B.y) / 2;
        // řídicí bod: ke středu kruhu a kousek do strany podle směru, aby se protisměrné oblouky nepřekryly
        const dx = B.x - A.x;
        const dy = B.y - A.y;
        const len = Math.hypot(dx, dy) || 1;
        // oblouk se vyklene vždy doprava po směru cesty: protisměrné přesahy dostanou dva oddělené oblouky
        // a krátké oblouky mezi sousedy nevedou středem kruhu
        const bend = 0.22 * len;
        const qx = mx + (-dy / len) * bend;
        const qy = my + (dx / len) * bend;
        // konec oblouku před uzlem, šipka podle tečny
        const tx = B.x - qx;
        const ty = B.y - qy;
        const tl = Math.hypot(tx, ty) || 1;
        const ex = B.x - (tx / tl) * 12;
        const ey = B.y - (ty / tl) * 12;
        const ux = tx / tl;
        const uy = ty / tl;
        const w = 1.4 + f.n * 1.3;
        const head = 5 + f.n;
        const hue = nodes.find((n) => n.id === f.from)!.accent;
        return (
          <g
            key={`${f.from}-${f.to}`}
            className={`ar-arcs__flow${touches(f) ? ' is-on' : ''}`}
            style={{ '--ar-hue-l': hue.light, '--ar-hue-d': hue.dark } as CSSProperties}
            onMouseEnter={() => onHover(f)}
            onMouseLeave={() => onHover(null)}
            onClick={() => onPick(f)}
          >
            <title>{f.names}</title>
            <path className="ar-arcs__hit" d={`M${A.x} ${A.y} Q${qx} ${qy} ${ex} ${ey}`} />
            <path className="ar-arcs__line" d={`M${A.x} ${A.y} Q${qx} ${qy} ${ex - ux * head * 0.6} ${ey - uy * head * 0.6}`} style={{ strokeWidth: w }} />
            <path
              className="ar-arcs__head"
              d={`M${ex} ${ey} L${ex - ux * head - uy * head * 0.6} ${ey - uy * head + ux * head * 0.6} L${ex - ux * head + uy * head * 0.6} ${ey - uy * head - ux * head * 0.6} Z`}
            />
          </g>
        );
      })}
      {nodes.map((n) => {
        const p = pos.get(n.id)!;
        const c = Math.cos(p.a);
        const s = Math.sin(p.a);
        const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
        return (
          <g key={n.id} className="ar-arcs__node" style={{ '--ar-hue-l': n.accent.light, '--ar-hue-d': n.accent.dark } as CSSProperties}>
            <circle cx={p.x} cy={p.y} r={7} />
            <text x={p.x + c * 16} y={p.y + s * 16 + (s > 0.5 ? 10 : s < -0.5 ? -4 : 4)} textAnchor={anchor}>
              {n.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Pod stupnicí pól, ke kterému se archetyp kloní, a na druhé straně průměr a rozpětí číslem (dávka 9, 2026-12-18:
 * čísla byla jen v popisku po najetí myší, na dotyku nedostupná).
 */
function AxisUnder({ lean, mean, min, max }: { lean: { side: string; label: string } | null | undefined; mean: string; min: number; max: number }) {
  return (
    <span className={`ar-axes__under${lean?.side === 'right' ? ' is-right' : ''}`}>
      <span className="ar-axes__lean">{lean?.label ?? ''}</span>
      <span className="ar-axes__val">
        {mean}
        <span className="ar-axes__span">
          {' '}
          ({min === max ? min : `${min}–${max}`})
        </span>
      </span>
    </span>
  );
}

/** Čísla 1 a 5 na koncích stupnice (pata souřadnic). */
function AxisEnds() {
  const x = (v: number) => 8 + ((v - 1) / 4) * 104;
  return (
    <svg className="ar-axis ar-axis--ends" viewBox="0 0 120 12" aria-hidden="true">
      <text x={x(1)} y={9}>
        1
      </text>
      <text x={x(5)} y={9}>
        5
      </text>
    </svg>
  );
}

/** Průměr atlasu číslem na svém místě, na samostatném řádku pod čísly stupnice. */
function AxisAtlas({ atlas, label }: { atlas: number; label: string }) {
  const x = (v: number) => 8 + ((v - 1) / 4) * 104;
  return (
    <svg className="ar-axis ar-axis--atlas" viewBox="0 0 120 18" aria-label={label}>
      <line className="ar-axis__atlas" x1={x(atlas)} x2={x(atlas)} y1={0} y2={5} />
      <text x={x(atlas)} y={15}>
        {label}
      </text>
    </svg>
  );
}

export default function ArchetypesIndex({ base, data, ownFrom }: Props) {
  const locale = useLocale();
  // čtverečky světů na kartách a v matici Charakteru jsou po skupinách jedna zastávka tabulátoru, mezi světy
  // se chodí šipkami (audit Astra AR-101, 2026-12-18)
  const pageRef = useRef<HTMLElement>(null);
  useRoving(pageRef, '.ar-card__cells > a', '.ar-card__cells');
  useRoving(pageRef, '.ar-char__cell > a', '.ar-char');
  const fill = (key: string, vars: Record<string, string | number>) =>
    Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)), uiT(key, locale));
  const nf = (v: number) => v.toLocaleString(locale === 'cs' ? 'cs-CZ' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const { cards } = data;
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);
  const shortOf = (id: string) => t(byId.get(id)?.short ?? { en: id }, locale);
  const levelWord = (level: number) => uiT(`compare.kinLevel${level}`, locale);

  const [active, setActive] = useState<string | null>(null);
  const [openCards, setOpenCards] = useState<Set<string>>(() => new Set());

  // ---------- Souřadnice: řazení podle sloupce (klik znovu vrátí pořadí atlasu)
  const [sortAxis, setSortAxis] = useState<AxisKey | null>(null);
  // telefon začíná souřadnicí, ve které se průměry archetypů liší nejvíc (dávka 11; u Vyhlídky se tísní kolem středu)
  const [phoneAxis, setPhoneAxis] = useState<AxisKey>(() => {
    const spread = (k: AxisKey) => {
      const means = cards.filter((c) => c.spread).map((c) => c.spread![k].mean);
      return means.length ? Math.max(...means) - Math.min(...means) : 0;
    };
    return [...AXIS_KEYS].sort((x, y) => spread(y) - spread(x))[0];
  });
  const axisRows = useMemo(() => {
    const list = cards.filter((c) => c.spread);
    return sortAxis ? [...list].sort((a, b) => b.spread![sortAxis].mean - a.spread![sortAxis].mean) : list;
  }, [cards, sortAxis]);
  const axisMeta = (k: AxisKey) => axesMeta.axes.find((a) => a.id === k)!;
  const leanOf = (k: AxisKey, mean: number) => {
    const d = mean - data.atlasMean[k];
    if (Math.abs(d) < LEAN) return null;
    const side = d > 0 ? 'right' : 'left';
    return { label: axisPoleLabel(axisMeta(k), side, locale), side };
  };

  // ---------- Charakter světů: vybrané pole (hodnoty × archetypy)
  const [field, setField] = useState(data.character.find((f) => f.field === 'societalOrder')?.field ?? data.character[0].field);
  const fieldRaw = data.character.find((f) => f.field === field)!;
  const group = fieldRaw.group;
  /** naposled zvolené pole v každé skupině, aby se přepnutí skupiny vrátilo tam, kde čtenář byl */
  const lastField = useRef<Record<string, string>>({});
  const pickGroup = (g: 'character' | 'core' | 'themes') => {
    lastField.current[group] = field;
    setField((lastField.current[g] as typeof field) ?? data.character.find((f) => f.group === g)!.field);
  };
  const groupHelp: Record<string, [string, string]> = {
    character: ['/vysvetlivky/#charakter', 'archetypesPage.characterHelp'],
    core: ['/vysvetlivky/#triada', 'archetypesPage.coreHelp'],
    themes: ['/temata/', 'archetypesPage.themesHelp'],
  };
  /** pořadí hodnot: přirozené (hloubka a dosah od nejmenšího, ostatní pole abecedně) nebo podle počtu světů */
  const [charSort, setCharSort] = useState<'natural' | 'count'>('natural');
  const fieldData = useMemo(
    () => ({ ...fieldRaw, values: charSort === 'natural' ? [...fieldRaw.values].sort((a, b) => a.rank - b.rank) : fieldRaw.values }),
    [fieldRaw, charSort],
  );
  /** nejčastější hodnota každého archetypu v poli (aspoň dva světy) */
  const leadOf = useMemo(() => {
    const out = new Map<string, string>();
    for (const c of cards) {
      let best = '';
      let n = 1;
      for (const v of fieldData.values) {
        const k = v.by[c.id]?.length ?? 0;
        if (k > n) {
          n = k;
          best = v.label.en;
        }
      }
      if (best) out.set(c.id, best);
    }
    return out;
  }, [cards, fieldData]);

  // ---------- Paměť světů: logaritmická stupnice od několika dní po miliardu let
  // pod rok se stupnice nesmí rozjet o dva řády (dny, měsíce): úsek od roku do teď je stlačený odmocninou
  // jako hladina v Hlubině času, zabírá jen 0,6 řádu (2026-12-13, majitel: „proč je ten 1 rok do teď tak široký?“)
  const LO = -0.6;
  const HI = 9;
  const unit = (years: number) => (years >= 1 ? Math.log10(years) : LO * (1 - Math.sqrt(Math.max(years, 0))));
  // šířka stupnice v pixelech (měří se), aby kosočtverce a kroužky zůstaly nezdeformované i na telefonu
  const memRef = useRef<HTMLSpanElement>(null);
  const [memW, setMemW] = useState(1000);
  useEffect(() => {
    const el = memRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setMemW(Math.max(240, Math.round(el.getBoundingClientRect().width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const mythPad = memW < 500 ? 40 : 64;
  // hloubka vlevo, přítomnost vpravo jako pás Hlubiny na stránce světa (2026-12-13, majitel); mýtický čas za levým okrajem
  const mx = (years: number) => mythPad + ((HI - unit(years)) / (HI - LO)) * (memW - mythPad - 18);
  const ticks = [1, 10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];
  const tickLabel = (v: number) =>
    v === 1
      ? locale === 'cs' ? '1 rok' : '1 year'
      : v >= 1e9
        ? locale === 'cs' ? '1 mld.' : '1 bn'
        : v >= 1e6
          ? `${v / 1e6} ${locale === 'cs' ? 'mil.' : 'm'}`
          : v.toLocaleString(locale === 'cs' ? 'cs-CZ' : 'en-GB');
  // najetí na řádek paměti: světy u kurzoru (husté shluky, např. Fantasy kolem 3 000 let, se jinak nedaly trefit);
  // klik na jeden svět ho otevře, na shluk ukáže výběr (2026-12-13, majitel)
  const [memHover, setMemHover] = useState<{ row: string; ids: string[] } | null>(null);
  const [memPick, setMemPick] = useState<{ row: string; ids: string[]; x: number } | null>(null);
  const memNear = (list: ArchetypesPageData['cards'][number]['memory'], x: number) => {
    const xs = list.map((m) => ({ id: m.id, x: m.years > 0 ? mx(m.years) : mythPad / 2 - 2 }));
    const hits = xs.filter((p) => Math.abs(p.x - x) <= 7);
    if (hits.length) return hits.map((p) => p.id);
    const best = xs.reduce<{ id: string; d: number } | null>((b, p) => {
      const d = Math.abs(p.x - x);
      return d <= 14 && (!b || d < b.d) ? { id: p.id, d } : b;
    }, null);
    return best ? [best.id] : [];
  };
  useEffect(() => {
    if (!memPick) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMemPick(null);
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.('.ar-mem__pick, .ar-mem__track svg')) setMemPick(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [memPick]);

  // ---------- Příbuznost: mřížka 7 × 7, výpis vedle; klik políčko zastaví (jako mřížka témat)
  const cellOf = useMemo(() => new Map(data.kin.map((c) => [`${c.a}|${c.b}`, c])), [data.kin]);
  const [hoverCell, setHoverCell] = useState<KinCell | null>(null);
  const [pinned, setPinned] = useState<KinCell | null>(null);
  const cell = hoverCell ?? pinned;
  const kinRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pinned) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPinned(null);
    const onDown = (e: PointerEvent) => {
      if (!kinRef.current?.contains(e.target as Node)) setPinned(null);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [pinned]);
  const allAvg = data.kin.map((c) => c.avg);
  const lo = Math.min(...allAvg);
  const hi = Math.max(...allAvg);
  const tone = (v: number) => Math.round(6 + ((v - lo) / (hi - lo || 1)) * 64);
  const overIn = (a: string, b: string) => data.overlaps.filter((o) => o.from === a && o.to === b);
  /** krátké jméno do mřížky a k obloukům: „Historické“ místo „Historické světy“ */
  const nameOf = (id: string) => shortOf(id).replace(/ (světy|worlds)$/, '');
  const flows = useMemo(() => {
    const m = new Map<string, { from: string; to: string; n: number; names: string[] }>();
    for (const o of data.overlaps) {
      const k = `${o.from}|${o.to}`;
      if (!m.has(k)) m.set(k, { from: o.from, to: o.to, n: 0, names: [] });
      const f = m.get(k)!;
      f.n += 1;
      f.names.push(t(o.title, locale));
    }
    return [...m.values()].sort((a, b) => a.n - b.n).map((f) => ({ ...f, names: joinList(f.names, locale) }));
  }, [data.overlaps, locale]);

  // bez najetí výpis ukáže nejbližší dvojici různých archetypů (2026-12-13, rozbor stránky: prázdný sloupec)
  const defaultCell = cellOf.get(`${data.glance.nearest[0]}|${data.glance.nearest[1]}`)!;
  const shown = cell ?? defaultCell;
  const detail = (
    <div className={`ar-kin__pair${!hoverCell && pinned ? ' is-pinned' : ''}`}>
      {!hoverCell && pinned ? (
        <button type="button" className="th-pair__close" onClick={() => setPinned(null)} aria-label={uiT('archetypesPage.kinUnpin', locale)}>
          ×
        </button>
      ) : null}
      {!cell ? <p className="ar-kin__default">{uiT('archetypesPage.glanceNearest', locale)}</p> : null}
      <p className="ar-kin__names">
        <a href={withBase(base, `/archetypy/${shown.a}/`)} style={hueVars(byId.get(shown.a)!.accent)}>
          {shortOf(shown.a)}
        </a>
        {shown.a !== shown.b ? (
          <>
            {' × '}
            <a href={withBase(base, `/archetypy/${shown.b}/`)} style={hueVars(byId.get(shown.b)!.accent)}>
              {shortOf(shown.b)}
            </a>
          </>
        ) : (
          <span className="ar-kin__within">{uiT('archetypesPage.kinWithin', locale)}</span>
        )}
      </p>
      <dl className="ar-kin__facts">
        <dt>{uiT('archetypesPage.kinPairs', locale)}</dt>
        <dd>
          <ul className="ar-kin__levels">
            {[5, 4, 3, 2, 1].map((lv) => {
              const n = shown.levels[lv] ?? 0;
              const all = shown.levels.reduce((x, y) => x + y, 0) || 1;
              // všech pět stupňů, i s nulou (2026-12-13, majitel)
              return (
                <li key={lv} className={n ? undefined : 'is-zero'} style={{ '--tone': `${[0, 8, 22, 38, 54, 70][lv]}%`, '--share': `${(n / all) * 100}%` } as CSSProperties}>
                  <span className="ar-kin__lvname">{levelWord(lv)}</span>
                  <span className="ar-kin__lvbar" aria-hidden="true" />
                  <span className="ar-kin__lvn">{n}</span>
                </li>
              );
            })}
          </ul>
        </dd>
        {shown.best ? (
          <>
            <dt>{uiT('archetypesPage.kinBest', locale)}</dt>
            <dd>
              <a href={withBase(base, `/srovnani/?w=${shown.best.a.id},${shown.best.b.id}`)}>
                {joinList([t(shown.best.a.title, locale), t(shown.best.b.title, locale)], locale)}
              </a>
              <span className="ar-kin__level">{levelWord(shown.best.level)}</span>
            </dd>
          </>
        ) : null}
        {shown.a !== shown.b
          ? [
              [shown.a, shown.b],
              [shown.b, shown.a],
            ].map(([a, b]) => {
              const list = overIn(a, b);
              return list.length ? (
                <Fragment key={`${a}-${b}`}>
                  <dt>{fill('archetypesPage.kinOverlaps', { a: shortOf(a), b: shortOf(b) })}</dt>
                  <dd>
                    {list.map((o, k) => (
                      <Fragment key={o.id}>
                        {k ? ', ' : ''}
                        <a href={withBase(base, worldPath(o.id))}>{t(o.title, locale)}</a>
                      </Fragment>
                    ))}
                  </dd>
                </Fragment>
              ) : null;
            })
          : null}
      </dl>
      {shown.a !== shown.b && !overIn(shown.a, shown.b).length && !overIn(shown.b, shown.a).length ? (
        <p className="ar-kin__none">{uiT('archetypesPage.kinNoOverlap', locale)}</p>
      ) : null}
    </div>
  );

  const total = data.worlds;

  return (
    <article ref={pageRef} className={`th-page ar-page${active ? ' has-active' : ''}`}>
      <header className="page-band th-head ar-head is-night">
        <div className="th-head__text">
          <h1 className="doc-title">{uiT('archetypesPage.title', locale)}</h1>
          <p className="th-head__question">
            <ViewLead id="archetypes" base={base}>{uiT('archetypesPage.intro', locale)}</ViewLead>
          </p>
          <p className="th-head__stats">{fill('archetypesPage.stats', { w: total, c: cards.length, o: data.overlaps.length })}</p>
          {/* telefon: místo mapy řádek sedmi archetypů v jejich barvách */}
          <p className="ar-head__regions">
            {cards.map((c) => (
              <a key={c.id} href={withBase(base, `/archetypy/${c.id}/`)} style={hueVars(c.accent)}>
                {shortOf(c.id)}
              </a>
            ))}
          </p>
        </div>
        <ArchSea sea={data.sea} base={base} locale={locale} active={active} onActive={setActive} />
      </header>

      {/* Archetypy v kostce: hlavní zjištění stránky z jejích dat (2026-12-13, majitel: ano) */}
      <section className="ar-glance" aria-label={uiT('archetypesPage.glance', locale)}>
        <ul>
          {(() => {
            const g = data.glance;
            const pair = (a: string, b: string) => (
              <>
                <span className="ar-glance__name" style={hueVars(byId.get(a)!.accent)}>{shortOf(a)}</span>
                <span className="ar-glance__and">{locale === 'cs' ? ' a ' : ' and '}</span>
                <span className="ar-glance__name" style={hueVars(byId.get(b)!.accent)}>{shortOf(b)}</span>
              </>
            );
            const one = (a: string) => <span className="ar-glance__name" style={hueVars(byId.get(a)!.accent)}>{shortOf(a)}</span>;
            const items: Array<{ key: string; href: string; label: string; value: ReactNode; note?: ReactNode }> = [
              { key: 'near', href: '#ar-kin', label: uiT('archetypesPage.glanceNearest', locale), value: pair(...g.nearest) },
              { key: 'far', href: '#ar-kin', label: uiT('archetypesPage.glanceFarthest', locale), value: pair(...g.farthest) },
              {
                key: 'coh',
                href: '#ar-kin',
                label: uiT('archetypesPage.glanceCoherent', locale),
                value: one(g.coherent),
                note: g.looseCloser
                  ? fill('archetypesPage.glanceLooseCloser', { a: shortOf(g.loose), b: shortOf(g.looseCloser) })
                  : fill('archetypesPage.glanceLoose', { a: shortOf(g.loose) }),
              },
              {
                key: 'mem',
                href: '#ar-mem',
                label: uiT('archetypesPage.glanceMemory', locale),
                value: (
                  <>
                    {one(g.deepest.id)} <span className="ar-glance__num">{t(g.deepest.label, locale)}</span>
                  </>
                ),
                note: fill('archetypesPage.glanceShallow', { a: shortOf(g.shallowest.id), d: t(g.shallowest.label, locale) }),
              },
              ...(g.overlap
                ? [
                    {
                      key: 'ov',
                      href: '#ar-kin',
                      label: uiT('archetypesPage.glanceOverlap', locale),
                      value: (
                        <>
                          {one(g.overlap.from)}
                          <span className="ar-glance__and" aria-hidden="true">
                            {' → '}
                          </span>
                          {one(g.overlap.to)}
                        </>
                      ),
                      note: fill('archetypesPage.glanceOverlapNote', { n: g.overlap.n }),
                    },
                  ]
                : []),
            ];
            return items.map((it) => (
              <li key={it.key}>
                <a href={it.href}>
                  <span className="ar-glance__label">{it.label}</span>
                  <span className="ar-glance__value">{it.value}</span>
                  {it.note ? <span className="ar-glance__note">{it.note}</span> : null}
                </a>
              </li>
            ));
          })()}
        </ul>
      </section>

      {/* Souřadnice: archetyp na řádku, pět stupnic; od dávky 11 (2026-12-18) první oddíl stránky, nejlíp odpovídá
          na otázku, čím se archetypy liší (třetí průchod Astry) */}
      <section className="th-section th-section--first ar-axes-wrap" aria-labelledby="ar-axes">
        <NightChapter
          titleId="ar-axes"
          title={uiT('archetypesPage.axes', locale)}
          side={
            <>
            <a className="ar-band__go" href={withBase(base, '/vysvetlivky/#stupnice')}>
              {uiT('themesPage.coordinatesHelp', locale)}
            </a>
            </>
          }
        />
        <p className="ar-key">
          <span>
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M7 1l6 6l-6 6l-6 -6z" className="ar-key__mean" />
            </svg>
            {uiT('archetypesPage.axesKey', locale)}
          </span>
          <span>
            <i className="ar-key__range" aria-hidden="true" />
            {uiT('archetypesPage.axesRange', locale)}
          </span>
          <span>
            <i className="ar-key__atlas" aria-hidden="true" />
            {uiT('archetypesPage.axesAtlas', locale)}
          </span>
        </p>
        <div className="ar-axes" role="table">
          <div className="ar-axes__row ar-axes__head" role="row">
            <span role="columnheader"><span className="visually-hidden">{locale === 'cs' ? 'Archetyp' : 'Archetype'}</span></span>
            {AXIS_KEYS.map((k) => {
              const m = axisMeta(k);
              const name = uiT(AXIS_NAME[k], locale);
              return (
                <span key={k} role="columnheader" aria-sort={sortAxis === k ? 'descending' : 'none'}>
                  <button
                    type="button"
                    className={`ar-axes__sort${sortAxis === k ? ' is-on' : ''}`}
                    onClick={() => setSortAxis((s) => (s === k ? null : k))}
                    aria-label={fill('archetypesPage.axesSort', { x: name })}
                  >
                    {name}
                  </button>
                  <span className="ar-axes__poles">
                    <span>{axisPoleLabel(m, 'left', locale)}</span>
                    <span>{axisPoleLabel(m, 'right', locale)}</span>
                  </span>
                </span>
              );
            })}
          </div>
          {axisRows.map((c) => (
            <div key={c.id} className={`ar-axes__row${active === c.id ? ' is-on' : ''}`} role="row" style={hueVars(c.accent)} onMouseEnter={() => setActive(c.id)} onMouseLeave={() => setActive(null)}>
              <span role="rowheader" className="ar-axes__name">
                <a href={withBase(base, `/archetypy/${c.id}/`)}>{shortOf(c.id)}</a>
                <span className="ar-axes__n">{c.worlds.length}</span>
              </span>
              {AXIS_KEYS.map((k) => {
                const s = c.spread![k];
                const lean = leanOf(k, s.mean);
                return (
                  <span key={k} role="cell" className="ar-axes__cell" title={`${shortOf(c.id)}, ${uiT(AXIS_NAME[k], locale)}: ${nf(s.mean)} (${s.min}–${s.max})`}>
                    <span className="ar-axes__phone-name">{uiT(AXIS_NAME[k], locale)}</span>
                    <AxisCell mean={s.mean} min={s.min} max={s.max} atlas={data.atlasMean[k]} />
                    <AxisUnder lean={lean} mean={nf(s.mean)} min={s.min} max={s.max} />
                  </span>
                );
              })}
            </div>
          ))}
          {/* pata: čísla stupnice pod sebou s archetypy, pod nimi zvlášť průměr atlasu (2026-12-13, majitel) */}
          <div className="ar-axes__row ar-axes__foot" role="row" aria-hidden="true">
            <span />
            {AXIS_KEYS.map((k) => (
              <span key={k} className="ar-axes__cell">
                <AxisEnds />
              </span>
            ))}
          </div>
          <div className="ar-axes__row ar-axes__atlasrow" role="row">
            <span role="rowheader" className="ar-axes__footname">
              {uiT('archetypesPage.axesAtlasRow', locale)}
            </span>
            {AXIS_KEYS.map((k) => (
              <span key={k} role="cell" className="ar-axes__cell">
                <AxisAtlas atlas={data.atlasMean[k]} label={nf(data.atlasMean[k])} />
              </span>
            ))}
          </div>
        </div>
        {/* telefon: souřadnice pod sebou, v každé sedm archetypů (rozbor, Rozcestník) */}
        <div className="ar-axes-phone">
          {/* telefon: souřadnice jako záložky (2026-12-13, majitel), jedna souřadnice se sedmi archetypy */}
          <div className="ar-axes-phone__tabs" role="tablist" aria-label={uiT('archetypesPage.axes', locale)} onKeyDown={onTablistKey}>
            {AXIS_KEYS.map((k) => (
              <button key={k} type="button" role="tab" aria-selected={phoneAxis === k} tabIndex={phoneAxis === k ? 0 : -1} className={phoneAxis === k ? 'is-on' : undefined} onClick={() => setPhoneAxis(k)}>
                {uiT(AXIS_NAME[k], locale)}
              </button>
            ))}
          </div>
          {AXIS_KEYS.filter((k) => k === phoneAxis).map((k) => {
            const m = axisMeta(k);
            return (
              <div key={k} className="ar-axes-phone__block">
                <p className="ar-axes-phone__head">
                  <span className="ar-axes-phone__name">{uiT(AXIS_NAME[k], locale)}</span>
                  <span className="ar-axes__poles">
                    <span>{axisPoleLabel(m, 'left', locale)}</span>
                    <span>{axisPoleLabel(m, 'right', locale)}</span>
                  </span>
                </p>
                {cards
                  .filter((c) => c.spread)
                  .map((c) => {
                    const sp = c.spread![k];
                    const lean = leanOf(k, sp.mean);
                    return (
                      <p key={c.id} className="ar-axes-phone__row" style={hueVars(c.accent)}>
                        <a href={withBase(base, `/archetypy/${c.id}/`)}>{shortOf(c.id)}</a>
                        <AxisCell mean={sp.mean} min={sp.min} max={sp.max} atlas={data.atlasMean[k]} />
                        <AxisUnder lean={lean} mean={nf(sp.mean)} min={sp.min} max={sp.max} />
                      </p>
                    );
                  })}
                <p className="ar-axes-phone__row ar-axes-phone__foot" aria-hidden="true">
                  <span />
                  <AxisEnds />
                </p>
                <p className="ar-axes-phone__row ar-axes-phone__atlas">
                  <span>{uiT('archetypesPage.axesAtlasRow', locale)}</span>
                  <AxisAtlas atlas={data.atlasMean[k]} label={nf(data.atlasMean[k])} />
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sedm archetypů: rozcestník */}
      <section className="th-section ar-cards-wrap" aria-labelledby="ar-all">
        <NightChapter
          titleId="ar-all"
          title={uiT('archetypesPage.all', locale)}
          side={
            <>
            <a className="ar-band__go" href={withBase(base, '/vysvetlivky/#charakter')}>
              {uiT('archetypesPage.allHelp', locale)}
            </a>
            </>
          }
        />
        <ul className="ar-cards">
          {cards.map((c) => (
            <li
              key={c.id}
              className={`ar-card${active === c.id ? ' is-on' : ''}${openCards.has(c.id) ? ' is-open' : ''}`}
              style={hueVars(c.accent)}
              onMouseEnter={() => setActive(c.id)}
              onMouseLeave={() => setActive(null)}
            >
              <h3 className="ar-card__name">
                <a href={withBase(base, `/archetypy/${c.id}/`)}>{t(c.title, locale)}</a>
              </h3>
              <p className="ar-card__thesis">{t(c.thesis, locale)}</p>
              <p className="ar-card__print">
                <span className="ar-card__cells">
                  {c.worlds.map((w) => (
                    <a key={w.id} href={withBase(base, worldPath(w.id))} data-name={t(w.title, locale)} aria-label={t(w.title, locale)} />
                  ))}
                </span>
                <span className="ar-card__n">{worldsCountLabel(c.worlds.length, locale)}</span>
              </p>
              {/* telefon: poetika a typické až po klepnutí (2026-12-13, majitel: úsporné karty) */}
              <button
                type="button"
                className="ar-card__more"
                aria-expanded={openCards.has(c.id)}
                onClick={() =>
                  setOpenCards((s) => {
                    const n = new Set(s);
                    if (n.has(c.id)) n.delete(c.id);
                    else n.add(c.id);
                    return n;
                  })
                }
              >
                <span className="ar-card__plus" aria-hidden="true" />
                {uiT(openCards.has(c.id) ? 'archetypesPage.cardLess' : 'archetypesPage.cardMore', locale)}
              </button>
              <div className="ar-card__foot">
                {c.poetics ? (
                  <a className="ar-card__poetics" href={withBase(base, `/poetika-svetu/?archetyp=${c.id}#od-slova-k-hraci`)} >
                    <span className="visually-hidden">{`${uiT('chapterPage.poeticsGo', locale)}: ${t(c.title, locale)}`}</span>
                    <span aria-hidden="true">
                    <ShareGlyph
                      counts={c.poetics}
                      own={ownFrom}
                      atlas={data.poeticsAtlas}
                      className="ar-card__glyph"
                      titles={data.rings.map((r, k) => `${t(r, locale)}: ${c.poetics![k]}`)}
                    />
                    </span>
                  </a>
                ) : null}
                <div className="ar-card__facts">
                {c.poetics ? (
                  <p className="ar-card__typical">
                    {(() => {
                      const over = overRings(c.poetics, data.poeticsAtlas);
                      if (!over.length) return <span className="ar-card__plain">{uiT('archetypesPage.poeticsNone', locale)}</span>;
                      return (
                        <>
                          <span className="ar-card__label">{uiT(over.length > 1 ? 'archetypesPage.poeticsOverMany' : 'archetypesPage.poeticsOver', locale)}</span>
                          {joinList(over.map((k) => t(data.rings[k], locale)), locale)}
                        </>
                      );
                    })()}
                  </p>
                ) : null}
                {/* Typické po druzích: Typické téma, Typické dilema… (2026-12-13, majitel) */}
                {(['theme', 'sin', 'dilemma', 'mystery', 'poetics'] as const).map((part) => {
                  const items = c.typical.filter((o) => o.part === part);
                  if (!items.length) return null;
                  return (
                    <p key={part} className="ar-card__typical">
                      <span className="ar-card__label">{uiT(`archetypesPage.typical_${part}${items.length > 1 ? 's' : ''}`, locale)}</span>
                      {items.map((o, k) => (
                        <Fragment key={o.href}>
                          {k ? <span aria-hidden="true">, </span> : null}
                          <a href={withBase(base, o.href)}>{t(o.label, locale)}</a>
                        </Fragment>
                      ))}
                    </p>
                  );
                })}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Charakter světů: vybrané pole, hodnoty × archetypy */}
      <section className="th-section ar-char-wrap" aria-labelledby="ar-char">
        <NightChapter
          titleId="ar-char"
          title={uiT('archetypesPage.character', locale)}
          side={
            <>
            <a className="ar-band__go" href={withBase(base, groupHelp[group][0])}>
              {uiT(groupHelp[group][1], locale)}
            </a>
            </>
          }
        />
        <div className="ar-char__bar">
          <div className="ar-char__groups" role="group" aria-label={uiT('archetypesPage.character', locale)}>
            {(['character', 'core', 'themes'] as const).map((g) => (
              <button key={g} type="button" aria-pressed={group === g} className={group === g ? 'is-on' : undefined} onClick={() => group !== g && pickGroup(g)}>
                {uiT(`archetypesPage.group_${g}`, locale)}
              </button>
            ))}
          </div>
          {group !== 'themes' ? (
          <div className="ar-char__tabs" role="tablist" aria-label={uiT('archetypesPage.characterField', locale)} onKeyDown={onTablistKey}>
            {data.character.filter((f) => f.group === group).map((f) => (
              <button key={f.field} type="button" role="tab" aria-selected={f.field === field} tabIndex={f.field === field ? 0 : -1} className={f.field === field ? 'is-on' : undefined} onClick={() => setField(f.field)}>
                {uiT(f.label, locale)}
              </button>
            ))}
          </div>
          ) : null}
          <p className="ar-char__sort">
            <span className="ar-char__sortlabel">{uiT('archetypesPage.characterSort', locale)}</span>
            {(['natural', 'count'] as const).map((s) => (
              <button key={s} type="button" aria-pressed={charSort === s} className={charSort === s ? 'is-on' : undefined} onClick={() => setCharSort(s)}>
                {uiT(s === 'count' ? 'archetypesPage.characterSortCount' : fieldRaw.natural === 'scale' ? 'archetypesPage.characterSortScale' : 'archetypesPage.characterSortAlpha', locale)}
              </button>
            ))}
          </p>
        </div>
        <div className="ar-char" role="table" aria-label={uiT(fieldData.label, locale)} style={{ '--ar-cols': cards.length } as CSSProperties}>
          <div className="ar-char__row ar-char__head" role="row">
            <span role="columnheader"><span className="visually-hidden">{locale === 'cs' ? 'Archetyp' : 'Archetype'}</span></span>
            {cards.map((c) => (
              <span key={c.id} role="columnheader" className="ar-char__arch" style={hueVars(c.accent)}>
                <a href={withBase(base, `/archetypy/${c.id}/`)} title={shortOf(c.id)}>
                  <span className="ar-char__archname">{shortOf(c.id)}</span>
                </a>
              </span>
            ))}
          </div>
          {fieldData.values.map((v) => (
            <div key={v.label.en} className="ar-char__row" role="row">
              <span role="rowheader" className="ar-char__value">
                {v.href ? <a href={withBase(base, v.href)}>{t(v.label, locale)}</a> : t(v.label, locale)}
                <span className="ar-char__total">{v.total}</span>
              </span>
              {cards.map((c) => {
                const list = v.by[c.id] ?? [];
                return (
                  <span key={c.id} role="cell" className={`ar-char__cell${leadOf.get(c.id) === v.label.en ? ' is-lead' : ''}`} style={hueVars(c.accent)}>
                    {list.map((w) => (
                      <a key={w.id} href={withBase(base, worldPath(w.id))} data-name={t(w.title, locale)} aria-label={t(w.title, locale)} />
                    ))}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        <p className="ar-key ar-key--char">
          <span>
            <i className="ar-key__square" aria-hidden="true" />
            {uiT('archetypesPage.characterSquare', locale)}
          </span>
          <span>
            <i className="ar-key__lead" aria-hidden="true" />
            {uiT('archetypesPage.characterLead', locale)}
          </span>
        </p>
      </section>

      {/* Paměť světů: každý svět ryskou na jedné logaritmické stupnici */}
      <section className="th-section ar-mem-wrap" aria-labelledby="ar-mem">
        <NightChapter
          titleId="ar-mem"
          title={uiT('archetypesPage.memory', locale)}
          side={
            <>
            <span className="ar-band__links">
              <a className="ar-band__go" href={withBase(base, '/vysvetlivky/#hlubina')}>
                {uiT('archetypesPage.memoryHelp', locale)}
              </a>
              <a className="ar-band__go" href={withBase(base, '/hlubina-casu/')}>
                {uiT('archetypesPage.memoryGo', locale)}
              </a>
            </span>
            </>
          }
        />
        <p className="ar-key">
          <span>
            <i className="ar-key__tick" aria-hidden="true" />
            {uiT('archetypesPage.memoryKey', locale)}
          </span>
          <span>
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M7 1l6 6l-6 6l-6 -6z" className="ar-key__mean" />
            </svg>
            {uiT('archetypesPage.memoryMedian', locale)}
          </span>
          <span>
            <i className="ar-key__atlas" aria-hidden="true" />
            {`${uiT('archetypesPage.memoryAtlas', locale)} ${t(data.atlasMedianLabel, locale)}`}
          </span>
          <span>
            <i className="ar-key__myth" aria-hidden="true" />
            {uiT('archetypesPage.memoryMyth', locale)}
          </span>
        </p>
        <div className="ar-mem">
          <div className="ar-mem__row ar-mem__scale" aria-hidden="true">
            <span />
            <span ref={memRef} className="ar-mem__measure">
            <svg viewBox={`0 0 ${memW} 30`}>
              {ticks.filter((v, k) => (memW >= 560 || k % 2 === 0) && (memW >= 560 || v !== 1)).map((v) => (
                <text key={v} x={mx(v)} y={20}>
                  {tickLabel(v)}
                </text>
              ))}
              <text x={memW - 18} y={20} className="ar-mem__now-label">
                {uiT('archetypesPage.memoryNow', locale)}
              </text>
              <text x={4} y={20} className="ar-mem__myth-label">
                {uiT('archetypesPage.memoryMythShort', locale)}
              </text>
            </svg>
            </span>
          </div>
          {cards.map((c) => {
            const near = memHover && memHover.row === c.id ? memHover.ids : [];
            const picked = memPick && memPick.row === c.id ? memPick : null;
            const named = c.memory.filter((m) => near.includes(m.id));
            return (
            <div key={c.id} className={`ar-mem__row${active === c.id ? ' is-on' : ''}`} style={hueVars(c.accent)} onMouseEnter={() => setActive(c.id)} onMouseLeave={() => setActive(null)}>
              <span className="ar-mem__name">
                <a href={withBase(base, `/hlubina-casu/?archetyp=${c.id}`)}>{shortOf(c.id)}</a>
                <span className="ar-mem__median">{t(c.medianLabel, locale)}</span>
              </span>
              <span className="ar-mem__track">
              <svg
                viewBox={`0 0 ${memW} 44`}
                role="group"
                aria-label={fill('archetypesPage.memoryMedianOf', { x: shortOf(c.id), d: t(c.medianLabel, locale) })}
                className={near.length ? 'is-pointing' : undefined}
                onMouseMove={(e) => {
                  const ids = memNear(c.memory, e.clientX - e.currentTarget.getBoundingClientRect().left);
                  setMemHover(ids.length ? { row: c.id, ids } : null);
                }}
                onMouseLeave={() => setMemHover(null)}
                onClick={(e) => {
                  const x = e.clientX - e.currentTarget.getBoundingClientRect().left;
                  const ids = memNear(c.memory, x);
                  if (ids.length === 1) window.location.href = withBase(base, worldPath(ids[0]));
                  else if (ids.length > 1) setMemPick({ row: c.id, ids, x });
                }}
              >
                {ticks.map((v) => (
                  <line key={v} className="ar-mem__grid" x1={mx(v)} x2={mx(v)} y1={0} y2={44} />
                ))}
                <line className="ar-mem__now" x1={memW - 18} x2={memW - 18} y1={4} y2={40} />
                <line className="ar-mem__atlas" x1={mx(data.atlasMedian)} x2={mx(data.atlasMedian)} y1={0} y2={44} />
                {c.memory.map((m) =>
                  m.years > 0 ? (
                    <a key={m.id} href={withBase(base, worldPath(m.id))} onFocus={() => setMemHover({ row: c.id, ids: [m.id] })} onBlur={() => setMemHover(null)}>
                      <title>{`${t(m.title, locale)}: ${t(m.label, locale)}`}</title>
                      <line className={`ar-mem__world${near.includes(m.id) ? ' is-on' : ''}`} x1={mx(m.years)} x2={mx(m.years)} y1={6} y2={28} />
                    </a>
                  ) : (
                    <a key={m.id} href={withBase(base, worldPath(m.id))} onFocus={() => setMemHover({ row: c.id, ids: [m.id] })} onBlur={() => setMemHover(null)}>
                      <title>{`${t(m.title, locale)}: ${uiT('archetypesPage.memoryMyth', locale)}`}</title>
                      <circle className={`ar-mem__myth${near.includes(m.id) ? ' is-on' : ''}`} cx={mythPad / 2 - 2} cy={17} r={5.5} />
                    </a>
                  ),
                )}
                {c.median > 0 ? <path className="ar-mem__median-mark" d={`M${mx(c.median)} 28l8 8l-8 8l-8 -8z`} /> : null}
              </svg>
              {picked ? (
                <span className="ar-mem__pick" style={{ left: `${Math.min(Math.max(picked.x, 90), memW - 90)}px` }} role="dialog" aria-label={shortOf(c.id)}>
                  <button type="button" className="ar-mem__pickclose" onClick={() => setMemPick(null)} aria-label={uiT('archetypesPage.kinUnpin', locale)}>
                    ×
                  </button>
                  {c.memory
                    .filter((m) => picked.ids.includes(m.id))
                    .map((m) => (
                      <a key={m.id} href={withBase(base, worldPath(m.id))}>
                        <span>{t(m.title, locale)}</span>
                        <span className="ar-mem__pickyears">{m.years > 0 ? t(m.label, locale) : uiT('archetypesPage.memoryMyth', locale)}</span>
                      </a>
                    ))}
                </span>
              ) : null}
              </span>
              <span className="ar-mem__hover" aria-live="polite">
                {named.map((m, k) => (
                  <Fragment key={m.id}>
                    {k ? (k === named.length - 1 ? (locale === 'cs' ? ' a ' : ' and ') : ', ') : null}
                    {t(m.title, locale)} <b>{m.years > 0 ? t(m.label, locale) : uiT('archetypesPage.memoryMyth', locale)}</b>
                  </Fragment>
                ))}
              </span>
            </div>
            );
          })}
        </div>
      </section>

      {/* Příbuznost a přesahy: mřížka 7 × 7 */}
      <section className="th-section ar-kin-wrap" aria-labelledby="ar-kin">
        <NightChapter
          titleId="ar-kin"
          title={uiT('archetypesPage.kin', locale)}
          side={
            <>
            <a className="ar-band__go" href={withBase(base, '/vysvetlivky/#pribuznost')}>
              {uiT('archetypesPage.kinHelp', locale)}
            </a>
            </>
          }
        />
        <div className="ar-kin" ref={kinRef}>
          <div className="ar-kin__grid" role="table" style={{ '--ar-cols': cards.length } as CSSProperties} onMouseLeave={() => setHoverCell(null)}>
            <div className="ar-kin__row" role="row">
              <span role="columnheader"><span className="visually-hidden">{locale === 'cs' ? 'Archetyp' : 'Archetype'}</span></span>
              {cards.map((c) => (
                <span key={c.id} role="columnheader" className={`ar-kin__col${cell && (cell.b === c.id || cell.a === c.id) ? ' is-on' : ''}`} style={hueVars(c.accent)}>
                  <span className="ar-kin__colname">{nameOf(c.id)}</span>
                </span>
              ))}
            </div>
            {cards.map((r) => (
              <div key={r.id} className="ar-kin__row" role="row">
                <span role="rowheader" className={`ar-kin__rowname${cell && (cell.a === r.id || cell.b === r.id) ? ' is-on' : ''}`} style={hueVars(r.accent)}>
                  {nameOf(r.id)}
                </span>
                {cards.map((c) => {
                  const k = cellOf.get(`${r.id}|${c.id}`)!;
                  const dots = overIn(r.id, c.id);
                  const on = cell && cell.a === r.id && cell.b === c.id;
                  const isPinned = pinned && pinned.a === r.id && pinned.b === c.id;
                  return (
                    <span key={c.id} role="cell">
                      <button
                        type="button"
                        className={`ar-kin__cell${on ? ' is-on' : ''}${isPinned ? ' is-pinned' : ''}`}
                        style={{ '--tone': `${tone(k.avg)}%`, ...hueVars(r.accent) } as CSSProperties}
                        onMouseEnter={() => setHoverCell(k)}
                        onFocus={() => setHoverCell(k)}
                        onBlur={() => setHoverCell(null)}
                        onClick={() => setPinned((p) => (p && p.a === k.a && p.b === k.b ? null : k))}
                        aria-label={r.id === c.id ? `${shortOf(r.id)}: ${uiT('archetypesPage.kinWithin', locale)}` : `${shortOf(r.id)} × ${shortOf(c.id)}`}
                      >
                        {/* tečky přesahů vráceny 2026-12-13 (majitel): řádek = hlavní archetyp, sloupec = přesah */}
                        {dots.length ? (
                          <span className="ar-kin__dots" aria-hidden="true">
                            {dots.map((o) => (
                              <i key={o.id} />
                            ))}
                          </span>
                        ) : null}
                      </button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
          <aside className="ar-kin__side">
            <div className="ar-kin__legend">
              <p className="ar-kin__scale">
                <span>{uiT('archetypesPage.kinFar', locale)}</span>
                <span className="ar-kin__swatches" aria-hidden="true">
                  {[6, 22, 38, 54, 70].map((v) => (
                    <i key={v} style={{ '--tone': `${v}%` } as CSSProperties} />
                  ))}
                </span>
                <span>{uiT('archetypesPage.kinNear', locale)}</span>
              </p>
              <p className="ar-kin__keyline">
                <i className="ar-kin__keydot" aria-hidden="true" />
                {uiT('archetypesPage.kinDot', locale)}
              </p>
              <p className="ar-kin__keynote">{uiT('archetypesPage.kinDotRow', locale)}</p>
            </div>
            <div className="ar-kin__arcs">
              <p className="ar-kin__arcstitle">{uiT('archetypesPage.overlaps', locale)}</p>
              <OverlapArcs
                nodes={cards.map((c) => ({ id: c.id, name: nameOf(c.id), accent: c.accent }))}
                flows={flows}
                on={cell ? { a: cell.a, b: cell.b } : null}
                onHover={(f) => setHoverCell(f ? cellOf.get(`${f.from}|${f.to}`)! : null)}
                onPick={(f) => setPinned(cellOf.get(`${f.from}|${f.to}`)!)}
                label={uiT('archetypesPage.overlaps', locale)}
              />
              <p className="ar-kin__keynote">{uiT('archetypesPage.overlapsKey', locale)}</p>
            </div>
            <div className="ar-kin__detail" aria-live="polite">
              {detail}
            </div>
          </aside>
        </div>
      </section>

      <nav className="th-end" aria-labelledby="ar-end-h">
        <p className="th-end__label" id="ar-end-h">
          {uiT('themesPage.more', locale)}
        </p>
        <ul>
          <li>
            <a href={withBase(base, '/more-svetu/')}>
              {uiT('archetypesPage.seaGo', locale)}
            </a>
          </li>
          <li>
            <a href={withBase(base, '/atlas/')}>{uiT('chapterPage.inAtlas', locale)}</a>
          </li>
          <li>
            <a href={withBase(base, '/poetika-svetu/#archetypy')}>{uiT('narrPage.archsTitle', locale)}</a>
          </li>
          <li>
            <a href={withBase(base, '/hlubina-casu/')}>{uiT('archetypesPage.memoryGo', locale)}</a>
          </li>
          <li>
            <a href={withBase(base, '/temata/')}>{uiT('themesPage.all', locale)}</a>
          </li>
        </ul>
      </nav>
    </article>
  );
}
