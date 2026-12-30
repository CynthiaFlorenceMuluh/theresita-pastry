import { Link, useLocation } from "react-router-dom";
import { bakery } from "../config/bakery";
import { useCart } from "../lib/cart";
import { formatPrice } from "../lib/format";
import { IconArrow, IconBag } from "./Icons";

const HIDDEN = [
  "/cart",
  "/cart/details",
  "/cart/review",
  "/cart/handoff",
  "/custom-cakes",
  "/custom-cakes/handoff",
  "/contact",
];

export function StickyCart() {
  const { count, total } = useCart();
  const { pathname } = useLocation();
  if (count === 0 || HIDDEN.includes(pathname) || pathname.startsWith("/menu/")) return null;

  return (
    <div className="sticky-cart">
      <Link to="/cart">
        <IconBag className="icon" />
        <span>
          <strong>
            View cart · {count} {count === 1 ? "item" : "items"}
          </strong>
          <small>
            {formatPrice(total)}
            {bakery.pricesArePlaceholder ? " · sample total" : ""}
          </small>
        </span>
        <span className="round-action" style={{ background: "var(--color-blush)", color: "var(--color-choco)" }}>
          <IconArrow className="icon" />
        </span>
      </Link>
    </div>
  );
}
