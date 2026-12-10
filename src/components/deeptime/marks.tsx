/**
 * Značky sloupce Hlubiny času (2026-12-10, rozbor Hlubiny, bod 5: tři vodorovné značky se v hustých sloupcích pletly).
 * - **Hraný díl**: dva zuby v barvě archetypu, které z obou stran míří do sloupce, a uvnitř tenká linka papíru
 *   (jako ryska na pravítku). Tvarem se liší od zlomu, který je rovná černá spára přes celý sloupec.
 * - **Událost z časové osy (prasklina)**: klínek papíru, který se zařízne od okraje do sloupce a ztenčí se,
 *   nesahá přes celý sloupec. Liší se tak od vnitřní linky rysky dílu.
 * - **Fundamentální událost (zlom)**: zůstává rovná černá spára s přesahem (`dt-seam`), kreslí ji volající.
 * Sdílí hlavní graf, naše časová osa a anatomie sloupce.
 */

/** Ryska hraného dílu ve svislém sloupci od `x` do `x + col` ve výšce `y`. */
export function PartV({ x, col, y, ear, inner = true }: { x: number; col: number; y: number; ear: number; inner?: boolean }) {
  const w = ear + 1.4;
  const h = 2.6;
  return (
    <g className="dt-part">
      <polygon points={`${x - w},${y - h} ${x + 0.6},${y} ${x - w},${y + h}`} />
      <polygon points={`${x + col + w},${y - h} ${x + col - 0.6},${y} ${x + col + w},${y + h}`} />
      {inner ? <line x1={x} x2={x + col} y1={y} y2={y} /> : null}
    </g>
  );
}

/** Ryska hraného dílu ve vodorovném pruhu od `y` do `y + band` na místě `x`. */
export function PartH({ x, y, band, ear, inner = true }: { x: number; y: number; band: number; ear: number; inner?: boolean }) {
  const w = ear + 1.4;
  const h = 2.6;
  return (
    <g className="dt-part">
      <polygon points={`${x - h},${y - w} ${x},${y + 0.6} ${x + h},${y - w}`} />
      <polygon points={`${x - h},${y + band + w} ${x},${y + band - 0.6} ${x + h},${y + band + w}`} />
      {inner ? <line x1={x} x2={x} y1={y} y2={y + band} /> : null}
    </g>
  );
}

/** Prasklina ve svislém sloupci: klínek od levého okraje. */
export function CrackV({ x, col, y }: { x: number; col: number; y: number }) {
  const reach = Math.max(col * 0.62, 4);
  return <polygon className="dt-crack" points={`${x},${y - 0.9} ${x + reach},${y} ${x},${y + 0.9}`} />;
}

/** Prasklina ve vodorovném pruhu: klínek od horního okraje. */
export function CrackH({ x, y, band }: { x: number; y: number; band: number }) {
  const reach = Math.max(band * 0.62, 4);
  return <polygon className="dt-crack" points={`${x - 0.9},${y} ${x},${y + reach} ${x + 0.9},${y}`} />;
}
