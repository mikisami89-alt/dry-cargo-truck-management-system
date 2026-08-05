import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  homeTranslations,
  type HomeLocale,
  type HomeTranslation,
} from "@/i18n/homeTranslations";

type LanguageContextValue = {
  locale: HomeLocale;
  setLocale: (l: HomeLocale) => void;
  t: HomeTranslation;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);
const STORAGE_KEY = "drycargo_locale";

function readStoredLocale(): HomeLocale {
  if (typeof window === "undefined") return "en";
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === "am" ? "am" : "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<HomeLocale>(readStoredLocale);

  const setLocale = useCallback((l: HomeLocale) => {
    setLocaleState(l);
    localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const t = homeTranslations[locale];

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
