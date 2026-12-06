import { describe, expect, test } from 'bun:test';
import { resolveLanguage } from './language';

describe('Sprachvoreinstellung', () => {
  test('Deutschland startet auf Deutsch', () => {
    expect(resolveLanguage({ country: 'DE', languages: ['en-US'] })).toBe('de');
    expect(resolveLanguage({ languages: ['de-DE'], timeZone: 'Europe/Berlin' })).toBe('de');
  });
  test('Außerhalb Deutschlands startet Englisch, auch in AT und CH', () => {
    for (const country of ['AT', 'CH', 'US', 'GB']) {
      expect(resolveLanguage({ country, languages: ['de-DE'] })).toBe('en');
    }
    for (const locale of ['de-AT', 'de-CH', 'en-US', 'fr-FR']) {
      expect(resolveLanguage({ languages: [locale], timeZone: 'Europe/Berlin' })).toBe('en');
    }
  });
  test('Gespeicherte Sprachwahl hat Vorrang', () => {
    expect(resolveLanguage({ saved: 'en', country: 'DE', languages: ['de-DE'] })).toBe('en');
    expect(resolveLanguage({ saved: 'de', country: 'US', languages: ['en-US'] })).toBe('de');
  });
  test('Unbekannter Standort fällt auf Englisch zurück', () => {
    expect(resolveLanguage({})).toBe('en');
    expect(resolveLanguage({ saved: 'invalid', languages: ['de'], timeZone: 'Europe/Vienna' })).toBe('en');
    expect(resolveLanguage({ languages: ['de'], timeZone: 'Europe/Berlin' })).toBe('de');
  });
});
