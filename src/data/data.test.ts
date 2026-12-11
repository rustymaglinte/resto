import { describe, expect, it } from 'vitest';
import { hoursProblems } from './restaurant';
import { categories } from './categories';
import { dishes, menuProblems } from './dishes';
import { photoCredits } from './photoCredits';

describe('opening hours', () => {
  it('are well-formed', () => {
    expect(hoursProblems()).toEqual([]);
  });

  it('catches typos the site would otherwise ignore', () => {
    const ok = { open: '11:00', close: '21:00' };
    expect(hoursProblems([ok, null, ok, ok, ok, ok, { open: '11:00', close: '21.00' }])).toHaveLength(1);
    expect(hoursProblems([ok, null, ok, ok, ok, ok, { open: '18:00', close: '01:00' }])[0]).toMatch(/after-midnight/);
    expect(hoursProblems([ok, ok])[0]).toMatch(/7 entries/);
  });
});

describe('menu data', () => {
  it('follows the menu rules (one signature per category, unique ids, photos)', () => {
    expect(menuProblems()).toEqual([]);
  });

  it('has every category represented', () => {
    for (const c of categories) expect(dishes.some((d) => d.category === c.id)).toBe(true);
  });

  it('has complete copy in both languages', () => {
    for (const d of dishes) {
      for (const lang of ['en', 'fil'] as const) {
        const c = d.copy[lang];
        expect(c.summary.length, `${d.id} ${lang} summary`).toBeGreaterThan(40);
        expect(c.story.length, `${d.id} ${lang} story`).toBeGreaterThan(0);
        expect(c.ingredients.length, `${d.id} ${lang} ingredients`).toBeGreaterThan(2);
        expect(c.pairsWith, `${d.id} ${lang} pairsWith`).not.toBe('');
        expect(c.alt, `${d.id} ${lang} alt`).not.toBe('');
      }
    }
  });
});

describe('photo credits', () => {
  it('only uses licenses that allow commercial use', () => {
    for (const c of photoCredits) expect(c.license, c.id).toMatch(/^(CC0|CC BY(-SA)? \d\.\d|Public domain)$/);
  });

  it('links only to trusted https sites', () => {
    for (const c of photoCredits) {
      expect(c.pageUrl, c.id).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      expect(c.licenseUrl, c.id).toMatch(/^https:\/\/creativecommons\.org\//);
    }
  });
});
