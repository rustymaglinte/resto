import type { PaymentMethod } from './orders.ts';

/**
 * GET /api/admin/reports/sales. Sales count on the day an order was paid; refunds (voided paid orders)
 * on the day of the void; net = sales − refunds. Amounts in centavos.
 */
export interface SalesFigures {
  salesCentavos: number;
  refundCentavos: number;
  netCentavos: number;
}

export interface SalesReport {
  from: string;
  to: string;
  totals: SalesFigures & { orders: number; refundedOrders: number };
  byDay: (SalesFigures & { date: string; orders: number })[];
  byMethod: (SalesFigures & { method: PaymentMethod; payments: number })[];
  /** Net quantity and amount per dish (refunds subtracted). */
  byItem: { menuItemId: string; name: string; quantity: number; netCentavos: number }[];
}
