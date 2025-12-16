export function formatCurrencyINR(amount) {
  if (amount === null || amount === undefined || amount === "") return "";
  const num = typeof amount === "string" ? Number(amount) : amount;
  if (Number.isNaN(num)) return amount;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    currencyDisplay: "symbol",
  }).format(num);
}
