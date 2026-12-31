import { Link } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { ProductImage } from "../components/ProductImage";
import { bakery, categories, occasions, socialHref } from "../config/bakery";
import { useCatalog } from "../lib/catalog";
import { sitePageTitle, usePageTitle } from "../lib/page";
import type { Product } from "../config/bakery";

type Props = {
  onAdd: (product: Product) => void;
};

export function HomePage({ onAdd }: Props) {
  usePageTitle(sitePageTitle());
  const { products, gallery, ready } = useCatalog();
  const featured = products.filter((product) => product.featured).slice(0, 4);
  const instagram = bakery.social.find((link) => link.id === "instagram");

  return (
    <div className="wrap page">
      <section className="hero-panel on-dark">
        <div className="hero-text">
          <img
            className="hero-logo"
            src="/logo-chef-t.webp"
            alt=""
            width={296}
            height={185}
          />
          <p className="eyebrow">Freshly baked, in Buea</p>
          <h1>
            A little sweetness
            <em>for every moment.</em>
          </h1>
          <p className="hero-copy">
            Cakes for your celebrations and freshly baked treats for everyday moments.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary btn-block" to="/menu">
              Explore the menu
            </Link>
            <Link className="btn btn-text btn-block" to="/custom-cakes">
              Design a custom cake
            </Link>
          </div>
          <p className="small muted hero-hours">Open 24 hours Monday–Saturday · Closed Sunday</p>
        </div>
        <div className="arch-frame">
          <ProductImage
            className="arch-photo"
            src="/images/creations/pink-drip-butterfly.jpg"
            alt="Pink drip cake with chocolate drip, butterflies and a cupcake topper"
            width={800}
            height={1000}
            eager
            sizes="(max-width: 1023px) 70vw, 420px"
          />
          <span className="baked-badge">Baked to delight</span>
        </div>
      </section>

      <section className="home-section">
        <h2 className="section-title">Explore the bakery</h2>
        <div className="category-grid" style={{ marginTop: 16 }}>
          {categories
            .filter((category) => category.id !== "all")
            .map((category) => (
              <Link key={category.id} className="category-tile" to={`/menu?category=${category.id}`}>
                <ProductImage src={category.image} alt="" width={240} height={164} />
                <span>{category.label}</span>
              </Link>
            ))}
        </div>
      </section>

      <section className="home-section">
        <div className="section-head-row">
          <div>
            <p className="eyebrow">From our oven</p>
            <h2 className="section-title">Featured treats</h2>
          </div>
          <Link className="text-link" to="/menu">
            View all
          </Link>
        </div>
        <div className="product-grid featured-grid">
          {ready
            ? featured.map((product) => (
                <ProductCard key={product.id} product={product} onAdd={onAdd} />
              ))
            : (
              <p className="muted">Loading featured treats…</p>
            )}
        </div>
      </section>

      <section className="home-section" id="creations">
        <p className="eyebrow">From the bakery</p>
        <h2 className="section-title">Our creations</h2>
        <p className="lead">Cakes, cupcakes, loaf cakes and meat pies made by {bakery.name}.</p>
        <div className="gallery-grid">
          {gallery.map((item) => (
            <figure key={item.id} className="gallery-card">
              <ProductImage src={item.src} alt={item.alt} width={640} height={640} sizes="(max-width: 767px) 46vw, 280px" />
              <figcaption>{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="home-section" id="occasions">
        <p className="eyebrow">Every occasion</p>
        <h2 className="section-title">What's the occasion?</h2>
        <p className="lead">Choose a starting point and we'll tailor the menu to your plans.</p>
        <div className="occasion-grid" style={{ marginTop: 16 }}>
          {occasions.map((occasion) => (
            <Link key={occasion.id} className="occasion-card" to={`/menu?occasion=${occasion.id}`}>
              <ProductImage src={occasion.image} alt="" width={480} height={220} />
              <div>
                <h3>{occasion.label}</h3>
                <p>{occasion.blurb}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section split-2">
        <div className="custom-cta on-dark">
          <p className="eyebrow">Made just for you</p>
          <h2>
            Your idea.
            <em>Our finishing touch.</em>
          </h2>
          <p>Tell us the flavour, size and decoration you have in mind. We'll reply with a quote.</p>
          <Link className="btn btn-blush btn-block" to="/custom-cakes">
            Request a custom cake
          </Link>
        </div>
        <div className="visit-card">
          <p className="eyebrow">Come and say hello</p>
          <h2 className="section-title">Find us in Molyko</h2>
          <p>{bakery.addressFull}</p>
          <ul className="hours-list">
            {bakery.hours.map((row) => (
              <li key={row.days}>
                <span>{row.days}</span>
                <strong>{row.time}</strong>
              </li>
            ))}
          </ul>
          <a className="btn btn-secondary btn-block" href={bakery.mapsUrl}>
            Get directions
          </a>
        </div>
      </section>

      <section className="home-section split-2">
        <div className="story-block">
          <p className="eyebrow">Our bakery</p>
          <h2>A neighbourhood bakery for life's sweet moments</h2>
          <p className="lead">
            Welcome to {bakery.name} in Molyko, Buea. Whether you're marking a milestone or
            picking up something for the day, we'd love to make it a little sweeter.
          </p>
          {instagram && (
            <p style={{ marginTop: 16 }}>
              <a className="text-link" href={socialHref(instagram)}>
                See our creations on Instagram
              </a>
            </p>
          )}
        </div>
        <div className="steps-block">
          <h2>Simple ordering, no online payment</h2>
          <ol className="steps-list">
            <li>
              <span className="step-num">1</span>
              <div>
                <strong>Choose your treats</strong>
                <p className="muted">Browse the menu or describe a custom cake.</p>
              </div>
            </li>
            <li>
              <span className="step-num">2</span>
              <div>
                <strong>Send your order on WhatsApp</strong>
                <p className="muted">Review the prepared message and press Send.</p>
              </div>
            </li>
            <li>
              <span className="step-num">3</span>
              <div>
                <strong>We confirm with you</strong>
                <p className="muted">
                  The bakery confirms availability, final price and payment arrangements.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>
    </div>
  );
}
