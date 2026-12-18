import { useMemo, useState, type CSSProperties } from 'react';
import { t, uiT, type Locale } from '../../lib/i18n';
import { joinList } from '../../lib/list-join';
import { withBase } from '../../lib/base-url';
import type { NarrPageFamily, NarrPageTechnique, NarrPageTool, NarrPageWorld } from './NarrationPage';
import { fixZ } from '../../lib/cz-prep';
import { worldPath } from '../../lib/paths';

const MAX = 5;
const hue = (accent: { light: string; dark: string }) =>
  ({ '--nv-hue-l': accent.light, '--nv-hue-d': accent.dark }) as CSSProperties;

type Props = {
  base: string;
  locale: Locale;
  rings: NarrPageFamily[];
  techniques: NarrPageTechnique[];
  tools: NarrPageTool[];
  worlds: NarrPageWorld[];
  chapterName: (id: string) => string;
  onOpenWorld: (id: string) => void;
};

/**
 * Kterou poetiku máš rád? (druhé kolo rozboru Poetiky, B5, 2026-12-11, majitel: zkusíme): čtenář vybere dva až pět
 * způsobů vyprávění a dostane tři světy, které jich sdílejí nejvíc. Žádná příbuznost ani procenta, jen počet shod
 * (příbuznost počítá jen compare.ts); při shodě vyhraje svět s menším počtem způsobů (vybrané v něm víc vynikají).
 */
export default function PoeticsCompass({ base, locale, rings, techniques, tools, worlds, chapterName, onOpenWorld }: Props) {
  const [picked, setPicked] = useState<string[]>([]);
  const waysOf = useMemo(() => {
    const ringIds = new Set(rings.map((r) => r.id));
    const map = new Map<string, Set<string>>();
    for (const tool of tools) if (ringIds.has(tool.ring)) map.set(tool.world, (map.get(tool.world) ?? new Set()).add(tool.technique));
    return map;
  }, [tools, rings]);
  const techName = (id: string) => t(techniques.find((x) => x.id === id)?.label ?? { en: id }, locale);

  const toggle = (id: string) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= MAX ? cur : [...cur, id]));

  const results = useMemo(() => {
    if (picked.length < 2) return [];
    return worlds
      .map((w) => {
        const ways = waysOf.get(w.id) ?? new Set<string>();
        return { w, hits: picked.filter((x) => ways.has(x)), size: ways.size };
      })
      .filter((r) => r.hits.length > 0)
      .sort((a, b) => b.hits.length - a.hits.length || a.size - b.size || t(a.w.title, locale).localeCompare(t(b.w.title, locale), locale))
      .slice(0, 3);
  }, [picked, worlds, waysOf, locale]);

  const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

  return (
    <section className="nv-compass" id="tvoje-poetika" aria-labelledby="nv-compass-h">
      <div className="nv-compass__inner">
        <h2 className="nv-compass__title" id="nv-compass-h">
          {uiT('narrPage.compassTitle', locale)}
        </h2>
        <p className="nv-compass__lead">{uiT('narrPage.compassLead', locale)}</p>

        <div className="nv-compass__rings">
          {rings.map((r) => (
            <fieldset key={r.id} className={`nv-compass__ring${r.own ? ' is-own' : ''}`}>
              <legend>{t(r.label, locale)}</legend>
              {techniques
                .filter((x) => x.family === r.id)
                .map((x) => {
                  const on = picked.includes(x.id);
                  return (
                    <label key={x.id} className={`nv-compass__way${on ? ' is-on' : ''}${!on && picked.length >= MAX ? ' is-full' : ''}`}>
                      <input type="checkbox" checked={on} disabled={!on && picked.length >= MAX} onChange={() => toggle(x.id)} />
                      <span>{t(x.label, locale)}</span>
                    </label>
                  );
                })}
            </fieldset>
          ))}
        </div>

        <div className="nv-compass__out" aria-live="polite">
          {picked.length < 2 ? (
            <p className="nv-compass__hint">{fill(uiT('narrPage.compassHint', locale), { n: String(picked.length) })}</p>
          ) : results.length ? (
            <>
              <p className="nv-compass__label">{uiT('narrPage.compassResult', locale)}</p>
              <ol className="nv-compass__list">
                {results.map(({ w, hits }) => (
                  <li key={w.id} style={hue(w.accent)}>
                    <p className="nv-compass__arch">{chapterName(w.chapterId)}</p>
                    <button type="button" className="nv-compass__world" onClick={() => onOpenWorld(w.id)}>
                      {t(w.title, locale)}
                    </button>
                    <p className="nv-compass__hits">
                      {fixZ(fill(uiT('narrPage.compassHits', locale), { c: String(hits.length), n: String(picked.length) }))}{' '}
                      {joinList(hits.map(techName), locale)}
                    </p>
                    <a className="nv-compass__go" href={withBase(base, worldPath(w.id))}>
                      {uiT('narrPage.sheetWorld', locale)}
                    </a>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p className="nv-compass__hint">{uiT('narrPage.compassNone', locale)}</p>
          )}
          {picked.length ? (
            <button type="button" className="nv-controls__clear" onClick={() => setPicked([])}>
              {uiT('narrPage.compassClear', locale)}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
