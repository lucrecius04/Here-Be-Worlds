import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { worlds } from './worlds';
import { DEEP_TIME } from './deep-time';
import { formatChronicleMarkdown } from './chronicle-format';
import { matchTimeline, splitRow, timelineTables } from './timeline-axis';
import { TIMELINE_ROWS, refIndex, timelineMeta } from './timeline-axis-data';

const chronicle = (slug: string) => readFileSync(`content/chronicles/${slug}.md`, 'utf8').replace(/\r\n?/g, '\n');
// každý svět s Hlubinou času (i čekající na odkrytí), bez vzorových šablon
const charted = worlds.filter((w) => DEEP_TIME[w.id] && !w.id.startsWith('vzorek'));

describe('časová osa Faktografie', () => {
  it('svislítko uvozené lomítkem zůstane v buňce', () => {
    expect(splitRow('| a \\| b | c |')).toEqual(['a | b', 'c']);
  });

  it('každý svět s Hlubinou času má zmapované řádky časové osy', () => {
    expect(charted.length).toBeGreaterThan(40);
    for (const w of charted) expect(TIMELINE_ROWS[w.id], w.id).toBeTruthy();
  });

  it('řádky sedí na tabulky v kronice (počet i období) a osa se na stránce složí', () => {
    for (const w of charted) {
      const md = chronicle(w.chronicleSlug);
      const periods = timelineTables(md).flatMap((t) => t.rows.map((r) => r[0]));
      expect(TIMELINE_ROWS[w.id].map((r) => r[0]), w.id).toEqual(periods);
      // stránka hledá tabulky v upraveném markdownu (formatChronicleMarkdown)
      expect(matchTimeline(timelineTables(formatChronicleMarkdown(md)), timelineMeta(w.id)), w.id).not.toBeNull();
    }
  });

  it('každá událost Hlubiny času leží na některém řádku a indexy platí', () => {
    for (const w of charted) {
      const events = DEEP_TIME[w.id].events;
      const used = new Set<number>();
      for (const [, idx] of TIMELINE_ROWS[w.id]) {
        for (const i of idx.map(refIndex)) {
          expect(events[i], `${w.id}: událost ${i}`).toBeTruthy();
          used.add(i);
        }
      }
      expect([...events.keys()].filter((i) => !used.has(i)), w.id).toEqual([]);
    }
  });

  it('značky odpovídají Hlubině: díl má rysku, fundamentální událost zlom, přítomnost jediná', () => {
    for (const w of charted) {
      const meta = timelineMeta(w.id)!;
      const events = DEEP_TIME[w.id].events;
      expect(meta.filter((r) => r.marks.includes('present')).length, w.id).toBe(1);
      TIMELINE_ROWS[w.id].forEach(([p, idx], i) => {
        const evs = idx.map((k) => (Array.isArray(k) ? null : events[k])).filter((e): e is NonNullable<typeof e> => Boolean(e));
        if (evs.some((e) => e.game && e.after === undefined && e.ago !== 'myth')) expect(meta[i].marks, `${w.id} ${p}`).toContain('game');
        if (evs.some((e) => e.kind === 'catastrophe' && e.after === undefined && e.ago !== 'myth')) expect(meta[i].marks, `${w.id} ${p}`).toContain('fault');
      });
      // období her nezačíná dřív než první díl a pozdější díly jsou až na konci
      const firstGame = meta.findIndex((r) => r.marks.includes('game'));
      meta.forEach((r, i) => {
        if (i < firstGame) expect(r.line, `${w.id} ${r.p}`).not.toBe('played');
      });
      expect(meta[meta.length - 1].line).toBe('none');
    }
  });
});
