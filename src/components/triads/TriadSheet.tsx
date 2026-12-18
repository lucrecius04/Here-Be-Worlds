import { useEffect, useRef } from 'react';
import { t, uiT } from '../../lib/i18n';
import { useDialogFocus } from '../../lib/use-dialog-focus';
import { useMediaQuery } from '../../lib/page-flow';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { MYSTERY_HOLDERS, MYSTERY_SUBTYPES, WORLD_TRIAD_TYPES, alsoOf, type TriadPart } from '../../lib/triad-types';
import { CREATURE_NAMES, CreatureGlyph } from '../seachart/glyphs';
import { AlsoReach, PART_LABEL, TypeLink, WorldLink, useGallery } from './parts';
import { TriadGlyph } from './glyphs';
import { hueVars } from './shared';
import { worldPath } from '../../lib/paths';

/**
 * List triády jednoho světa (dávka 1 rozboru Galerie triád): tři části triády pohromadě, s typy a hraničními
 * případy, světy se stejným tahem od viny k otázce, příšery z Moře světů a cesty dál. Na počítači panel vpravo,
 * na telefonu list zespodu. Esc a klik mimo zavře.
 */
export default function TriadSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const locale = useLocale();
  const { base, worlds, chapters, legends } = useGallery();
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const world = worlds.find((w) => w.id === id);
  const tt = WORLD_TRIAD_TYPES[id];

  /* Esc zavře a zaměření se vrátí na jméno světa, ze kterého čtenář list otevřel (audit Astra G-101, PO-101).
     Na počítači je panel nemodální (stránka pod ním dál žije), na telefonu je to list přes stránku a tabulátor
     zůstane v něm. */
  useDialogFocus(panel, true, { onEscape: onClose, trap: () => window.matchMedia('(max-width: 720px)').matches });
  // na telefonu list zakryje stránku a je modální i pro čtečky; na počítači stránka pod ním žije (audit Astra X-201)
  const modal = useMediaQuery('(max-width: 720px)');
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    if (body.current) body.current.scrollTop = 0;
  }, [id]);

  if (!world || !tt) return null;
  const chapter = chapters.find((c) => c.id === world.chapterId);
  const samePair = worlds.filter((w) => w.id !== id && WORLD_TRIAD_TYPES[w.id]?.sin === tt.sin && WORLD_TRIAD_TYPES[w.id]?.dilemma === tt.dilemma);
  const sameTriad = samePair.filter((w) => WORLD_TRIAD_TYPES[w.id]?.mystery === tt.mystery);
  const pairOnly = samePair.filter((w) => !sameTriad.includes(w));
  const monsters = legends.filter((l) => l.worlds.includes(id));
  const holder = MYSTERY_HOLDERS.find((h) => h.id === tt.holder);
  const sub = MYSTERY_SUBTYPES.find((x) => x.id === tt.mysterySub);
  const analysis = (anchor?: string | null) => withBase(base, worldPath(id, 'analysis', { hash: anchor }));

  const parts: { part: TriadPart; text: typeof world.originalSin; type: string; anchor?: string | null }[] = [
    { part: 'sin', text: world.originalSin, type: tt.sin, anchor: world.sinAnchor },
    { part: 'dilemma', text: world.centralDilemma, type: tt.dilemma, anchor: world.dilemmaAnchor },
    { part: 'mystery', text: world.ultimateMystery, type: tt.mystery, anchor: world.mysteryAnchor },
  ];

  const worldList = (list: typeof worlds) => (
    <ul className="ts-worlds">
      {list.map((w) => (
        <li key={w.id} style={hueVars(w.accent)}>
          <WorldLink id={w.id}>
            <span className="tg-dot" aria-hidden="true" />
            {t(w.title, locale)}
          </WorldLink>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="ts-layer" onClick={onClose}>
      <div
        ref={panel}
        className="ts-panel"
        role="dialog"
        aria-modal={modal ? true : undefined}
        aria-label={uiT('triads.sheetLabel', locale).replace('{name}', t(world.title, locale))}
        tabIndex={-1}
        style={hueVars(world.accent)}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="ts-close" onClick={onClose} aria-label={uiT('triads.sheetClose', locale)}>
          ×
        </button>
        <div className="ts-head is-night">
          <p className="ts-kicker">
            {chapter ? t(chapter.title, locale) : null}
            {world.profile ? <> · {t(world.profile, locale)}</> : null}
          </p>
          <h2 className="ts-title">{t(world.title, locale)}</h2>
        </div>

        {/* hlava se jménem stojí, posouvá se jen obsah pod ní (majitel 2026-12-11, jako list poetiky světa) */}
        <div className="ts-body" ref={body}>
          <ol className="ts-parts">
            {parts.map(({ part, text, type, anchor }) => {
              const also = alsoOf(tt, part);
              return (
                <li key={part} className="ts-part">
                  <TriadGlyph part={part} className="tg-triad ts-part__mark" />
                  <div className="ts-part__body">
                    <h3 className="ts-part__kicker">{uiT(PART_LABEL[part], locale)}</h3>
                    <p className={`ts-part__text${part === 'mystery' ? ' is-question' : ''}`}>{t(text, locale)}</p>
                    <p className="ts-part__type">
                      <TypeLink part={part} id={type} />
                      {part === 'mystery' && sub ? <span className="ts-part__sub">{t(sub.label, locale)}</span> : null}
                      {part === 'mystery' && holder ? (
                        <span className="ts-part__holder">
                          {t(holder.label, locale)}
                        </span>
                      ) : null}
                      {also ? (
                        <span className="ts-part__also">
                          <AlsoReach part={part} also={also} />
                        </span>
                      ) : null}
                    </p>
                    <a className="ts-part__read" href={analysis(anchor)}>
                      {uiT('triads.sheetReadings', locale)}
                    </a>
                  </div>
                </li>
              );
            })}
          </ol>

          {sameTriad.length ? (
            <div className="ts-block">
              <p className="ts-block__label">{uiT('triads.sheetSameTriad', locale)}</p>
              {worldList(sameTriad)}
            </div>
          ) : null}
          {pairOnly.length ? (
            <div className="ts-block">
              <p className="ts-block__label">{uiT('triads.sheetSamePair', locale)}</p>
              {worldList(pairOnly)}
            </div>
          ) : null}
          {monsters.length ? (
            <div className="ts-block">
              <p className="ts-block__label">{uiT('triads.sheetMonsters', locale)}</p>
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
            </div>
          ) : null}

          <p className="ts-go">
            <a className="ts-go__world" href={withBase(base, worldPath(id))}>
              {uiT('triads.sheetWorld', locale)}
            </a>
            <a href={withBase(base, `/more-svetu/?ostrov=${id}`)}>{uiT('triads.sheetSea', locale)}</a>
          </p>
        </div>
      </div>
    </div>
  );
}
