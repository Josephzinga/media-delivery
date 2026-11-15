import { z } from "zod";

/** Nom du cookie de session partagé entre l'API Nest et l'ERP. */
export const SESSION_COOKIE_NAME = "erp_session";

export const USER_ROLES = [
  "ADMIN",
  "MANAGER",
  "PROJECT_LEAD",
  "EMPLOYEE",
] as const;

export const userRoleSchema = z.enum(USER_ROLES);

/** Représentation publique et minimale d'un utilisateur authentifié. */
export const authUserSchema = z.object({
  id: z.string().min(1),
  email: z.email().max(254),
  name: z.string().min(1).max(160),
  role: userRoleSchema,
  avatarUrl: z.url().nullable(),
});
export type AuthUser = z.infer<typeof authUserSchema>;

export const authUserResponseSchema = z.object({
  user: authUserSchema,
});
export type AuthUserResponse = z.infer<typeof authUserResponseSchema>;

export const logoutResponseSchema = z.object({
  success: z.literal(true),
});
export type LogoutResponse = z.infer<typeof logoutResponseSchema>;
