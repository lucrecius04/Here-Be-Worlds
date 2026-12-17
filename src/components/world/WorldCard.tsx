import type { LocalizedString, World } from '../../schemas/world';

import { t, uiT } from '../../lib/i18n';
import type { TriadAnchor } from '../../lib/chronicle-toc';
import { GALLERY_PATH, UNKNOWN_PATH, mysteryAnchor, triadTypesOf } from '../../lib/triad-types';
import { themePath } from '../../lib/themes';
import { useLocale } from '../../lib/locale-store';
import FiveAxes from './FiveAxes';
import WorldImage from './WorldImage';
import type { TrailImage } from '../../lib/trail-images';
import { NARR_ASSIGNMENTS, NARR_RINGS, NARR_TECHNIQUES, familyIndex, techniqueOf, worldTechniques } from '../../lib/narrative-taxonomy';
import RingsGlyph from './RingsGlyph';
import { CREATURE_NAMES, CreatureGlyph } from '../seachart/glyphs';
import DeepBandView from './DeepBandView';
import type { DeepBand } from '../../lib/world-visuals';
import type { ActorSegments } from '../../lib/actor-links';

/** „Poetika světa“: způsoby podle nástrojů kroniky, stejné jako na stránce Poetika světů a ve filtru atlasu. */
const NARRATION_LABELS: Record<string, LocalizedString> = Object.fromEntries(NARR_TECHNIQUES.map((t) => [t.id, t.label]));
import '../../styles/world-card.css';

type MetadataField = World['metadata'][keyof World['metadata']];

type PeerWorld = { id: string; title: LocalizedString };
/** Světy se stejným typem v triádě, od nejbližšího příbuzného (nejvýš tři). */
export type TriadPeers = Record<TriadAnchor, PeerWorld[]>;
/** Příšera z Moře světů: motiv (typ z triády) sdílený se sousedními ostrovy. */
export type CardMonster = {
  id: string;
  creature: string;
  epithet: LocalizedString;
  kind: 'sin' | 'dilemma' | 'mystery';
  motif: LocalizedString;
  others: Array<{ id: string; title: LocalizedString; accent: { light: string; dark: string } }>;
};

const MONSTER_FIELD: Record<CardMonster['kind'], string> = {
  sin: 'card.originalSin',
  dilemma: 'card.centralDilemma',
  mystery: 'card.ultimateMystery',
};

type Props = {
  world: World;
  /** Obrázek světa (world-images.ts), stojí mezi jádrem a profilem světa. */
  image?: TrailImage | null;
  chapterTitle?: LocalizedString;
  themeLabels?: Record<string, LocalizedString>;
  baseUrl?: string;
  hideHeader?: boolean;
  onOpenAnalysis?: (anchor: TriadAnchor) => void;
  triadPeers?: TriadPeers | null;
  monsters?: CardMonster[];
  /** Pás Hlubiny světa (pod šesti údaji, navázaný na Historickou hloubku). */
  deep?: DeepBand | null;
  onOpenDeep?: (view: 'chronicle' | 'appendices', anchor: string) => void;
  /** Klíčoví aktéři rozdělení na text a odkazy na hesla Faktografie (české znění; dávka C, bod 10). */
  actorLinks?: ActorSegments[] | null;
  /** Průměr archetypu na souřadnicích (dávka I): prázdný kosočtvereček v Profilu světa. */
  archetypeAvg?: Record<string, number> | null;
  archetypeTitle?: LocalizedString;
  /** Kolik zveřejněných světů má každé téma světa; u nejvýš čtyř stojí za tématem počet (dávka I). */
  themeCounts?: Record<string, number>;
  /** Řádek s kronikou hned pod jádrem (dávka 1 Gemini, 2026-12-16): kronika je hlavní obsah a pozvánka je až dole. */
  chronicleLink?: { minutes: number; onOpen: () => void } | null;
};

/** Téma je vzácné, když ho mají nejvýš čtyři světy atlasu. */
const RARE_THEME = 4;

/** „Kronika Popela“ → „Číst Kroniku Popela“ (všechny kroniky se jmenují „Kronika …“). */
function readLabel(title: string, locale: string) {
  if (locale !== 'cs') return `Read ${title}`;
  return `Číst ${title.replace(/^Kronika /, 'Kroniku ')}`;
}

export default function WorldCard({
  world,
  image = null,
  themeLabels = {},
  baseUrl = '',
  hideHeader = false,
  onOpenAnalysis,
  triadPeers = null,
  monsters = [],
  deep = null,
  onOpenDeep,
  actorLinks = null,
  archetypeAvg = null,
  archetypeTitle,
  themeCounts = {},
  chronicleLink = null,
}: Props) {
  const locale = useLocale();
  const actors = t(world.metadata.keyActors, locale);
  const narration = worldTechniques(world.id);
  // podpis světa (šest kruhů) a způsoby, které vznikají při hraní
  const assignments = NARR_ASSIGNMENTS[world.id] ?? [];
  const ringCounts = NARR_RINGS.map((ring) => assignments.filter((a) => techniqueOf(a.t)?.family === ring.id).length);
  const emergent = new Set(assignments.filter((a) => a.m === 'E').map((a) => a.t));

  const meta: Array<[string, MetadataField]> = [
    ['card.atmosphere', world.metadata.atmosphere],
    ['card.historicalDepth', world.metadata.historicalDepth],
    ['card.spatialScope', world.metadata.spatialScope],
    ['card.societalOrder', world.metadata.societalOrder],
    ['card.sourceOfPower', world.metadata.sourceOfPower],
    ['card.protagonistPerspective', world.metadata.protagonistPerspective],
  ];

  const body = (
    <>
      {/* Stránka ve třech dějstvích (dávka G, 2026-12-07): Podstata (jádro, obrázek, profil, triáda, příšera) ·
          Svět (šest údajů, čím je charakteristický, Hlubina, rejstřík) · Souvislosti (pozvánka do kroniky a
          Příbuzenstvo ve WorldPageShell). Dějství dělí větší mezera a silná linka. */}
      {/* Oddíly stránky (2026-12-15, majitel): vršek pod titulním listem bez pásu (jádro, obrázek, profil, triáda,
          příšera), pak pásy Řád a paměť (údaje, Hlubina, rejstřík) · Kronika a putování · Příbuzenstvo; poslední dva
          skládá WorldPageShell. */}
      <div className="wc-act wc-act--essence">
        <div className={`wc-top${image ? ' has-image' : ''}`}>
          {image ? <WorldImage image={image} className="wc-image" /> : null}
          <div className="wc-core-block">
            <p className="wc-core">{t(world.core, locale)}</p>
            {/* Výzva ke čtení na vlastním řádku se slovesem (audit Fable 10.2, 2026-12-17; dřív visela na konci jádra
                jako popisek „Kronika Popela na 11 min čtení") */}
            {chronicleLink && world.chronicleTitle ? (
              <p className="wc-read">
                <button type="button" className="wc-read__link" onClick={chronicleLink.onOpen}>
                  {readLabel(t(world.chronicleTitle, locale), locale)}
                </button>
                {chronicleLink.minutes ? (
                  <span className="wc-read__min">{uiT('card.readMinutesShort', locale).replace('{m}', String(chronicleLink.minutes))}</span>
                ) : null}
              </p>
            ) : null}
          </div>
          <div className="wc-profile">
            <FiveAxes
              world={world}
              notesHref={baseUrl ? `${baseUrl}/notes/` : undefined}
              mapHref={baseUrl ? `${baseUrl}/map/?svet=${world.id}` : undefined}
              average={archetypeAvg}
              averageTitle={archetypeTitle ? t(archetypeTitle, locale) : undefined}
            />
          </div>
        </div>
        <section className="wc-triad" aria-label={uiT('card.triadAria', locale)}>
          <h2 className="wc-triad__title">{uiT('card.triadTitle', locale)}</h2>
          <a className="wc-triad__help" href={`${baseUrl}/notes/#triada`}>
            {uiT('compare.triadWhat', locale)}
          </a>
          {(
            [
              ['originalSin', 'card.originalSin', 'card.triadHelpOriginalSin'],
              ['centralDilemma', 'card.centralDilemma', 'card.triadHelpCentralDilemma'],
              ['ultimateMystery', 'card.ultimateMystery', 'card.triadHelpUltimateMystery'],
            ] as const
          ).map(([key, labelKey, helpKey]) => (
            <div className="wc-triad__cell" key={key}>
              <h3 className="wc-triad__label" title={uiT(helpKey, locale)}>
                {uiT(labelKey, locale)}
              </h3>
              {onOpenAnalysis ? (
                <button type="button" className="wc-triad__text wc-triad__text--jump" onClick={() => onOpenAnalysis(key)}>
                  {t(world.triad[key], locale)}
                </button>
              ) : (
                <p className="wc-triad__text">{t(world.triad[key], locale)}</p>
              )}
              <TriadTypeLink worldId={world.id} kind={key} baseUrl={baseUrl} />
              {triadPeers?.[key]?.length ? (
                <p className="wc-triad__peers">
                  {uiT('card.triadAlso', locale)}{' '}
                  {triadPeers[key].map((peer, i) => (
                    <span key={peer.id}>
                      {i ? (i === triadPeers[key].length - 1 ? (locale === 'en' ? ' and ' : ' a ') : ', ') : ''}
                      <a href={`${baseUrl}/worlds/${peer.id}/`}>{t(peer.title, locale)}</a>
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          ))}
        </section>
        {/* Příšera z Moře světů: vytažená z triády (stejný typ hříchu, dilematu nebo tajemství u sousedních ostrovů). */}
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
      </div>

      <div className="wc-chapter">
        <h2 className="wc-chapter__title">{uiT('card.actWorld', locale)}</h2>
      </div>
      <div className="wc-act wc-act--world">
        <dl className="wc-meta" aria-label={uiT('card.metadataAria', locale)}>
          {meta.map(([labelKey, field]) => (
            <div className="wc-meta__item" key={labelKey}>
              <dt className="wc-label">{uiT(labelKey, locale)}</dt>
              <dd className="wc-meta__value">
                {labelKey === 'card.historicalDepth' && deep ? (
                  <a className="wc-meta__jump" href="#hlubina-sveta">
                    {t(field, locale)}
                  </a>
                ) : (
                  t(field, locale)
                )}
              </dd>
              {field.sub ? <dd className="wc-meta__sub">{t(field.sub, locale)}</dd> : null}
            </div>
          ))}
        </dl>
        {world.signatureBullets?.length ? (
          <section className="wc-signature" aria-label={uiT('card.signatureAria', locale)}>
            <h2 className="wc-label">{uiT('card.signatureHeading', locale)}</h2>
            <ul className="wc-bullets">
              {world.signatureBullets.map((b) => (
                <li key={b.en ?? b.cs}>
                  <SignatureLead text={t(b, locale)} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {deep ? (
          <DeepBandView
            band={deep}
            worldId={world.id}
            base={baseUrl}
            onOpen={onOpenDeep}
          />
        ) : null}
        <div className="wc-lexicon">
          <section className="wc-lex" aria-labelledby="wc-themes">
            <h2 id="wc-themes" className="wc-label">
              {uiT('card.themesHeading', locale)}
            </h2>
            <ul className="wc-lex__list">
              {world.themes.map((slug) => {
                const n = themeCounts[slug] ?? 0;
                const rare = n > 0 && n <= RARE_THEME;
                const note = rare
                  ? n === 1
                    ? uiT('world.themeRareOne', locale)
                    : uiT('world.themeRareFew', locale).replace('{n}', String(n))
                  : undefined;
                return (
                  <li key={slug}>
                    <a className="wc-lex__link" href={`${baseUrl}${themePath(slug)}`} title={note}>
                      {themeLabels[slug] ? t(themeLabels[slug], locale) : slug}
                    </a>
                    {/* vzácné téma (nejvýš čtyři světy atlasu): tichý počet světů, popisek při najetí */}
                    {rare ? (
                      <span className="wc-rare" title={note} aria-label={note}>
                        {n}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </section>

          {narration.length ? (
            <section className="wc-lex" aria-labelledby="wc-narration">
              <h2 id="wc-narration" className="wc-label wc-label--sig">
                {/* podpis světa vlevo místo znaku, jako znaky u ostatních nadpisů (2026-12-15, majitel) */}
                <a
                  className="wc-sig"
                  href={`${baseUrl}/poetika-svetu/?svet=${world.id}`}
                  title={uiT('card.signatureGlyph', locale)}
                  aria-label={uiT('card.signatureGlyph', locale)}
                >
                  <RingsGlyph counts={ringCounts} />
                </a>
                <a href={`${baseUrl}/poetika-svetu/?svet=${world.id}`}>
                  {uiT('card.narrationHeading', locale)}
                </a>
              </h2>
              <ul className="wc-lex__list">
                {narration.map((slug) => {
                  const ring = familyIndex(techniqueOf(slug)?.family ?? '');
                  return (
                    <li key={slug}>
                      <span className="wc-ring" title={ring >= 0 ? t(NARR_RINGS[ring].label, locale) : undefined}>
                        <RingsGlyph counts={NARR_RINGS.map((_, k) => (k === ring ? 1 : 0))} mark />
                      </span>
                      <a className="wc-lex__link" href={`${baseUrl}/poetika-svetu/#${slug}`}>
                        {NARRATION_LABELS[slug] ? t(NARRATION_LABELS[slug], locale) : slug}
                      </a>
                      {emergent.has(slug) ? (
                        <span className="wc-emergent" title={uiT('card.emergent', locale)} aria-label={uiT('card.emergent', locale)}>
                          ↻
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {actors ? (
            <section className="wc-lex" aria-labelledby="wc-actors">
              <h2 id="wc-actors" className="wc-label">
                {uiT('card.keyActors', locale)}
              </h2>
              <ul className="wc-lex__list">
                {actors
                  .split(/\s+·\s+/)
                  .filter(Boolean)
                  .map((actor, i) => {
                    // jméno, které má heslo ve Faktografii, je odkaz na heslo; při najetí jeho první věta
                    const segs = locale === 'cs' && actorLinks?.[i] && actorLinks[i].map((p) => (typeof p === 'string' ? p : p.text)).join('') === actor ? actorLinks[i] : null;
                    return (
                      <li key={actor}>
                        {segs
                          ? segs.map((p, k) =>
                              typeof p === 'string' ? (
                                p
                              ) : (
                                <a
                                  key={k}
                                  className="wc-lex__link wc-actor"
                                  href={`?view=appendices#${p.id}`}
                                  aria-label={p.note ? `${p.text} — ${p.note}` : undefined}
                                  onClick={(e) => {
                                    if (!onOpenDeep || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                                    e.preventDefault();
                                    onOpenDeep('appendices', p.id);
                                  }}
                                >
                                  {p.text}
                                  {p.note ? (
                                    <span className="wc-actor__tip" aria-hidden="true">
                                      <span className="wc-actor__term">{p.term}</span>
                                      {p.note}
                                    </span>
                                  ) : null}
                                </a>
                              ),
                            )
                          : actor}
                      </li>
                    );
                  })}
              </ul>
            </section>
          ) : null}
        </div>
      </div>
    </>
  );

  if (hideHeader) {
    return (
      <div className="world-card__body" id="world-card">
        {body}
      </div>
    );
  }

  return (
    <article className="world-card" id="world-card">
      {body}
    </article>
  );
}

function SignatureLead({ text }: { text: string }) {
  const match = text.match(/^(.+?\.)(\s+)(.*)$/s);
  if (!match || !match[3]) return <>{text}</>;
  return (
    <>
      <strong>{match[1]}</strong>
      {match[2]}
      {match[3]}
    </>
  );
}

/** Pod polem triády: typ, do kterého svět patří, jako odkaz do Galerie triád nebo na Mapu neznáma. */
function TriadTypeLink({ worldId, kind, baseUrl }: { worldId: string; kind: TriadAnchor; baseUrl: string }) {
  const locale = useLocale();
  const types = triadTypesOf(worldId);
  if (!types) return null;
  if (kind === 'ultimateMystery') {
    if (!types.mystery || !types.holder) return null;
    return (
      <a
        className="wc-triad__type"
        href={`${baseUrl}${UNKNOWN_PATH}#${mysteryAnchor(worldId)}`}
        aria-label={`${t(types.mystery.label, locale)}, ${t(types.holder.label, locale)} – ${uiT('card.triadMysteryIn', locale)}`}
      >
        {t(types.mystery.label, locale)} · {t(types.holder.label, locale)}
      </a>
    );
  }
  const type = kind === 'originalSin' ? types.sin : types.dilemma;
  if (!type) return null;
  return (
    <a
      className="wc-triad__type"
      href={`${baseUrl}${GALLERY_PATH}#${type.id}`}
      aria-label={`${t(type.label, locale)} – ${uiT('card.triadTypeIn', locale)}`}
    >
      {t(type.label, locale)}
    </a>
  );
}
