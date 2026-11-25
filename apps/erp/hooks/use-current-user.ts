"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { currentUserQueryOptions } from "@/lib/auth-query";
import { useUserStore } from "@/store/user-store";

export function useCurrentUser() {
  const setUser = useUserStore((state) => state.setUser);
  const query = useQuery(currentUserQueryOptions);

  useEffect(() => {
    if (query.data !== undefined) {
      setUser(query.data);
    }
  }, [query.data, setUser]);

  return {
    ...query,
    user: query.data ?? null,
  };
}
