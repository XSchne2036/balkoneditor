export const LICENSE_PLANS = [
  { id: 'standard', name: 'Standard', monthlyEur: 69, pricing: false },
  { id: 'pro', name: 'Pro', monthlyEur: 129, pricing: true },
] as const;
export const MINIMUM_TERM_MONTHS = 12;
export function minimumTotal(monthlyEur: number) { return monthlyEur * MINIMUM_TERM_MONTHS; }

export const PROPOSED_COUNTRY_FACTORS = [1, 0.6, 0.35] as const;
export const proposedCountryPrice = (monthlyEur: number, factor: number) => Math.round(monthlyEur * factor * 100) / 100;
