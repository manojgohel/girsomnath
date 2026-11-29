"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { translations } from "@/lib/i18n";

const LanguageContext = createContext({
  language: "gu",
  isGujarati: true,
  setLanguage: () => {},
  toggleLanguage: () => {},
  t: (section, key, fallback = "") => fallback || key,
});

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("app_lang");
      if (stored === "gu" || stored === "en") return stored;
      const match = document.cookie.match(/(?:^|;\s*)app_lang=([^;]+)/);
      if (match && (match[1] === "gu" || match[1] === "en")) return match[1];
    }
    return "gu";
  });

  const setLanguage = useCallback((lang) => {
    const next = lang === "en" ? "en" : "gu";
    setLanguageState(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("app_lang", next);
      document.cookie = `app_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(language === "gu" ? "en" : "gu");
  }, [language, setLanguage]);

  const t = useCallback(
    (section, key, fallback = "") => {
      const langDict = translations[language] || translations.gu;
      if (section && key) {
        return langDict[section]?.[key] ?? fallback ?? key;
      }
      if (section) {
        return langDict.common?.[section] ?? fallback ?? section;
      }
      return fallback || "";
    },
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        isGujarati: language === "gu",
        setLanguage,
        toggleLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
