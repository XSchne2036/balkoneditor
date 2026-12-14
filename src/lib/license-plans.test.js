import { expect, test } from 'bun:test';
import { LICENSE_PLANS, minimumTotal, MINIMUM_TERM_MONTHS, proposedCountryPrice } from './license-plans';
test('Standard kostet in Deutschland 69 Euro monatlich ohne Preismodul', () => {
 expect(LICENSE_PLANS[0]).toMatchObject({ monthlyEur: 69, pricing: false });
});
test('Pro kostet in Deutschland 129 Euro monatlich mit Preismodul', () => {
 expect(LICENSE_PLANS[1]).toMatchObject({ monthlyEur: 129, pricing: true });
});
test('Monatliche Zahlung mit zwölf Monaten Mindestlaufzeit', () => {
 expect(MINIMUM_TERM_MONTHS).toBe(12); expect(minimumTotal(69)).toBe(828); expect(minimumTotal(129)).toBe(1548);
});

test("Unverbindlicher Länderpreisvorschlag rechnet 60 und 35 Prozent ohne Rundungsfehler",()=>{expect(proposedCountryPrice(69,0.6)).toBe(41.4);expect(proposedCountryPrice(129,0.6)).toBe(77.4);expect(proposedCountryPrice(69,0.35)).toBe(24.15);expect(proposedCountryPrice(129,0.35)).toBe(45.15)});
