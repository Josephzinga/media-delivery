import "server-only";

import { SESSION_COOKIE_NAME } from "@scom/shared";
import { cookies } from "next/headers";

const API_INTERNAL_URL = (
  process.env.API_INTERNAL_URL ?? "http://localhost:4000/api"
).replace(/\/$/, "");

/** Relais serveur vers Nest avec transmission explicite du cookie de session. */
export async function apiFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");

  const sessionCookie = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (sessionCookie) {
    headers.set("cookie", `${SESSION_COOKIE_NAME}=${sessionCookie}`);
  }

  return fetch(`${API_INTERNAL_URL}/${path.replace(/^\//, "")}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}
