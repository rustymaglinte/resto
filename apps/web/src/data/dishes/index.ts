import { CATEGORY_IDS, type CategoryId } from '../categories';
import { creditFor } from '../photoCredits';
import type { Lang } from '../../i18n/lang';
import type { Dish, DishCopy, DishData } from './types';
import { seafood } from './seafood';
import { beef } from './beef';
import { chicken } from './chicken';
import { pork } from './pork';
import { vegetables } from './vegetables';
import { riceNoodles } from './rice-noodles';
import { desserts } from './desserts';
import { drinks } from './drinks';

export type { Dish, DishCopy, DishData } from './types';

// One file per category. Display order comes from CATEGORY_IDS, not from this list.
const dishData: DishData[] = [
  ...seafood,
  ...beef,
  ...chicken,
  ...pork,
  ...vegetables,
  ...riceNoodles,
  ...desserts,
  ...drinks,
];

// Every dish photo lives in src/assets/images/dishes/<photo>.webp and is picked up automatically.
const photos = import.meta.glob<string>('../../assets/images/dishes/*.webp', { eager: true, import: 'default' });
const photoUrl = (name: string): string | undefined => photos[`../../assets/images/dishes/${name}.webp`];

const categoryOrder = (d: DishData) => CATEGORY_IDS.indexOf(d.category);

/** All dishes, grouped in menu category order (stable within a category). */
export const dishes: Dish[] = dishData
  .map((d) => {
    const photo = d.photo ?? d.id;
    // A dish's own alt text wins. Commons photos leave alt '' and use the alt from their credit entry,
    // which describes that exact photo. Last resort: the dish name.
    const credit = creditFor(photo);
    const withAlt = (lang: Lang, alt: string | undefined): DishCopy => ({
      ...d.copy[lang],
      alt: d.copy[lang].alt || alt || d.name,
    });
    return {
      ...d,
      image: photoUrl(photo),
      copy: { en: withAlt('en', credit?.altEn), fil: withAlt('fil', credit?.altFil) },
    };
  })
  .sort((a, b) => categoryOrder(a) - categoryOrder(b));

export const dishesIn = (category: CategoryId) => dishes.filter((d) => d.category === category);

/** One signature dish per category, in category order. */
export const signatureDishes = dishes.filter((d) => d.signature);

/**
 * Menu data rules that would otherwise fail silently. Checked by the test suite and logged in dev.
 */
export function menuProblems(list: Dish[] = dishes): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const d of list) {
    if (seen.has(d.id)) problems.push(`duplicate dish id "${d.id}"`);
    seen.add(d.id);
    if (!CATEGORY_IDS.includes(d.category)) problems.push(`${d.id}: unknown category "${d.category}"`);
    if (!d.image) problems.push(`${d.id}: no photo at src/assets/images/dishes/${d.photo ?? d.id}.webp`);
  }
  for (const c of CATEGORY_IDS) {
    const n = list.filter((d) => d.category === c && d.signature).length;
    if (n !== 1) problems.push(`category "${c}" has ${n} signature dishes (needs exactly 1)`);
  }
  return problems;
}

if (import.meta.env.DEV) {
  for (const p of menuProblems()) console.error(`[menu data] ${p}`);
}
