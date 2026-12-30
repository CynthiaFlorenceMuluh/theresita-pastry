import { Link } from "react-router-dom";
import { ProductImage } from "../components/ProductImage";
import { QuantityStepper } from "../components/QuantityStepper";
import { bakery } from "../config/bakery";
import { getProduct } from "../lib/catalogStore";
import { cartLineTotal, useCart } from "../lib/cart";
import { formatPrice, samplePriceNote } from "../lib/format";
import { lineDisplayOptions } from "../lib/messages";
import { sitePageTitle, usePageTitle } from "../lib/page";

type Props = {
  onRemoved: (message: string, undo: () => void) => void;
};

export function CartPage({ onRemoved }: Props) {
  usePageTitle(sitePageTitle("Your cart"));
  const { items, count, total, issues, setQuantity, remove, restore } = useCart();
  const sample = samplePriceNote();

  if (items.length === 0) {
    return (
      <div className="wrap page empty-state">
        <h1 className="page-title">Your cart is waiting for a treat</h1>
        <p>Add something for a celebration or a little everyday sweetness.</p>
        <Link className="btn btn-primary" to="/menu">
          Explore the menu
        </Link>
        <Link className="btn btn-secondary" to="/custom-cakes">
          Request a custom cake
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap page checkout-layout">
      <div className="stack">
        <h1 className="page-title">Your sweet selection</h1>
        <p className="muted">
          {count} {count === 1 ? "item" : "items"} · No account needed
        </p>
        {issues.map((issue) => (
          <p key={issue} className="notice">
            {issue}
          </p>
        ))}
        {items.map((line) => {
          const product = getProduct(line.productId);
          if (!product) return null;
          const unit = cartLineTotal(line) / line.quantity;
          return (
            <article key={line.key} className="cart-item">
              <div className="cart-top">
                <ProductImage src={product.image} alt={product.alt} width={176} height={176} />
                <div>
                  <h2>{product.name}</h2>
                  <p className="small muted">{lineDisplayOptions(line, product)}</p>
                  <p className="price">
                    {formatPrice(unit)}
                    {sample && <span className="sample-tag">{sample}</span>}
                  </p>
                </div>
              </div>
              <div className="cart-actions">
                <QuantityStepper
                  value={line.quantity}
                  label={product.name}
                  onChange={(value) => setQuantity(line.key, value)}
                />
                <button
                  type="button"
                  className="btn btn-danger"
                  aria-label={`Remove ${product.name}`}
                  onClick={() => {
                    const removed = remove(line.key);
                    if (removed) {
                      onRemoved(`${product.name} removed`, () => restore(removed));
                    }
                  }}
                >
                  Remove
                </button>
              </div>
              <div className="line-total-row">
                <span>
                  {line.quantity} × {formatPrice(unit)}
                </span>
                <strong>{formatPrice(cartLineTotal(line))}</strong>
              </div>
            </article>
          );
        })}
        <p className="center-link">
          <Link className="text-link" to="/menu">
            Continue shopping
          </Link>
        </p>
      </div>

      <aside className="summary-card checkout-summary">
        <h2>Summary</h2>
        <div className="totals" style={{ marginTop: 12 }}>
          <div>
            <span>{bakery.pricesArePlaceholder ? "Subtotal · sample prices" : "Subtotal"}</span>
            <strong>{formatPrice(total)}</strong>
          </div>
        </div>
        <p className="small muted" style={{ margin: "12px 0" }}>
          Choose pickup or delivery next. The bakery confirms any delivery fee before accepting your
          order.
        </p>
        <Link className="btn btn-primary btn-block" to="/cart/details">
          Continue to order details
        </Link>
        <p className="caption muted center-link">No online payment</p>
      </aside>
    </div>
  );
}
