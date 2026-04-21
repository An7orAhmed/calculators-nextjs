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

type Locale = "en" | "es";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  labels: {
    explore: string;
    request: string;
    calculators: string;
    home: string;
  };
}

const STORAGE_KEY = "ecalc-locale";
const defaultLocale: Locale = "en";

const translations: Record<Locale, LanguageContextValue["labels"]> = {
  en: {
    explore: "Explore Calculators",
    request: "Request Calculator",
    calculators: "Calculators",
    home: "Home",
  },
  es: {
    explore: "Explorar Calculadoras",
    request: "Solicitar Calculadora",
    calculators: "Calculadoras",
    home: "Inicio",
  },
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

const isLocale = (value: unknown): value is Locale => value === "en" || value === "es";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isLocale(saved)) {
        setLocaleState(saved);
        return;
      }

      const browserLocale = window.navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
      setLocaleState(browserLocale);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const setLocale = useCallback((nextLocale: Locale) => {
    window.localStorage.setItem(STORAGE_KEY, nextLocale);
    setLocaleState(nextLocale);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "es" : "en");
  }, [locale, setLocale]);

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      labels: translations[locale],
    }),
    [locale, setLocale, toggleLocale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = (): LanguageContextValue => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider.");
  }

  return context;
};
