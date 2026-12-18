import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { LocalizedString, World } from '../../schemas/world';
import { withBase } from '../../lib/base-url';
import type { TimelineMeta } from '../../lib/timeline-axis';
import type { ActorSegments } from '../../lib/actor-links';
import { t, uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import type { ChapterAccent } from '../../lib/worlds';
import type { TriadAnchor } from '../../lib/chronicle-toc';
import { worldPath, type WorldPart } from '../../lib/paths';
import type { Candidate } from '../../lib/glossary-match';
import WorldPageMasthead from './WorldPageMasthead';
import '../../styles/view-transition.css';
import WorldActions from './WorldActions';
import { useWorldImage } from './WorldImage';
import WorldCard, { type CardMonster, type TriadPeers } from './WorldCard';
import ChronicleInvite, { type ChronicleInviteData } from './ChronicleInvite';
import type { TrailImage } from '../../lib/trail-images';
import type { DeepBand, KinDot, SeaView } from '../../lib/world-visuals';
import MonsterCards from './MonsterCards';
import SimilarWorlds, { type ChapterAccentMap, type RelatedItem } from './SimilarWorlds';
import { CardJourneys, type WorldJourney } from './WorldJourneys';
import ChronicleReader from '../chronicle/ChronicleReader';
import ChronicleEnd, { type ChronicleRelative } from '../chronicle/ChronicleEnd';
import { mentionId } from '../../lib/remark-glossary';
import { CREATURE_NAMES, CreatureGlyph } from '../seachart/glyphs';
import { axisPoleLabel } from '../discovery/MiniAxes';
import axesMeta from '../../../data/meta/axes.json';
import { touchRecent } from '../../lib/reader-desk';
import { BAR_HIDES_QUERY, useMediaQuery, usePageFlow } from '../../lib/page-flow';
import { Finis } from '../i18n/ShipMark';
import { safeHash } from '../../lib/safe-hash';


type Props = {
  /** Která část stránky světa se ukazuje: každá je od dávky 4 (2026-12-18) vlastní stránka s vlastní adresou. */
  part: WorldPart;
  base: string;
  baseUrl: string;
  world: World;
  chapterTitle?: LocalizedString;
  overlapTitle?: LocalizedString;
  memory?: { span: LocalizedString | null; myth: boolean } | null;
  /** Obrázek světa (world-images.ts): první vybraný, další zkušební varianty. */
  images?: TrailImage[];
  chapterAccent?: ChapterAccent;
  themeLabels?: Record<string, LocalizedString>;
  related?: RelatedItem[];
  chapterAccents?: ChapterAccentMap;
  journeys?: WorldJourney[];
  /** Rozměry obrázků kroniky (`/chronicles/…png` → [šířka, výška]) z doby sestavení. */
  imageSizes?: Record<string, [number, number]>;
  /** datum poslední úpravy kroniky slovy (revisions.ts) */
  edited?: string;
  /** Pozvánka do kroniky: doba čtení a knihy (z doby sestavení). */
  invite?: ChronicleInviteData | null;
  /** Světy se stejným typem hříchu, dilematu a tajemství, od nejbližšího příbuzného. */
  triadPeers?: TriadPeers | null;
  /** Příšery z Moře světů, ke kterým svět patří. */
  monsters?: CardMonster[];
  sea?: SeaView | null;
  seaNarrow?: SeaView | null;
  deep?: DeepBand | null;
  kinDots?: KinDot[];
  /** Časová osa Faktografie: značky Hlubiny času a stáří k řádkům tabulky (timeline-axis-data.ts). */
  timeline?: TimelineMeta;
  /** Klíčoví aktéři rozdělení na text a odkazy na hesla Faktografie (české znění). */
  actors?: ActorSegments[] | null;
  /** Kam dál (závěr kroniky): nejbližší příbuzní s názvy jejich kronik. */
  chronicleRelatives?: ChronicleRelative[];
  /** Svět odkrytý v posledních dnech (štítek Nově zmapováno). */
  fresh?: boolean;
  /** Průměr archetypu na každé souřadnici (prázdný kosočtvereček v Profilu světa, dávka I). */
  archetypeAvg?: Record<string, number> | null;
  /** Krátký název archetypu do popisku průměru (Historické světy). */
  archetypeShort?: LocalizedString;
  /** Počet zveřejněných světů s každým tématem světa (vzácné téma dostane počet, dávka I). */
  themeCounts?: Record<string, number>;
  /** Kotvy oddílů Anatomie vyprávění k polím triády. */
  triadAnchors?: Record<TriadAnchor, string | null> | null;
  /** Stránky ke čtení: jejich část kroniky (markdown) a obálka kroniky. */
  markdown?: string;
  cover?: { title?: string; tagline?: string; range?: string };
  /** Kronika: hesla Faktografie pro marginálie (skládají se při sestavení). */
  glossary?: Candidate[];
  /** Faktografie: hesla s první zmínkou v kronice. */
  mentionIds?: string[];
};

export default function WorldPageShell({
  part,
  base,
  baseUrl,
  world,
  chapterTitle,
  overlapTitle,
  memory = null,
  images = [],
  chapterAccent,
  themeLabels = {},
  related = [],
  chapterAccents = {},
  journeys = [],
  chronicleRelatives = [],
  fresh = false,
  imageSizes,
  edited,
  invite = null,
  triadPeers = null,
  monsters = [],
  sea = null,
  seaNarrow = null,
  deep = null,
  timeline,
  actors = null,
  kinDots = [],
  archetypeAvg = null,
  archetypeShort,
  themeCounts = {},
  triadAnchors = null,
  markdown = '',
  cover = {},
  glossary = [],
  mentionIds = [],
}: Props) {
  const locale = useLocale();
  const worldImage = useWorldImage(images);
  const mode = part;
  const [resume, setResume] = useState(false);
  // Kotva z adresy (#kapitola, #heslo-…) — odkaz z hledání nebo z karty vede přímo na místo.
  const [hashTarget, setHashTarget] = useState<string | null>(null);
  const pageFlow = usePageFlow();
  const barHides = useMediaQuery(BAR_HIDES_QUERY);
  const mastheadRef = useRef<HTMLDivElement>(null);
  const [floating, setFloating] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [animated, setAnimated] = useState(false);
  const [spacer, setSpacer] = useState(0);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('resume') === '1') setResume(true);
    const readHash = () => {
      const id = safeHash(window.location.hash);
      setHashTarget(id || null);
    };
    readHash();
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
  }, []);

  useEffect(() => {
    touchRecent(world.id, world.gameTitle);
  }, [world.id, world.gameTitle]);

  /* na úzkém displeji se záložky posouvají do strany: aktivní ať je vždy vidět */
  useEffect(() => {
    const list = document.querySelector<HTMLElement>('.wp-tabs');
    const active = list?.querySelector<HTMLElement>('.wp-tab.is-active');
    if (!list || !active || list.scrollWidth <= list.clientWidth) return;
    const left = active.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
    if (left < list.scrollLeft || left + active.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = Math.max(0, left - 16);
    }
  }, [mode]);

  /* Řádek záložek na telefonu pokračuje do strany: okraj, za kterým něco je, se ztrácí do pásu. */
  const tabsRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const mark = () => {
      const more = el.scrollWidth - el.clientWidth;
      el.classList.toggle('is-more-right', more > 2 && el.scrollLeft < more - 2);
      el.classList.toggle('is-more-left', more > 2 && el.scrollLeft > 2);
    };
    mark();
    el.addEventListener('scroll', mark, { passive: true });
    window.addEventListener('resize', mark);
    return () => {
      el.removeEventListener('scroll', mark);
      window.removeEventListener('resize', mark);
    };
  }, [mode]);

  /* Posouvá se celá stránka. Jakmile plná hlavička světa odjede, vrátí se jako stažený pruh
     (název a záložky). Na telefonu při čtení dolů zajede a při posunu nahoru se ukáže; nastupuje
     schovaný a bez animace, aby při prvním posunu neproblikl. Na počítači plynule sjede shora a
     zůstane. Zpátky do plné hlavičky se přepne, až by pod pruhem byla vidět víc než jeho výška.
     Výšku pruhu dává do --wp-bar-h, aby se pod něj mohl přilepit obsah kroniky. */
  useEffect(() => {
    if (!pageFlow) {
      setFloating(false);
      setHidden(false);
      setAnimated(false);
      return;
    }
    // spodní hrana plné hlavičky v dokumentu (pod ní je ještě hlavička webu)
    const measureBottom = () => {
      const head = mastheadRef.current;
      return head ? head.getBoundingClientRect().bottom + window.scrollY : 0;
    };
    let fullBottom = measureBottom();
    let fullHeight = mastheadRef.current?.offsetHeight ?? 0;
    let barHeight = 0;
    let isFloating = false;
    let isHidden = false;
    let last = window.scrollY;
    let frame = 0;
    let arm = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const head = mastheadRef.current;
      if (head) {
        if (isFloating) {
          if (head.offsetHeight !== barHeight) {
            barHeight = head.offsetHeight;
            document.documentElement.style.setProperty('--wp-bar-h', `${barHeight}px`);
          }
        } else {
          fullHeight = head.offsetHeight;
          fullBottom = measureBottom();
        }
      }
      if (!isFloating && y > fullBottom) {
        isFloating = true;
        isHidden = true;
        setSpacer(fullHeight);
        setAnimated(false);
        setHidden(true);
        setFloating(true);
        cancelAnimationFrame(arm);
        arm = requestAnimationFrame(() => {
          arm = requestAnimationFrame(() => {
            setAnimated(true);
            if (!barHides) {
              isHidden = false;
              setHidden(false);
            }
          });
        });
        last = y;
        return;
      }
      if (isFloating && y < fullBottom - Math.max(barHeight, 1)) {
        isFloating = false;
        isHidden = false;
        cancelAnimationFrame(arm);
        setAnimated(false);
        setHidden(false);
        setFloating(false);
        last = y;
        return;
      }
      if (isFloating && barHides && Math.abs(y - last) > 10) {
        const down = y > last;
        if (down !== isHidden) {
          isHidden = down;
          setHidden(down);
        }
        last = y;
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // výška staženého pruhu (--wp-bar-h) i bez dalšího posunu: po skoku na kotvu (heslo ve Faktografii) žádný
    // posun nepřijde a lišta rejstříku by se lepila pod pruh ve špatné výšce
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const head = mastheadRef.current;
            if (isFloating && head && head.offsetHeight !== barHeight) {
              barHeight = head.offsetHeight;
              document.documentElement.style.setProperty('--wp-bar-h', `${barHeight}px`);
            }
          })
        : null;
    if (mastheadRef.current) ro?.observe(mastheadRef.current);
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      ro?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      cancelAnimationFrame(arm);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pageFlow, barHides]);

  const chapterVars = chapterAccent
    ? ({
        '--chapter-hue-light': chapterAccent.light,
        '--chapter-hue-dark': chapterAccent.dark,
      } as CSSProperties)
    : undefined;

  // krátké popisky záložek na telefonu (dávka H): Charakter · Kronika · Faktografie · Anatomie
  const tabs: { id: WorldPart; labelKey: string; shortKey?: string }[] = [
    { id: 'card', labelKey: 'world.viewCard', shortKey: 'world.viewCardShort' },
    { id: 'chronicle', labelKey: 'world.viewChronicle' },
    { id: 'appendices', labelKey: 'world.viewAppendices', shortKey: 'world.viewAppendicesShort' },
    { id: 'analysis', labelKey: 'world.viewAnalysis', shortKey: 'world.viewAnalysisShort' },
  ];
  const partHref = (id: WorldPart, hash?: string | null) => withBase(base, worldPath(world.id, id, { hash }));

  /* Sdílet: systémové sdílení, jinak zkopírovat adresu. Odkaz nese záložku a kapitolu, kterou čtenář
     právě čte (audit Astra S-101, 2026-12-18), ostatní parametry (resume) ne. */
  const [shared, setShared] = useState(false);
  const shareUrl = () => {
    // adresa sama říká, která část to je; nese ještě místo, které čtenář čte (ne ?resume)
    let anchor = '';
    if (mode !== 'card') {
      /* přesný cíl, se kterým čtenář přišel (třeba heslo Faktografie), má přednost, dokud je ještě
         na obrazovce; jinak kapitola, kterou čtenář právě čte (audit Astra S-201) */
      const entry = hashTarget ? document.getElementById(hashTarget) : null;
      const box = entry?.getBoundingClientRect();
      if (entry && box && box.bottom > 0 && box.top < window.innerHeight) {
        anchor = `#${encodeURIComponent(hashTarget!)}`;
      } else {
        const current = document.querySelector<HTMLAnchorElement>('a[aria-current="location"][href^="#"]');
        anchor = current?.getAttribute('href') ?? window.location.hash;
      }
    }
    return window.location.origin + window.location.pathname + anchor;
  };
  const share = async () => {
    const url = shareUrl();
    const title = `${t(world.gameTitle, locale)} — Here Be Worlds`;
    if (navigator.share && window.matchMedia('(hover: none)').matches) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* sdílení zrušené */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
      window.setTimeout(() => setShared(false), 2200);
    } catch {
      // schránka zakázaná: adresu ukážeme k ručnímu zkopírování (audit Astra S-103)
      window.prompt(uiT('world.shareCopyManual', locale), url);
    }
  };

  /* Uložit jako obrázek (dávka F, bod 24): karta 1200 × 630 z dat; příšera se kreslí ze skryté kresby níže
     (její styly se vepíšou ve světlém motivu, karta je papírová). Knihovny se načtou až po kliknutí. */
  const glyphRef = useRef<SVGSVGElement>(null);
  const [pageUrl, setPageUrl] = useState('');
  useEffect(() => setPageUrl(`${window.location.host}${window.location.pathname}`), []);
  const [cardBusy, setCardBusy] = useState(false);
  const saveCard = async () => {
    if (cardBusy) return;
    setCardBusy(true);
    try {
      const [{ downloadWorldCard }, { inlineStyles }] = await Promise.all([
        import('../../lib/world-card-image'),
        import('../../lib/poster-export'),
      ]);
      const monster = monsters[0];
      const glyph = monster && glyphRef.current ? inlineStyles(glyphRef.current, 'light').innerHTML : undefined;
      const field = monster
        ? uiT(monster.kind === 'sin' ? 'card.originalSin' : monster.kind === 'dilemma' ? 'card.centralDilemma' : 'card.ultimateMystery', locale)
        : '';
      const genre = t(world.metadata.genreProfile, locale);
      const genreSub = world.metadata.genreProfile.sub ? t(world.metadata.genreProfile.sub, locale) : '';
      await downloadWorldCard(
        {
          // záložka jako v hlavičce stránky: profil archetypu (s přesahem, když se vejde)
          tab: genreSub && genre.length + genreSub.length < 58 ? `${genre} · ${genreSub}` : genre,
          hue: chapterAccent?.light ?? '#2b44c9',
          title: t(world.gameTitle, locale),
          chronicle: t(world.chronicleTitle, locale),
          core: t(world.core, locale),
          axesLabel: uiT('card.profileWorld', locale),
          axes: axesMeta.axes.map((axis) => ({
            left: axisPoleLabel(axis, 'left', locale),
            right: axisPoleLabel(axis, 'right', locale),
            value: world.axes[axis.id as keyof World['axes']].value,
          })),
          image: worldImage ? { src: worldImage.src, mask: worldImage.inkLight ?? worldImage.ink } : undefined,
          monster: monster
            ? {
                kicker: uiT('compare.monsterKicker', locale),
                // přízvisko už jméno tvora obsahuje („Drak, kterému v tlamě dohasíná oheň“)
                name: t(monster.epithet, locale) || t(CREATURE_NAMES[monster.creature as keyof typeof CREATURE_NAMES] ?? { en: monster.creature }, locale),
                motif: `${field}: ${t(monster.motif, locale)}`,
                glyph,
              }
            : undefined,
          url: `${window.location.host}${window.location.pathname}`,
        },
        `${world.id}.png`,
      );
    } finally {
      setCardBusy(false);
    }
  };

  const missing = (
    <p>
      {uiT('world.chronicleMissing', locale)} <code>npm run import:chronicle</code>.
    </p>
  );

  return (
    <article
      className={`world-card world-card--page${floating ? ' is-compact' : ''}${pageFlow ? ' is-page-flow' : ''}`}
      data-chapter={world.chapterId}
      data-view={mode}
      style={chapterVars}
    >
      <div
        ref={mastheadRef}
        className={`world-page__masthead is-night${floating ? ' is-floating' : ''}${floating && hidden ? ' is-hidden' : ''}${floating && animated ? ' is-animated' : ''}`}
      >
        <div className="world-page__wrap">
          <WorldPageMasthead
            base={base}
            world={world}
            chapterTitle={chapterTitle}
            overlapTitle={overlapTitle}
            fresh={fresh}
            memory={memory}
            actions={<WorldActions base={base} worldId={world.id} variant="icons" onShare={share} shared={shared} onImage={saveCard} imageBusy={cardBusy} />}
          />
          <nav ref={tabsRef} className="wp-tabs" aria-label={uiT('world.tabsNavAria', locale)}>
            {/* Záložky jako jeden ovládací prvek (audit Astra S-8 a K-11, 2026-12-18): do řady vede jedna zastávka
                tabulátoru, šipky vlevo a vpravo, Home a End přepínají záložky, panel pod nimi je jejich tabpanel. */}
            {/* Části stránky světa jsou od dávky 4 (2026-12-18) vlastní stránky: záložky jsou odkazy, aktuální
                stránka má aria-current. Obyčejné odkazy znají Zpět, nová karta, čtečky i vyhledávače. */}
            <ul className="wp-tabs__list">
              {tabs.map((tab) => (
                <li key={tab.id}>
                  <a
                    id={`wp-tab-${tab.id}`}
                    href={partHref(tab.id)}
                    aria-current={mode === tab.id ? 'page' : undefined}
                    className={`wp-tab${mode === tab.id ? ' is-active' : ''}`}
                  >
                    {tab.shortKey ? (
                      <>
                        <span className="wp-tab__label wp-tab__label--long">{uiT(tab.labelKey, locale)}</span>
                        <span className="wp-tab__label wp-tab__label--short">{uiT(tab.shortKey, locale)}</span>
                      </>
                    ) : (
                      <span className="wp-tab__label">{uiT(tab.labelKey, locale)}</span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
            {/* Srovnat = rovnou stránka srovnání s tímto světem v prvním okénku (2026-11-28, majitel; dřívější zásobník
                srovnání byl neintuitivní). Sdílení odkazu, obrázek světa a tisk jsou od dávky H (2026-12-09) v jedné
                nabídce Sdílet; na telefonu jsou obě akce ikonami u názvu světa (WorldPageMasthead). */}
            <WorldActions base={base} worldId={world.id} variant="text" onShare={share} shared={shared} onImage={saveCard} imageBusy={cardBusy} />
            {monsters[0] ? (
              <svg ref={glyphRef} className="wc-monster__glyph wp-actions__glyph" viewBox="-22 -22 44 44" aria-hidden="true">
                <CreatureGlyph kind={monsters[0].creature as Parameters<typeof CreatureGlyph>[0]['kind']} x={0} y={0} size={36} />
              </svg>
            ) : null}
          </nav>
        </div>
      </div>
      {floating ? <div className="world-page__masthead-spacer" style={{ height: spacer }} aria-hidden="true" /> : null}

      <div className="world-page__pane" id="wp-panel">
        {mode === 'card' ? (
          <div className="world-page__pane-scroll">
            <WorldCard
              hideHeader
              world={world}
              themeLabels={themeLabels}
              baseUrl={baseUrl}
              triadPeers={triadPeers}
              monsters={monsters}
              deep={deep}
              image={worldImage}
              actorLinks={actors}
              archetypeAvg={archetypeAvg}
              archetypeTitle={archetypeShort ?? chapterTitle}
              themeCounts={themeCounts}
              chronicleLink={invite ? { minutes: invite.minutes } : null}
              triadAnchors={triadAnchors}
            />
            <div className="wc-chapter">
              <h2 className="wc-chapter__title">{uiT('card.actRead', locale)}</h2>
            </div>
            {invite && world.chronicleTitle ? <ChronicleInvite world={world} data={invite} base={base} /> : null}
            <CardJourneys journeys={journeys} base={base} worldId={world.id} />
            <p className="wp-print-foot" aria-hidden="true">
              <span>Here Be Worlds · {uiT('world.printFoot', locale)}</span>
              <span>{pageUrl}</span>
            </p>
            {related.length ? (
              // čtečka slyší nadpis jen jednou: nese ho blok Příbuzenstva pod pásem (audit Fable S-13)
              <div className="wc-chapter wc-chapter--kin" aria-hidden="true">
                <h2 className="wc-chapter__title">{uiT('world.similarWorlds', locale)}</h2>
              </div>
            ) : null}
            <SimilarWorlds
              items={related}
              sourceId={world.id}
              base={base}
              chapterAccents={chapterAccents}
              sea={sea}
              seaNarrow={seaNarrow}
              kinDots={kinDots}
              selfAccent={chapterAccent}
              afterSea={<MonsterCards monsters={monsters} baseUrl={baseUrl} />}
            />
          </div>
        ) : !markdown ? (
          missing
        ) : mode === 'chronicle' ? (
          <ChronicleReader
            imageSizes={imageSizes}
            edited={edited}
            markdown={markdown}
            variant="narrative"
            coverTitle={cover.title}
            coverTagline={cover.tagline}
            coverRange={cover.range}
            worldId={world.id}
            worldTitle={world.gameTitle}
            resumeOnMount={resume && !hashTarget}
            scrollToId={hashTarget}
            glossary={glossary}
            ending={
              <>
                <Finis />
                <ChronicleEnd
                  base={base}
                  worldId={world.id}
                  scope={world.metadata.spatialScope.en}
                  chronicleTitle={world.chronicleTitle}
                  journeys={journeys}
                  relatives={chronicleRelatives}
                  selfAccent={chapterAccent}
                />
              </>
            }
          />
        ) : mode === 'appendices' ? (
          <ChronicleReader
            imageSizes={imageSizes}
            edited={edited}
            markdown={markdown}
            timeline={timeline}
            deepHref={withBase(base, `/hlubina-casu/?svet=${world.id}`)}
            mentionIds={mentionIds}
            mentionHref={(entryId) => partHref('chronicle', mentionId(entryId))}
            variant="appendices"
            worldId={world.id}
            showToc={false}
            showCover={false}
            scrollToId={hashTarget}
          />
        ) : (
          <ChronicleReader
            imageSizes={imageSizes}
            edited={edited}
            markdown={markdown}
            variant="analysis"
            worldId={world.id}
            showToc
            showCover={false}
            scrollToId={hashTarget}
          />
        )}
      </div>
    </article>
  );
}
