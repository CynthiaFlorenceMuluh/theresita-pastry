import { useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ProductImage } from "../components/ProductImage";
import { QuantityStepper } from "../components/QuantityStepper";
import { bakery, categoryLabel, occasionLabel } from "../config/bakery";
import { useCatalog } from "../lib/catalog";
import { formatPrice, samplePriceNote } from "../lib/format";
import { unitPrice } from "../lib/messages";
import { sitePageTitle, usePageTitle } from "../lib/page";

type Props = {
  onAdd: (input: {
    productId: string;
    quantity: number;
    sizeId?: string;
    filling?: string;
    cakeMessage?: string;
  }) => void;
};

export function ProductPage({ onAdd }: Props) {
  const { productId = "" } = useParams();
  const [params] = useSearchParams();
  const { products } = useCatalog();
  const product = products.find((item) => item.id === productId);
  const [sizeId, setSizeId] = useState(product?.sizes?.[1]?.id ?? product?.sizes?.[0]?.id ?? "");
  const [filling, setFilling] = useState(product?.fillings?.[0] ?? "");
  const [cakeMessage, setCakeMessage] = useState("");
  const [quantity, setQuantity] = useState(1);

  usePageTitle(product ? sitePageTitle(product.name) : sitePageTitle("Product"));

  const price = useMemo(() => {
    if (!product) return 0;
    return unitPrice(product, sizeId || undefined);
  }, [product, sizeId]);

  if (!product) {
    return (
      <div className="wrap page empty-state">
        <h1 className="page-title">We couldn't find that treat</h1>
        <Link className="btn btn-primary" to={`/menu?${params.toString()}`}>
          Back to menu
        </Link>
      </div>
    );
  }

  const sample = samplePriceNote();
  const total = price * quantity;

  return (
    <div className="wrap page product-detail-layout">
      <div className="product-hero">
        <ProductImage src={product.image} alt={product.alt} width={900} height={700} eager />
        <p className="caption muted" style={{ marginTop: 8 }}>
          {product.photo === "bakery"
            ? `Photo of a creation from ${bakery.name}.`
            : "Sample photo until the bakery adds a picture of this item."}
        </p>
      </div>
      <div className="stack">
        <p className="eyebrow">
          {categoryLabel(product.category)}
          {product.occasions.length > 0 ? ` · ${product.occasions.map(occasionLabel).join(" · ")}` : ""}
        </p>
        <h1 className="page-title">{product.name}</h1>
        <p className="price">
          {formatPrice(price)}
          {sample && <span className="sample-tag">{sample}</span>}
        </p>
        <p>{product.description}</p>

        {product.sizes && (
          <fieldset>
            <legend>Choose a size{bakery.pricesArePlaceholder ? " · sample sizes" : ""}</legend>
            <div className="stack">
              {product.sizes.map((size) => (
                <label key={size.id} className={`size-card ${sizeId === size.id ? "is-selected" : ""}`}>
                  <input
                    type="radio"
                    name="size"
                    checked={sizeId === size.id}
                    onChange={() => setSizeId(size.id)}
                  />
                  <span>
                    <strong>{size.label}</strong>
                    <span className="hint" style={{ display: "block" }}>
                      {size.servings}
                    </span>
                  </span>
                  <span className="price">
                    {formatPrice(size.priceXaf)}
                    {sample && <span className="sample-tag">{sample}</span>}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {product.fillings && (
          <fieldset>
            <legend>Filling</legend>
            <div className="chips">
              {product.fillings.map((item) => (
                <label key={item} className={`chip ${filling === item ? "is-selected" : ""}`}>
                  <input
                    className="sr-only"
                    type="radio"
                    name="filling"
                    checked={filling === item}
                    onChange={() => setFilling(item)}
                  />
                  {filling === item ? "✓ " : ""}
                  {item}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {product.allowMessage && (
          <label>
            Message on the cake (optional)
            <input
              value={cakeMessage}
              maxLength={40}
              onChange={(event) => setCakeMessage(event.target.value)}
            />
            <span className="hint">Up to 40 characters.</span>
          </label>
        )}

        <div className="section-head-row">
          <strong>Quantity</strong>
          <QuantityStepper value={quantity} label={product.name} onChange={setQuantity} />
        </div>
        <p className="small muted">
          Have an allergy or dietary need? Contact the bakery before ordering to check ingredients.
        </p>
        <button
          type="button"
          className="btn btn-primary btn-block desktop-add"
          disabled={!product.available}
          onClick={() =>
            onAdd({
              productId: product.id,
              quantity,
              sizeId: sizeId || undefined,
              filling: filling || undefined,
              cakeMessage: cakeMessage.trim() || undefined,
            })
          }
        >
          {product.available ? `Add to cart · ${formatPrice(total)}` : "Currently unavailable"}
        </button>
      </div>

      <div className="sticky-add">
        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={!product.available}
          onClick={() =>
            onAdd({
              productId: product.id,
              quantity,
              sizeId: sizeId || undefined,
              filling: filling || undefined,
              cakeMessage: cakeMessage.trim() || undefined,
            })
          }
        >
          {product.available ? `Add to cart · ${formatPrice(total)}` : "Currently unavailable"}
        </button>
        <p className="caption muted center-link">
          {sample ? `${sample} · ` : ""}No online payment
        </p>
      </div>
    </div>
  );
}
