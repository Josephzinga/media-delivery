import type { AuthUser } from '@scom/shared';

export interface GoogleIdentity {
  providerAccountId: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}

export interface SessionUser {
  id: string;
}
