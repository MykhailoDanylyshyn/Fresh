import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { translations, LANGS } from "./translations";
import type { Lang, TranslationKey } from "./translations";

type Params = Record<string, string | number>;

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: TranslationKey, params?: Params) => string;
};

const STORAGE_KEY = "fresh.lang";
const DEFAULT_LANG: Lang = "uk";

const LanguageContext = createContext<LanguageContextValue | null>(null);

// Початкова мова: збережена раніше → мова браузера → українська
function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
    if (saved && LANGS.includes(saved)) return saved;
  } catch {
    /* localStorage недоступний — ігноруємо */
  }
  const browser = navigator.language.toLowerCase();
  if (browser.startsWith("en")) return "en";
  if (browser.startsWith("ru")) return "ru";
  return DEFAULT_LANG;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getInitialLang);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ігноруємо */
    }
  };

  // <html lang="..."> оновлюється для доступності та пошукових систем
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key: TranslationKey, params?: Params) => {
    let text: string = translations[lang][key] ?? translations[DEFAULT_LANG][key] ?? key;
    if (params) {
      for (const [name, value] of Object.entries(params)) {
        text = text.replace(new RegExp(`\\{${name}\\}`, "g"), String(value));
      }
    }
    return text;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Хук для компонентів:  const { t, lang, setLang } = useLanguage();
// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
