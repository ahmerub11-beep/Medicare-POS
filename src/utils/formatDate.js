import { DATE_FORMAT_OPTIONS } from "./constants";

export function formatDate(value, { locale, ...options } = {}) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat(locale, {
    ...DATE_FORMAT_OPTIONS,
    ...options,
  }).format(date);
}
