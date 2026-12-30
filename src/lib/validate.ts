import { isValidName, isValidPhone } from "./format";
import { validateSchedule } from "./schedule";
import type { Fulfilment } from "./messages";

export type FieldError = { field: string; error: string };

export function phoneError(value: string): string | null {
  return isValidPhone(value) ? null : "Enter a valid phone number, such as +237 6XX XXX XXX.";
}

export function nameError(value: string): string | null {
  return isValidName(value) ? null : "Enter your name.";
}

export function fulfilmentError(value: Fulfilment | ""): string | null {
  return value === "pickup" || value === "delivery" ? null : "Choose pickup or delivery.";
}

export function addressError(fulfilment: Fulfilment | "", address: string): string | null {
  if (fulfilment !== "delivery") return null;
  return address.trim().length >= 5 ? null : "Enter the delivery address and a nearby landmark.";
}

export function scheduleErrors(date: string, time: string, leadDays: number | null = null): FieldError[] {
  return validateSchedule(date, time, new Date(), leadDays)
    .filter((result): result is { ok: false; field: "date" | "time"; error: string } => !result.ok)
    .map((result) => ({ field: result.field, error: result.error }));
}
