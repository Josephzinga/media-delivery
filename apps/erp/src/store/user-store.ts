import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AuthUser } from "@scom/shared";
import { api } from "@/lib/axios";

type UserState = {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  setUser: (user: AuthUser | null) => void;
  clearUser: () => void;
  fetchCurrentUser: () => Promise<AuthUser | null>;
};

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      loading: false,
      isAuthenticated: false,
      error: null,

      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
          loading: false,
          error: null,
        }),

      clearUser: () =>
        set({
          user: null,
          isAuthenticated: false,
          loading: false,
          error: null,
        }),

      fetchCurrentUser: async () => {
        set({ loading: true, error: null });
        try {
          const response = await api.get("/auth/me");
          const user = (response.data?.user ??
            response.data) as AuthUser | null;
          if (user) {
            set({ user, isAuthenticated: true, loading: false, error: null });
            return user;
          }
          set({
            user: null,
            isAuthenticated: false,
            loading: false,
            error: null,
          });
          return null;
        } catch (error) {
          set({
            user: null,
            isAuthenticated: false,
            loading: false,
            error:
              error instanceof Error
                ? error.message
                : "Impossible de récupérer l’utilisateur.",
          });
          return null;
        }
      },
    }),
    {
      name: "scom-user-storage",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
);
