// Kept apart from index.ts (the starting menu's full text) so the website can use these helpers
// without bundling every dish's text.
import type { DishCopy, DishCopyByLang } from './types.ts';

export type { DishCopy, DishCopyByLang } from './types.ts';

/** Limits for dish content, checked by the API and shown in the editor. */
export const DISH_LIMITS = {
  name: 80,
  summaryMin: 20,
  summary: 600,
  storyParagraphs: 6,
  paragraph: 1200,
  ingredients: 20,
  ingredient: 60,
  pairsWith: 200,
  alt: 200,
} as const;

/** A text field has non-blank text, or a list has entries. The one rule for "filled in" everywhere. */
export const isFilled = (value: string | readonly string[] | null | undefined): boolean =>
  Array.isArray(value) ? value.length > 0 : typeof value === 'string' && value.trim() !== '';

/** Some field of this (e.g. Filipino) text is filled in. */
export const hasAnyText = (copy: Partial<DishCopy> | null | undefined): boolean => !!copy && Object.values(copy).some(isFilled);

/**
 * The text to show in a language: Filipino fields that are empty (or a missing Filipino version)
 * fall back to English, field by field.
 */
export function copyIn(copy: DishCopyByLang, lang: 'en' | 'fil'): DishCopy {
  if (lang === 'en' || !copy.fil) return copy.en;
  const fil = copy.fil;
  const text = (v: string | undefined, fallback: string) => (isFilled(v) ? (v as string) : fallback);
  const list = (v: string[] | undefined, fallback: string[]) => (isFilled(v) ? (v as string[]) : fallback);
  return {
    alt: text(fil.alt, copy.en.alt),
    summary: text(fil.summary, copy.en.summary),
    story: list(fil.story, copy.en.story),
    ingredients: list(fil.ingredients, copy.en.ingredients),
    pairsWith: text(fil.pairsWith, copy.en.pairsWith),
  };
}

/** "Sago't Gulaman" → "sagot-gulaman"; the id of a new dish (kept even if it's renamed later). */
export function dishSlug(name: string): string {
  return (
    name
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/['’]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'dish'
  );
}
