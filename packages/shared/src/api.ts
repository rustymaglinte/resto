// Shapes of the API's JSON responses, used by the API (as the return types of its view functions)
// and by the site, so the two can't drift apart. Dates/times are ISO strings; money is centavos.
import type { OrderStatus, OrderType, PaymentMethod } from './orders.ts';
import type { Status } from './reservation.ts';
import type { Role } from './roles.ts';

// ─── Reservations ──────────────────────────────────────────────────────────────────────────

/** GET /api/reservations/:code: what the guest sees (no contact details, nothing internal). */
export interface PublicReservation {
  code: string;
  firstName: string;
  date: string;
  time: string;
  guests: number;
  status: Status;
}

/** /api/admin/reservations */
export interface AdminReservation {
  id: string;
  code: string;
  name: string;
  email: string | null;
  phone: string;
  date: string;
  time: string;
  guests: number;
  occasion: string | null;
  notes: string | null;
  status: Status;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReservationCounts {
  /** Waiting for a decision, including past dates never answered. */
  pending: number;
  today: { date: string; bookings: number; guests: number };
}

export interface ReservationHistoryEntry {
  status: Status;
  note: string | null;
  createdAt: string;
  /** null when the guest made the booking. */
  actorName: string | null;
}

// ─── Menu ──────────────────────────────────────────────────────────────────────────────────

/** /api/admin/menu */
export interface AdminMenuItem {
  id: string;
  name: string;
  category: string;
  priceCentavos: number;
  available: boolean;
  active: boolean;
}

// ─── Orders ────────────────────────────────────────────────────────────────────────────────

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

export interface OrderHistoryEntry {
  /** e.g. 'order.item_added', 'order.paid' (see apps/api/src/orders/orders.ts) */
  action: string;
  details: Record<string, unknown>;
  actor: string | null;
  createdAt: string;
}

/** /api/admin/orders/:id, and every order change's response. */
export interface OrderDetail extends OrderSummary {
  items: OrderLine[];
  payments: OrderPayment[];
  history: OrderHistoryEntry[];
}

// ─── Accounts ──────────────────────────────────────────────────────────────────────────────

/** /api/staff: never includes password data. */
export interface AccountSummary {
  id: string;
  name: string;
  email: string;
  role: Role;
  disabled: boolean;
  createdAt: string;
}
