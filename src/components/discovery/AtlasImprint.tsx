/**
 * Otisk atlasu v pásu hlavičky (dávka B shrnutí stavu, 2026-12-11): každý svět je čtvereček v barvě archetypu,
 * řádek je archetyp. Najetí ukáže pod otiskem jméno a profil, klik sjede na kartu (nebo řádek rejstříku) a krátce
 * ji podbarví; svět mimo výběr se ztlumí a klik na něj otevře rovnou stránku světa. Zapnutý filtr tak otisk přetvaruje
 * do podoby výběru. Zlatý rámeček = Svět dne. Jen na počítači.
 */
import { useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { useRoving } from '../../lib/use-roving';
import type { World } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import type { ChapterInfo } from './AtlasExplorer';
import { worldPath } from '../../lib/paths';

type Props = {
  worlds: World[];
  chapters: ChapterInfo[];
  shortName: (c: ChapterInfo) => string;
  lit: Set<string>;
  featuredId: string | null;
  base: string;
  locale: Locale;
  onJump: (id: string) => boolean;
};

export default function AtlasImprint({ worlds, chapters, shortName, lit, featuredId, base, locale, onJump }: Props) {
  const [hover, setHover] = useState<World | null>(null);
  // otisk je jedna zastávka tabulátoru, mezi světy se chodí šipkami (audit Astra A-3)
  const box = useRef<HTMLDivElement>(null);
  useRoving(box, '.atlas-imprint__cell');
  const anyDim = lit.size < worlds.length;
  const go = (e: MouseEvent, w: World) => {
    if (lit.has(w.id) && onJump(w.id)) e.preventDefault();
  };
  return (
    <div ref={box} className={`atlas-imprint${anyDim ? ' is-filtered' : ''}`} role="group" aria-label={uiT('atlasPage.imprintAria', locale)} onMouseLeave={() => setHover(null)}>
      {chapters.map((c) => {
        const list = worlds.filter((w) => w.chapterId === c.id);
        if (!list.length) return null;
        const on = list.filter((w) => lit.has(w.id)).length;
        return (
          <div
            key={c.id}
            className={`atlas-imprint__row${on ? '' : ' is-off'}`}
            style={{ '--chapter-hue-light': c.accent.light, '--chapter-hue-dark': c.accent.dark } as CSSProperties}
          >
            <span className="atlas-imprint__name">{shortName(c)}</span>
            <span className="atlas-imprint__cells">
              {list.map((w) => (
                <a
                  key={w.id}
                  href={withBase(base, worldPath(w.id))}
                  className={`atlas-imprint__cell${lit.has(w.id) ? '' : ' is-dim'}${featuredId === w.id ? ' is-day' : ''}${hover?.id === w.id ? ' is-hover' : ''}`}
                  aria-label={featuredId === w.id ? `${t(w.gameTitle, locale)}, ${uiT('atlasPage.worldOfDay', locale)}` : t(w.gameTitle, locale)}
                  onMouseEnter={() => setHover(w)}
                  onFocus={() => setHover(w)}
                  onClick={(e) => go(e, w)}
                />
              ))}
            </span>
            {anyDim ? <span className="atlas-imprint__count">{on}</span> : null}
          </div>
        );
      })}
      <p className="atlas-imprint__caption" aria-hidden="true">
        {hover ? (
          <>
            <strong>{t(hover.gameTitle, locale)}</strong>
            <span>{t(hover.metadata.genreProfile, locale)}</span>
          </>
        ) : (
          <span>&nbsp;</span>
        )}
      </p>
    </div>
  );
}
