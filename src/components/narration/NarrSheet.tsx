import { useEffect, useRef, type CSSProperties } from 'react';
import type { LocalizedString } from '../../schemas/world';
import { t, uiT } from '../../lib/i18n';
import { useDialogFocus } from '../../lib/use-dialog-focus';
import { useMediaQuery } from '../../lib/page-flow';
import { useLocale } from '../../lib/locale-store';
import { withBase } from '../../lib/base-url';
import { RingGlyph, SignatureGlyph } from './glyphs';
import { downloadPoeticsCard } from '../../lib/poetics-card';
import type { NarrPageFamily, NarrPageTechnique, NarrPageTool, NarrPageWorld } from './NarrationPage';
import { worldPath } from '../../lib/paths';

type Props = {
  base: string;
  world: NarrPageWorld;
  chapterName: string;
  tools: NarrPageTool[];
  rings: NarrPageFamily[];
  outside: NarrPageFamily;
  ownFrom: number;
  techById: Map<string, NarrPageTechnique>;
  similar: NarrPageWorld[];
  onClose: () => void;
  onOpenWorld: (id: string) => void;
  onGo: (anchor: string) => void;
  /** Adresa kotvy: na této stránce jen kotva, jinak stránka kruhu nebo rozcestník. */
  hrefOf: (anchor: string) => string;
};

const hue = (accent: { light: string; dark: string }) =>
  ({ '--nv-hue-l': accent.light, '--nv-hue-d': accent.dark }) as CSSProperties;

/**
 * List poetiky světa (rozbor Poetiky, dávka 3, 2026-12-11; obdoba listu triády v Galerii): všechny nástroje
 * jednoho světa po kruzích od slova k hráči, s první větou z kroniky, podpis světa a světy s podobným
 * podpisem. Na počítači panel vpravo, který nic neblokuje, na telefonu list zespodu. Esc zavře.
 */
export default function NarrSheet({ base, world, chapterName, tools, rings, outside, ownFrom, techById, similar, onClose, onOpenWorld, onGo, hrefOf }: Props) {
  const locale = useLocale();
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  /* Esc zavře a zaměření se vrátí na jméno světa, ze kterého čtenář list otevřel (audit Astra G-101, PO-101).
     Na počítači je panel nemodální (stránka pod ním dál žije), na telefonu je to list přes stránku a tabulátor
     zůstane v něm. */
  useDialogFocus(panel, true, { onEscape: onClose, trap: () => window.matchMedia('(max-width: 720px)').matches });
  // na telefonu list zakryje stránku a je modální i pro čtečky; na počítači stránka pod ním žije (audit Astra X-201)
  const modal = useMediaQuery('(max-width: 720px)');
  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    body.current?.scrollTo({ top: 0 });
  }, [world.id]);

  const groups: { family: NarrPageFamily; k: number | null; list: NarrPageTool[] }[] = [
    ...rings.map((family, k) => ({ family, k: k as number | null, list: tools.filter((x) => x.ring === family.id) })),
    { family: outside, k: null, list: tools.filter((x) => x.ring === outside.id) },
  ].filter((g) => g.list.length);

  const label = (s: LocalizedString | undefined) => (s ? t(s, locale) : '');
  const go = (anchor: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onGo(anchor);
  };

  return (
    <div className="ns-layer" onClick={onClose}>
      <div
        ref={panel}
        className="ns-panel"
        role="dialog"
        aria-modal={modal ? true : undefined}
        aria-label={uiT('narrPage.sheetLabel', locale).replace('{name}', t(world.title, locale))}
        tabIndex={-1}
        style={hue(world.accent)}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="ns-close" onClick={onClose} aria-label={uiT('narrPage.sheetClose', locale)}>
          ×
        </button>
        <div className="ns-head is-night">
          <div className="ns-head__text">
            <p className="ns-kicker">{chapterName}</p>
            <h2 className="ns-title">{t(world.title, locale)}</h2>
          </div>
          <SignatureGlyph counts={world.counts} own={ownFrom} className="nv-sig ns-sig" />
        </div>

        {/* hlava listu stojí, posouvají se jen nástroje */}
        <div className="ns-body" ref={body}>

        {groups.map(({ family, k, list }) => (
          <section key={family.id} className={`ns-ring${family.own ? ' is-own' : ''}${k === null ? ' is-outside' : ''}`}>
            <h3 className="ns-ring__name">
              {k !== null ? <RingGlyph active={k} own={ownFrom} className="nv-glyph ns-ring__glyph" /> : null}
              <a href={hrefOf(family.id)} onClick={go(family.id)}>
                {t(family.label, locale)}
              </a>
            </h3>
            <ol className="ns-tools">
              {list.map((tool) => {
                const tech = techById.get(tool.technique);
                const anchor = `n-${tool.world}-${tool.index}`;
                return (
                  <li key={anchor} className="ns-tool">
                    <p className="ns-tool__tech">
                      <a href={hrefOf(tool.technique)} onClick={go(tool.technique)}>
                        {label(tech?.label)}
                      </a>
                      {tool.mode === 'E' ? (
                        <span className="nv-tool__tag nv-tool__tag--emergent" title={uiT('narrPage.emergentTitle', locale)}>
                          {uiT('narrPage.emergent', locale)}
                        </span>
                      ) : null}
                    </p>
                    <p className="ns-tool__title">
                      {tool.title}
                      {tool.aside ? <span className="nv-tool__aside"> ({tool.aside})</span> : null}
                    </p>
                    <p className="ns-tool__lead">{tool.lead}</p>
                    <a className="ns-tool__more" href={hrefOf(anchor)} onClick={go(anchor)}>
                      {uiT('narrPage.sheetTool', locale)}
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}

        {similar.length ? (
          <section className="ns-block">
            <p className="ns-block__label">{uiT('narrPage.sheetSimilar', locale)}</p>
            <ul className="ns-similar">
              {similar.map((w) => (
                <li key={w.id} style={hue(w.accent)}>
                  <button type="button" onClick={() => onOpenWorld(w.id)}>
                    <SignatureGlyph counts={w.counts} own={ownFrom} className="nv-sig" />
                    <span>{t(w.title, locale)}</span>
                  </button>
                  <a className="ns-similar__cmp" href={withBase(base, `/srovnani/?w=${world.id},${w.id}#cmp-poetika`)}>
                    {uiT('narrPage.sheetCompare', locale)}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="ns-go">
          <a className="ns-go__world" href={withBase(base, worldPath(world.id))}>
            {uiT('narrPage.sheetWorld', locale)}
          </a>
          <a href={withBase(base, worldPath(world.id, 'analysis', { hash: world.anchor }))}>{uiT('narrPage.sheetAnalysis', locale)}</a>
          <button
            type="button"
            className="ns-go__save"
            onClick={() => {
              downloadPoeticsCard(
                {
                  kicker: uiT('narrPage.cardKicker', locale),
                  world: t(world.title, locale),
                  archetype: chapterName,
                  hue: world.accent.dark,
                  counts: world.counts,
                  own: ownFrom,
                  groups: groups
                    .filter((g) => g.k !== null)
                    .map((g) => ({
                      ring: t(g.family.label, locale),
                      tools: g.list.map((tool) => ({ title: tool.title, tech: label(techById.get(tool.technique)?.label) })),
                    })),
                  url: `${window.location.origin}${withBase(base, `/poetika-svetu/?svet=${world.id}`)}`,
                },
                `poetika-${world.id}.png`,
              );
            }}
          >
            {uiT('narrPage.cardSave', locale)}
          </button>
        </p>
        </div>
      </div>
    </div>
  );
}
