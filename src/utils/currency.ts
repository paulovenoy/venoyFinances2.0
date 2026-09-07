/**
 * Formats a number to Brazilian Real string (e.g. R$ 1.250,50)
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Formats a raw cents integer (e.g. 1250 => R$ 12,50) for fast keypad entry
 */
export function formatCentsToBRL(cents: number): string {
  const amount = cents / 100;
  return formatCurrency(amount);
}

/**
 * Converts a float amount to string input value
 */
export function parseCurrencyToNumber(input: string): number {
  if (!input) return 0;
  const clean = input.replace(/[^\d]/g, '');
  if (!clean) return 0;
  return parseInt(clean, 10) / 100;
}
