/**
 * Panel ladění plynulosti (`?ladeni`). Měří každý tah po mapě a každý samovolný pohyb (přelet kamery,
 * plavba lodi; `dbgAnim` v `debug.ts`): délky snímků, zadrhnutí (snímek delší než
 * dvojnásobek obnovy displeje) a co se v tom snímku stalo – R = překreslení Reactu, V = obnova vrstev SVG,
 * P = kresba plátna delší než polovina snímku, D = dlouhá úloha. Přepínače vypnou části mapy, aby šlo poznat,
 * která z nich brzdí. „Kopírovat“ dá do schránky text pro konverzaci.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { RefObject } from 'react';
import { dbg } from './debug';

type Props = { target: RefObject<HTMLElement | null> };

const TOGGLES = [
  ['nofx', 'plátno'],
  ['still', 'animace SVG'],
  ['notop', 'vrchní vrstva'],
  ['nobase', 'základní vrstva'],
] as const;

type Frame = { t: number; d: number; r: number; v: number; p: number };

const pct = (a: number[], p: number) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0);

/** Panel až po načtení stránky (ne při sestavení) a do těla stránky, nad mapu i v celé obrazovce. */
export function DebugPanel(props: Props) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(dbg.on), []);
  return ready ? createPortal(<Panel {...props} />, document.body) : null;
}

function Panel({ target }: Props) {
  const [lines, setLines] = useState<string[]>([]);
  const [hz, setHz] = useState(0);
  const [off, setOff] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [small, setSmall] = useState(false);
  const rec = useRef<{ frames: Frame[]; long: number[]; t0: number; base: typeof dbg; raf: number; stopAt: number; label: string } | null>(null);
  const hzRef = useRef(60);

  // obnova displeje: medián snímků v klidu
  useEffect(() => {
    const ds: number[] = [];
    let last = 0;
    let raf = 0;
    const tick = (t: number) => {
      if (last) ds.push(t - last);
      last = t;
      if (ds.length < 90) raf = requestAnimationFrame(tick);
      else {
        const m = [...ds].sort((a, b) => a - b)[45];
        hzRef.current = Math.round(1000 / m);
        setHz(hzRef.current);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const longs: number[] = [];
    let po: PerformanceObserver | null = null;
    try {
      po = new PerformanceObserver((l) => l.getEntries().forEach((e) => rec.current && longs.push(e.startTime, e.duration)));
      po.observe({ entryTypes: ['longtask'] });
    } catch {
      po = null;
    }
    const finish = () => {
      const r = rec.current;
      if (!r) return;
      cancelAnimationFrame(r.raf);
      rec.current = null;
      const fr = r.frames.slice(1);
      if (fr.length < 5) return;
      const frameMs = 1000 / hzRef.current;
      const ds = fr.map((f) => f.d).sort((a, b) => a - b);
      const sum = ds.reduce((a, c) => a + c, 0);
      const jank = fr.filter((f) => f.d > frameMs * 2);
      const why = jank
        .map((f) => {
          const tags = (f.r ? 'R' : '') + (f.v ? 'V' : '') + (f.p ? 'P' : '');
          const lt = longs.some((s, i) => i % 2 === 0 && s < f.t && s + longs[i + 1] > f.t - f.d) ? 'D' : '';
          return `${Math.round(f.t - r.t0)}:${Math.round(f.d)}${tags || lt ? ' ' + tags + lt : ''}`;
        })
        .slice(0, 14);
      const draws = dbg.draws - r.base.draws;
      const line =
        `${r.label} ${((fr[fr.length - 1].t - r.t0) / 1000).toFixed(1)} s · snímků ${fr.length} · průměr ${(sum / fr.length).toFixed(1)} ms · p95 ${pct(ds, 0.95).toFixed(0)} · max ${ds[ds.length - 1].toFixed(0)}` +
        ` · zadrhnutí ${jank.length} · dlouhé úlohy ${longs.length / 2}` +
        ` · React ${dbg.renders - r.base.renders} · vrstvy ${dbg.refreshes - r.base.refreshes} · pohybů ${dbg.moves - r.base.moves}` +
        ` · plátno ${draws ? `${draws}× ${((dbg.drawMs - r.base.drawMs) / draws).toFixed(1)} ms (max ${dbg.drawMax.toFixed(0)})` : 'nekreslí'}` +
        (why.length ? `\n   zadrhnutí [ms od začátku:délka]: ${why.join(' | ')}` : '');
      longs.length = 0;
      setLines((ls) => [line, ...ls].slice(0, 8));
    };
    const start = (label = 'tah') => {
      if (rec.current) {
        rec.current.stopAt = 0;
        if (!rec.current.label.includes(label)) rec.current.label += ` + ${label}`;
        return;
      }
      longs.length = 0;
      dbg.drawMax = 0;
      const base = { ...dbg };
      let last = performance.now();
      let seen = { r: dbg.renders, v: dbg.refreshes, ms: dbg.drawMs, n: dbg.draws };
      const r = { frames: [] as Frame[], long: longs, t0: last, base, raf: 0, stopAt: 0, label };
      const tick = (t: number) => {
        const frameMs = 1000 / hzRef.current;
        const drawDelta = dbg.draws > seen.n ? (dbg.drawMs - seen.ms) / (dbg.draws - seen.n) : 0;
        r.frames.push({ t, d: t - last, r: dbg.renders - seen.r, v: dbg.refreshes - seen.v, p: drawDelta > frameMs / 2 ? 1 : 0 });
        seen = { r: dbg.renders, v: dbg.refreshes, ms: dbg.drawMs, n: dbg.draws };
        last = t;
        if (r.stopAt && t > r.stopAt) finish();
        else r.raf = requestAnimationFrame(tick);
      };
      r.raf = requestAnimationFrame(tick);
      rec.current = r;
    };
    // po puštění se měří ještě chvíli (setrvačnost a obnova vrstev po zastavení)
    const end = () => {
      if (rec.current) rec.current.stopAt = performance.now() + 900;
    };
    const down = () => start('tah');
    // přelet kamery a plavba lodi: začátek a konec hlásí mapa (debug.ts, dbgAnim)
    let running = 0;
    const onAnim = (e: Event) => {
      const { label, start: begin } = (e as CustomEvent<{ label: string; start: boolean }>).detail;
      if (begin) {
        running += 1;
        start(label);
      } else {
        running = Math.max(0, running - 1);
        // měří se, dokud neskončí poslední ze souběžných pohybů (přelet kamery běží s plavbou)
        if (!running) end();
      }
    };
    el.addEventListener('pointerdown', down, true);
    window.addEventListener('pointerup', end, true);
    window.addEventListener('pointercancel', end, true);
    window.addEventListener('sc-dbg-anim', onAnim);
    return () => {
      window.removeEventListener('sc-dbg-anim', onAnim);
      el.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointerup', end, true);
      window.removeEventListener('pointercancel', end, true);
      po?.disconnect();
    };
  }, [target]);

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    for (const [k] of TOGGLES) el.classList.toggle(`sc-dbg-${k}`, Boolean(off[k]));
  }, [off, target]);

  const info = () => {
    const w = window;
    return `HBW ladění · ${new Date().toISOString().slice(0, 16)} · ${navigator.userAgent.replace(/.*\((.*?)\).*Chrome\/([\d]+).*/, '$1 · Chrome $2')} · okno ${w.innerWidth}×${w.innerHeight} @${w.devicePixelRatio} · obnova ${hz} Hz · vypnuto: ${
      TOGGLES.filter(([k]) => off[k])
        .map(([, l]) => l)
        .join(', ') || 'nic'
    } · ${location.search}`;
  };
  const copy = async () => {
    const text = [info(), ...[...lines].reverse()].join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={`sc-dbg${small ? ' is-small' : ''}`} onPointerDown={(e) => e.stopPropagation()}>
      <div className="sc-dbg__bar">
        <strong>Ladění · {hz || '…'} Hz</strong>
        <button type="button" onClick={copy}>
          {copied ? 'Zkopírováno' : 'Kopírovat'}
        </button>
        <button type="button" onClick={() => setLines([])}>
          Smazat
        </button>
        <button type="button" onClick={() => setSmall((s) => !s)}>
          {small ? '▴' : '▾'}
        </button>
      </div>
      {!small && (
        <>
          <div className="sc-dbg__toggles">
            Vypnout:
            {TOGGLES.map(([k, l]) => (
              <label key={k}>
                <input type="checkbox" checked={Boolean(off[k])} onChange={(e) => setOff((o) => ({ ...o, [k]: e.target.checked }))} /> {l}
              </label>
            ))}
          </div>
          <ol className="sc-dbg__lines">
            {lines.length ? lines.map((l, i) => <li key={lines.length - i}>{l}</li>) : <li>Táhni po mapě nebo pusť plavbu, po skončení pohybu se tu ukáže měření.</li>}
          </ol>
        </>
      )}
    </div>
  );
}
