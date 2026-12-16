import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme as useSystemColorScheme, View } from "react-native";
import { colorScheme as nativewindColorScheme, vars } from "nativewind";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { SchemeColors, type ColorScheme } from "@/constants/theme";

export type ThemeChoice = "system" | "light" | "dark";

type ThemeContextValue = {
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
  /** اختيار المستخدم: حسب النظام أو فاتح أو داكن. */
  themeChoice: ThemeChoice;
  setThemeChoice: (choice: ThemeChoice) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const THEME_STORAGE_KEY = "isin-school-theme-choice";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // يظل المظهر الداكن هو الافتراضي حتى يختار المستخدم مظهر النهار صراحةً.
  const [themeChoice, setThemeChoiceState] = useState<ThemeChoice>("dark");
  const systemScheme = useSystemColorScheme();
  const colorScheme: ColorScheme = themeChoice === "system" ? (systemScheme === "light" ? "light" : "dark") : themeChoice;

  const applyScheme = useCallback((scheme: ColorScheme) => {
    nativewindColorScheme.set(scheme);
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      root.dataset.theme = scheme;
      root.classList.toggle("dark", scheme === "dark");
      const palette = SchemeColors[scheme];
      Object.entries(palette).forEach(([token, value]) => {
        root.style.setProperty(`--color-${token}`, value);
      });
    }
  }, []);

  const setThemeChoice = useCallback((choice: ThemeChoice) => {
    setThemeChoiceState(choice);
    AsyncStorage.setItem(THEME_STORAGE_KEY, choice).catch(() => undefined);
  }, []);

  const setColorScheme = useCallback((scheme: ColorScheme) => setThemeChoice(scheme), [setThemeChoice]);

  useEffect(() => {
    applyScheme(colorScheme);
  }, [applyScheme, colorScheme]);

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((stored) => {
      if (stored === "light" || stored === "dark" || stored === "system") setThemeChoiceState(stored);
    }).catch(() => undefined);
  }, []);

  const themeVariables = useMemo(
    () =>
      vars({
        "color-primary": SchemeColors[colorScheme].primary,
        "color-background": SchemeColors[colorScheme].background,
        "color-surface": SchemeColors[colorScheme].surface,
        "color-foreground": SchemeColors[colorScheme].foreground,
        "color-muted": SchemeColors[colorScheme].muted,
        "color-border": SchemeColors[colorScheme].border,
        "color-success": SchemeColors[colorScheme].success,
        "color-warning": SchemeColors[colorScheme].warning,
        "color-error": SchemeColors[colorScheme].error,
      }),
    [colorScheme],
  );

  const value = useMemo(
    () => ({
      colorScheme,
      setColorScheme,
      themeChoice,
      setThemeChoice,
    }),
    [colorScheme, setColorScheme, themeChoice, setThemeChoice],
  );
  return (
    <ThemeContext.Provider value={value}>
      <View style={[{ backgroundColor: SchemeColors[colorScheme].background, flex: 1 }, themeVariables]}>{children}</View>
    </ThemeContext.Provider>
  );
}

export function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useThemeContext must be used within ThemeProvider");
  }
  return ctx;
}
