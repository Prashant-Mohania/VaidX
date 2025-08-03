
"use client";

import * as React from "react";
import { THEME_STORAGE_KEY, defaultTheme, availableThemes, applyTheme, type Theme } from "@/lib/theme";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    const storedThemeName = localStorage.getItem(THEME_STORAGE_KEY);
    let themeToApply: Theme = defaultTheme;

    if (storedThemeName) {
      const foundTheme = availableThemes.find(t => t.name === storedThemeName);
      if (foundTheme) {
        themeToApply = foundTheme;
      }
    }
    applyTheme(themeToApply);
  }, []);

  return <>{children}</>;
}
