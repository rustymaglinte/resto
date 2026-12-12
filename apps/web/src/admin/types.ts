import type { OrderStatus, OrderType, PaymentMethod } from '@lutong-bahay/shared/orders';

/** Shapes returned by the admin API (see apps/api/src/menu and apps/api/src/orders). */

export interface AdminMenuItem {
  id: string;
  name: string;
  category: string;
  priceCentavos: number;
  available: boolean;
  active: boolean;
}

export interface OrderSummary {
  id: string;
  number: number;
  type: OrderType;
  tableLabel: string | null;
  note: string | null;
  status: OrderStatus;
  totalCentavos: number;
  itemCount: number;
  openedAt: string;
  openedBy: string | null;
  paidAt: string | null;
  paidBy: string | null;
  voidedAt: string | null;
  voidedBy: string | null;
  voidReason: string | null;
}

export interface OrderLine {
  id: string;
  menuItemId: string;
  name: string;
  unitPriceCentavos: number;
  quantity: number;
  lineTotalCentavos: number;
  note: string | null;
}

export interface OrderPayment {
  id: string;
  method: PaymentMethod;
  amountCentavos: number;
  tenderedCentavos: number | null;
  changeCentavos: number | null;
  reference: string | null;
  receivedBy: string | null;
  createdAt: string;
}

export interface OrderDetail extends OrderSummary {
  items: OrderLine[];
  payments: OrderPayment[];
  history: { action: string; details: Record<string, unknown>; actor: string | null; createdAt: string }[];
}

export const timeFmt = new Intl.DateTimeFormat('en-PH', { timeStyle: 'short', timeZone: 'Asia/Manila' });
export const stampFmt = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' });
