import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { bakery } from "../config/bakery";
import { useCart } from "../lib/cart";
import { IconBack, IconBag, IconClose, IconMenu } from "./Icons";

const links = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/occasions", label: "Occasions" },
  { to: "/custom-cakes", label: "Custom cakes" },
  { to: "/contact", label: "Contact" },
];

function innerTitle(pathname: string): string | null {
  if (pathname === "/" || pathname === "/menu") return null;
  if (pathname.startsWith("/menu/")) return "Back to menu";
  if (pathname === "/cart") return "Your cart";
  if (pathname === "/cart/details") return "Order details";
  if (pathname === "/cart/review") return "Review your order";
  if (pathname === "/cart/handoff") return "WhatsApp";
  if (pathname === "/custom-cakes" || pathname === "/custom-cakes/handoff") return "Custom cakes";
  if (pathname === "/contact") return "Contact";
  if (pathname === "/occasions") return "Occasions";
  if (pathname === "/privacy") return "Privacy";
  return bakery.shortName;
}

function Brand() {
  return (
    <Link to="/" className="brand">
      <span className="brand-badge">
        <img src="/logo-chef-t.webp" alt="" width="46" height="46" />
      </span>
      <span className="brand-name">
        <span className="brand-name-full">
          Chef T Cakes <em>and Pastry</em>
        </span>
        <span className="brand-name-short">
          Chef T Cakes <em>& Pastry</em>
        </span>
      </span>
    </Link>
  );
}

export function Header() {
  const { count } = useCart();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const title = innerTitle(pathname);
  const hideCart = pathname.startsWith("/cart");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const focusable = panel?.querySelectorAll<HTMLElement>("a, button");
    focusable?.[0]?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
      if (event.key !== "Tab" || !focusable || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function goBack() {
    if (pathname.startsWith("/menu/")) {
      navigate(`/menu${search}`);
      return;
    }
    if (pathname === "/cart/details") navigate("/cart");
    else if (pathname === "/cart/review") navigate("/cart/details");
    else if (pathname === "/cart/handoff") navigate("/cart");
    else if (pathname === "/custom-cakes/handoff") navigate("/custom-cakes");
    else navigate(-1);
  }

  return (
    <>
      {pathname === "/" && <p className="announce">Molyko, Buea · Open 24 hours, Mon–Sat</p>}
      <header className="site-header">
        <div className={`wrap header-inner ${title ? "inner-page" : ""}`}>
          <div className="header-start">
            {title ? (
              <button type="button" className="icon-btn back-btn" aria-label="Go back" onClick={goBack}>
                <IconBack className="icon" />
              </button>
            ) : (
              <button
                ref={buttonRef}
                type="button"
                className="icon-btn menu-toggle"
                aria-expanded={open}
                aria-controls={menuId}
                aria-label="Open menu"
                onClick={() => setOpen(true)}
              >
                <IconMenu className="icon" />
              </button>
            )}
            <div className="desktop-brand">
              <Brand />
            </div>
          </div>

          <div className="header-center">
            {title ? (
              <p className="inner-title">{title}</p>
            ) : (
              <div className="mobile-brand">
                <Brand />
              </div>
            )}
            <nav className="desktop-nav" aria-label="Primary">
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} end={link.to === "/"}>
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="header-end">
            {hideCart ? (
              <span className="header-spacer" />
            ) : (
              <>
                <Link
                  to="/cart"
                  className="icon-btn cart-round"
                  aria-label={`Open cart, ${count} ${count === 1 ? "item" : "items"}`}
                >
                  <IconBag className="icon" />
                  {count > 0 && <span className="cart-count">{count}</span>}
                </Link>
                <Link to="/cart" className="btn btn-primary desktop-cart">
                  <IconBag className="icon" />
                  Cart ({count})
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {open && (
        <div className="menu-dialog" role="presentation" onClick={() => setOpen(false)}>
          <div
            className="menu-panel"
            id={menuId}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            ref={panelRef}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="icon-btn"
              aria-label="Close menu"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
            >
              <IconClose className="icon" />
            </button>
            <nav aria-label="Mobile">
              {links
                .filter((link) => link.to !== "/occasions")
                .map((link) => (
                  <NavLink key={link.to} to={link.to} end={link.to === "/"}>
                    {link.label}
                  </NavLink>
                ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
