import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { CREATURE_NAMES, CreatureGlyph } from '../seachart/glyphs';
import type { CardMonster } from './WorldCard';

const MONSTER_FIELD: Record<CardMonster['kind'], string> = {
  sin: 'card.originalSin',
  dilemma: 'card.centralDilemma',
  mystery: 'card.ultimateMystery',
};

/** Příšera z Moře světů (stejný typ hříchu, dilematu nebo tajemství u sousedních ostrovů). Od 2026-12-17 stojí
 *  v Příbuzenstvu pod výřezem Moře (Fable, Gemini a majitel: pod triádou trčela a „také“ u triády s ní
 *  vypadalo jako rozpor; vedle mapy je vidět, že jde o sousední ostrov). */
export default function MonsterCards({ monsters, baseUrl }: { monsters: CardMonster[]; baseUrl: string }) {
  const locale = useLocale();
  if (!monsters.length) return null;
  return (
    <>
      {monsters.map((monster) => (
          <a
            key={monster.id}
            className="wc-monster"
            href={`${baseUrl}/more-svetu/?pohled=prisery&jen=${monster.id}`}
          >
            <svg className="wc-monster__glyph" viewBox="-22 -22 44 44" aria-hidden="true">
              <CreatureGlyph kind={monster.creature as Parameters<typeof CreatureGlyph>[0]['kind']} x={0} y={0} size={36} />
            </svg>
            <span className="wc-monster__body">
              <span className="wc-label">{uiT('compare.monsterKicker', locale)}</span>
              <span className="wc-monster__name">
                {t(CREATURE_NAMES[monster.creature as keyof typeof CREATURE_NAMES] ?? { en: monster.creature }, locale)}
                <i> · {t(monster.epithet, locale)}</i>
              </span>
              <span className="wc-monster__why">{uiT('card.monsterWhy', locale)}</span>
              <span className="wc-monster__motif">
                {uiT(MONSTER_FIELD[monster.kind], locale)}: <b>{t(monster.motif, locale)}</b>
              </span>
              {monster.others.length ? (
                <span className="wc-monster__with">
                  {uiT('card.monsterWith', locale)}{' '}
                  {monster.others.map((w, i) => (
                    <span
                      key={w.id}
                      className="wc-monster__world"
                      style={{ ['--w-light' as string]: w.accent.light, ['--w-dark' as string]: w.accent.dark }}
                    >
                      {i ? (i === monster.others.length - 1 ? ` ${uiT('card.and', locale)} ` : ', ') : ''}
                      <i aria-hidden="true" />
                      {t(w.title, locale)}
                    </span>
                  ))}
                </span>
              ) : null}
            </span>
            <span className="wc-monster__go" aria-hidden="true">
              {uiT('compare.seaFind', locale)}
            </span>
          </a>
        ))}
    </>
  );
}
