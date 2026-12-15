import type { World } from '../../schemas/world';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';

export type ChronicleInviteData = {
  /** Doba čtení vyprávění v minutách. */
  minutes: number;
  /** Knihy kroniky jako zastávky (Úvodem, knihy, Epilog); id = kotva v kronice. */
  stops: Array<{ id: string; label: string; minutes?: number }>;
  /** Motto, kterým kronika začíná (řádek *„…“* pod nadpisem kapitoly); hlas kroniky v pozvánce (dávka J). */
  motto?: string | null;
};

type Props = {
  world: World;
  data: ChronicleInviteData;
  onOpen: (target: string | null) => void;
  onOpenAppendices: () => void;
  onOpenAnalysis: () => void;
};

/**
 * Pozvánka do kroniky na konci Charakteru světa (dávka A, 2026-12-05): název kroniky, upoutávka
 * (`chronicleTeaser`), knihy jako zastávky na lince v barvě archetypu a zlatý štítek „Začít číst“.
 * Jediné místo karty, které řekne, že svět má pokračování.
 */
export default function ChronicleInvite({ world, data, onOpen, onOpenAppendices, onOpenAnalysis }: Props) {
  const locale = useLocale();
  const teaser = world.chronicleTeaser ? t(world.chronicleTeaser, locale) : '';
  return (
    <section className="wc-invite" aria-labelledby="wc-invite-title">
      {/* štítek „Kronika“ nad názvem zrušen, název kroniky slovo Kronika vždy nese (2026-12-15, majitel) */}
      <h2 id="wc-invite-title" className="wc-invite__title">
        {t(world.chronicleTitle, locale)}
      </h2>
      {teaser ? <p className="wc-invite__teaser">{teaser}</p> : null}
      {data.motto ? <p className="wc-invite__motto">„{data.motto}“</p> : null}

      {data.stops.length > 1 ? (
        <ol className="wc-invite__route" style={{ ['--n' as string]: data.stops.length }}>
          {data.stops.map((stop) => (
            <li key={stop.id} className="wc-invite__stop">
              <button type="button" onClick={() => onOpen(stop.id)}>
                <span className="wc-invite__dot" aria-hidden="true" />
                <span className="wc-invite__name">{stop.label}</span>
              </button>
            </li>
          ))}
        </ol>
      ) : null}
      {/* telefon (dávka H): zastávky bez názvů na jedné vodorovné lince, pod ní jen první a poslední */}
      {data.stops.length > 1 ? (
        <p className="wc-invite__ends" aria-hidden="true">
          <span>{data.stops[0].label}</span>
          <span>{data.stops[data.stops.length - 1].label}</span>
        </p>
      ) : null}

      <div className="wc-invite__actions">
        <button type="button" className="wc-invite__start" onClick={() => onOpen(null)}>
          {uiT('world.inviteStart', locale)}
          {data.minutes ? <span className="wc-invite__min"> · {data.minutes} min</span> : null}
        </button>
        <button type="button" className="wc-invite__more" onClick={onOpenAppendices}>
          {uiT('world.viewAppendices', locale)}
        </button>
        <button type="button" className="wc-invite__more" onClick={onOpenAnalysis}>
          {uiT('world.viewAnalysis', locale)}
        </button>
      </div>
    </section>
  );
}
