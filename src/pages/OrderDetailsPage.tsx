import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { DateField } from "../components/DateField";
import { ErrorSummary } from "../components/ErrorSummary";
import { bakery, occasions } from "../config/bakery";
import { useCart } from "../lib/cart";
import { readOrderDraft, writeOrderDraft, type OrderDraft } from "../lib/orderDraft";
import { sitePageTitle, usePageTitle } from "../lib/page";
import { isTodaySunday } from "../lib/schedule";
import { readStorage } from "../lib/storage";
import {
  addressError,
  fulfilmentError,
  nameError,
  phoneError,
  scheduleErrors,
  type FieldError,
} from "../lib/validate";

function occasionFromStorage(): string {
  const stored = readStorage("theresitas-occasion");
  return occasions.find((item) => item.id === stored)?.label ?? "";
}

export function OrderDetailsPage() {
  usePageTitle(sitePageTitle("Order details"));
  const { items } = useCart();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<OrderDraft>(() => {
    const stored = readOrderDraft();
    if (!stored.occasion) stored.occasion = occasionFromStorage();
    return stored;
  });
  const [errors, setErrors] = useState<FieldError[]>([]);
  const errorMap = useMemo(() => Object.fromEntries(errors.map((item) => [item.field, item.error])), [errors]);

  useEffect(() => {
    writeOrderDraft(draft);
  }, [draft]);

  if (items.length === 0) return <Navigate to="/cart" replace />;

  function update<K extends keyof OrderDraft>(key: K, value: OrderDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function validateField(field: string) {
    const next = collectErrors(draft).filter((item) => item.field === field);
    setErrors((current) => [...current.filter((item) => item.field !== field), ...next]);
  }

  function collectErrors(value: OrderDraft): FieldError[] {
    const next: FieldError[] = [];
    const name = nameError(value.name);
    const phone = phoneError(value.phone);
    const fulfilment = fulfilmentError(value.fulfilment);
    const address = addressError(value.fulfilment, value.address);
    if (name) next.push({ field: "name", error: name });
    if (phone) next.push({ field: "phone", error: phone });
    if (fulfilment) next.push({ field: "fulfilment", error: fulfilment });
    if (address) next.push({ field: "address", error: address });
    next.push(...scheduleErrors(value.date, value.time));
    if (value.notes.length > 300) next.push({ field: "notes", error: "Keep notes to 300 characters." });
    return next;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = collectErrors(draft);
    setErrors(next);
    if (next.length === 0) navigate("/cart/review");
  }

  return (
    <div className="wrap page form-narrow">
      <p className="eyebrow">Step 1 of 2</p>
      <h1 className="page-title">Make it yours</h1>
      <p className="lead">Fields are required unless marked optional.</p>
      {isTodaySunday() && (
        <p className="sunday-notice" style={{ marginTop: 16 }}>
          Ordering on a Sunday? We're closed on Sundays and reopen on Monday at 12:00 AM (WAT).
        </p>
      )}
      <form className="stack" style={{ marginTop: 20 }} onSubmit={onSubmit} noValidate>
        <ErrorSummary errors={errors} />
        <label htmlFor="name">
          Your name
          <input
            id="name"
            value={draft.name}
            autoComplete="name"
            aria-invalid={Boolean(errorMap.name)}
            aria-describedby={errorMap.name ? "name-error" : undefined}
            onChange={(event) => update("name", event.target.value)}
            onBlur={() => validateField("name")}
          />
          {errorMap.name && (
            <span className="field-error" id="name-error">
              {errorMap.name}
            </span>
          )}
        </label>
        <label htmlFor="phone">
          Phone number
          <input
            id="phone"
            type="tel"
            value={draft.phone}
            autoComplete="tel"
            aria-invalid={Boolean(errorMap.phone)}
            aria-describedby={errorMap.phone ? "phone-hint phone-error" : "phone-hint"}
            onChange={(event) => update("phone", event.target.value)}
            onBlur={() => validateField("phone")}
          />
          <span className="hint" id="phone-hint">
            Cameroon numbers use +237. You can also enter another country code.
          </span>
          {errorMap.phone && (
            <span className="field-error" id="phone-error">
              {errorMap.phone}
            </span>
          )}
        </label>
        <label htmlFor="occasion">
          Occasion (optional)
          <select
            id="occasion"
            value={draft.occasion}
            onChange={(event) => update("occasion", event.target.value)}
          >
            <option value="">No occasion selected</option>
            {occasions.map((item) => (
              <option key={item.id} value={item.label}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <fieldset id="fulfilment">
          <legend>How would you like to receive your order?</legend>
          <div className="choice-grid">
            <button
              type="button"
              className={`choice-btn ${draft.fulfilment === "pickup" ? "is-selected" : ""}`}
              aria-pressed={draft.fulfilment === "pickup"}
              onClick={() => update("fulfilment", "pickup")}
            >
              {draft.fulfilment === "pickup" ? "✓ " : ""}Pickup
            </button>
            <button
              type="button"
              className={`choice-btn ${draft.fulfilment === "delivery" ? "is-selected" : ""}`}
              aria-pressed={draft.fulfilment === "delivery"}
              onClick={() => update("fulfilment", "delivery")}
            >
              {draft.fulfilment === "delivery" ? "✓ " : ""}Delivery
            </button>
          </div>
          {errorMap.fulfilment && <p className="field-error">{errorMap.fulfilment}</p>}
        </fieldset>
        {draft.fulfilment === "delivery" ? (
          <label htmlFor="address">
            Delivery address and landmark
            <textarea
              id="address"
              value={draft.address}
              aria-invalid={Boolean(errorMap.address)}
              aria-describedby={errorMap.address ? "address-error" : undefined}
              onChange={(event) => update("address", event.target.value)}
              onBlur={() => validateField("address")}
            />
            {errorMap.address && (
              <span className="field-error" id="address-error">
                {errorMap.address}
              </span>
            )}
          </label>
        ) : draft.fulfilment === "pickup" ? (
          <p className="notice">{bakery.delivery.pickupNote}</p>
        ) : null}
        <DateField
          id="date"
          label="Date"
          value={draft.date}
          hint="Monday–Saturday. We're closed on Sundays."
          error={errorMap.date}
          onChange={(value) => update("date", value)}
          onBlur={() => validateField("date")}
        />
        <label htmlFor="time">
          Time
          <input
            id="time"
            type="time"
            value={draft.time}
            aria-invalid={Boolean(errorMap.time)}
            aria-describedby={errorMap.time ? "time-hint time-error" : "time-hint"}
            onChange={(event) => update("time", event.target.value)}
            onBlur={() => validateField("time")}
          />
          <span className="hint" id="time-hint">
            Cameroon time (UTC+1).
          </span>
          {errorMap.time && (
            <span className="field-error" id="time-error">
              {errorMap.time}
            </span>
          )}
        </label>
        <label htmlFor="notes">
          Order notes (optional)
          <textarea
            id="notes"
            value={draft.notes}
            maxLength={300}
            onChange={(event) => update("notes", event.target.value)}
          />
          <span className="hint">Include any allergy questions. Up to 300 characters.</span>
        </label>
        <button type="submit" className="btn btn-primary btn-block">
          Review order
        </button>
        <p className="center-link">
          <Link className="text-link" to="/cart">
            Back to cart
          </Link>
        </p>
      </form>
    </div>
  );
}
