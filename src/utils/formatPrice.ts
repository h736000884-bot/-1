export function formatPriceNumber(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const hasFraction = Math.abs(rounded - Math.round(rounded)) > 0.001;
  return rounded.toLocaleString('en-US', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  });
}

export function formatCurrency(amount: number): string {
  return `${formatPriceNumber(amount)} ر.ي`;
}
