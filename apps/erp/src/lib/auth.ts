import "server-only";

import {
  SESSION_COOKIE_NAME,
  authUserResponseSchema,
  type AuthUser,
} from "@scom/shared";
import { cookies } from "next/headers";
import { api } from "./axios";
import { apiFetch } from "./api";

/**
 * Lit la session côté serveur via l'instance axios et retourne le DTO public de l'API.
 * Le cookie de session HttpOnly est transmis explicitement au backend.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const response = await apiFetch("/auth/me");
    if (!response.ok) return null;

    const parsed = authUserResponseSchema.safeParse(await response.json());
    return parsed.success ? parsed.data.user : null;
  } catch {
    return null;
  }
}
