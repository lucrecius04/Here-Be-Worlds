import { describe, expect, it } from 'vitest';
import { worlds } from './worlds';
import { THEMES, meetKind, meetScore, neighbourThemes, themeBySlugPage, themeMeetings, themePageSlug } from './themes';

describe('stránky témat', () => {
  it('každé téma má jedinečnou českou adresu bez diakritiky', () => {
    const slugs = THEMES.map((th) => themePageSlug(th.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(themePageSlug('death-and-immortality')).toBe('smrt-a-nesmrtelnost');
    expect(themeBySlugPage('vira')?.slug).toBe('faith');
  });

  it('každé téma má otázku v obou jazycích', () => {
    for (const th of THEMES) {
      expect(th.question.cs?.endsWith('?')).toBe(true);
      expect(th.question.en.endsWith('?')).toBe(true);
    }
  });

  it('každé téma má otázku a výklad česky i anglicky', () => {
    for (const th of THEMES) {
      expect(th.question.cs, th.slug).toBeTruthy();
      expect(th.intro?.cs, th.slug).toBeTruthy();
      expect(th.intro?.en, th.slug).toBeTruthy();
    }
  });

  it('témata světů existují v taxonomii', () => {
    const known = new Set(THEMES.map((th) => th.slug));
    for (const w of worlds) for (const th of w.themes) expect(known.has(th), `${w.id}: ${th}`).toBe(true);
  });

  it('sousední témata počítají sdílené světy', () => {
    const published = worlds.filter((w) => !w.draft);
    const [first] = neighbourThemes('gods', published);
    const both = published.filter((w) => w.themes.includes('gods') && w.themes.includes(first.slug)).length;
    expect(first.shared).toBe(both);
  });
});

describe('setkání témat (rozbor Témat R4, T5)', () => {
  const published = worlds.filter((w) => !w.draft);
  it('skóre je 1, když se témata potkávají přesně jako náhodou, a drží malá témata při zemi', () => {
    expect(meetScore(2, 10, 10, 50)).toBeCloseTo(1);
    // dva společné světy dvou malých témat nejsou silnější setkání než pět společných světů velkých
    expect(meetKind(0, 0.3)).toBe('never');
    expect(meetKind(3, 2)).toBe('more');
    expect(meetKind(1, 0.5)).toBe('less');
    expect(meetScore(2, 2, 2, 43)).toBeLessThan(meetScore(5, 7, 7, 43));
  });
  it('setkání sedí na počty společných světů', () => {
    for (const m of themeMeetings('gods', published)) {
      const both = published.filter((w) => w.themes.includes('gods') && w.themes.includes(m.slug)).length;
      expect(m.n, m.slug).toBe(both);
    }
  });
});
