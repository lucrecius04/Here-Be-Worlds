import { describe, expect, it } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import { TRAILS } from './trails';
import { publishedEssayFor } from './trail-pages';
import { sourceNotes, trailNeighbours, trailShelf, trailVoyageChart, worldNotes } from './trail-end';
import { newNotesState, remarkEssayNotes } from './remark-essay-notes';

type Node = { type: string; data?: { hProperties?: { dataKey?: string } }; children?: Node[] };
const keysIn = (tree: Node): string[] =>
  tree.type === 'essayNoteRef' ? [tree.data?.hProperties?.dataKey ?? ''] : (tree.children ?? []).flatMap(keysIn);

describe('konec eseje a marginálie putování', () => {
  it('každé putování má dvě další putování, polici kronik a plavbu', () => {
    for (const trail of TRAILS.filter((tr) => publishedEssayFor(tr.id))) {
      const near = trailNeighbours(trail, '/');
      expect(near, trail.id).toHaveLength(2);
      expect(near.every((n) => n.slug && n.image), trail.id).toBe(true);
      expect(trailShelf(trail).length, trail.id).toBe(trail.members.length);
      const chart = trailVoyageChart(trail);
      expect(chart, trail.id).not.toBeNull();
      expect(chart!.route.length, trail.id).toBe(chart!.stops.length - 1);
    }
    // průchod všemi putováními počítá Moře a sousedy; na pomalejším stroji přesáhne výchozích 5 s (audit Astra K-201)
  }, 30000);

  it('prameny mají kotvu v Teoretickém zázemí a poznámku', () => {
    expect(sourceNotes.length).toBeGreaterThan(30);
    for (const n of sourceNotes) {
      expect(n.href, n.term).toMatch(/^\/teoreticke-zazemi\/[a-z0-9-]+\/#[a-z0-9-]+$/);
      expect(n.text.length, n.term).toBeGreaterThan(20);
      expect(n.text.length, n.term).toBeLessThan(175);
    }
  });

  it('marginálie: první zmínka jednou, světy až od první číslované kapitoly, Wolfgang není Wolf', () => {
    const md = [
      '## Úvodem',
      '',
      'V **Xenoblade** se žije na titánech; Wolfgang Iser by řekl, že jde o mezeru.',
      '',
      '## Kapitola',
      '',
      'Xenoblade a Warhammeru 40 000 se podle Wolfa nedá uniknout. Xenoblade znovu.',
    ].join('\n');
    const tree = unified().use(remarkParse).parse(md) as Node;
    remarkEssayNotes([...worldNotes, ...sourceNotes], newNotesState())()(tree as never);
    const keys = keysIn(tree);
    expect(keys.filter((k) => k === 'xenoblade')).toHaveLength(1);
    expect(keys).toContain('warhammer-40k');
    expect(keys.some((k) => k.startsWith('iser'))).toBe(true);
    expect(keys.some((k) => k.startsWith('wolf'))).toBe(true);
    // Xenoblade v Úvodu zůstane bez poznámky, poznámka připadne první zmínce v kapitole
    expect(keys.indexOf('xenoblade')).toBeGreaterThan(keys.findIndex((k) => k.startsWith('iser')));
  });
});
