import { useState } from 'react';
import type { World } from '../../schemas/world';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import axesMeta from '../../../data/meta/axes.json';
import { axisPoleLabel } from '../discovery/MiniAxes';

type Props = {
  world: World;
  notesHref?: string;
  mapHref?: string;
  /** Průměr archetypu na každé souřadnici (dávka I, 2026-12-09): prázdný kosočtvereček na pruhu. */
  average?: Record<string, number> | null;
  /** Název archetypu do popisku průměru. */
  averageTitle?: string;
};

const fmt = (v: number, locale: string) => (locale === 'cs' ? String(v).replace('.', ',') : String(v));

/** Profil světa: pět os po pěti dílcích, zvýrazněný dílek v barvě archetypu. */
export default function FiveAxes({ world, notesHref, mapHref, average = null, averageTitle }: Props) {
  const locale = useLocale();
  // komentář k souřadnici (dávka 5 Gemini, 2026-12-17): na počítači pod pruhem, na telefonu po klepnutí
  const [open, setOpen] = useState<string | null>(null);

  return (
    <section className="wc-block wc-axes" aria-label={uiT('card.axesAria', locale)}>
      <div className="wc-axes__head">
        <h2 className="wc-label">{uiT('card.profileWorld', locale)}</h2>
        {notesHref || mapHref ? (
          <span className="wc-axes__links">
            {mapHref ? (
              <a className="wc-axes__notes" href={mapHref}>
                {uiT('world.showOnMap', locale)}
              </a>
            ) : null}
            {notesHref ? (
              <a className="wc-axes__notes" href={notesHref}>
                {uiT('world.howJudged', locale)}
              </a>
            ) : null}
          </span>
        ) : null}
      </div>
      <div className="wc-axes__rows">
        {axesMeta.axes.map((axis) => {
          const key = axis.id as keyof World['axes'];
          const value = world.axes[key].value;
          const left = t(axis.left, locale);
          const right = t(axis.right, locale);
          // na telefonu krátké póly jako jinde na webu (Jednoznačné · Komplexní), plné zůstanou na počítači
          const leftShort = axisPoleLabel(axis, 'left', locale);
          const rightShort = axisPoleLabel(axis, 'right', locale);
          const lean = value < 3 ? 'left' : value > 3 ? 'right' : null;
          // název souřadnice drobně nad pruhem (dávka 1 Gemini, 2026-12-16): propojí kartu s Mapou souřadnic
          const name = uiT(`map.name${axis.id[0].toUpperCase()}${axis.id.slice(1)}`, locale);
          const avg = average?.[axis.id];
          const avgNote = avg != null ? `${uiT('world.archetypeAvg', locale)}${averageTitle ? ` ${averageTitle}` : ''}: ${fmt(avg, locale)}` : '';
          const note = world.axes[key].comment ? t(world.axes[key].comment!, locale) : '';
          const isOpen = open === axis.id;
          return (
            <div className={`wc-axis-row${note ? ' has-note' : ''}${isOpen ? ' is-open' : ''}`} key={axis.id}>
            <div
              className="wc-axis"
              role="img"
              aria-label={`${name}: ${left} ${value} / 5 ${right}${avgNote ? `; ${avgNote}` : ''}`}
              title={avgNote ? `${t(axis.help, locale)}\n\n${avgNote[0].toUpperCase()}${avgNote.slice(1)}` : t(axis.help, locale)}
            >
              <span className={`wc-axis__pole${lean === 'left' ? ' is-lean' : ''}`}>
                <PoleText long={left} short={leftShort} />
              </span>
              <span className="wc-axis__cells" aria-hidden="true">
                <span className="wc-axis__name">{name}</span>
                {[1, 2, 3, 4, 5].map((tick) => (
                  <i key={tick} className={tick === value ? 'is-on' : undefined} />
                ))}
                {avg != null ? <b className="wc-axis__avg" style={{ left: `${((avg - 0.5) / 5) * 100}%` }} /> : null}
              </span>
              <span className={`wc-axis__pole wc-axis__pole--right${lean === 'right' ? ' is-lean' : ''}`}>
                <PoleText long={right} short={rightShort} />
              </span>
            </div>
            {note ? (
              <>
                <button
                  type="button"
                  className="wc-axis__toggle"
                  aria-expanded={isOpen}
                  aria-controls={`wc-note-${axis.id}`}
                  aria-label={`${uiT('card.axisNote', locale)}: ${name}`}
                  onClick={() => setOpen(isOpen ? null : axis.id)}
                />
                <p className="wc-axis__note" id={`wc-note-${axis.id}`}>
                  {note}
                </p>
              </>
            ) : null}
            </div>
          );
        })}
      </div>
      {average && averageTitle ? (
        <p className="wc-axes__key" aria-hidden="true">
          <b className="wc-axis__avg wc-axis__avg--key" />
          {uiT('world.archetypeAvg', locale)} {averageTitle}
        </p>
      ) : null}
    </section>
  );
}

function PoleText({ long, short }: { long: string; short: string }) {
  if (long === short) return <>{long}</>;
  return (
    <>
      <span className="wc-axis__pole-long">{long}</span>
      <span className="wc-axis__pole-short" aria-hidden="true">
        {short}
      </span>
    </>
  );
}
