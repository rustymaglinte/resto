import { useEffect, useState, type ReactNode } from 'react';
import { DEFAULT_LANG, LanguageContext, type Lang } from './lang';

const STORAGE_KEY = 'lb-lang';

function readStored(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v === 'en' || v === 'fil' ? v : DEFAULT_LANG;
  } catch {
    return DEFAULT_LANG;
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readStored);

  useEffect(() => {
    // One place sets the page language, so screen readers pronounce the current language correctly.
    // Parts that always stay English (navbar, reservation form, footer) mark themselves lang="en".
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* private mode etc. — the choice just won't persist */
    }
  }, [lang]);

  return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>;
}
