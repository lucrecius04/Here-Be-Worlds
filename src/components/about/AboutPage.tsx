/**
 * O atlasu (přestavba 2026-12-14 podle rozboru „O atlasu — rozbor a návrhy“ v Claude Docs, odpovědi majitele):
 * autorský text (od 2026-12-14 tyká jako zbytek webu) jako srdce stránky a kolem něj kapitoly Jak atlas vzniká,
 * Co v atlasu najdeš, Čím atlas nechce být, Proč Here Be Worlds (noční pás se znakem) a Co se chystá. Pod hlavičkou
 * čísla atlasu jako odkazy. Kapitoly mají stejný jazyk jako ostatní stránky (tónovaný pás přes celou šířku).
 */
import { TRIAD_DISPUTES } from '../../lib/triad-disputes';
import TriadDisputeBox from '../triads/TriadDisputeBox';
import { useState, type ReactNode } from 'react';
import { AUTHOR_NAME, AUTHOR_PLACE } from '../../lib/site-config';
import { NightChapter } from '../i18n/NightChapter';
import { uiT } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import BrandMark from '../i18n/BrandMark';
import ArchSea from '../discovery/ArchSea';
import type { ArchSeaData } from '../../lib/archetypes-page';
import '../../styles/themes.css';
import '../../styles/archetypes.css';
import '../../styles/about.css';

type Stats = {
  worlds: number;
  journeys: number;
  themes: number;
  tools: number;
  monsters: number;
  chapters: number;
  memory: { cs: [string, string]; en: [string, string] };
};

type News = { kind: 'world' | 'journey' | 'essay' | 'page'; title: string; path: string; date: string };

type Props = {
  base: string;
  stats: Stats;
  news: News[];
  sea: ArchSeaData;
  next: string;
  /** Den, kdy se odkryje další svět (postupné odkrývání), jméno zůstává tajné. */
  nextReveal?: string | null;
};

const NOT_ITEMS = ['about.notReviews', 'about.notGuide', 'about.notNews', 'about.notOfficial', 'about.notSpoilers'] as const;
const STEPS = [1, 2, 3, 4, 5] as const;

/** Text s <em>…</em> (věty o jménu atlasu) jako React; jiné značky nepouští. */
function withEm(text: string): ReactNode[] {
  return text.split(/(<em>.*?<\/em>)/).map((part, i) =>
    part.startsWith('<em>') ? <em key={i}>{part.slice(4, -5)}</em> : part,
  );
}

/** Název webu v textu kurzívou. */
function withSiteName(text: string) {
  return text.split('Here Be Worlds').flatMap((part, index) =>
    index === 0 ? [part] : [<em key={index}>Here Be Worlds</em>, part],
  );
}

function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export default function AboutPage({ base, stats, news, sea, next, nextReveal = null }: Props) {
  const locale = useLocale();
  const [activeArch, setActiveArch] = useState<string | null>(null);
  const tr = (key: string) => uiT(key, locale);
  const href = (path: string) => withBase(base, path);
  const nf = (n: number) => n.toLocaleString(locale === 'cs' ? 'cs-CZ' : 'en-GB');
  const date = (iso: string) =>
    new Intl.DateTimeFormat(locale === 'cs' ? 'cs' : 'en-GB', { day: 'numeric', month: 'numeric', year: 'numeric' }).format(new Date(`${iso}T12:00:00`));

  const body = paragraphs(tr('about.body'));
  const [memFrom, memTo] = stats.memory[locale];

  const numbers: Array<{ value: ReactNode; label: string; to: string }> = [
    { value: nf(stats.worlds), label: tr('about.statWorlds'), to: '/atlas/' },
    { value: nf(stats.journeys), label: tr('about.statJourneys'), to: '/putovani/' },
    { value: nf(stats.themes), label: tr('about.statThemes'), to: '/temata/' },
    { value: nf(stats.tools), label: tr('about.statTools'), to: '/poetika-svetu/' },
    { value: nf(stats.monsters), label: tr('about.statMonsters'), to: '/more-svetu/?pohled=prisery' },
    {
      value: (
        <>
          <span className="about-num__range">{memFrom}</span>
          <span className="about-num__to">{tr('about.statMemoryTo')}</span>
          <span className="about-num__range">{memTo}</span>
        </>
      ),
      label: tr('about.statMemory'),
      to: '/hlubina-casu/',
    },
  ];

  const layers: Array<{ id: string; title: string; lead: string; links: Array<[string, string, string]> }> = [
    {
      id: 'worlds',
      title: tr('about.layerWorlds'),
      lead: tr('about.layerWorldsLead'),
      links: [
        ['/atlas/', 'about.goAtlas', 'about.goAtlasNote'],
        ['/archetypy/', 'about.goArchetypes', 'about.goArchetypesNote'],
        ['/srovnani/', 'about.goCompare', 'about.goCompareNote'],
      ],
    },
    {
      id: 'views',
      title: tr('about.layerViews'),
      lead: tr('about.layerViewsLead'),
      links: [
        ['/more-svetu/', 'about.goSea', 'about.goSeaNote'],
        ['/hlubina-casu/', 'about.goDeep', 'about.goDeepNote'],
        ['/poetika-svetu/', 'about.goPoetics', 'about.goPoeticsNote'],
        ['/galerie-triad/', 'about.goTriads', 'about.goTriadsNote'],
        ['/mapa-souradnic/', 'about.goMap', 'about.goMapNote'],
        ['/temata/', 'about.goThemes', 'about.goThemesNote'],
      ],
    },
    {
      id: 'reading',
      title: tr('about.layerReading'),
      lead: tr('about.layerReadingLead'),
      links: [
        ['/putovani/', 'about.goJourneys', 'about.goJourneysNote'],
        ['/anatomie-herniho-lore/', 'about.goAnatomy', 'about.goAnatomyNote'],
        ['/teoreticke-zazemi/', 'about.goTheory', 'about.goTheoryNote'],
      ],
    },
  ];

  const newsKind = { world: 'about.newsWorld', journey: 'about.newsJourney', essay: 'about.newsEssay', page: 'about.newsPage' } as const;

  return (
    <article className="doc about-page">
      <header className="doc-head page-band about-head is-night">
        <div className="about-head__text">
          <h1 className="doc-title">{tr('about.title')}</h1>
          <p className="doc-lead">{tr('about.lead')}</p>
        </div>
      </header>

      <ul className="about-nums" aria-label={tr('about.statsLabel')}>
        {numbers.map((n) => (
          <li key={n.to}>
            <a className="about-num" href={href(n.to)}>
              <span className="about-num__value">{n.value}</span>
              <span className="about-num__label">{n.label}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="doc-prose about-prose">
        {body.map((para) => (
          <p key={para.slice(0, 48)}>{para}</p>
        ))}
        <p className="about-page__signoff">
          {AUTHOR_NAME}
          <span className="about-page__place">{AUTHOR_PLACE}</span>
        </p>
      </div>

      <section className="about-chapter" id="jak-atlas-vznika" aria-labelledby="about-how">
        <NightChapter
          titleId="about-how"
          title={tr('about.howTitle')}
        />
        <p className="about-chapter__lead">{tr('about.howLead')}</p>
        <ol className="about-steps">
          {STEPS.map((n) => (
            <li key={n} className="about-step">
              <span className="about-step__num">{n}</span>
              <h3 className="about-step__title">{tr(`about.how${n}Title`)}</h3>
              <p className="about-step__text">
                {tr(`about.how${n}`)}
                {n === 4 ? (
                  <>
                    {' '}
                    <a href={href('/teoreticke-zazemi/')}>{tr('about.how4Link')}</a>
                  </>
                ) : null}
              </p>
            </li>
          ))}
        </ol>
        {/* ukázka sporu o zařazení, kde může autor prohrát (dávka 7, 2026-12-18) */}
        {TRIAD_DISPUTES.horizon?.aboutTitle ? (
          <TriadDisputeBox dispute={TRIAD_DISPUTES.horizon} title={TRIAD_DISPUTES.horizon.aboutTitle} className="about-dispute" />
        ) : null}
        <aside className="about-note">
          <h3 className="about-note__title">{tr('about.noteTitle')}</h3>
          <p>
            {withSiteName(tr('about.note').trim())} <a href={href('/kontakt/')}>{tr('about.noteLink').trim()}</a>
          </p>
        </aside>
      </section>

      <section className="about-chapter" id="co-v-atlasu-najdes" aria-labelledby="about-find">
        <NightChapter
          titleId="about-find"
          title={tr('about.findTitle')}
        />
        <p className="about-chapter__lead">{tr('about.findLead')}</p>
        <div className="about-find">
          <div className="about-sea">
            <span className="about-sea__frame" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <b />
            </span>
            <ArchSea sea={sea} base={base.replace(/\/$/, '')} locale={locale} active={activeArch} onActive={setActiveArch} />
            <p className="about-sea__note">{tr('about.findSea')}</p>
          </div>
          <div className="about-layers">
            {layers.map((layer) => (
              <section key={layer.id} className={`about-layer about-layer--${layer.id}`}>
                <h3 className="about-layer__title">{layer.title}</h3>
                <p className="about-layer__lead">{layer.lead}</p>
                <ul className="about-layer__links">
                  {layer.links.map(([to, name, note]) => (
                    <li key={to}>
                      <a href={href(to)}>{tr(name)}</a>
                      <span className="about-layer__note">{tr(note)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="about-chapter" id="cim-atlas-nechce-byt" aria-labelledby="about-not">
        <NightChapter
          titleId="about-not"
          title={tr('about.notTitle')}
        />
        <dl className="about-not">
          {NOT_ITEMS.map((key) => {
            const [term, text] = tr(key).split('|');
            return (
              <div className="about-not__item" key={key}>
                <dt>{term}</dt>
                <dd>{text}</dd>
              </div>
            );
          })}
        </dl>
      </section>

      <section className="about-why" id="proc-here-be-worlds" aria-labelledby="about-why">
        <div className="about-why__mark" aria-hidden="true">
          <BrandMark size={84} className="about-why__ship" />
        </div>
        <div className="about-why__body">
          <h2 className="about-why__title" id="about-why">
            {tr('about.whyTitle')}
          </h2>
          <div className="about-why__text">
            <p>{withEm(tr('about.why1'))}</p>
            <p>{withEm(tr('about.why2'))}</p>
            <p>{withEm(tr('about.why3'))}</p>
            <p>{withEm(tr('about.why4'))}</p>
          </div>
        </div>
      </section>

      <section className="about-chapter" id="co-se-chysta" aria-labelledby="about-next">
        <NightChapter
          titleId="about-next"
          title={tr('about.nextTitle')}
        />
        <div className="about-next">
          {next || nextReveal ? (
            <div className="about-next__soon">
              {next ? (
                <p>
                  {tr('about.nextWriting')} <em>{next}</em>
                </p>
              ) : null}
              {nextReveal ? (
                <p>
                  {tr('about.nextReveal').replace(
                    '{date}',
                    new Intl.DateTimeFormat(locale === 'cs' ? 'cs' : 'en-GB', { day: 'numeric', month: 'long' }).format(new Date(`${nextReveal}T12:00:00`)),
                  )}{' '}
                  <a href={href('/more-svetu/')}>{tr('about.nextRevealSea')}</a>
                </p>
              ) : null}
            </div>
          ) : (
            // když se nic nepíše ani neodkrývá, věta místo prázdného místa (dávka 1 Gemini, 2026-12-16)
            <div className="about-next__soon">
              <p>{tr('about.nextQuiet')}</p>
            </div>
          )}
          {news.length ? (
            <div className="about-news">
              <h3 className="about-news__title">{tr('about.newsTitle')}</h3>
              <ul className="about-news__list">
                {news.map((item) => (
                  <li key={item.path}>
                    <span className="about-news__date">{date(item.date)}</span>
                    <span className="about-news__kind">{tr(newsKind[item.kind])}</span>
                    <a href={href(item.path)}>{item.title}</a>
                  </li>
                ))}
              </ul>
              <p className="about-news__rss">
                <a href={href('/rss.xml')}>{tr('about.rss')}</a>
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <nav className="about-end" aria-label={tr('about.more')}>
        <span className="about-end__label">{tr('about.more')}</span>
        <a href={href('/vysvetlivky/')}>{tr('notes.title')}</a>
        <a href={href('/anatomie-herniho-lore/')}>{tr('footer.essay')}</a>
        <a href={href('/teoreticke-zazemi/')}>{tr('footer.theory')}</a>
        <a href={href('/putovani/')}>{tr('about.goJourneys')}</a>
        <a href={href('/kontakt/')}>{tr('contact.title')}</a>
      </nav>
    </article>
  );
}
