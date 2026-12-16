import type { CSSProperties, ReactNode } from 'react';

/** Noční kapitola: jediná podoba nadpisu velkého oddílu na celém webu (rozbor jednotnosti vzhledu 2026-12-16).
 *  Noční pás přes celou šířku se dvěma bílými vlasovými linkami, nadpis stupněm Kapitola (44 px, telefon 30 px),
 *  za ním počet kurzívou, vpravo odkazy nebo ovládání, pod ním podtitul. Znak vlevo jen tam, kde nese význam
 *  (Galerie triád, základní pojmy na Srovnání). Linka v barvě archetypu nahoře jen v atlasu (`hue`).
 *  Styly `.night-chapter` na konci layout.css. */
export function NightChapter({
  title,
  titleId,
  count,
  sub,
  side,
  icon,
  hue,
  id,
  className,
  data,
  level = 2,
}: {
  title: ReactNode;
  titleId?: string;
  count?: ReactNode;
  sub?: ReactNode;
  side?: ReactNode;
  icon?: ReactNode;
  /** barva linky nahoře (atlas: barva archetypu, světlá a tmavá podoba) */
  hue?: { light: string; dark: string };
  id?: string;
  className?: string;
  data?: Record<string, string>;
  level?: 2 | 3;
}) {
  const H = level === 3 ? 'h3' : 'h2';
  const style = hue ? ({ '--chapter-hue-l': hue.light, '--chapter-hue-d': hue.dark } as CSSProperties) : undefined;
  const dataAttrs = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  return (
    <header
      id={id}
      className={`night-chapter is-night${hue ? ' has-hue' : ''}${icon ? ' has-icon' : ''}${className ? ` ${className}` : ''}`}
      style={style}
      {...dataAttrs}
    >
      {icon ? (
        <span className="night-chapter__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <H className="night-chapter__title" id={titleId}>
        {title}
      </H>
      {count ? <span className="night-chapter__count">{count}</span> : null}
      {side ? <div className="night-chapter__side">{side}</div> : null}
      {sub ? <p className="night-chapter__sub">{sub}</p> : null}
    </header>
  );
}
