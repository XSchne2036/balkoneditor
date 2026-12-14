// PayPal sandbox plan IDs, provisioned through the connected sandbox account.
export const paypalPlans = {
 standard: { end: 'P-1869527389832214FNMPV5VA', monthly: 'P-7JH76350WU983681ENMPV5VI' },
 pro: { end: 'P-2E687446X5452254HNMPV5VQ', monthly: 'P-5LB31832JT746660XNMPV5VY' },
} as const;
export const monthlyEur = { standard: '69.00', pro: '129.00' } as const;
