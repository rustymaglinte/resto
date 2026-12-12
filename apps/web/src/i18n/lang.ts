import { createContext, useContext } from 'react';

/** Site languages. English is the default; visitors can switch to Filipino with the EN / FIL toggle. */
export type Lang = 'fil' | 'en';
export const DEFAULT_LANG: Lang = 'en';

type LanguageCtx = { lang: Lang; setLang: (l: Lang) => void };
export const LanguageContext = createContext<LanguageCtx>({ lang: DEFAULT_LANG, setLang: () => {} });

/** Current language and setter. Provided by <LanguageProvider>. */
export const useLang = () => useContext(LanguageContext);
