// Doit rester identique à backend/app/services/loan.py
export const ANNUAL_RATE = 0.08;
export const MIN_AMOUNT = 50_000;
export const MAX_AMOUNT = 1_000_000;
export const STEP = 10_000;
export const DURATIONS = [3, 6, 12] as const;
export const PURPOSES = [
  'Développement agricole',
  'Commerce et approvisionnement',
  'Élevage',
  'Équipement et matériel',
  'Transport',
  'Autre projet',
] as const;

export function totalToRepay(amount: number, months: number): number {
  return amount + Math.round((amount * ANNUAL_RATE * months) / 12);
}

export function monthlyPayment(amount: number, months: number): number {
  return Math.round(totalToRepay(amount, months) / months);
}
