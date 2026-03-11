import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type AppTheme = "dark" | "light";

interface ThemeState {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: "dark",
      setTheme: (theme) => set({ theme }),
    }),
    { name: "airp-theme", storage: createJSONStorage(() => localStorage) }
  )
);
