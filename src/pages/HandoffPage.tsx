import { Link } from "react-router-dom";
import { IconWhatsApp } from "../components/Icons";
import { bakery } from "../config/bakery";
import { useCart } from "../lib/cart";
import { whatsappUrl } from "../lib/messages";
import { sitePageTitle, usePageTitle } from "../lib/page";
import { isTodaySunday } from "../lib/schedule";
import { readJson } from "../lib/storage";

type Handoff = { kind: "order" | "custom"; message: string; href: string; photo?: boolean };

export function HandoffPage({ kind }: { kind: "order" | "custom" }) {
  usePageTitle(
    kind === "order"
      ? sitePageTitle("Finish sending your order")
      : sitePageTitle("Custom request ready"),
  );
  const { clear } = useCart();
  const saved = readJson<Handoff | null>("theresitas-handoff", null);
  const message = saved?.message ?? "";
  const href = saved?.href || (message ? whatsappUrl(message) : `https://wa.me/${bakery.whatsappDigits}`);

  if (kind === "custom") {
    return (
      <div className="wrap page handoff">
        <div className="handoff-icon">
          <IconWhatsApp className="icon" />
        </div>
        <h1 className="page-title">Your custom request is ready to send</h1>
        <p>
          Press Send in WhatsApp
          {saved?.photo ? ", then attach your reference photo in the same chat" : ""}. The bakery will
          reply with availability and a quote.
        </p>
        <p className="notice">Your request details are saved on this device.</p>
        {isTodaySunday() && (
          <p className="sunday-notice">
            Ordering on a Sunday? We're closed on Sundays and reopen on Monday at 12:00 AM (WAT).
          </p>
        )}
        <a className="btn btn-primary" href={href} target="_blank" rel="noopener noreferrer">
          Open WhatsApp again
        </a>
        <Link className="btn btn-secondary" to="/custom-cakes">
          Edit my request
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap page handoff">
      <div className="handoff-icon">
        <IconWhatsApp className="icon" />
      </div>
      <h1 className="page-title">Finish sending your order in WhatsApp</h1>
      <p>
        If you haven't pressed Send yet, do so in WhatsApp. This website can't tell whether your
        message was sent.
      </p>
      <ol className="steps-list" style={{ textAlign: "left", width: "100%" }}>
        <li>
          <span className="step-num">1</span>
          <div>
            <strong>Send your message</strong>
            <p className="muted">Check the prepared message and tap Send in WhatsApp.</p>
          </div>
        </li>
        <li>
          <span className="step-num">2</span>
          <div>
            <strong>Wait for the bakery's reply</strong>
            <p className="muted">
              We'll confirm availability, the final price, any delivery fee and how to pay.
            </p>
          </div>
        </li>
        <li>
          <span className="step-num">3</span>
          <div>
            <strong>Collect or receive your treats</strong>
            <p className="muted">Use the pickup or delivery time agreed with the bakery.</p>
          </div>
        </li>
      </ol>
      {isTodaySunday() && (
        <p className="sunday-notice">
          Ordering on a Sunday? We're closed on Sundays and reopen on Monday at 12:00 AM (WAT).
        </p>
      )}
      <div className="notice">
        <p>
          <strong>WhatsApp didn't open?</strong>
        </p>
        <p>Your order is still here. Copy the message, or call the bakery to place your order.</p>
      </div>
      <a className="btn btn-primary" href={href} target="_blank" rel="noopener noreferrer">
        Open WhatsApp again
      </a>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => {
          void navigator.clipboard.writeText(message).catch(() => undefined);
        }}
      >
        Copy order message
      </button>
      <a className="btn btn-secondary" href={`tel:${bakery.phones[1].tel}`}>
        Call {bakery.phones[1].display}
      </a>
      <a className="btn btn-text" href={`tel:${bakery.phoneTel}`}>
        Call {bakery.phoneDisplay}
      </a>
      <Link className="btn btn-text" to="/cart">
        Return to cart
      </Link>
      <p className="small muted">Your cart stays saved until you clear it.</p>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => {
          clear();
        }}
      >
        I've sent my order — clear cart
      </button>
    </div>
  );
}
