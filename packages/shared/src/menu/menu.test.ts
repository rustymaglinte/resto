import { describe, expect, it } from 'vitest';
import { CATEGORY_IDS } from '../categories.ts';
import { copyIn, dishSlug, hasAnyText, isFilled, MENU_SEED } from './index.ts';

describe('starting menu', () => {
  it('has unique ids and sensible prices', () => {
    expect(new Set(MENU_SEED.map((m) => m.id)).size).toBe(MENU_SEED.length);
    for (const m of MENU_SEED) {
      expect(Number.isInteger(m.price), m.id).toBe(true);
      expect(m.price, m.id).toBeGreaterThan(0);
      expect(m.price, m.id).toBeLessThan(5000);
    }
  });

  it('has dishes in every category, and exactly one signature dish each', () => {
    for (const c of CATEGORY_IDS) {
      const inCategory = MENU_SEED.filter((m) => m.category === c);
      expect(inCategory.length, c).toBeGreaterThan(0);
      expect(inCategory.filter((m) => m.signature).length, `${c} signature dishes`).toBe(1);
    }
  });

  it('has complete text in both languages', () => {
    for (const d of MENU_SEED) {
      for (const lang of ['en', 'fil'] as const) {
        const c = d.copy[lang];
        expect(c.summary.length, `${d.id} ${lang} summary`).toBeGreaterThan(40);
        expect(c.story.length, `${d.id} ${lang} story`).toBeGreaterThan(0);
        expect(c.ingredients.length, `${d.id} ${lang} ingredients`).toBeGreaterThan(2);
        expect(c.pairsWith, `${d.id} ${lang} pairsWith`).not.toBe('');
      }
    }
  });
});

describe('copyIn', () => {
  const en = { alt: 'Pork belly', summary: 'Crispy pork belly.', story: ['A classic.'], ingredients: ['Pork', 'Salt'], pairsWith: 'Rice' };

  it('falls back to English, field by field, for missing or empty Filipino text', () => {
    expect(copyIn({ en, fil: null }, 'fil')).toEqual(en);
    const partial = copyIn({ en, fil: { summary: 'Malutong na liempo.', story: [], pairsWith: '  ' } }, 'fil');
    expect(partial).toEqual({ ...en, summary: 'Malutong na liempo.' });
    expect(copyIn({ en, fil: { summary: 'Malutong.' } }, 'en')).toEqual(en);
  });
});

describe('isFilled / hasAnyText', () => {
  it('treats blank text and empty lists as not filled', () => {
    expect([isFilled(''), isFilled('   '), isFilled([]), isFilled(undefined), isFilled(null)]).toEqual([false, false, false, false, false]);
    expect([isFilled('Adobo'), isFilled(['Pork'])]).toEqual([true, true]);
    expect(hasAnyText({ summary: ' ', story: [] })).toBe(false);
    expect(hasAnyText({ pairsWith: 'Kanin' })).toBe(true);
    expect(hasAnyText(null)).toBe(false);
  });
});

describe('dishSlug', () => {
  it('makes URL-safe ids from names', () => {
    expect(dishSlug("Sago't Gulaman")).toBe('sagot-gulaman');
    expect(dishSlug('Sinigang na Hipon (Large)')).toBe('sinigang-na-hipon-large');
    expect(dishSlug('Crème Brûlée')).toBe('creme-brulee');
    expect(dishSlug('!!!')).toBe('dish');
  });
});
