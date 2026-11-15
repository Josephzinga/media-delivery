import 'server-only';

import { authUserResponseSchema, type AuthUser } from '@scom/shared';
import { apiFetch } from './api';

/**
 * Lit la session côté serveur et retourne uniquement le DTO public de l'API.
 * Le cookie reste HttpOnly : le JavaScript du navigateur ne le manipule jamais.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const response = await apiFetch('/auth/me');
    if (!response.ok) return null;

    const parsed = authUserResponseSchema.safeParse(await response.json());
    return parsed.success ? parsed.data.user : null;
  } catch {
    return null;
  }
}
