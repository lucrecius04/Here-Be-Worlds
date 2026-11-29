import { describe, expect, it } from 'vitest';
import { applyReveal, daysBetween, pragueDate, scheduledOf } from './reveal';
import { scheduledWorlds, worlds } from './worlds';
import { HIDDEN_WORLDS } from './reveal';

// Postupné odkrývání světů (docs/odkryvani.md): svět s budoucím publishAt se chová jako draft.
describe('postupné odkrývání (reveal.ts)', () => {
  const list = [
    { id: 'a', addedAt: '2026-11-01' },
    { id: 'b', publishAt: '2026-12-06' },
    { id: 'c', publishAt: '2026-12-13' },
    { id: 'd', publishAt: '2026-12-06', draft: true },
  ];

  it('budoucí svět je draft, odkrytý dostane addedAt = publishAt, draft zůstává draftem', () => {
    const out = applyReveal(list, '2026-12-06');
    expect(out.find((w) => w.id === 'a')).toEqual(list[0]);
    expect(out.find((w) => w.id === 'b')).toMatchObject({ addedAt: '2026-12-06' });
    expect(out.find((w) => w.id === 'b')?.draft).toBeUndefined();
    expect(out.find((w) => w.id === 'c')?.draft).toBe(true);
    expect(out.find((w) => w.id === 'd')?.draft).toBe(true);
  });

  it('čekající světy jdou od nejbližšího', () => {
    expect(scheduledOf(list, '2026-12-01').map((w) => w.id)).toEqual(['b', 'c']);
    expect(scheduledOf(list, '2026-12-06').map((w) => w.id)).toEqual(['c']);
  });

  it('datum v pražském čase a počet dní mezi daty', () => {
    expect(pragueDate(new Date('2026-12-05T23:30:00Z'))).toBe('2026-12-06');
    expect(daysBetween('2026-12-01', '2026-12-08')).toBe(7);
  });

  it('skryté světy z doby sestavení sedí na katalog', () => {
    for (const w of scheduledWorlds) expect(HIDDEN_WORLDS.has(w.id), w.id).toBe(true);
    for (const w of worlds.filter((x) => !x.draft)) expect(HIDDEN_WORLDS.has(w.id), w.id).toBe(false);
  });
});
