
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { THEME_STORAGE_KEY, availableThemes, applyTheme, type Theme, defaultTheme } from "@/lib/theme";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeSelector() {
  const [currentThemeName, setCurrentThemeName] = React.useState<string>(defaultTheme.name);

  React.useEffect(() => {
    // This effect runs only on the client, after hydration.
    const storedThemeName = localStorage.getItem(THEME_STORAGE_KEY);
    if (storedThemeName) {
      const foundTheme = availableThemes.find(t => t.name === storedThemeName);
      // Update state only if a valid, different theme is found in localStorage
      if (foundTheme && foundTheme.name !== currentThemeName) {
        setCurrentThemeName(foundTheme.name);
      }
    }
    // If no valid stored theme, or if stored theme is already the default,
    // currentThemeName remains defaultTheme.name, matching the server render.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array: runs once on client mount.

  const handleThemeChange = (theme: Theme) => {
    applyTheme(theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme.name);
    setCurrentThemeName(theme.name);
  };

  const ThemePreview = ({ themeColors }: { themeColors: Theme['colors'] }) => (
    <div className="flex space-x-1 mt-2 mb-1 h-5">
      <div style={{ backgroundColor: `hsl(${themeColors['--background']})` }} className="w-1/4 border" title="Background"></div>
      <div style={{ backgroundColor: `hsl(${themeColors['--primary']})` }} className="w-1/4 border" title="Primary"></div>
      <div style={{ backgroundColor: `hsl(${themeColors['--accent']})` }} className="w-1/4 border" title="Accent"></div>
      <div style={{ backgroundColor: `hsl(${themeColors['--card']})` }} className="w-1/4 border" title="Card"></div>
    </div>
  );


  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance Settings</CardTitle>
        <CardDescription>Choose a color theme for the application.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {availableThemes.map((theme) => (
            <div key={theme.name} className="flex flex-col">
              <Button
                variant={currentThemeName === theme.name ? "default" : "outline"}
                onClick={() => handleThemeChange(theme)}
                className="w-full justify-start text-left h-auto py-3 px-4 flex flex-col items-start"
              >
                <div className="flex justify-between w-full items-center">
                   <span className="font-semibold">{theme.name}</span>
                   {currentThemeName === theme.name && <Check className="h-5 w-5 text-primary-foreground" />}
                </div>
                <ThemePreview themeColors={theme.colors} />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
