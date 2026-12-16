import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { NightChapter } from '../i18n/NightChapter';
import { joinList } from '../../lib/list-join';
import { t, uiT, type Locale } from '../../lib/i18n';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import type { LocalizedString } from '../../schemas/world';
import { NOTE_SECTIONS, noteCanon, noteKinLevels, noteScale, type NoteTerm } from '../../../data/meta/notes';
import axesMeta from '../../../data/meta/axes.json';
import { HolderIcon } from '../triads/HolderIcon';
import { RingGlyph } from '../narration/glyphs';
import { NoteMark, KinMark } from './NoteMark';
import '../../styles/notes.css';

/** Jeden ze šesti kruhů vyprávění (texty z data/meta/narrative-tools.json, posílá je stránka). */
export type NoteRing = { id: string; label: LocalizedString; kin: LocalizedString; question: LocalizedString; desc: LocalizedString };
/** Hodnota pole charakteru: odkaz do atlasu (nebo na stránku tématu či archetypu) s počtem světů. */
export type NoteValue = { label: { cs: string; en: string }; gloss?: LocalizedString; href: string; count: number; hue?: { light: string; dark: string } };
/** Skupina typů triády: název typu, počet světů a příklady (výklad je v Galerii triád). */
export type NoteTypeGroup = {
  id: 'sin' | 'dilemma' | 'mystery' | 'holder';
  title: LocalizedString;
  types: { id: string; label: { cs: string; en: string }; href: string; count: number; examples: { cs: string; en: string }[] }[];
};
type IndexEntry = { id: string; term: LocalizedString; section: string };

type Props = {
  base: string;
  rings: NoteRing[];
  values: Record<string, NoteValue[]>;
  typeGroups: NoteTypeGroup[];
  index: IndexEntry[];
  hues: Record<string, { light: string; dark: string }>;
};

/** Od kterého kruhu jsou kruhy z hraní (Čin a pravidla je čtvrtý). */
const OWN_FROM = 3;
/** Na telefonu se výčet delší než osm hodnot ukáže jen zčásti (prvních šest, CSS). */
const VALUES_CLAMP = 8;

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const axisName = (id: string) => `map.name${id.charAt(0).toUpperCase()}${id.slice(1)}`;

/** „1 svět · 3 světy · 7 světů“ */
function worldsWord(n: number, locale: Locale) {
  if (locale === 'en') return `${n} ${n === 1 ? 'world' : 'worlds'}`;
  return `${n} ${n === 1 ? 'svět' : n >= 2 && n <= 4 ? 'světy' : 'světů'}`;
}

export default function NotesPage({ base, rings, values, typeGroups, index, hues }: Props) {
  const locale = useLocale();
  const ids = NOTE_SECTIONS.map((s) => s.id);

  // Oddíl, který právě čteš: zvýrazní se v lepivém obsahu.
  const [current, setCurrent] = useState(ids[0]);
  useEffect(() => {
    const onScroll = () => {
      const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
      const line = window.innerHeight * 0.3;
      let id = ids[0];
      for (const el of els) if (el.getBoundingClientRect().top <= line) id = el.id;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) id = ids[ids.length - 1];
      setCurrent(id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rejstřík A–Z po písmenech (Ch je v češtině samostatné písmeno).
  const letters = useMemo(() => {
    const coll = new Intl.Collator(locale === 'en' ? 'en' : 'cs');
    const list = index.map((e) => ({ id: e.id, label: t(e.term, locale) })).sort((a, b) => coll.compare(a.label, b.label));
    const groups: { letter: string; items: { id: string; label: string }[] }[] = [];
    for (const item of list) {
      const head = locale === 'cs' && /^ch/i.test(item.label) ? 'Ch' : item.label.charAt(0).toUpperCase();
      const last = groups[groups.length - 1];
      if (last && last.letter === head) last.items.push(item);
      else groups.push({ letter: head, items: [item] });
    }
    return groups;
  }, [index, locale]);

  // Rejstřík na telefonu sbalený (na počítači je vidět vždy, tlačítko se tam neukazuje).
  const [azOpen, setAzOpen] = useState(false);

  // Rozbalené výčty hodnot na telefonu.
  const [openValues, setOpenValues] = useState<Set<string>>(new Set());
  const toggleValues = (id: string) =>
    setOpenValues((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const hueVars = useMemo(() => {
    const order = ['fantasy', 'science-fiction', 'post-apocalypse', 'horror', 'dystopia', 'historical', 'metaphysical'];
    const vars: Record<string, string> = {};
    order.forEach((id, k) => {
      if (!hues[id]) return;
      vars[`--nm-c${k}-l`] = hues[id].light;
      vars[`--nm-c${k}-d`] = hues[id].dark;
    });
    vars['--nm-a-l'] = hues['science-fiction']?.light ?? '';
    vars['--nm-a-d'] = hues['science-fiction']?.dark ?? '';
    vars['--nm-b-l'] = hues.horror?.light ?? '';
    vars['--nm-b-d'] = hues.horror?.dark ?? '';
    return vars as CSSProperties;
  }, [hues]);

  const renderTerm = (term: NoteTerm) => {
    const list = term.values ? values[term.values] ?? [] : [];
    const open = openValues.has(term.id);
    return (
      <div className="notes-row" key={term.id} id={term.id}>
        <dt className="notes-row__term">
          {t(term.term, locale)}
          {term.sub ? <span className="notes-row__sub">{t(term.sub, locale)}</span> : null}
        </dt>
        <dd className="notes-row__body">
          <p className="notes-row__help">{t(term.help, locale)}</p>
          {term.valuesText ? <p className="notes-row__text">{t(term.valuesText, locale)}</p> : null}
          {list.length ? (
            <>
              <ul className={`notes-values notes-values--${term.values}${list.length > VALUES_CLAMP && !open ? ' is-clamped' : ''}`}>
                {list.map((v) => (
                  <li
                    key={v.href}
                    className={v.hue ? 'has-hue' : undefined}
                    style={v.hue ? ({ '--v-hue-l': v.hue.light, '--v-hue-d': v.hue.dark } as CSSProperties) : undefined}
                  >
                    <a href={withBase(base, v.href)}>{locale === 'en' ? v.label.en : v.label.cs}</a>
                    {v.gloss ? <span className="notes-values__gloss">{t(v.gloss, locale)}</span> : null}
                    <span className="notes-values__count">{v.count}</span>
                  </li>
                ))}
              </ul>
              {list.length > VALUES_CLAMP ? (
                <button type="button" className="notes-values__more" aria-expanded={open} onClick={() => toggleValues(term.id)}>
                  <span className="notes-plus" aria-hidden="true" />
                  {open ? uiT('notes.valuesLess', locale) : uiT('notes.valuesAll', locale).replace('{n}', String(list.length))}
                </button>
              ) : null}
            </>
          ) : null}
          {term.links ? (
            <p className="notes-row__links">
              {term.links.map((l) => (
                <a key={l.href} href={withBase(base, l.href)}>
                  {t(l.label, locale)}
                </a>
              ))}
            </p>
          ) : null}
        </dd>
        {term.mark ? (
          <dd className="notes-row__mark" aria-hidden="true">
            <NoteMark id={term.mark} />
          </dd>
        ) : null}
      </div>
    );
  };

  return (
    <article className="doc notes-page" style={hueVars}>
      <header className="doc-head page-band notes-head is-night">
        <div className="notes-head__main">
          <p className="doc-kicker">{uiT('notes.kicker', locale)}</p>
          <h1 className="doc-title">{uiT('notes.title', locale)}</h1>
          <p className="doc-lead">{uiT('notes.lead', locale)}</p>
          <p className="notes-head__essay">
            <a href={withBase(base, '/anatomie-herniho-lore/')}>{uiT('notes.essayLink', locale)}</a>
          </p>
        </div>
        <div className={`notes-az${azOpen ? ' is-open' : ''}`}>
          <button type="button" className="notes-az__title" aria-expanded={azOpen} onClick={() => setAzOpen((v) => !v)}>
            <span className="notes-plus" aria-hidden="true" />
            {uiT('notes.azTitle', locale).replace('{n}', String(index.length))}
          </button>
          <p className="notes-az__label">{uiT('notes.azLabel', locale)}</p>
          <div className="notes-az__list">
            {letters.map((g) => (
              <p key={g.letter} className="notes-az__group">
                <b>{g.letter}</b>
                {g.items.map((item, k) => (
                  <span key={item.id}>
                    <a href={`#${item.id}`}>{item.label}</a>
                    {k < g.items.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
      </header>

      <nav className="notes-toc" aria-label={uiT('essay.toc', locale)}>
        {NOTE_SECTIONS.map((section) => (
          <a key={section.id} href={`#${section.id}`} aria-current={current === section.id ? 'location' : undefined}>
            {t(section.short ?? section.title, locale)}
          </a>
        ))}
      </nav>

      {NOTE_SECTIONS.map((section) => (
        <section className={`notes-section notes-section--${section.id}`} id={section.id} key={section.id}>
          {/* nadpis oddílu jako kapitola: tónovaný pás přes celou šířku se znakem oddílu */}
          {section.id === 'kanon' ? (
            <header className="notes-band">
              <div className="notes-band__text">
                <h2 className="notes-band__title">{t(section.title, locale)}</h2>
                {section.intro ? <p className="notes-band__intro">{t(section.intro, locale)}</p> : null}
              </div>
            </header>
          ) : (
            <NightChapter title={t(section.title, locale)} sub={section.intro ? t(section.intro, locale) : undefined} />
          )}

          {section.blocks.map((block, bi) => {
            if (block.kind === 'terms')
              return (
                <div key={bi} className="notes-block">
                  {block.title ? <h3 className="notes-sub">{t(block.title, locale)}</h3> : null}
                  <dl className="notes-list">{block.terms.map(renderTerm)}</dl>
                </div>
              );
            if (block.kind === 'axes')
              return (
                <dl key={bi} className="notes-list">
                  {axesMeta.axes.map((axis) => (
                    <div className="notes-row" key={axis.id} id={slugify(uiT(axisName(axis.id), 'cs'))}>
                      <dt className="notes-row__term">
                        {uiT(axisName(axis.id), locale)}
                        <span className="notes-row__sub">
                          {t(axis.left, locale)} ↔ {t(axis.right, locale)}
                        </span>
                      </dt>
                      <dd className="notes-row__body">
                        <p className="notes-row__help">
                          {t(axis.help, locale)}
                          {'notesExtra' in axis && axis.notesExtra ? ` ${t(axis.notesExtra as LocalizedString, locale)}` : ''}
                        </p>
                      </dd>
                    </div>
                  ))}
                </dl>
              );
            if (block.kind === 'scale')
              return (
                <div key={bi} className="notes-scale" role="list">
                  {noteScale.map((step) => (
                    <p className="notes-scale__row" role="listitem" key={step.value}>
                      <span className="notes-scale__cells" aria-hidden="true">
                        {[1, 2, 3, 4, 5].map((v) => (
                          <i key={v} className={String(v) === step.value ? 'is-on' : undefined} />
                        ))}
                      </span>
                      <span className="notes-scale__value">{step.value}</span>
                      {t(step.label, locale)}
                    </p>
                  ))}
                </div>
              );
            if (block.kind === 'triadTypes')
              return (
                <div key={bi} className="notes-types">
                  {typeGroups.map((group) => (
                    <div key={group.id} className={`notes-types__group notes-types__group--${group.id}`}>
                      <h3 className="notes-sub">{t(group.title, locale)}</h3>
                      <ul className="notes-types__list">
                        {group.types.map((type) => (
                          <li key={type.id}>
                            <a className="notes-types__name" href={withBase(base, type.href)}>
                              {group.id === 'holder' ? <HolderIcon id={type.id} className="notes-holder-icon" /> : null}
                              {locale === 'en' ? type.label.en : type.label.cs}
                            </a>
                            <span className="notes-types__ex">
                              <span className="notes-types__count">{worldsWord(type.count, locale)}</span>
                              {type.examples.length
                                ? `, ${uiT('notes.forExample', locale)} ${joinList(
                                    type.examples.map((e) => (locale === 'en' ? e.en : e.cs)),
                                    locale,
                                  )}`
                                : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <p className="notes-row__links notes-types__foot">
                    <a href={withBase(base, '/galerie-triad/')}>{uiT('notes.triadToGallery', locale)}</a>
                  </p>
                </div>
              );
            if (block.kind === 'rings')
              return (
                <div key={bi} className="notes-block">
                  <h3 className="notes-sub">{uiT('notes.narrationRings', locale)}</h3>
                  <dl className="notes-list">
                    {rings.map((ring, k) => (
                      <div className="notes-row" key={ring.id} id={`kruh-${ring.id}`}>
                        <dt className="notes-row__term">
                          {t(ring.label, locale)}
                          <span className="notes-row__sub">{t(ring.kin, locale)}</span>
                        </dt>
                        <dd className="notes-row__body">
                          <p className="notes-row__help">{t(ring.desc, locale)}</p>
                          <p className="notes-row__question">{t(ring.question, locale)}</p>
                        </dd>
                        <dd className="notes-row__mark" aria-hidden="true">
                          <RingGlyph active={k} own={OWN_FROM} className="nm nm--ring" />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            if (block.kind === 'kinLevels')
              return (
                <div key={bi} className="notes-block">
                  <h3 className="notes-sub">{uiT('notes.kinshipLevels', locale)}</h3>
                  <dl className="notes-list">
                    {noteKinLevels.map(({ level, help }) => (
                      <div className="notes-row" key={level} id={slugify(uiT(`compare.kinLevel${level}`, 'cs'))}>
                        <dt className="notes-row__term">{uiT(`compare.kinLevel${level}`, locale)}</dt>
                        <dd className="notes-row__body">
                          <p className="notes-row__help">{t(help, locale)}</p>
                        </dd>
                        <dd className="notes-row__mark" aria-hidden="true">
                          <KinMark level={level} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            if (block.kind === 'canon')
              return (
                <div key={bi} className="notes-canon doc-prose">
                  {t(noteCanon, locale)
                    .split(/\n\s*\n/)
                    .map((para) => para.trim())
                    .filter(Boolean)
                    .map((para) => (
                      <p key={para.slice(0, 48)}>{para}</p>
                    ))}
                </div>
              );
            return null;
          })}

          {section.foot ? (
            <p className="notes-section__foot">
              {section.foot.map((l) => (
                <a key={l.href} href={withBase(base, l.href)}>
                  {t(l.label, locale)}
                </a>
              ))}
            </p>
          ) : null}
        </section>
      ))}
    </article>
  );
}
