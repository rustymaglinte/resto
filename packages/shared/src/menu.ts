/**
 * Starting menu for the database. When the API starts (and on `npm run db:migrate`), any dish listed
 * here that isn't in the database yet is added with this price. Existing dishes are never
 * overwritten: once a dish is in the database, its price is managed in Admin → Menu.
 *
 * PLACEHOLDER prices: mid-range for a sit-down Filipino restaurant in Makati (late 2026), one
 * serving, VAT-inclusive. Replace them in Admin → Menu before launch.
 *
 * Every dish in apps/web/src/data/dishes/ must be listed here with the same id and category
 * (checked by the web tests).
 */
export interface MenuSeedItem {
  id: string;
  name: string;
  category: string;
  /** Pesos (whole). Stored in the database as centavos. */
  price: number;
}

export const MENU_SEED: readonly MenuSeedItem[] = [
  // Seafood
  { id: 'seafood-special', name: 'Seafood Special', category: 'seafood', price: 1450 },
  { id: 'bangus-sinigang', name: 'Bangus Sinigang', category: 'seafood', price: 495 },
  { id: 'fried-bangus', name: 'Fried Bangus', category: 'seafood', price: 395 },
  { id: 'kinilaw', name: 'Kinilaw na Tanigue', category: 'seafood', price: 425 },
  { id: 'ginataang-hipon', name: 'Ginataang Hipon', category: 'seafood', price: 545 },
  // Beef
  { id: 'beef-bulalo', name: 'Beef Bulalo', category: 'beef', price: 695 },
  { id: 'beef-kare-kare', name: 'Beef Kare-Kare', category: 'beef', price: 645 },
  { id: 'beef-tapa', name: 'Beef Tapa', category: 'beef', price: 365 },
  { id: 'bistek-tagalog', name: 'Bistek Tagalog', category: 'beef', price: 425 },
  { id: 'beef-caldereta', name: 'Beef Caldereta', category: 'beef', price: 525 },
  // Chicken
  { id: 'roasted-chicken', name: 'Roasted Chicken', category: 'chicken', price: 595 },
  { id: 'chicken-inasal', name: 'Chicken Inasal', category: 'chicken', price: 295 },
  { id: 'tinolang-manok', name: 'Tinolang Manok', category: 'chicken', price: 385 },
  { id: 'chicken-afritada', name: 'Chicken Afritada', category: 'chicken', price: 375 },
  // Pork
  { id: 'adobo', name: 'Classic Adobo', category: 'pork', price: 345 },
  { id: 'pork-dinuguan', name: 'Pork Dinuguan', category: 'pork', price: 365 },
  { id: 'pork-sisig', name: 'Pork Sisig', category: 'pork', price: 325 },
  { id: 'lechon-kawali', name: 'Lechon Kawali', category: 'pork', price: 445 },
  { id: 'lumpiang-shanghai', name: 'Lumpiang Shanghai', category: 'pork', price: 245 },
  // Vegetables
  { id: 'pinakbet', name: 'Pinakbet', category: 'vegetables', price: 295 },
  { id: 'tortang-talong', name: 'Tortang Talong', category: 'vegetables', price: 225 },
  { id: 'laing', name: 'Laing', category: 'vegetables', price: 265 },
  { id: 'ginisang-ampalaya', name: 'Ginisang Ampalaya', category: 'vegetables', price: 245 },
  // Rice & noodles
  { id: 'pancit-canton', name: 'Pancit Canton', category: 'rice-noodles', price: 385 },
  { id: 'pancit-palabok', name: 'Pancit Palabok', category: 'rice-noodles', price: 365 },
  { id: 'sinangag', name: 'Sinangag', category: 'rice-noodles', price: 95 },
  { id: 'arroz-caldo', name: 'Arroz Caldo', category: 'rice-noodles', price: 245 },
  // Desserts
  { id: 'halo-halo', name: 'Halo-Halo', category: 'desserts', price: 215 },
  { id: 'leche-flan', name: 'Leche Flan', category: 'desserts', price: 165 },
  { id: 'turon', name: 'Turon', category: 'desserts', price: 125 },
  { id: 'ube-halaya', name: 'Ube Halaya', category: 'desserts', price: 155 },
  { id: 'bibingka', name: 'Bibingka', category: 'desserts', price: 175 },
  // Drinks
  { id: 'sagot-gulaman', name: "Sago't Gulaman", category: 'drinks', price: 95 },
  { id: 'calamansi-juice', name: 'Calamansi Juice', category: 'drinks', price: 95 },
  { id: 'buko-juice', name: 'Buko Juice', category: 'drinks', price: 135 },
  { id: 'mango-shake', name: 'Mango Shake', category: 'drinks', price: 165 },
  { id: 'salabat', name: 'Salabat', category: 'drinks', price: 85 },
];
