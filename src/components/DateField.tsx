import { useMemo, useState } from "react";
import {
  doualaNow,
  formatLongDate,
  isClosedDay,
  isDateDisabled,
  isSunday,
  monthMatrix,
} from "../lib/schedule";
import { IconCalendar } from "./Icons";

type Props = {
  id: string;
  label: string;
  value: string;
  hint: string;
  error?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function DateField({ id, label, value, hint, error, onChange, onBlur }: Props) {
  const today = doualaNow().date;
  const initial = value || today;
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(() => Number(initial.slice(0, 4)));
  const [month, setMonth] = useState(() => Number(initial.slice(5, 7)) - 1);
  const cells = useMemo(() => monthMatrix(year, month), [year, month]);
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ");

  function shift(delta: number) {
    const next = new Date(Date.UTC(year, month + delta, 1));
    setYear(next.getUTCFullYear());
    setMonth(next.getUTCMonth());
  }

  return (
    <div>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <button
        id={id}
        type="button"
        className="date-button"
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        aria-expanded={open}
        onClick={() => {
          setOpen((current) => {
            const next = !current;
            if (next) {
              window.setTimeout(() => {
                document.getElementById(`${id}-calendar`)?.scrollIntoView({ block: "nearest" });
              }, 0);
            }
            return next;
          });
        }}
        onBlur={onBlur}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <IconCalendar className="icon" />
          {value ? formatLongDate(value) : "Choose a date"}
        </span>
      </button>
      {hint && (
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
      {open && (
        <div className="calendar" id={`${id}-calendar`} role="dialog" aria-label={`${label} calendar`}>
          <div className="calendar-head">
            <button type="button" className="icon-btn" aria-label="Previous month" onClick={() => shift(-1)}>
              ‹
            </button>
            <strong>
              {new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
                new Date(Date.UTC(year, month, 1)),
              )}
            </strong>
            <button type="button" className="icon-btn" aria-label="Next month" onClick={() => shift(1)}>
              ›
            </button>
          </div>
          <div className="calendar-grid" aria-hidden="true">
            {WEEKDAYS.map((day) => (
              <span key={day} className="caption muted" style={{ textAlign: "center" }}>
                {day}
              </span>
            ))}
          </div>
          <div className="calendar-grid">
            {cells.map((date, index) => {
              if (!date) return <span key={`empty-${index}`} />;
              const disabled = isDateDisabled(date);
              const closed = isClosedDay(date);
              const labelText = closed
                ? `${formatLongDate(date)}, closed`
                : date < today
                  ? `${formatLongDate(date)}, unavailable`
                  : formatLongDate(date);
              return (
                <button
                  key={date}
                  type="button"
                  disabled={disabled}
                  className={value === date ? "is-selected" : undefined}
                  aria-label={labelText}
                  aria-pressed={value === date}
                  onClick={() => {
                    onChange(date);
                    setOpen(false);
                  }}
                >
                  {Number(date.slice(8))}
                  {isSunday(date) ? <span className="sr-only"> closed</span> : null}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
