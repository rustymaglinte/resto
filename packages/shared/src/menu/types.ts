import type { CategoryId } from '../categories.ts';

/** The words for one dish in one language. */
export interface DishCopy {
  /** Photo description for screen readers. Empty = use the photo credit's description, then the dish name. */
  alt: string;
  /** Shown on the dish card (about four lines). */
  summary: string;
  /** Extra paragraphs in the "More on this Dish" dialog. */
  story: string[];
  ingredients: string[];
  /** "Best enjoyed with…" */
  pairsWith: string;
}

/**
 * Filipino copy is optional: any empty field (or a missing `fil`) shows the English text instead.
 */
export type DishCopyByLang = { en: DishCopy; fil: Partial<DishCopy> | null };

/** A dish in the starting menu (see index.ts). */
export interface DishSeed {
  id: string;
  /** Dish names are the same in both languages. */
  name: string;
  category: CategoryId;
  /** The dish featured on the home page for its category. At most one per category. */
  signature?: boolean;
  /** Photo file name in apps/web/src/assets/images/dishes/, without .webp, when it differs from the id. */
  photo?: string;
  copy: { en: DishCopy; fil: DishCopy };
}
