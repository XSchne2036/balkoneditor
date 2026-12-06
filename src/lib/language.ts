export type Language = 'de' | 'en';
export const LANGUAGE_KEY = 'balkoneditor-language';

export function resolveLanguage({ saved, country, languages = [], timeZone = '' }: {
  saved?: string | null; country?: string | null; languages?: readonly string[]; timeZone?: string;
}): Language {
  if (saved === 'de' || saved === 'en') return saved;
  if (country) return country.toUpperCase() === 'DE' ? 'de' : 'en';
  // Browser settings are a fallback, not proof of the visitor's physical location.
  const primary = languages[0] ?? '';
  const region = primary.split(/[-_]/)[1]?.toUpperCase();
  if (region) return region === 'DE' ? 'de' : 'en';
  return primary.toLowerCase() === 'de' && timeZone === 'Europe/Berlin' ? 'de' : 'en';
}
