import { useState, type FormEvent } from "react";
import { bakery, socialHref } from "../config/bakery";
import { IconMail, IconPhone, IconWhatsApp } from "../components/Icons";
import { buildQuestionMessage, mailtoUrl, whatsappUrl } from "../lib/messages";
import { sitePageTitle, usePageTitle } from "../lib/page";
import { nameError, type FieldError } from "../lib/validate";
import { ErrorSummary } from "../components/ErrorSummary";

export function ContactPage() {
  usePageTitle(sitePageTitle("Contact"));
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [prepared, setPrepared] = useState<{ whatsapp: string; email: string } | null>(null);

  function validate(): FieldError[] {
    const next: FieldError[] = [];
    const nameIssue = nameError(name);
    if (nameIssue) next.push({ field: "question-name", error: nameIssue });
    if (message.trim().length < 4) next.push({ field: "question-message", error: "Enter your message." });
    return next;
  }

  function prepare(event: FormEvent) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (next.length > 0) return;
    const text = buildQuestionMessage(name, message);
    setPrepared({
      whatsapp: whatsappUrl(text),
      email: mailtoUrl(`Question for ${bakery.name}`, text),
    });
  }

  return (
    <div className="wrap page form-narrow">
      <p className="eyebrow">We're happy to help</p>
      <h1 className="page-title">Let's talk about something sweet</h1>
      <p className="lead">Questions about an order, a wedding or your next treat? Get in touch.</p>

      <div className="stack" style={{ marginTop: 20 }}>
        <a className="contact-row primary on-dark" href={`https://wa.me/${bakery.whatsappDigits}`}>
          <IconWhatsApp className="icon" />
          <span>
            <strong>Message us on WhatsApp</strong>
            <span style={{ display: "block" }}>{bakery.phoneDisplay}</span>
          </span>
          <span aria-hidden="true">→</span>
        </a>
        <a className="contact-row" href={`tel:${bakery.phoneTel}`}>
          <IconPhone className="icon" />
          <span>
            <strong>Call the bakery</strong>
            <span style={{ display: "block" }}>{bakery.phoneDisplay}</span>
          </span>
          <span aria-hidden="true">→</span>
        </a>
        <a className="contact-row" href={`tel:${bakery.phones[1].tel}`}>
          <IconPhone className="icon" />
          <span>
            <strong>Call our second number</strong>
            <span style={{ display: "block" }}>{bakery.phones[1].display}</span>
          </span>
          <span aria-hidden="true">→</span>
        </a>
        <a className="contact-row" href={`mailto:${bakery.email}`}>
          <IconMail className="icon" />
          <span>
            <strong>Send an email</strong>
            <span style={{ display: "block" }}>{bakery.email}</span>
          </span>
          <span aria-hidden="true">→</span>
        </a>
      </div>

      <a className="map-preview" href={bakery.mapsUrl} style={{ marginTop: 24 }}>
        <span className="map-pin" aria-hidden="true">
          ⌂
        </span>
        <span className="caption" style={{ position: "absolute", left: 12, bottom: 12 }}>
          Open map · {bakery.addressLine}, Buea
        </span>
      </a>

      <h2 className="section-title" style={{ marginTop: 24 }}>
        Visit the bakery
      </h2>
      <p>{bakery.addressFull}</p>
      <a className="btn btn-secondary btn-block" href={bakery.mapsUrl} style={{ marginTop: 12 }}>
        Get directions
      </a>

      <section className="info-card" style={{ marginTop: 20 }}>
        <h2>Opening hours</h2>
        <ul className="hours-list">
          {bakery.hours.map((row) => (
            <li key={row.days}>
              <span>{row.days}</span>
              <strong>{row.time}</strong>
            </li>
          ))}
        </ul>
      </section>

      <h2 className="section-title" style={{ marginTop: 28 }}>
        Follow {bakery.name}
      </h2>
      <div className="social-row" style={{ marginTop: 12 }}>
        {bakery.social.map((link) => (
          <a key={link.id} href={socialHref(link)} rel="noreferrer">
            {link.label}
          </a>
        ))}
      </div>

      <form className="stack" style={{ marginTop: 32 }} onSubmit={prepare} noValidate>
        <h2 className="section-title">Send us a question</h2>
        <ErrorSummary errors={errors} />
        <label htmlFor="question-name">
          Your name
          <input id="question-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
        </label>
        <label htmlFor="question-message">
          Your message
          <textarea
            id="question-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </label>
        <button type="submit" className="btn btn-primary btn-block">
          Prepare WhatsApp message
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-block"
          onClick={() => {
            const next = validate();
            setErrors(next);
            if (next.length > 0) return;
            const text = buildQuestionMessage(name, message);
            setPrepared({
              whatsapp: whatsappUrl(text),
              email: mailtoUrl(`Question for ${bakery.name}`, text),
            });
          }}
        >
          Prepare email
        </button>
        {prepared && (
          <div className="stack">
            <a className="btn btn-primary btn-block" href={prepared.whatsapp} target="_blank" rel="noopener noreferrer">
              Open WhatsApp
            </a>
            <a className="btn btn-secondary btn-block" href={prepared.email}>
              Open email
            </a>
          </div>
        )}
      </form>
    </div>
  );
}
