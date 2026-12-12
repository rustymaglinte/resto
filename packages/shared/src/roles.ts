/**
 * Admin roles.
 * - owner: the restaurant owner. Exactly one exists (enforced by the database). Can do everything,
 *   including creating, disabling and resetting the passwords of staff accounts.
 * - staff: everyday admin work (reservations, orders). Cannot manage accounts.
 */
export const ROLES = ['owner', 'staff'] as const;
export type Role = (typeof ROLES)[number];

/** Account rules, checked on both the form and the server. */
export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 128;
