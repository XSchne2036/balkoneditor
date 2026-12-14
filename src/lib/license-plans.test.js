import { expect, test } from 'bun:test';
import { LICENSE_PLANS, minimumTotal, MINIMUM_TERM_MONTHS } from './license-plans';
test('Standard kostet in Deutschland 69 Euro monatlich ohne Preismodul', () => {
 expect(LICENSE_PLANS[0]).toMatchObject({ monthlyEur: 69, pricing: false });
});
test('Pro kostet in Deutschland 129 Euro monatlich mit Preismodul', () => {
 expect(LICENSE_PLANS[1]).toMatchObject({ monthlyEur: 129, pricing: true });
});
test('Monatliche Zahlung mit zwölf Monaten Mindestlaufzeit', () => {
 expect(MINIMUM_TERM_MONTHS).toBe(12); expect(minimumTotal(69)).toBe(828); expect(minimumTotal(129)).toBe(1548);
});
