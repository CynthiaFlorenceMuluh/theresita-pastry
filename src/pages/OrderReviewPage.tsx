import { useMemo } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { MessagePreview } from "../components/MessagePreview";
import { bakery } from "../config/bakery";
import { getProduct } from "../lib/catalogStore";
import { cartLineTotal, useCart } from "../lib/cart";
import { deliveryFeeCopy, formatPrice } from "../lib/format";
import { buildStandardOrderMessage, lineDisplayOptions, whatsappUrl } from "../lib/messages";
import { readOrderDraft } from "../lib/orderDraft";
import { sitePageTitle, usePageTitle } from "../lib/page";
import { formatScheduleLabel } from "../lib/schedule";
import { writeStorage } from "../lib/storage";
import {
  addressError,
  fulfilmentError,
  nameError,
  phoneError,
  scheduleErrors,
} from "../lib/validate";

export function OrderReviewPage() {
  usePageTitle(sitePageTitle("Review your order"));
  const { items, total } = useCart();
  const navigate = useNavigate();
  const draft = readOrderDraft();

  const invalid =
    items.length === 0 ||
    Boolean(nameError(draft.name)) ||
    Boolean(phoneError(draft.phone)) ||
    Boolean(fulfilmentError(draft.fulfilment)) ||
    Boolean(addressError(draft.fulfilment, draft.address)) ||
    scheduleErrors(draft.date, draft.time).length > 0;

  const message = useMemo(() => {
    if (invalid || (draft.fulfilment !== "pickup" && draft.fulfilment !== "delivery")) return "";
    return buildStandardOrderMessage({
      ...draft,
      fulfilment: draft.fulfilment,
      items,
    });
  }, [draft, invalid, items]);

  if (items.length === 0) return <Navigate to="/cart" replace />;
  if (invalid) return <Navigate to="/cart/details" replace />;

  const href = whatsappUrl(message);
  const estimated =
    draft.fulfilment === "delivery" && bakery.delivery.feeXaf != null
      ? total + bakery.delivery.feeXaf
      : total;

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      writeStorage("theresitas-copy-status", "Order message copied");
    } catch {
      const preview = document.querySelector(".preview-text");
      if (preview) {
        const range = document.createRange();
        range.selectNodeContents(preview);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      writeStorage("theresitas-copy-status", "Copy the selected message manually.");
    }
  }

  return (
    <div className="wrap page checkout-layout">
      <div className="stack">
        <p className="eyebrow">Step 2 of 2</p>
        <h1 className="page-title">Almost ready</h1>
        <p className="lead">Check your order before opening WhatsApp.</p>

        <section className="summary-card">
          <div className="section-head-row">
            <h2>Your items</h2>
            <Link className="text-link" to="/cart">
              Edit cart
            </Link>
          </div>
          <div className="totals">
            {items.map((line) => {
              const product = getProduct(line.productId);
              if (!product) return null;
              return (
                <div key={line.key}>
                  <span>
                    {product.name} ({lineDisplayOptions(line, product)}) × {line.quantity}
                  </span>
                  <strong>{formatPrice(cartLineTotal(line))}</strong>
                </div>
              );
            })}
            <div>
              <span>{bakery.pricesArePlaceholder ? "Subtotal · sample prices" : "Subtotal"}</span>
              <strong>{formatPrice(total)}</strong>
            </div>
            {draft.fulfilment === "delivery" && (
              <div>
                <span>Delivery fee</span>
                <strong>{deliveryFeeCopy()}</strong>
              </div>
            )}
            <div>
              <span>{draft.fulfilment === "delivery" ? "Estimated total" : "Total"}</span>
              <strong>
                {formatPrice(estimated)}
                {draft.fulfilment === "delivery" && bakery.delivery.feeXaf == null
                  ? " plus delivery fee"
                  : ""}
              </strong>
            </div>
          </div>
        </section>

        <section className="summary-card">
          <div className="section-head-row">
            <h2>{draft.fulfilment === "delivery" ? "Delivery details" : "Pickup details"}</h2>
            <Link className="text-link" to="/cart/details">
              Edit
            </Link>
          </div>
          <p>
            {draft.name} · {draft.phone}
          </p>
          {draft.fulfilment === "delivery" ? <p>{draft.address}</p> : <p>{bakery.delivery.pickupNote}</p>}
          <p>{formatScheduleLabel(draft.date, draft.time)}</p>
        </section>
      </div>

      <section className="stack checkout-summary">
        <h2>Your WhatsApp message</h2>
        <MessagePreview message={message} />
        <a
          className="btn btn-primary btn-block"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            writeStorage("theresitas-handoff", JSON.stringify({ kind: "order", message, href }));
            window.setTimeout(() => navigate("/cart/handoff"), 0);
          }}
        >
          Open WhatsApp
        </a>
        <button type="button" className="btn btn-secondary btn-block" onClick={() => void copyMessage()}>
          Copy order message
        </button>
        <p className="small muted">
          WhatsApp will open with this message ready. Press Send to share it with the bakery. Your
          order is confirmed only when the bakery replies.
        </p>
      </section>
    </div>
  );
}
