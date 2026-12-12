import { describe, expect, it } from 'vitest';
import type { PublicDish } from '@lutong-bahay/shared/api';
import { MENU_SEED } from '@lutong-bahay/shared/menu';
import { categories } from './categories';
import { toDish } from './dishes';
import { photoCredits } from './photoCredits';

describe('categories', () => {
  it('have a name and intro in both languages', () => {
    for (const c of categories) {
      for (const lang of ['en', 'fil'] as const) {
        expect(c.name[lang], `${c.id} ${lang} name`).not.toBe('');
        expect(c.intro[lang].length, `${c.id} ${lang} intro`).toBeGreaterThan(20);
      }
    }
  });
});

describe('starting menu, as the site renders it', () => {
  // Dish content is checked in packages/shared/src/menu/menu.test.ts; here: the parts that live in this app.
  const rendered = MENU_SEED.map((m) =>
    toDish({ ...m, signature: !!m.signature, photo: m.photo ?? m.id, photoUrl: null, priceCentavos: m.price * 100, available: true } satisfies PublicDish),
  );

  it('has a photo file for every dish', () => {
    for (const d of rendered) expect(d.image, `no photo at src/assets/images/dishes/${d.photo}.webp`).toBeDefined();
  });

  it('has photo descriptions in both languages (own, or from the photo credit)', () => {
    for (const d of rendered) {
      for (const lang of ['en', 'fil'] as const) expect(d.copy[lang].alt, `${d.id} ${lang} alt`).not.toBe(d.name);
    }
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
