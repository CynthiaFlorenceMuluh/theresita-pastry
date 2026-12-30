import { Link } from "react-router-dom";
import { ProductImage } from "../components/ProductImage";
import { occasions } from "../config/bakery";
import { sitePageTitle, usePageTitle } from "../lib/page";

export function OccasionsPage() {
  usePageTitle(sitePageTitle("Occasions"));

  return (
    <div className="wrap page">
      <p className="eyebrow">Every occasion</p>
      <h1 className="page-title">What's the occasion?</h1>
      <p className="lead">Choose a starting point and we'll tailor the menu to your plans.</p>
      <div className="occasion-grid" style={{ marginTop: 20 }}>
        {occasions.map((occasion) => (
          <Link key={occasion.id} className="occasion-card" to={`/menu?occasion=${occasion.id}`}>
            <ProductImage src={occasion.image} alt="" width={480} height={220} />
            <div>
              <h2>{occasion.label}</h2>
              <p>{occasion.blurb}</p>
            </div>
          </Link>
        ))}
      </div>
      <div className="custom-cta on-dark" style={{ marginTop: 28 }}>
        <p className="eyebrow">Weddings and custom cakes</p>
        <h2>
          Your idea.
          <em>Our finishing touch.</em>
        </h2>
        <p>Tell us the flavour, size and decoration you have in mind. We'll reply with a quote.</p>
        <Link className="btn btn-blush btn-block" to="/custom-cakes?occasion=Wedding">
          Request a custom cake
        </Link>
      </div>
    </div>
  );
}
