export const LICENSE_PLANS = [
  { id: 'standard', name: 'Standard', monthlyEur: 69, pricing: false },
  { id: 'pro', name: 'Pro', monthlyEur: 129, pricing: true },
] as const;
export const MINIMUM_TERM_MONTHS = 12;
export function minimumTotal(monthlyEur: number) { return monthlyEur * MINIMUM_TERM_MONTHS; }
