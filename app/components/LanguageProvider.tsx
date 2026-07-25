"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { languages, siteContent, type Language, type SiteCopy } from "../content";

const STORAGE_KEY = "angelina-portfolio-language";
const LANGUAGE_EVENT = "angelina-language-change";

type LanguageContextValue = {
  language: Language;
  copy: SiteCopy;
  setLanguage: (language: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function isLanguage(value: string | null): value is Language {
  return value !== null && languages.includes(value as Language);
}

function getBrowserLanguage(): Language {
  const savedLanguage = window.localStorage.getItem(STORAGE_KEY);
  if (isLanguage(savedLanguage)) return savedLanguage;
  return window.navigator.language.toLowerCase().startsWith("ru") ? "ru" : "en";
}

function subscribeToLanguageChange(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(LANGUAGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(LANGUAGE_EVENT, onStoreChange);
  };
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribeToLanguageChange, getBrowserLanguage, () => "en");
  const copy = siteContent[language];
  const setLanguage = useCallback((nextLanguage: Language) => {
    window.localStorage.setItem(STORAGE_KEY, nextLanguage);
    window.dispatchEvent(new Event(LANGUAGE_EVENT));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dataset.language = language;
    document.title = copy.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", copy.meta.description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", copy.meta.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", copy.meta.socialDescription);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", copy.meta.title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", copy.meta.socialDescription);
  }, [copy, language]);

  const value = useMemo(() => ({ language, copy, setLanguage }), [copy, language, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
