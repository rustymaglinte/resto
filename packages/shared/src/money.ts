// Money is always an integer number of centavos (₱1.00 = 100). Never floats: 0.1 + 0.2 !== 0.3.

const whole = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2 });

/** ₱1,450 on the public menu; ₱1,450.50 if there are centavos. */
export const formatMenuPrice = (centavos: number) =>
  centavos % 100 === 0 ? whole.format(centavos / 100) : exact.format(centavos / 100);

/** ₱1,450.00: always two decimals, for orders, payments and reports. */
export const formatPeso = (centavos: number) => exact.format(centavos / 100);

/** "1,450.50" or "1450.5" or "₱ 1450" → 145050 centavos. null if it isn't a valid amount. */
export function parsePeso(input: string): number | null {
  const cleaned = input.replace(/[₱,\s]/g, '').replace(/^PHP/i, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const [pesos, cents = ''] = cleaned.split('.');
  const value = Number(pesos) * 100 + Number(cents.padEnd(2, '0'));
  return Number.isSafeInteger(value) ? value : null;
}

/** For number inputs: 145050 → "1450.50" */
export const toPesoInput = (centavos: number) => (centavos / 100).toFixed(2);

/** Highest price or payment the system accepts (₱1,000,000), to catch typos like an extra zero or three. */
export const MAX_AMOUNT = 100_000_000;
