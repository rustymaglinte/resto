import { CATEGORY_IDS } from '../categories.ts';
import { beef } from './beef.ts';
import { chicken } from './chicken.ts';
import { desserts } from './desserts.ts';
import { drinks } from './drinks.ts';
import { pork } from './pork.ts';
import { riceNoodles } from './rice-noodles.ts';
import { seafood } from './seafood.ts';
import type { DishSeed } from './types.ts';
import { vegetables } from './vegetables.ts';

export type { DishCopy, DishCopyByLang, DishSeed } from './types.ts';

/**
 * PLACEHOLDER starting prices in pesos: mid-range for a sit-down Filipino restaurant in Makati (late 2026),
 * one serving, VAT-inclusive. Replace them in Admin → Menu before launch.
 */
const STARTING_PRICES: Record<string, number> = {
  'seafood-special': 1450,
  'bangus-sinigang': 495,
  'fried-bangus': 395,
  'kinilaw': 425,
  'ginataang-hipon': 545,
  'beef-bulalo': 695,
  'beef-kare-kare': 645,
  'beef-tapa': 365,
  'bistek-tagalog': 425,
  'beef-caldereta': 525,
  'roasted-chicken': 595,
  'chicken-inasal': 295,
  'tinolang-manok': 385,
  'chicken-afritada': 375,
  'adobo': 345,
  'pork-dinuguan': 365,
  'pork-sisig': 325,
  'lechon-kawali': 445,
  'lumpiang-shanghai': 245,
  'pinakbet': 295,
  'tortang-talong': 225,
  'laing': 265,
  'ginisang-ampalaya': 245,
  'pancit-canton': 385,
  'pancit-palabok': 365,
  'sinangag': 95,
  'arroz-caldo': 245,
  'halo-halo': 215,
  'leche-flan': 165,
  'turon': 125,
  'ube-halaya': 155,
  'bibingka': 175,
  'sagot-gulaman': 95,
  'calamansi-juice': 95,
  'buko-juice': 135,
  'mango-shake': 165,
  'salabat': 85,
};

export interface MenuSeedItem extends DishSeed {
  /** Starting price in whole pesos (stored as centavos). */
  price: number;
}

/**
 * The starting menu. When the API starts (and on `npm run db:migrate`), every dish here that isn't in
 * the database yet is added, and existing dishes that have no content yet get it. After that, dishes
 * are managed in Admin → Menu; nothing here overwrites what was edited there.
 */
export const MENU_SEED: readonly MenuSeedItem[] = [...seafood, ...beef, ...chicken, ...pork, ...vegetables, ...riceNoodles, ...desserts, ...drinks]
  .sort((a, b) => CATEGORY_IDS.indexOf(a.category) - CATEGORY_IDS.indexOf(b.category))
  .map((d) => {
    const price = STARTING_PRICES[d.id];
    if (price === undefined) throw new Error(`No starting price for dish "${d.id}" in packages/shared/src/menu/index.ts`);
    return { ...d, price };
  });

export { copyIn, dishSlug, DISH_LIMITS, hasAnyText, isFilled } from './rules.ts';
