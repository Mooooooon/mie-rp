"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/store";

/**
 * Reads the persisted theme from Zustand and applies `data-theme` to <html>.
 * Must be rendered inside RootLayout's <body>.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return <>{children}</>;
}

/**
 * Inline script injected into <head> to apply the saved theme
 * BEFORE React hydrates — prevents the white flash on first load.
 */
export const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('airp-theme');
    var parsed = stored ? JSON.parse(stored) : null;
    var theme = parsed && parsed.state && parsed.state.theme ? parsed.state.theme : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
  } catch(e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;
