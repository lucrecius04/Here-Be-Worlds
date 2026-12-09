/**
 * Marginálie kroniky (dávka E, bod 15, 2026-12-07): první zmínka postavy, místa, frakce nebo pojmu
 * z Faktografie téže kroniky se v textu označí (`span.mg-ref` s `data-id` hesla). Plugin pro remark,
 * běží v prohlížeči nad markdownem kroniky; text kroniky se nemění, jen se obalí shoda.
 * Označuje se jen v odstavcích a seznamech, ne v nadpisech, odkazech, mottech (odstavec jen kurzívou)
 * a ne u slov psaných malým písmenem („oheň“ není heslo Oheň).
 */
import { indexCandidates, linkActor, type Candidate } from './glossary-match';

type MdNode = {
  type: string;
  value?: string;
  children?: MdNode[];
  data?: { hName?: string; hProperties?: Record<string, unknown> };
};

const SKIP = new Set(['heading', 'link', 'linkReference', 'inlineCode', 'code', 'image', 'imageReference', 'html', 'table']);

/** Odstavec jen z kurzívy (motto pod nadpisem, citát): nic se neoznačí. */
const isMotto = (n: MdNode) =>
  n.type === 'paragraph' && (n.children ?? []).filter((c) => !(c.type === 'text' && !c.value?.trim())).every((c) => c.type === 'emphasis');

export function remarkGlossary(cands: Candidate[]) {
  const index = indexCandidates(cands);
  return () => (tree: MdNode) => {
    const seen = new Set<string>();
    const walk = (node: MdNode) => {
      if (!node.children || SKIP.has(node.type) || isMotto(node)) return;
      const out: MdNode[] = [];
      for (const child of node.children) {
        if (child.type !== 'text' || !child.value) {
          walk(child);
          out.push(child);
          continue;
        }
        const segs = linkActor(child.value, cands, { capital: true, skip: seen, index });
        if (segs.length === 1 && typeof segs[0] === 'string') {
          out.push(child);
          continue;
        }
        segs.forEach((seg, i) => {
          if (typeof seg === 'string') {
            out.push({ type: 'text', value: seg });
            return;
          }
          // jedno heslo jen jednou (i složené heslo „Gina Crossová a Colette Greenová“ v jedné větě)
          // a stejné heslo ze dvou oddílů Faktografie (Black Mesa jako místo i frakce) taky jen jednou
          const term = `t:${seg.term.toLowerCase()}`;
          // název hry s rokem vydání („Morrowind (2002)“) je dílo, ne místo
          const next = segs[i + 1];
          const isWork = typeof next === 'string' && /^\s*\((?:[^)]*\s)?\d{4}\b/.test(next);
          if (seen.has(seg.id) || seen.has(term) || isWork) {
            out.push({ type: 'text', value: seg.text });
            return;
          }
          const hit = cands.find((c) => c.id === seg.id);
          seen.add(seg.id);
          seen.add(term);
          if (hit) seen.add(`k:${hit.stems.join(' ')}`);
          out.push({
            type: 'glossaryRef',
            // kotva první zmínky: z hesla ve Faktografii vede odkaz „V kronice“ (dávka J, 2026-12-09)
            data: { hName: 'span', hProperties: { className: ['mg-ref'], dataId: seg.id, id: mentionId(seg.id) } },
            children: [{ type: 'text', value: seg.text }],
          });
        });
      }
      node.children = out;
    };
    walk(tree);
  };
}

/** Kotva první zmínky hesla v kronice (`heslo-gwyn` → `zminka-gwyn`). */
export const mentionId = (entryId: string) => entryId.replace(/^heslo-/, 'zminka-');

/**
 * Hesla, která mají v kronice první zmínku (stejná pravidla jako marginálie): podle nich Faktografie u hesla
 * nabídne „V kronice“. Strom se skládá stejně jako ve čtečce (remark-parse + GFM), takže tabulky se přeskočí.
 */
export function glossaryMentions(tree: unknown, cands: Candidate[]): Set<string> {
  remarkGlossary(cands)()(tree as MdNode);
  const out = new Set<string>();
  const walk = (n: MdNode) => {
    if (n.type === 'glossaryRef') {
      const id = n.data?.hProperties?.dataId;
      if (typeof id === 'string') out.add(id);
      return;
    }
    n.children?.forEach(walk);
  };
  walk(tree as MdNode);
  return out;
}
