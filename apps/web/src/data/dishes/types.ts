import type { Lang } from '../../i18n/lang';
import type { CategoryId } from '../categories';

export interface DishCopy {
  alt: string;
  /** Shown in the dish row (about four lines). */
  summary: string;
  /** Extra paragraphs shown in the "More on this Dish" dialog. */
  story: string[];
  ingredients: string[];
  pairsWith: string;
}

export interface DishData {
  id: string;
  /** Dish names are the same in both languages. */
  name: string;
  category: CategoryId;
  /** The most popular dish of its category: shown as a big row on the home page. One per category. */
  signature?: boolean;
  /** Photo file name without extension, when it differs from the id. */
  photo?: string;
  copy: Record<Lang, DishCopy>;
}

export interface Dish extends DishData {
  /** Resolved photo URL; undefined when no photo has been added yet. */
  image?: string;
}
