import { QueryClient } from "@tanstack/react-query";

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000, // évite les refetch agressifs entre navigations
        gcTime: 5 * 60_000,
        retry: 1,
      },
    },
  });
}
