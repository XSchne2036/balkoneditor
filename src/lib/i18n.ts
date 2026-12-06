import { create } from 'zustand';
import { LANGUAGE_KEY, resolveLanguage, type Language } from './language';
import { translate } from './translations';

const readPreference = () => {
  try { return localStorage.getItem(LANGUAGE_KEY); } catch { return null; }
};
const initialLanguage = () => resolveLanguage({
  saved: readPreference(),
  languages: typeof navigator !== 'undefined' ? navigator.languages : [],
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
});

export const useLanguage = create<{ language: Language; setLanguage: (language: Language) => void }>((set) => ({
  language: initialLanguage(),
  setLanguage: (language) => {
    try { localStorage.setItem(LANGUAGE_KEY, language); } catch { /* Storage may be blocked. */ }
    set({ language });
  },
}));

export function useTranslation() {
  const language = useLanguage((s) => s.language);
  return { language, locale: language === 'de' ? 'de-DE' : 'en-GB',
    t: (text: string, params?: Record<string, string | number>) => translate(text, language, params) };
}
export const currentLocale = () => useLanguage.getState().language === 'de' ? 'de-DE' : 'en-GB';
