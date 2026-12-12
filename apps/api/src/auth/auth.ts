import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { createAccessControl } from 'better-auth/plugins/access';
import { admin } from 'better-auth/plugins/admin';
import { defaultStatements } from 'better-auth/plugins/admin/access';
import { PASSWORD_MAX, PASSWORD_MIN, type Role } from '@lutong-bahay/shared/roles';
import type { Db } from '../db/client.ts';
import * as schema from '../db/schema.ts';
import type { Env } from '../env.ts';

// What each role may do through Better Auth's admin API. Staff get nothing here; their
// permissions for reservations and orders are checked by our own routes.
const ac = createAccessControl(defaultStatements);
const roles = {
  owner: ac.newRole({ user: ['create', 'list', 'get', 'ban', 'set-password'], session: ['list', 'revoke'] }),
  staff: ac.newRole({ user: [], session: [] }),
} satisfies Record<Role, unknown>;

/** Request header carrying the client IP that Express resolved (set in app.ts, read by the rate limiter). */
export const CLIENT_IP_HEADER = 'x-lb-client-ip';

export interface AuthOptions {
  db: Db;
  env: Pick<Env, 'NODE_ENV' | 'BETTER_AUTH_URL' | 'BETTER_AUTH_SECRET'>;
  /** Login rate limiting. On by default; tests that sign in many times turn it off. */
  rateLimit?: boolean;
}

export function createAuth({ db, env, rateLimit = true }: AuthOptions) {
  return betterAuth({
    appName: 'Lutong Bahay',
    baseURL: env.BETTER_AUTH_URL,
    basePath: '/api/auth',
    secret: env.BETTER_AUTH_SECRET,
    // Only the site itself may call the auth endpoints from a browser.
    trustedOrigins: [new URL(env.BETTER_AUTH_URL).origin],
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    emailAndPassword: {
      enabled: true,
      // No public sign-up: the owner is created from the command line, staff by the owner.
      disableSignUp: true,
      minPasswordLength: PASSWORD_MIN,
      maxPasswordLength: PASSWORD_MAX,
      revokeSessionsOnPasswordReset: true,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // a week…
      updateAge: 60 * 60 * 24, // …renewed daily while in use
    },
    rateLimit: {
      enabled: rateLimit,
      window: 60,
      max: 100,
      customRules: { '/sign-in/email': { window: 60, max: 5 } },
    },
    advanced: {
      cookiePrefix: 'lb',
      ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
      // Secure cookies whenever the site is served over HTTPS (not tied to NODE_ENV, so a local
      // production build on http://localhost still signs in, including in Safari).
      useSecureCookies: new URL(env.BETTER_AUTH_URL).protocol === 'https:',
    },
    telemetry: { enabled: false },
    plugins: [
      admin({
        ac,
        roles,
        defaultRole: 'staff' satisfies Role,
        adminRoles: ['owner' satisfies Role],
        bannedUserMessage: 'This account has been disabled. Please contact the owner.',
      }),
    ],
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type Session = NonNullable<Awaited<ReturnType<Auth['api']['getSession']>>>;
