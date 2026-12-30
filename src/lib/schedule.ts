import { bakery } from "../config/bakery";

export type ScheduleResult =
  | { ok: true }
  | { ok: false; field: "date" | "time"; error: string };

export function doualaNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: bakery.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)!.value;
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}`,
  };
}

export function isSunday(date: string): boolean {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 0;
}

export function isClosedDay(date: string): boolean {
  const [year, month, day] = date.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return (bakery.closedWeekdays as readonly number[]).includes(weekday);
}

export function isDateDisabled(date: string, now = new Date()): boolean {
  return date < doualaNow(now).date || isClosedDay(date);
}

export function isTodaySunday(now = new Date()): boolean {
  return isSunday(doualaNow(now).date);
}

function addDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return next.toISOString().slice(0, 10);
}

export function noticeDaysFor(kind: "order" | "custom", occasion?: string): number | null {
  if (kind === "order") return null;
  if (occasion?.toLowerCase() === "wedding" && bakery.notice.weddingCakeDays != null) {
    return bakery.notice.weddingCakeDays;
  }
  return bakery.notice.customCakeDays;
}

export function validateSchedule(
  date: string,
  time: string,
  now = new Date(),
  leadDays: number | null = null,
): ScheduleResult[] {
  const errors: ScheduleResult[] = [];
  const current = doualaNow(now);

  if (!date) {
    errors.push({ ok: false, field: "date", error: "Choose a date." });
  } else {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
    const [year, month, day] = date.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    const real =
      !!match &&
      parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() === month - 1 &&
      parsed.getUTCDate() === day;

    if (!real) {
      errors.push({ ok: false, field: "date", error: "Enter a valid date." });
    } else if (date < current.date) {
      errors.push({ ok: false, field: "date", error: "Choose today or a future date." });
    } else if (isClosedDay(date)) {
      errors.push({
        ok: false,
        field: "date",
        error: "We're closed on Sundays. Choose Monday–Saturday.",
      });
    } else if (leadDays != null && leadDays > 0 && date < addDays(current.date, leadDays)) {
      errors.push({
        ok: false,
        field: "date",
        error: `Please choose a date at least ${leadDays} day${leadDays === 1 ? "" : "s"} from today.`,
      });
    }
  }

  if (!time) {
    errors.push({ ok: false, field: "time", error: "Choose a time." });
  } else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    errors.push({ ok: false, field: "time", error: "Enter a valid time." });
  } else if (date === current.date && time <= current.time) {
    errors.push({ ok: false, field: "time", error: "Choose a time later than now." });
  }

  return errors;
}

export function formatLongDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function formatTimeLabel(time: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) return time;
  const hour = Number(match[1]);
  const minute = match[2];
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minute} ${suffix}`;
}

export function formatScheduleLabel(date: string, time: string): string {
  return `${formatLongDate(date)}, ${formatTimeLabel(time)} (${bakery.timeZoneLabel})`;
}

export function monthMatrix(year: number, monthIndex: number): (string | null)[] {
  const first = new Date(Date.UTC(year, monthIndex, 1));
  const startWeekday = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: startWeekday }, () => null);
  for (let day = 1; day <= days; day += 1) {
    cells.push(
      `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    );
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
