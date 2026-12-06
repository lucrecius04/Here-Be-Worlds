import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import { worlds } from './worlds';
import { formatChronicleMarkdown } from './chronicle-format';
import { splitChronicleMarkdown } from './chronicle-toc';
import { chronicleGlossary } from './actor-links';
import { remarkGlossary } from './remark-glossary';

type Node = { type: string; value?: string; children?: Node[]; data?: { hProperties?: { dataId?: string } } };

const charted = worlds.filter((w) => !w.id.startsWith('vzorek'));
const md = (slug: string) => readFileSync(`content/chronicles/${slug}.md`, 'utf8');

/** Marginálie nad textem kroniky: seznam (heslo, slovo v textu) a typy rodičů. */
function marks(markdown: string, exclude: string[]) {
  const cands = chronicleGlossary(markdown, exclude);
  const tree = unified().use(remarkParse).parse(formatChronicleMarkdown(splitChronicleMarkdown(markdown).narrative)) as Node;
  remarkGlossary(cands)()(tree as never);
  const out: Array<{ id: string; text: string; parent: string; next: string }> = [];
  const walk = (n: Node) => {
    (n.children ?? []).forEach((c, i) => {
      if (c.type === 'glossaryRef') {
        const nx = n.children?.[i + 1];
        out.push({ id: c.data?.hProperties?.dataId ?? '', text: c.children?.[0]?.value ?? '', parent: n.type, next: nx?.value ?? '' });
      } else walk(c);
    });
  };
  walk(tree);
  return { out, cands };
}

describe('marginálie kroniky', () => {
  it('každé heslo jen jednou, jen v próze, název hry s rokem ani název světa ne', () => {
    let total = 0;
    for (const w of charted) {
      const raw = md(w.chronicleSlug);
      const { out, cands } = marks(raw, [w.gameTitle.cs ?? '', w.gameTitle.en]);
      const ids = new Set(cands.map((c) => c.id));
      const seen = new Set<string>();
      for (const m of out) {
        expect(ids.has(m.id), `${w.id}: ${m.id}`).toBe(true);
        expect(seen.has(m.id), `${w.id}: ${m.id} dvakrát`).toBe(false);
        seen.add(m.id);
        expect(['heading', 'link', 'tableCell'], `${w.id}: ${m.text}`).not.toContain(m.parent);
        expect(/^\s*\((?:[^)]*\s)?\d{4}\b/.test(m.next), `${w.id}: ${m.text}${m.next.slice(0, 8)}`).toBe(false);
        expect(m.text.charAt(0), `${w.id}: ${m.text}`).toMatch(/[\p{Lu}\p{N}]/u);
      }
      total += out.length;
    }
    expect(total).toBeGreaterThan(900);
  });

  it('jednoslovná část složeného hesla se v próze nepoužije (Lothricu = hrad, ne princ)', () => {
    const { out, cands } = marks(md('dark-souls'), ['Dark Souls']);
    const lothric = out.find((m) => m.text.startsWith('Lothric'));
    expect(lothric).toBeDefined();
    expect(cands.find((c) => c.id === lothric!.id)?.term).toBe('Lothric');
  });
});
