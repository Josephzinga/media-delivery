import type { AuthUser } from "@scom/shared";
import { queryOptions } from "@tanstack/react-query";
import { api } from "@/lib/axios";

export const currentUserQueryKey = ["auth", "me"] as const;

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const response = await api.get("/auth/me");
  return (response.data?.user ?? response.data ?? null) as AuthUser | null;
}

export const currentUserQueryOptions = queryOptions({
  queryKey: currentUserQueryKey,
  queryFn: fetchCurrentUser,
  staleTime: 1000 * 60 * 5,
});
