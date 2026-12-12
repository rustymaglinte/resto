// Order rules shared by the POS screen and the API.

export const ORDER_TYPES = ['dine_in', 'takeout'] as const;
export type OrderType = (typeof ORDER_TYPES)[number];
export const ORDER_TYPE_LABELS: Record<OrderType, string> = { dine_in: 'Dine-in', takeout: 'Takeout' };

/** open → paid, or open/paid → void. Paid and void orders can't be edited. */
export const ORDER_STATUSES = ['open', 'paid', 'void'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = { open: 'Open', paid: 'Paid', void: 'Void' };

export const PAYMENT_METHODS = ['cash', 'card', 'gcash', 'maya', 'bank_transfer'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Cash',
  card: 'Card',
  gcash: 'GCash',
  maya: 'Maya',
  bank_transfer: 'Bank transfer',
};

export const MAX_QUANTITY = 99;
/** One order line (quantity × price) is at most ₱1,000,000. */
export const MAX_LINE_TOTAL = 100_000_000;
/** One order is at most ₱10,000,000: what ten split payments of ₱1,000,000 can cover, well inside the database's limits. */
export const MAX_ORDER_TOTAL = 1_000_000_000;
export const TABLE_LABEL_MAX = 20;
export const ORDER_NOTE_MAX = 300;
export const VOID_REASON_MIN = 3;

export interface PaymentInput {
  method: PaymentMethod;
  /** Centavos applied to the bill. */
  amount: number;
  /** Cash only: what the customer handed over (≥ amount); change = tendered − amount. */
  tendered?: number;
  /** Card slip / GCash / Maya / bank reference, optional. */
  reference?: string;
}

/**
 * Problems with a set of payments for a bill of `total` centavos. Payments must add up to the total
 * exactly (overpaid cash goes in `tendered`, not `amount`), so the books always balance.
 */
export function paymentProblems(total: number, payments: PaymentInput[]): string[] {
  const problems: string[] = [];
  if (total <= 0) problems.push('The order is empty.');
  if (payments.length === 0) problems.push('Add at least one payment.');
  for (const p of payments) {
    if (!Number.isSafeInteger(p.amount) || p.amount <= 0) problems.push('Each payment must be more than ₱0.');
    if (p.tendered !== undefined) {
      if (p.method !== 'cash') problems.push('Only cash payments have an amount tendered.');
      else if (!Number.isSafeInteger(p.tendered) || p.tendered < p.amount)
        problems.push('Cash tendered must be at least the amount paid.');
    }
  }
  const paid = payments.reduce((sum, p) => sum + p.amount, 0);
  if (total > 0 && payments.length && paid !== total) {
    problems.push(paid < total ? 'The payments are less than the total.' : 'The payments are more than the total.');
  }
  return [...new Set(problems)];
}

export const changeDue = (payments: PaymentInput[]) =>
  payments.reduce((sum, p) => sum + (p.method === 'cash' && p.tendered !== undefined ? p.tendered - p.amount : 0), 0);
