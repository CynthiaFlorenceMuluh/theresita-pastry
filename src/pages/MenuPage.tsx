import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { IconSearch } from "../components/Icons";
import {
  bakery,
  categories,
  occasions,
  type CategoryId,
  type OccasionId,
  type Product,
} from "../config/bakery";
import { useCatalog } from "../lib/catalog";
import { foldText } from "../lib/format";
import { sitePageTitle, usePageTitle } from "../lib/page";
import { writeStorage } from "../lib/storage";

type Props = {
  onAdd: (product: Product) => void;
};

type SortId = "featured" | "price-asc" | "price-desc" | "name";

export function MenuPage({ onAdd }: Props) {
  usePageTitle(sitePageTitle("Our menu"));
  const [params, setParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const { products } = useCatalog();
  const category = (params.get("category") as CategoryId | "all" | null) ?? "all";
  const occasion = (params.get("occasion") as OccasionId | null) ?? "";
  const query = params.get("q") ?? "";
  const sort = (params.get("sort") as SortId | null) ?? "featured";

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 180);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (occasion) writeStorage("theresitas-occasion", occasion);
  }, [occasion]);

  function update(next: Record<string, string>) {
    const merged = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (!value || value === "all" || (key === "sort" && value === "featured")) merged.delete(key);
      else merged.set(key, value);
    }
    setParams(merged, { replace: true });
  }

  const visible = useMemo(() => {
    const needle = foldText(query.trim());
    const filtered = products.filter((product) => {
      if (category !== "all" && product.category !== category) return false;
      if (occasion && !product.occasions.includes(occasion)) return false;
      if (!needle) return true;
      return foldText(`${product.name} ${product.description} ${product.shortDescription}`).includes(needle);
    });
    return filtered.sort((a, b) => {
      if (sort === "price-asc") return a.priceXaf - b.priceXaf;
      if (sort === "price-desc") return b.priceXaf - a.priceXaf;
      if (sort === "name") return a.name.localeCompare(b.name);
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [category, occasion, products, query, sort]);

  const search = params.toString() ? `?${params.toString()}` : "";
  const wedding = occasion === "weddings";

  return (
    <div className="wrap page">
      <div className="menu-toolbar">
        <div>
          <p className="eyebrow">Freshly baked favourites</p>
          <h1 className="page-title">Our menu</h1>
          <p className="lead">
            Choose something lovely for yourself or to share.
            {bakery.pricesArePlaceholder ? " All prices are samples." : ""}
          </p>
        </div>
        <label className="search-field menu-search-desktop">
          <span>Search the menu</span>
          <IconSearch className="icon" />
          <input
            value={query}
            onChange={(event) => update({ q: event.target.value })}
            placeholder="Search cakes, bread, treats…"
          />
        </label>
      </div>

      {wedding && (
        <div className="custom-cta on-dark" style={{ marginTop: 20 }}>
          <p className="eyebrow">Weddings</p>
          <h2>Planning a wedding cake?</h2>
          <p>Request a custom cake and the bakery will reply with a quote.</p>
          <Link className="btn btn-blush btn-block" to="/custom-cakes?occasion=Wedding">
            Request a custom cake
          </Link>
        </div>
      )}

      <div className="menu-layout" style={{ marginTop: 20 }}>
        <aside className="desktop-filters" aria-label="Menu filters">
          <h2>Categories</h2>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip ${category === item.id ? "is-selected" : ""}`}
              aria-pressed={category === item.id}
              onClick={() => update({ category: item.id })}
            >
              {item.id === "all" ? "All treats" : item.label}
              {category === item.id ? " ✓" : ""}
            </button>
          ))}
          <label>
            Occasion
            <select value={occasion} onChange={(event) => update({ occasion: event.target.value })}>
              <option value="">All occasions</option>
              {occasions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
        </aside>

        <div>
          <div className="mobile-filters stack">
            <label className="search-field">
              <span>Search the menu</span>
              <IconSearch className="icon" />
              <input
                value={query}
                onChange={(event) => update({ q: event.target.value })}
                placeholder="Search cakes, bread, treats…"
              />
            </label>
            <div className="chips" role="group" aria-label="Categories">
              {categories.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip"
                  aria-pressed={category === item.id}
                  onClick={() => update({ category: item.id })}
                >
                  {category === item.id ? "✓ " : ""}
                  {item.label}
                </button>
              ))}
            </div>
            <div className="filter-row">
              <label>
                Occasion
                <select value={occasion} onChange={(event) => update({ occasion: event.target.value })}>
                  <option value="">All occasions</option>
                  {occasions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Sort by
                <select value={sort} onChange={(event) => update({ sort: event.target.value })}>
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </label>
            </div>
          </div>

          <div className="section-head-row" style={{ marginTop: 16 }}>
            <p aria-live="polite">
              {visible.length} {visible.length === 1 ? "product" : "products"}
              {bakery.pricesArePlaceholder ? " · All prices are samples" : ""}
            </p>
            <label className="desktop-sort">
              Sort by
              <select value={sort} onChange={(event) => update({ sort: event.target.value })}>
                <option value="featured">Featured</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </label>
          </div>

          {failed ? (
            <div className="empty-state">
              <h2>We couldn't load the menu</h2>
              <p>Check your connection and try again. Your cart is still saved.</p>
              <button type="button" className="btn btn-primary" onClick={() => setFailed(false)}>
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="product-grid" aria-live="polite">
              <p className="sr-only">Loading the menu…</p>
              <div className="product-card">
                <div className="skeleton" style={{ height: 140 }} />
                <div className="skeleton" style={{ height: 18 }} />
                <div className="skeleton" style={{ height: 48 }} />
              </div>
              <div className="product-card">
                <div className="skeleton" style={{ height: 140 }} />
                <div className="skeleton" style={{ height: 18 }} />
                <div className="skeleton" style={{ height: 48 }} />
              </div>
            </div>
          ) : visible.length === 0 ? (
            <div className="empty-state">
              <h2>No treats match your search</h2>
              <p>Try another name or clear your filters to see the whole menu.</p>
              {occasion && (
                <Link className="btn btn-secondary" to={`/custom-cakes?occasion=${occasion}`}>
                  Request a custom order
                </Link>
              )}
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setParams(new URLSearchParams(), { replace: true })}
              >
                Clear search and filters
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {visible.map((product) => (
                <ProductCard key={product.id} product={product} menuSearch={search} onAdd={onAdd} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
