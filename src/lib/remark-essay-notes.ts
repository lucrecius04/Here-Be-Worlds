/**
 * Marginálie eseje (rozbor Putování, dávka A, 2026-12-09): první zmínka světa atlasu a autora, o kterého
 * se esej opírá (pramen v Teoretickém zázemí), se v textu obalí (`span.en-ref` s `data-key`). Text eseje se nemění.
 * Označuje se jen v odstavcích a seznamech, ne v nadpisech, odkazech, tabulkách, rámečcích a spoilerech
 * (`blockquote`) ani v úvodním citátu. Světy až od první číslované kapitoly: Úvodem je jmenuje všechny
 * najednou a poznámky by se tam na okraji nevešly.
 */
export type NoteForms = { key: string; kind: 'world' | 'source'; forms: string[] };

type MdNode = {
  type: string;
  depth?: number;
  value?: string;
  children?: MdNode[];
  data?: { hName?: string; hProperties?: Record<string, unknown> };
};

const SKIP = new Set(['heading', 'link', 'linkReference', 'inlineCode', 'code', 'image', 'imageReference', 'html', 'table', 'blockquote']);

const isMotto = (n: MdNode) =>
  n.type === 'paragraph' && (n.children ?? []).filter((c) => !(c.type === 'text' && !c.value?.trim())).every((c) => c.type === 'emphasis');

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Tvar slova s českými koncovkami: Warhammer → Warhammeru, Diablo → Diablu, Zaklínač → Zaklínače. */
function wordPattern(word: string): string {
  if (!/\p{L}$/u.test(word) || word.length < 3) return esc(word);
  const end = '(?:u|a|e|em|ovi|ou|y|i|ů|ům|ě)?';
  if (/[aeoy]$/i.test(word)) return `(?:${esc(word)}${end}|${esc(word.slice(0, -1))}(?:u|a|em|ou|ě|y))`;
  return `${esc(word)}${end}`;
}

export type NotesState = { seen: Set<string>; chapter: number; done?: boolean };
export const newNotesState = (): NotesState => ({ seen: new Set(), chapter: 0 });

export function remarkEssayNotes(notes: NoteForms[], state: NotesState) {
  const entries = notes.map((n) => ({
    ...n,
    re: new RegExp(
      `(?<![\\p{L}\\d])(?:${n.forms
        .map((f) => (n.kind === 'world' ? f.split(/\s+/).map(wordPattern).join('\\s+') : esc(f)))
        .join('|')})(?![\\p{L}\\d])`,
      'u',
    ),
  }));
  return () => (tree: MdNode) => {
    const mark = (text: string): Array<string | { key: string; text: string }> => {
      const out: Array<string | { key: string; text: string }> = [];
      let rest = text;
      for (;;) {
        let best: { at: number; len: number; key: string } | null = null;
        for (const e of entries) {
          if (state.seen.has(e.key)) continue;
          if (e.kind === 'world' && state.chapter < 2) continue;
          const m = e.re.exec(rest);
          if (m && (!best || m.index < best.at || (m.index === best.at && m[0].length > best.len))) best = { at: m.index, len: m[0].length, key: e.key };
        }
        if (!best) break;
        if (best.at) out.push(rest.slice(0, best.at));
        out.push({ key: best.key, text: rest.slice(best.at, best.at + best.len) });
        state.seen.add(best.key);
        rest = rest.slice(best.at + best.len);
      }
      if (rest) out.push(rest);
      return out;
    };
    const walk = (node: MdNode) => {
      if (node.type === 'heading' && node.depth === 2) {
        state.chapter += 1;
        // seznam literatury na konci (Anatomie a Teoretické zázemí ho nemají oddělený) se neoznačuje
        if (/^Zdroje$/.test((node.children ?? []).map((c) => c.value ?? '').join('').trim())) state.done = true;
      }
      if (state.done || !node.children || SKIP.has(node.type) || isMotto(node)) return;
      const out: MdNode[] = [];
      for (const child of node.children) {
        if (child.type !== 'text' || !child.value) {
          walk(child);
          out.push(child);
          continue;
        }
        for (const seg of mark(child.value)) {
          if (typeof seg === 'string') out.push({ type: 'text', value: seg });
          else
            out.push({
              type: 'essayNoteRef',
              data: { hName: 'span', hProperties: { className: ['en-ref'], dataKey: seg.key } },
              children: [{ type: 'text', value: seg.text }],
            });
        }
      }
      node.children = out;
    };
    walk(tree);
  };
}
