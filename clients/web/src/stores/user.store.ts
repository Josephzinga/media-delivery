import {api, authService} from "@/lib/api";
import { Profile, User } from "@/types";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type UserStore = {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User) => void;
  fetchUser: () => Promise<User | null>;
  isAuthenticated: boolean;
  setIsAuthenticated: (value: boolean) => void;
};

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      user: null,
      isLoading: false,
      isAuthenticated: false,

      setUser: (user) => set({ user }),
      fetchUser: async () => {
        try {
          set({ isLoading: true });
          const user = await authService.getMe();
          set({ user, isAuthenticated: true });
          return get().user;
        } catch (error) {
          console.error("Erreur du fetch user");
          return null;
        } finally {
          set({ isLoading: false });
        }
      },
      setIsAuthenticated(value) {
        set({ isAuthenticated: value });
      },
    }),
    {
      name: "user-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
