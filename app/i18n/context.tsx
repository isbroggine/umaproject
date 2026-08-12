"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_LOCALE, LOCALES, type Dict, type Locale } from "./types";
import ptBR from "./dictionaries/pt-BR";
import en from "./dictionaries/en";
import es from "./dictionaries/es";
import fr from "./dictionaries/fr";
import de from "./dictionaries/de";
import it from "./dictionaries/it";

const dictionaries: Record<Locale, Dict> = {
  "pt-BR": ptBR,
  en,
  es,
  fr,
  de,
  it,
};

const STORAGE_KEY = "umaproject:locale";

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: Dict;
  format: (template: string, params?: Record<string, string | number>) => string;
};

const I18nContext = createContext<Ctx | null>(null);

function isLocale(x: unknown): x is Locale {
  return typeof x === "string" && (LOCALES as readonly string[]).includes(x);
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (isLocale(stored)) {
        setLocaleState(stored);
        return;
      }
      const nav = window.navigator.language;
      if (nav) {
        if (nav.toLowerCase().startsWith("pt")) setLocaleState("pt-BR");
        else if (nav.toLowerCase().startsWith("es")) setLocaleState("es");
        else if (nav.toLowerCase().startsWith("fr")) setLocaleState("fr");
        else if (nav.toLowerCase().startsWith("de")) setLocaleState("de");
        else if (nav.toLowerCase().startsWith("it")) setLocaleState("it");
        else if (nav.toLowerCase().startsWith("en")) setLocaleState("en");
      }
    } catch {
      // ignore (SSR, storage disabled, etc.)
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // ignore
    }
  }, []);

  const format = useCallback(
    (template: string, params?: Record<string, string | number>) => {
      if (!params) return template;
      return template.replace(/\{(\w+)\}/g, (m, k) =>
        Object.prototype.hasOwnProperty.call(params, k) ? String(params[k]) : m
      );
    },
    []
  );

  const value = useMemo<Ctx>(
    () => ({ locale, setLocale, t: dictionaries[locale], format }),
    [locale, setLocale, format]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): Ctx {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
