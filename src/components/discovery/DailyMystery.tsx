import { joinList } from '../../lib/list-join';
import { useEffect, useState, type CSSProperties } from 'react';
import type { World } from '../../schemas/world';
import { t, uiT, type Locale } from '../../lib/i18n';
import { withBase } from '../../lib/base-url';
import { addDays, dayNumber, featuredWorldIndex, formatMysteryKicker } from '../../lib/calendar';
import { riddleKey, riddleSlot, type Riddle, type RiddleCounts } from '../../lib/riddle-day';
import AxisBars from './AxisBars';

type Props = {
  catalog: World[];
  counts: RiddleCounts;
  locale: Locale;
  base: string;
  today: Date;
  /** Hádanka dne sestavení z HTML; prohlížeč ji podle svého data ověří a případně vymění. */
  initial?: Riddle | null;
};

const STORAGE_KEY = 'hbw_mystery';

/** Odpovědi posledních dní (den → „hádanka|id“), aby šlo hádat jen jednou. */
function readAnswers(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveAnswer(day: number, value: string, today: number) {
  try {
    const answers = { ...readAnswers(), [String(day)]: value };
    const recent = Object.keys(answers)
      .map(Number)
      .filter((key) => key >= today - 7)
      .reduce<Record<string, string>>((acc, key) => ({ ...acc, [String(key)]: answers[String(key)] }), {});
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recent));
  } catch {
    /* bez úložiště se odpověď jen nezapamatuje */
  }
}

/** Uložená odpověď k této hádance (starší záznamy bez klíče platí, jen když volba v hádance je). */
function storedPick(day: number, riddle: Riddle): string | null {
  const value = readAnswers()[String(day)];
  if (!value) return null;
  const [key, id] = value.includes('|') ? value.split('|') : [null, value];
  if (key !== null && key !== riddle.key) return null;
  return riddle.choices.some((c) => c.id === id) ? id : null;
}

/** Kolik dní nazpět jde hádanky ještě odkliknout (dnešek je nula). */
const DAYS_BACK = 6;

/** Posledních sedm dní hádanky (od nejstaršího): true uhodnuto, false vedle, null nehráno nebo bez záznamu. */
function weekOf(day: number): (boolean | null)[] {
  const answers = readAnswers();
  return Array.from({ length: 7 }, (_, k) => {
    const ok = answers[String(day - 6 + k)]?.split('|')[2];
    return ok === '1' ? true : ok === '0' ? false : null;
  });
}

const loaded = new Map<string, Promise<Riddle | null>>();

function fetchRiddle(base: string, key: string): Promise<Riddle | null> {
  let hit = loaded.get(key);
  if (!hit) {
    hit = fetch(withBase(base, `/hadanky/${key}.json`))
      .then((res) => (res.ok ? (res.json() as Promise<Riddle>) : null))
      .catch(() => null);
    loaded.set(key, hit);
  }
  return hit;
}

/** Hádanka dne: druh i hádanku určí den; svět, o kterém je, nesmí být zároveň Světem dne. */
async function riddleFor(base: string, counts: RiddleCounts, date: Date, avoid: string | undefined): Promise<Riddle | null> {
  const slot = riddleSlot(dayNumber(date), counts);
  if (!slot) return null;
  const n = counts[slot.kind] ?? 1;
  for (let step = 0; step < Math.min(n, 4); step += 1) {
    const riddle = await fetchRiddle(base, riddleKey(slot.kind, (slot.index + step) % n));
    if (!riddle) return null;
    if (!avoid || riddle.about !== avoid) return riddle;
  }
  return null;
}

const hue = (accent: { light: string; dark: string }) =>
  ({ '--hm-hue-l': accent.light, '--hm-hue-d': accent.dark }) as CSSProperties;

export default function DailyMystery({ catalog, counts, locale, base, today, initial = null }: Props) {
  const [offset, setOffset] = useState(0);
  const [riddle, setRiddle] = useState<Riddle | null>(initial);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [week, setWeek] = useState<(boolean | null)[]>([]);
  const todayNumber = dayNumber(today);
  const viewDate = offset === 0 ? today : addDays(today, offset);
  const weekday = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'cs-CZ', { weekday: 'short' });
  const day = dayNumber(viewDate);
  const featuredId = catalog.length > 0 ? catalog[featuredWorldIndex(catalog.length, viewDate)]?.id : undefined;

  useEffect(() => {
    let live = true;
    setFailed(false);
    riddleFor(base, counts, viewDate, featuredId).then((next) => {
      if (!live) return;
      setRiddle(next);
      setFailed(!next);
      setPicked(next ? storedPick(day, next) : null);
      setWeek(weekOf(todayNumber));
    });
    return () => {
      live = false;
    };
    // viewDate se skládá z dne; stačí sledovat den.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, base, counts, featuredId]);

  if (failed) return null;

  const answered = picked !== null;
  const kickerDate = formatMysteryKicker(viewDate, locale);
  const axesWorld = riddle?.axesOf ? catalog.find((w) => w.id === riddle.axesOf) : undefined;

  const pick = (id: string) => {
    if (!riddle) return;
    setPicked(id);
    // třetí část záznamu = uhodnuto (1) nebo ne (0), pro řádek posledních sedmi dní
    saveAnswer(day, `${riddle.key}|${id}|${id === riddle.answer ? 1 : 0}`, todayNumber);
    setWeek(weekOf(todayNumber));
  };
  const played = week.filter((v) => v !== null).length;
  const won = week.filter((v) => v === true).length;

  return (
    <section className="hp-mystery" aria-label={uiT('home.dailyMystery', locale)} aria-busy={!riddle}>
      <div className="hp-mystery__head">
        <p className="hp-part">{uiT('home.dailyMystery', locale)}</p>
        <p className="hp-mystery__date">{kickerDate}</p>
      </div>
      {/* hádanky posledních sedmi dní jdou odkliknout nazpátek (majitel 2026-12-15): šipky předchozí a následující
          den po stranách řady dní; v kroužku zelená fajfka = uhodnuto, červený křížek = vedle */}
      <div
        className="hp-mystery__days"
        role="group"
        aria-label={uiT('home.mysteryDays', locale)}
        title={played ? uiT('home.mysteryWeek', locale).replace('{won}', String(won)).replace('{lost}', String(played - won)) : undefined}
      >
        <button
          type="button"
          className="hp-mystery__step"
          disabled={offset <= -DAYS_BACK}
          aria-label={uiT('home.mysteryPrev', locale)}
          title={uiT('home.mysteryPrev', locale)}
          onClick={() => setOffset(offset - 1)}
        >
          ‹
        </button>
        {Array.from({ length: DAYS_BACK + 1 }, (_, k) => {
          const off = k - DAYS_BACK;
          const date = addDays(today, off);
          const state = week[k];
          const name = off === 0 ? uiT('home.mysteryTodayShort', locale) : weekday.format(date).replace('.', '');
          return (
            <button
              key={off}
              type="button"
              className={`hp-mystery__day${off === offset ? ' is-on' : ''}${state === true ? ' is-won' : state === false ? ' is-lost' : ''}`}
              aria-pressed={off === offset}
              title={formatMysteryKicker(date, locale)}
              aria-label={`${name}, ${formatMysteryKicker(date, locale)}${state === true ? `, ${uiT('home.mysteryRight', locale)}` : state === false ? `, ${uiT('home.mysteryWrong', locale)}` : ''}`}
              onClick={() => setOffset(off)}
            >
              <i aria-hidden="true">{state === true ? '✓' : state === false ? '✗' : ''}</i>
              <span aria-hidden="true">{name}</span>
            </button>
          );
        })}
        <button
          type="button"
          className="hp-mystery__step"
          disabled={offset >= 0}
          aria-label={uiT('home.mysteryNext', locale)}
          title={uiT('home.mysteryNext', locale)}
          onClick={() => setOffset(offset + 1)}
        >
          ›
        </button>
      </div>
      {!riddle ? (
        <p className="hp-mystery__loading">{uiT('riddle.loading', locale)}</p>
      ) : (
        <div className="hp-mystery__qa">
          {/* zadání vlevo, volby vpravo: na počítači leží hádanka přes celou šířku pod Světem dne (2026-12-15, majitel) */}
          <div className="hp-mystery__ask">
          <h2 className="hp-mystery__prompt">{t(riddle.prompt, locale)}</h2>
          {riddle.worlds ? (
            <ul className="hp-mystery__worlds">
              {riddle.worlds.map((w) => (
                <li key={w.id} style={hue(w.accent)}>
                  {t(w.label, locale)}
                </li>
              ))}
            </ul>
          ) : null}
          {riddle.heading ? <p className="hp-mystery__heading">{t(riddle.heading, locale)}</p> : null}
          {riddle.quote ? <p className="hp-mystery__clue">„{t(riddle.quote, locale)}“</p> : null}
          {riddle.lines ? (
            <dl className="hp-mystery__lines">
              {riddle.lines.map((line) => (
                <div key={t(line.label, locale)}>
                  <dt>{t(line.label, locale)}</dt>
                  <dd>{t(line.text, locale)}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          {riddle.signature ? (
            <svg className="hp-mystery__sig" viewBox="0 0 60 30" aria-hidden="true">
              {riddle.signature.counts.map((n, k) => {
                const r = 4.5 + k * 4.2;
                return (
                  <path
                    key={k}
                    className={n > 0 ? 'is-on' : k >= riddle.signature!.own ? 'is-own-off' : undefined}
                    style={n > 0 ? { strokeWidth: Math.min(1.4 + n * 0.9, 3.6) } : undefined}
                    d={`M ${30 - r} 27 A ${r} ${r} 0 0 1 ${30 + r} 27`}
                  />
                );
              })}
            </svg>
          ) : null}
          {riddle.tags ? (
            <ul className="hp-mystery__tags">
              {riddle.tags.map((tag) => (
                <li key={tag.en}>{t(tag, locale)}</li>
              ))}
            </ul>
          ) : null}
          {axesWorld ? <AxisBars world={axesWorld} locale={locale} /> : null}
          </div>
          <div className="hp-mystery__answer">
          {/* údaje po odpovědi mají místo vyhrazené předem, aby deska po odpovědi nerostla (majitel 2026-12-15) */}
          {riddle.scale ? (
            <p className={`hp-mystery__scale${answered ? '' : ' is-pending'}`} aria-hidden="true">
              {t(riddle.scale.left, locale)} ↔ {t(riddle.scale.right, locale)}
            </p>
          ) : null}
          <div className="hp-mystery__choices" aria-live="polite">
            {riddle.choices.map((choice) => {
              const title = t(choice.label, locale);
              if (!answered) {
                return (
                  <button key={choice.id} type="button" className="hp-mystery__choice" onClick={() => pick(choice.id)}>
                    <span>{title}</span>
                  </button>
                );
              }
              // Po odpovědi jsou všechny tři možnosti odkazy (na spis světa nebo stránku putování).
              const right = choice.id === riddle.answer;
              const wrong = !right && picked === choice.id;
              return (
                <a
                  key={choice.id}
                  className={`hp-mystery__choice is-open${right ? ' is-right' : ''}${wrong ? ' is-wrong' : ''}`}
                  href={withBase(base, choice.href)}
                >
                  <span className="hp-mystery__body">
                    <span className="hp-mystery__title">{title}</span>
                    {choice.note ? <span className="hp-mystery__note">{t(choice.note, locale)}</span> : null}
                  </span>
                  {choice.value !== undefined ? (
                    <span
                      className="hp-mystery__cells"
                      role="img"
                      aria-label={`${riddle.scale ? t(riddle.scale.left, locale) : ''} ${choice.value} / 5 ${riddle.scale ? t(riddle.scale.right, locale) : ''}`}
                    >
                      {[1, 2, 3, 4, 5].map((v) => (
                        <i key={v} className={v === choice.value ? 'is-on' : undefined} />
                      ))}
                    </span>
                  ) : null}
                  {right ? (
                    <span className="hp-mystery__mark" aria-label={uiT('home.mysteryRight', locale)}>
                      ✓
                    </span>
                  ) : wrong ? (
                    <span className="hp-mystery__mark" aria-label={uiT('home.mysteryWrong', locale)}>
                      ✗
                    </span>
                  ) : (
                    <span className="hp-mystery__mark hp-mystery__mark--go" aria-hidden="true">
                      →
                    </span>
                  )}
                </a>
              );
            })}
          </div>
          {riddle.why || riddle.alike ? (
            <p className={`hp-mystery__why${answered ? '' : ' is-pending'}`} aria-hidden={!answered}>
              {riddle.why ? (
                <>
                  <b>{uiT('riddle.why', locale)}:</b> {t(riddle.why, locale)}
                </>
              ) : null}
              {riddle.alike ? (
                <span className="hp-mystery__alike">
                  {t(riddle.alike.label, locale)}: {joinList(riddle.alike.worlds.map((x) => t(x, locale)), locale)}.
                </span>
              ) : null}
            </p>
          ) : null}
          {riddle.more ? (
            <p className={`hp-mystery__more${answered ? '' : ' is-pending'}`} aria-hidden={!answered}>
              <a href={withBase(base, riddle.more.href)} tabIndex={answered ? undefined : -1}>
                {t(riddle.more.label, locale)}
              </a>
            </p>
          ) : null}
          </div>
        </div>
      )}
    </section>
  );
}
