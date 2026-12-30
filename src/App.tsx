import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { StickyCart } from "./components/StickyCart";
import type { Product } from "./config/bakery";
import { CartProvider, useCart } from "./lib/cart";
import { lineKey } from "./lib/messages";
import { CartPage } from "./pages/CartPage";
import { ContactPage } from "./pages/ContactPage";
import { CustomCakePage } from "./pages/CustomCakePage";
import { HandoffPage } from "./pages/HandoffPage";
import { HomePage } from "./pages/HomePage";
import { MenuPage } from "./pages/MenuPage";
import { OccasionsPage } from "./pages/OccasionsPage";
import { OrderDetailsPage } from "./pages/OrderDetailsPage";
import { OrderReviewPage } from "./pages/OrderReviewPage";
import { PrivacyPage } from "./pages/PrivacyPage";
import { ProductPage } from "./pages/ProductPage";
import { AdminPage } from "./pages/AdminPage";
import { CatalogProvider } from "./lib/catalog";

function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const reset = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    reset();
    const frame = requestAnimationFrame(reset);
    const timers = [0, 50, 150, 300].map((delay) => window.setTimeout(reset, delay));
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [pathname]);
  return null;
}

function AppShell() {
  const { add, remove, count } = useCart();
  const { pathname } = useLocation();
  const [toast, setToast] = useState<{ message: string; undo?: () => void } | null>(null);
  const toastTimer = useRef<number | null>(null);
  const paused = useRef(false);

  useEffect(() => {
    setToast(null);
  }, [pathname]);

  function showToast(message: string, undo?: () => void) {
    setToast({ message, undo });
    paused.current = false;
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => {
      if (!paused.current) setToast(null);
    }, 5000);
  }

  function addSimple(product: Product) {
    add({ productId: product.id, quantity: 1 });
    showToast("Added to your cart", () => {
      remove(lineKey(product.id));
    });
  }

  const stickyVisible =
    count > 0 &&
    !pathname.startsWith("/cart") &&
    !pathname.startsWith("/menu/") &&
    pathname !== "/custom-cakes" &&
    pathname !== "/custom-cakes/handoff" &&
    pathname !== "/contact";

  return (
    <div className={stickyVisible || pathname.startsWith("/menu/") ? "has-sticky" : undefined} id="top">
      <ScrollToTop />
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage onAdd={addSimple} />} />
          <Route path="/menu" element={<MenuPage onAdd={addSimple} />} />
          <Route
            path="/menu/:productId"
            element={
              <ProductPage
                onAdd={(input) => {
                  add(input);
                  showToast("Added to your cart", () => {
                    remove(lineKey(input.productId, input.sizeId, input.filling, input.cakeMessage));
                  });
                }}
              />
            }
          />
          <Route path="/occasions" element={<OccasionsPage />} />
          <Route
            path="/cart"
            element={<CartPage onRemoved={(message, undo) => showToast(message, undo)} />}
          />
          <Route path="/cart/details" element={<OrderDetailsPage />} />
          <Route path="/cart/review" element={<OrderReviewPage />} />
          <Route path="/cart/handoff" element={<HandoffPage kind="order" />} />
          <Route path="/custom-cakes" element={<CustomCakePage />} />
          <Route path="/custom-cakes/handoff" element={<HandoffPage kind="custom" />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/order" element={<Navigate to="/cart" replace />} />
          <Route path="/custom-cake" element={<Navigate to="/custom-cakes" replace />} />
          <Route path="/about" element={<Navigate to="/" replace />} />
          <Route path="/confirmation" element={<Navigate to="/cart" replace />} />
        </Routes>
      </main>
      <Footer />
      <StickyCart />
      {toast && (
        <div
          className="toast on-dark"
          role="status"
          aria-live="polite"
          onMouseEnter={() => {
            paused.current = true;
          }}
          onMouseLeave={() => {
            paused.current = false;
            toastTimer.current = window.setTimeout(() => setToast(null), 5000);
          }}
          onFocus={() => {
            paused.current = true;
          }}
        >
          <span>{toast.message}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <CatalogProvider>
        <CartProvider>
          <AppShell />
        </CartProvider>
      </CatalogProvider>
    </HashRouter>
  );
}
