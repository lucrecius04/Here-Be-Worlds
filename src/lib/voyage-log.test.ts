import { describe, expect, test } from 'vitest';
import { voyageLog } from './voyage-log';
import { TRAILS } from './trails';
import { publishedEssayFor } from './trail-pages';
import { kinWorlds } from './kin-worlds';

const byId = new Map(kinWorlds.map((w) => [w.id, w]));

describe('lodní deník plavby', () => {
  test('každé schválené putování má vyplutí, přistání a pro každý ostrov oddíl eseje', () => {
    for (const trail of TRAILS) {
      const essay = publishedEssayFor(trail.id);
      if (!essay) continue;
      const worlds = trail.members.map((id) => byId.get(id)!).filter(Boolean);
      const log = voyageLog(essay, worlds);
      expect(log.intro, trail.id).not.toBeNull();
      expect(log.outro, trail.id).toBeTruthy();
      expect(log.seas).toHaveLength(worlds.length - 1);
      for (const w of worlds) {
        expect(log.stops[w.id].anchor, `${trail.id} / ${w.id}`).toBeTruthy();
        expect(log.stops[w.id].excerpt.length).toBeGreaterThan(40);
      }
    }
  });

  test('hádanka na moři neprozradí název příštího ostrova', () => {
    for (const trail of TRAILS) {
      const essay = publishedEssayFor(trail.id);
      if (!essay) continue;
      const worlds = trail.members.map((id) => byId.get(id)!).filter(Boolean);
      const log = voyageLog(essay, worlds);
      log.seas.forEach((sea, k) => {
        if (sea.event.kind !== 'riddle') return;
        const next = worlds[k + 1];
        expect(sea.event.clue.toLowerCase()).not.toContain((next.gameTitle.cs ?? next.gameTitle.en).toLowerCase());
      });
    }
  });
});
