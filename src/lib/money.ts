export function formatMoney(amount: number, currency = "EUR"): string {
  try {
    return new Intl.NumberFormat("it-IT", { style: "currency", currency }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}
