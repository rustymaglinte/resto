import type { Lang } from '../i18n/LanguageContext';

export const CATEGORY_IDS = [
  'seafood',
  'beef',
  'chicken',
  'pork',
  'vegetables',
  'rice-noodles',
  'desserts',
  'drinks',
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

export interface Category {
  id: CategoryId;
  name: Record<Lang, string>;
  intro: Record<Lang, string>;
}

/** Menu categories, in display order. The id doubles as the URL slug: /menu/<id>. */
export const categories: Category[] = [
  {
    id: 'seafood',
    name: { en: 'Seafood', fil: 'Pagkaing-Dagat' },
    intro: {
      en: 'Fresh from the morning market: sour soups, crisp fried fish and coconut-rich dishes from across the islands.',
      fil: 'Sariwa mula sa palengke tuwing umaga: maaasim na sabaw, malutong na pritong isda at mga ginataang putahe mula sa iba’t ibang isla.',
    },
  },
  {
    id: 'beef',
    name: { en: 'Beef', fil: 'Baka' },
    intro: {
      en: 'Slow-simmered stews, rich soups and breakfast tapa, cooked low and slow the way our lolas did.',
      fil: 'Mga nilaga, malalapot na sarsa at tapang pang-almusal, niluto nang dahan-dahan gaya ng ginagawa ng aming mga lola.',
    },
  },
  {
    id: 'chicken',
    name: { en: 'Chicken', fil: 'Manok' },
    intro: {
      en: 'From smoky Bacolod-style inasal to a bowl of ginger-scented tinola that tastes like being looked after.',
      fil: 'Mula sa mausok na inasal ng Bacolod hanggang sa isang mangkok ng tinolang may luya na parang yakap ng nanay.',
    },
  },
  {
    id: 'pork',
    name: { en: 'Pork', fil: 'Baboy' },
    intro: {
      en: 'Crispy, saucy and sizzling: the pork dishes every Filipino table fights over.',
      fil: 'Malutong, masarsa at umuusok: ang mga ulam na baboy na pinag-aagawan sa bawat hapag.',
    },
  },
  {
    id: 'vegetables',
    name: { en: 'Vegetables', fil: 'Gulay' },
    intro: {
      en: 'Garden vegetables cooked the provincial way, with coconut milk, bagoong or a simple sauté.',
      fil: 'Mga gulay mula sa bakuran na niluto sa paraang probinsiya, may gata, bagoong o simpleng gisa.',
    },
  },
  {
    id: 'rice-noodles',
    name: { en: 'Rice & Noodles', fil: 'Kanin at Pansit' },
    intro: {
      en: 'Garlic rice, comforting rice porridge and the pancit we serve for long life and good luck.',
      fil: 'Sinangag, nakagiginhawang lugaw at ang pansit na inihahain para sa mahabang buhay at suwerte.',
    },
  },
  {
    id: 'desserts',
    name: { en: 'Desserts', fil: 'Panghimagas' },
    intro: {
      en: 'Sweet endings from merienda tables and fiesta spreads across the country.',
      fil: 'Matatamis na pampatapos mula sa meryenda at handaan sa buong bansa.',
    },
  },
  {
    id: 'drinks',
    name: { en: 'Drinks', fil: 'Inumin' },
    intro: {
      en: 'Cold, refreshing and made in-house, from street-side favorites to warm ginger tea.',
      fil: 'Malamig, nakapagpapapresko at gawa namin mismo, mula sa paborito sa kalye hanggang sa mainit na salabat.',
    },
  },
];

export const getCategory = (id: string | undefined) => categories.find((c) => c.id === id);
