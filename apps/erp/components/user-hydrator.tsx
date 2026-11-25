"use client";

import { useEffect } from "react";
import type { AuthUser } from "@scom/shared";
import { useUserStore } from "@/store/user-store";

export function UserHydrator({ user }: { user: AuthUser }) {
  const setUser = useUserStore((state) => state.setUser);

  useEffect(() => {
    setUser(user);
  }, [setUser, user]);

  return null;
}
