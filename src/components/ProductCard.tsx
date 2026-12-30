import { Link } from "react-router-dom";
import { categoryLabel, type Product } from "../config/bakery";
import { formatPrice, samplePriceNote } from "../lib/format";
import { IconArrow, IconPlus } from "./Icons";
import { ProductImage } from "./ProductImage";

type Props = {
  product: Product;
  menuSearch?: string;
  onAdd: (product: Product) => void;
};

export function ProductCard({ product, menuSearch = "", onAdd }: Props) {
  const detailTo = `/menu/${product.id}${menuSearch}`;
  const sample = samplePriceNote();

  return (
    <article className="product-card">
      <Link to={detailTo} aria-label={`View ${product.name}`}>
        <ProductImage src={product.image} alt={product.alt} width={640} height={520} />
      </Link>
      <p className="category">{categoryLabel(product.category)}</p>
      <h3>
        <Link to={detailTo}>{product.name}</Link>
      </h3>
      <p className="short">{product.shortDescription}</p>
      <div className="product-foot">
        <p className="price">
          {formatPrice(product.priceXaf)}
          {sample && <span className="sample-tag">{sample}</span>}
        </p>
        {!product.available ? (
          <button type="button" className="btn btn-secondary" disabled>
            Currently unavailable
          </button>
        ) : product.requiresOptions ? (
          <Link className="round-action round-action-options" to={detailTo} aria-label={`Choose options for ${product.name}`}>
            <IconArrow className="icon" />
          </Link>
        ) : (
          <button
            type="button"
            className="round-action"
            aria-label={`Add ${product.name} to cart`}
            onClick={() => onAdd(product)}
          >
            <IconPlus className="icon" />
          </button>
        )}
      </div>
    </article>
  );
}
