import { DEFAULT_CURRENCY } from "./constants";

export function formatCurrency(value, { currency = DEFAULT_CURRENCY, locale } = {}) {
  const amount = value == null || value === "" ? 0 : Number(value);
  if (!Number.isFinite(amount)) return "—";

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}
