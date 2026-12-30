import { bakery } from "../config/bakery";

export function formatPrice(amount: number): string {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${formatted} ${bakery.currency}`;
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function isValidPhone(value: string): boolean {
  const trimmed = value.trim();
  const digits = digitsOnly(trimmed);
  if (digits.startsWith("237") && digits.length === 12) return true;
  if (digits.length === 9 && digits.startsWith("6")) return true;
  if (trimmed.startsWith("+") && digits.length >= 8 && digits.length <= 15) return true;
  return false;
}

export function isValidName(value: string): boolean {
  return value.trim().length >= 2;
}

export function foldText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase();
}

export function deliveryFeeCopy(): string {
  if (bakery.delivery.feeXaf == null) return "Confirmed by bakery";
  return formatPrice(bakery.delivery.feeXaf);
}

export function samplePriceNote(): string {
  return bakery.pricesArePlaceholder ? "Sample price" : "";
}
