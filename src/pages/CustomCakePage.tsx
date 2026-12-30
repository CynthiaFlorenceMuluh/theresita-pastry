import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { DateField } from "../components/DateField";
import { ErrorSummary } from "../components/ErrorSummary";
import { MessagePreview } from "../components/MessagePreview";
import { ProductImage } from "../components/ProductImage";
import { bakery } from "../config/bakery";
import { buildCustomCakeMessage, whatsappUrl } from "../lib/messages";
import { emptyCustomDraft, readCustomDraft, writeCustomDraft, type CustomDraft } from "../lib/orderDraft";
import { sitePageTitle, usePageTitle } from "../lib/page";
import { isTodaySunday, noticeDaysFor } from "../lib/schedule";
import { writeStorage } from "../lib/storage";
import {
  addressError,
  fulfilmentError,
  nameError,
  phoneError,
  scheduleErrors,
  type FieldError,
} from "../lib/validate";

export function CustomCakePage() {
  usePageTitle(sitePageTitle("Custom cakes"));
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [draft, setDraft] = useState<CustomDraft>(() => {
    const stored = readCustomDraft();
    const occasion = params.get("occasion");
    if (occasion && !stored.occasion) stored.occasion = occasion;
    return stored.occasion || stored.name ? stored : { ...emptyCustomDraft(), occasion: occasion ?? "" };
  });
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [preview, setPreview] = useState("");
  const errorMap = useMemo(() => Object.fromEntries(errors.map((item) => [item.field, item.error])), [errors]);

  useEffect(() => {
    writeCustomDraft(draft);
    setPreview("");
  }, [draft]);

  function update<K extends keyof CustomDraft>(key: K, value: CustomDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function collectErrors(value: CustomDraft): FieldError[] {
    const next: FieldError[] = [];
    if (!value.occasion.trim()) next.push({ field: "occasion", error: "Choose an occasion." });
    if (!value.flavour) next.push({ field: "flavour", error: "Choose a flavour, or ask us to help." });
    if (!value.size.trim()) next.push({ field: "size", error: "Enter a cake size or the number of servings." });
    if (!value.decoration) next.push({ field: "decoration", error: "Choose a decoration, or ask us to help." });
    const fulfilment = fulfilmentError(value.fulfilment);
    const address = addressError(value.fulfilment, value.address);
    const name = nameError(value.name);
    const phone = phoneError(value.phone);
    if (fulfilment) next.push({ field: "fulfilment", error: fulfilment });
    if (address) next.push({ field: "address", error: address });
    if (name) next.push({ field: "name", error: name });
    if (phone) next.push({ field: "phone", error: phone });
    next.push(...scheduleErrors(value.date, value.time, noticeDaysFor("custom", value.occasion)));
    if (value.notes.length > 500) next.push({ field: "notes", error: "Keep notes to 500 characters." });
    return next;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = collectErrors(draft);
    setErrors(next);
    if (next.length > 0) return;
    if (draft.fulfilment !== "pickup" && draft.fulfilment !== "delivery") return;
    setPreview(
      buildCustomCakeMessage({
        ...draft,
        fulfilment: draft.fulfilment,
      }),
    );
    window.setTimeout(() => document.getElementById("custom-preview")?.scrollIntoView({ behavior: "smooth" }), 0);
  }

  const href = preview ? whatsappUrl(preview) : "";

  return (
    <div className="wrap page form-narrow">
      <div className="custom-banner on-dark">
        <div>
          <p className="eyebrow">Designed around you</p>
          <h1 className="page-title">Tell us about your cake</h1>
        </div>
        <ProductImage
          src="/images/creations/butterfly-ombre.jpg"
          alt="Pink and purple ombre cake with a gold butterfly"
          width={176}
          height={176}
          eager
          sizes="88px"
        />
      </div>
      <p className="lead">Request a quote on WhatsApp. No online payment. Fields are required unless marked optional.</p>
      {isTodaySunday() && (
        <p className="sunday-notice" style={{ marginTop: 16 }}>
          Ordering on a Sunday? We're closed on Sundays and reopen on Monday at 12:00 AM (WAT).
        </p>
      )}
      {bakery.notice.customCakeDays != null && (
        <p className="notice" style={{ marginTop: 12 }}>
          Custom cakes need at least {bakery.notice.customCakeDays} days' notice.
        </p>
      )}

      <form className="stack" style={{ marginTop: 20 }} onSubmit={onSubmit} noValidate>
        <ErrorSummary errors={errors} />
        <label htmlFor="occasion">
          Occasion
          <select
            id="occasion"
            value={draft.occasion}
            aria-invalid={Boolean(errorMap.occasion)}
            onChange={(event) => update("occasion", event.target.value)}
          >
            <option value="">Choose an occasion</option>
            <option>Birthday</option>
            <option>Wedding</option>
            <option>Celebration</option>
            <option>Everyday treat</option>
          </select>
          {errorMap.occasion && <span className="field-error">{errorMap.occasion}</span>}
        </label>

        <fieldset id="flavour">
          <legend>Flavour</legend>
          <div className="chips">
            {bakery.customCake.flavours.map((item) => (
              <button
                key={item}
                type="button"
                className="chip"
                aria-pressed={draft.flavour === item}
                onClick={() => update("flavour", item)}
              >
                {draft.flavour === item ? "✓ " : ""}
                {item}
              </button>
            ))}
          </div>
          <p className="hint">Sample flavours; replace with the bakery's available flavours.</p>
          {errorMap.flavour && <p className="field-error">{errorMap.flavour}</p>}
        </fieldset>

        <label htmlFor="size">
          Size or number of servings
          <input
            id="size"
            value={draft.size}
            aria-invalid={Boolean(errorMap.size)}
            aria-describedby="size-hint"
            onChange={(event) => update("size", event.target.value)}
          />
          <span className="hint" id="size-hint">
            Tell us how many people you're serving if you're unsure of the size.
          </span>
          {errorMap.size && <span className="field-error">{errorMap.size}</span>}
        </label>

        <fieldset id="decoration">
          <legend>Decoration</legend>
          <div className="chips">
            {bakery.customCake.decorations.map((item) => (
              <button
                key={item}
                type="button"
                className="chip"
                aria-pressed={draft.decoration === item}
                onClick={() => update("decoration", item)}
              >
                {draft.decoration === item ? "✓ " : ""}
                {item}
              </button>
            ))}
          </div>
          {errorMap.decoration && <p className="field-error">{errorMap.decoration}</p>}
        </fieldset>

        <label htmlFor="colours">
          Colours and cake message (optional)
          <input id="colours" value={draft.colours} onChange={(event) => update("colours", event.target.value)} />
        </label>

        <label htmlFor="notes">
          Notes (optional)
          <textarea
            id="notes"
            value={draft.notes}
            maxLength={500}
            onChange={(event) => update("notes", event.target.value)}
          />
          <span className="hint">Add decoration details or allergy questions. Up to 500 characters.</span>
        </label>

        <DateField
          id="date"
          label="Needed-by date"
          value={draft.date}
          hint="Monday–Saturday. The bakery will confirm availability."
          error={errorMap.date}
          onChange={(value) => update("date", value)}
        />

        <label htmlFor="time">
          Needed-by time
          <input
            id="time"
            type="time"
            value={draft.time}
            aria-invalid={Boolean(errorMap.time)}
            aria-describedby="time-hint"
            onChange={(event) => update("time", event.target.value)}
          />
          <span className="hint" id="time-hint">
            Cameroon time (UTC+1).
          </span>
          {errorMap.time && <span className="field-error">{errorMap.time}</span>}
        </label>

        <fieldset id="fulfilment">
          <legend>Pickup or delivery</legend>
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
              onChange={(event) => update("address", event.target.value)}
            />
            {errorMap.address && <span className="field-error">{errorMap.address}</span>}
          </label>
        ) : draft.fulfilment === "pickup" ? (
          <p className="notice">{bakery.delivery.pickupNote}</p>
        ) : null}

        <label htmlFor="name">
          Your name
          <input
            id="name"
            value={draft.name}
            autoComplete="name"
            aria-invalid={Boolean(errorMap.name)}
            onChange={(event) => update("name", event.target.value)}
          />
          {errorMap.name && <span className="field-error">{errorMap.name}</span>}
        </label>

        <label htmlFor="phone">
          Phone number
          <input
            id="phone"
            type="tel"
            value={draft.phone}
            autoComplete="tel"
            aria-invalid={Boolean(errorMap.phone)}
            onChange={(event) => update("phone", event.target.value)}
          />
          {errorMap.phone && <span className="field-error">{errorMap.phone}</span>}
        </label>

        <div className="photo-panel">
          <strong>Have a reference photo? (optional)</strong>
          <p className="small muted">After sending your request, attach the photo in the same WhatsApp chat.</p>
          <label style={{ marginTop: 12, fontWeight: 500 }}>
            <span>
              <input
                type="checkbox"
                checked={draft.referencePhoto}
                onChange={(event) => update("referencePhoto", event.target.checked)}
                style={{ width: 20, minHeight: 20, marginRight: 8 }}
              />
              I'll share a reference photo.
            </span>
          </label>
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          Review custom cake request
        </button>
      </form>

      {preview && (
        <section id="custom-preview" className="stack" style={{ marginTop: 28 }}>
          <h2>Review your request</h2>
          <MessagePreview message={preview} />
          <a
            className="btn btn-primary btn-block"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              const next = collectErrors(draft);
              if (next.length > 0) {
                setErrors(next);
                return;
              }
              writeStorage(
                "theresitas-handoff",
                JSON.stringify({ kind: "custom", message: preview, href, photo: draft.referencePhoto }),
              );
              window.setTimeout(() => navigate("/custom-cakes/handoff"), 0);
            }}
          >
            Request quote on WhatsApp
          </a>
          <p className="small muted">
            Press Send in WhatsApp. Your cake is booked only after you and the bakery agree on the
            design, price and date.
          </p>
        </section>
      )}

      <p className="center-link" style={{ marginTop: 20 }}>
        <Link className="text-link" to="/contact">
          Ask the bakery a question
        </Link>
      </p>
    </div>
  );
}
