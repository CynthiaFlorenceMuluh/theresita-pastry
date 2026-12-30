import { Link } from "react-router-dom";
import { bakery, socialHref } from "../config/bakery";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer on-dark">
      <div className="wrap footer-grid">
        <div>
          <p className="footer-brand">
            <span className="brand-badge">
              <img src="/logo-chef-t.webp" alt="" width="56" height="56" />
            </span>
            <span className="brand-name">
              Chef T Cakes <em>and Pastry</em>
            </span>
          </p>
          <p>Freshly baked treats for celebrations and everyday moments in Buea.</p>
          <div className="social-row" style={{ marginTop: 16 }}>
            {bakery.social.map((link) => (
              <a key={link.id} href={socialHref(link)} rel="noreferrer">
                {link.label}
              </a>
            ))}
          </div>
        </div>
        <nav aria-label="Footer">
          <ul className="footer-links">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/menu">Menu</Link>
            </li>
            <li>
              <Link to="/custom-cakes">Custom cakes</Link>
            </li>
            <li>
              <Link to="/occasions">Occasions</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
            <li>
              <Link to="/cart">Cart</Link>
            </li>
          </ul>
        </nav>
        <div className="footer-meta">
          <p>{bakery.addressFull}</p>
          {bakery.phones.map((phone) => (
            <p key={phone.tel}>
              <a href={`tel:${phone.tel}`}>{phone.display}</a>
            </p>
          ))}
          <p>
            <a href={`mailto:${bakery.email}`}>{bakery.email}</a>
          </p>
          {bakery.hours.map((row) => (
            <p key={row.days}>
              {row.days}: {row.time}
            </p>
          ))}
        </div>
      </div>
      <div className="wrap footer-base">
        <p>
          © {year} {bakery.name}
        </p>
        <p>
          <Link to="/privacy">Privacy</Link>
          {" · "}
          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Back to top ↑
          </a>
        </p>
      </div>
    </footer>
  );
}
