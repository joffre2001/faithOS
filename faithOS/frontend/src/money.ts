import { currentLocale } from "./i18n";

export const SUPPORTED_CURRENCIES = ["BRL", "USD", "EUR", "CAD", "HTG"] as const;

let churchCurrency = "BRL";

export function setChurchCurrency(currency?: string | null) {
  churchCurrency = currency && SUPPORTED_CURRENCIES.includes(currency as never) ? currency : "BRL";
}

export function getChurchCurrency() {
  return churchCurrency;
}

export function formatMoney(value: number | string, currency = churchCurrency) {
  return Number(value).toLocaleString(currentLocale(), { style: "currency", currency });
}
