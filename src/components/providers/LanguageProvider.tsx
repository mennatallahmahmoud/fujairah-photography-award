"use client";

import { NextIntlClientProvider } from "next-intl";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

type Locale = "en" | "ar";

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  isArabic: boolean;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined,
);

const STORAGE_KEY = "language";

function getStoredLanguage(): Locale {
  if (typeof window === "undefined") {
    return "en";
  }

  const savedLanguage = window.localStorage.getItem(STORAGE_KEY);

  return savedLanguage === "ar" ? "ar" : "en";
}

function subscribeToLanguage(callback: () => void) {
  const handleStorageChange = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      callback();
    }
  };

  const handleLanguageChange = () => {
    callback();
  };

  window.addEventListener("storage", handleStorageChange);
  window.addEventListener("language-change", handleLanguageChange);

  return () => {
    window.removeEventListener("storage", handleStorageChange);
    window.removeEventListener("language-change", handleLanguageChange);
  };
}

function getServerLanguage(): Locale {
  return "en";
}

type LanguageProviderProps = {
  children: React.ReactNode;
};

export default function LanguageProvider({
  children,
}: LanguageProviderProps) {
  const locale = useSyncExternalStore(
    subscribeToLanguage,
    getStoredLanguage,
    getServerLanguage,
  );

  useEffect(() => {
    const isArabic = locale === "ar";

    document.documentElement.lang = locale;
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    window.localStorage.setItem(STORAGE_KEY, nextLocale);

    window.dispatchEvent(new Event("language-change"));
  }, []);

  const messages = locale === "ar" ? arMessages : enMessages;

  const contextValue = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      isArabic: locale === "ar",
    }),
    [locale, setLocale],
  );

  return (
    <LanguageContext.Provider value={contextValue}>
      <NextIntlClientProvider locale={locale} messages={messages}>
        {children}
      </NextIntlClientProvider>
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error(
      "useLanguage must be used inside a LanguageProvider",
    );
  }

  return context;
}