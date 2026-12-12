import type { PublicDish } from '@lutong-bahay/shared/api';
import type { CategoryId } from '@lutong-bahay/shared/categories';
import { copyIn, type DishCopy } from '@lutong-bahay/shared/menu/rules';
import { creditFor } from '../photoCredits';
import type { Lang } from '../../i18n/lang';

export type { DishCopy } from '@lutong-bahay/shared/menu/rules';

/** A dish as the site renders it: from GET /api/menu, with its photo and both languages resolved. */
export interface Dish {
  id: string;
  name: string;
  category: CategoryId;
  signature: boolean;
  priceCentavos: number;
  /** false = sold out today. */
  available: boolean;
  /** Photo key (file name without .webp), or null. */
  photo: string | null;
  /** Photo URL; undefined shows the "photo coming soon" placeholder. */
  image?: string;
  /** Text per language, with empty Filipino fields already filled from English. */
  copy: Record<Lang, DishCopy>;
}

// Dish photos ship with the site: src/assets/images/dishes/<photo>.webp, picked up automatically.
const photos = import.meta.glob<string>('../../assets/images/dishes/*.webp', { eager: true, import: 'default' });
export const photoUrl = (key: string): string | undefined => photos[`../../assets/images/dishes/${key}.webp`];

/**
 * Turns an API dish into what components use. Alt text: the dish's own, else the Commons photo
 * credit's description of that exact photo, else the dish name.
 */
export function toDish(d: PublicDish): Dish {
  const credit = d.photo ? creditFor(d.photo) : undefined;
  const withAlt = (lang: Lang): DishCopy => {
    const copy = copyIn(d.copy, lang);
    return { ...copy, alt: copy.alt || (lang === 'fil' ? credit?.altFil : credit?.altEn) || d.name };
  };
  return {
    id: d.id,
    name: d.name,
    category: d.category,
    signature: d.signature,
    priceCentavos: d.priceCentavos,
    available: d.available,
    photo: d.photo,
    image: d.photo ? photoUrl(d.photo) : undefined,
    copy: { en: withAlt('en'), fil: withAlt('fil') },
  };
}
