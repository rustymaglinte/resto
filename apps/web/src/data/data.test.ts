import { describe, expect, it } from 'vitest';
import { categories } from './categories';
import { dishes, menuProblems } from './dishes';
import { photoCredits } from './photoCredits';
import { MENU_SEED } from '@lutong-bahay/shared/menu';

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

describe('menu prices', () => {
  it('lists every dish in the shared starting menu, with the same category', () => {
    const seed = new Map(MENU_SEED.map((m) => [m.id, m]));
    for (const d of dishes) {
      expect(seed.get(d.id), `${d.id} is missing from packages/shared/src/menu.ts`).toBeDefined();
      expect(seed.get(d.id)?.category, d.id).toBe(d.category);
    }
    expect(MENU_SEED.length).toBe(dishes.length);
  });
});

describe('photo credits', () => {
  it('are loaded, and every Commons photo in use has one (CC licenses require attribution)', () => {
    expect(photoCredits.length).toBeGreaterThan(0);
    for (const c of photoCredits) {
      expect(c.pageUrl, `${c.id} pageUrl`).not.toBe('');
      expect(c.licenseUrl, `${c.id} licenseUrl`).not.toBe('');
    }
  });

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
