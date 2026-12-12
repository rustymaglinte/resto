/** Menu category ids, in display order. Also the URL slug: /menu/<id>. Names and intros are in apps/web/src/data/categories.ts. */
export const CATEGORY_IDS = ['seafood', 'beef', 'chicken', 'pork', 'vegetables', 'rice-noodles', 'desserts', 'drinks'] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export const isCategoryId = (value: string): value is CategoryId => (CATEGORY_IDS as readonly string[]).includes(value);
