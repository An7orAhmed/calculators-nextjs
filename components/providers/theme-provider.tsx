"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ThemePreference = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  themePreference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setThemePreference: (preference: ThemePreference) => void;
  cycleTheme: () => void;
}

const STORAGE_KEY = "ecalc-theme-preference";
const DEFAULT_PREFERENCE: ThemePreference = "system";

const ThemeContext = createContext<ThemeContextValue | null>(null);

const isThemePreference = (value: unknown): value is ThemePreference =>
  value === "light" || value === "dark" || value === "system";

const getSystemTheme = (): ResolvedTheme => {
  if (typeof window === "undefined") {
    return "light";
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const applyTheme = (preference: ThemePreference): ResolvedTheme => {
  const resolved = preference === "system" ? getSystemTheme() : preference;

  if (typeof document !== "undefined") {
    const root = document.documentElement;
    root.dataset.theme = resolved;
    root.dataset.themePreference = preference;
  }

  return resolved;
};

const enableThemeTransition = (): void => {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  root.classList.add("theme-transition");
  window.setTimeout(() => {
    root.classList.remove("theme-transition");
  }, 300);
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>(DEFAULT_PREFERENCE);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");

  useEffect(() => {
    const savedRaw = window.localStorage.getItem(STORAGE_KEY);
    const savedPreference = isThemePreference(savedRaw) ? savedRaw : DEFAULT_PREFERENCE;
    const resolved = applyTheme(savedPreference);

    const timeout = window.setTimeout(() => {
      setThemePreferenceState(savedPreference);
      setResolvedTheme(resolved);
    }, 0);

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemThemeChange = () => {
      const preference =
        (document.documentElement.dataset.themePreference as ThemePreference | undefined) ??
        DEFAULT_PREFERENCE;
      if (preference !== "system") {
        return;
      }

      setResolvedTheme(applyTheme("system"));
    };

    mediaQuery.addEventListener("change", onSystemThemeChange);
    return () => {
      window.clearTimeout(timeout);
      mediaQuery.removeEventListener("change", onSystemThemeChange);
    };
  }, []);

  const setThemePreference = useCallback((preference: ThemePreference) => {
    enableThemeTransition();
    const resolved = applyTheme(preference);

    window.localStorage.setItem(STORAGE_KEY, preference);
    setThemePreferenceState(preference);
    setResolvedTheme(resolved);
  }, []);

  const cycleTheme = useCallback(() => {
    const order: ThemePreference[] = ["light", "dark", "system"];
    const currentIndex = order.indexOf(themePreference);
    const nextPreference = order[(currentIndex + 1) % order.length];
    setThemePreference(nextPreference);
  }, [themePreference, setThemePreference]);

  const contextValue = useMemo(
    () => ({
      themePreference,
      resolvedTheme,
      setThemePreference,
      cycleTheme,
    }),
    [themePreference, resolvedTheme, setThemePreference, cycleTheme]
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider.");
  }

  return context;
};
