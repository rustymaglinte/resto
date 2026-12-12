import { createAuthClient } from 'better-auth/react';
import { adminClient } from 'better-auth/client/plugins';
import type { Role } from '@lutong-bahay/shared/roles';

/** Talks to Better Auth on the same origin (/api/auth). adminClient() adds `role` to the session user type. */
export const authClient = createAuthClient({ basePath: '/api/auth', plugins: [adminClient()] });

export const useSession = authClient.useSession;

export type SessionUser = NonNullable<ReturnType<typeof useSession>['data']>['user'];
export const roleOf = (user: SessionUser): Role => (user.role === 'owner' ? 'owner' : 'staff');
