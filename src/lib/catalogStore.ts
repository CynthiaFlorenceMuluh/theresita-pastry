import { creations, products, type Product } from "../config/bakery";
import { staticGalleryId, staticProductsForPublic, type GalleryItem } from "./catalogMap";

export type CatalogSnapshot = {
  products: Product[];
  gallery: GalleryItem[];
  source: "static" | "firestore";
  revision: number;
};

export const staticGallery: GalleryItem[] = creations.map((item, index) => ({
  id: staticGalleryId(index),
  src: item.src,
  alt: item.alt,
  caption: item.caption,
  sortOrder: index,
  visible: true,
}));

let snapshot: CatalogSnapshot = {
  products: staticProductsForPublic(products),
  gallery: staticGallery,
  source: "static",
  revision: 0,
};

const listeners = new Set<() => void>();

export function getCatalogSnapshot(): CatalogSnapshot {
  return snapshot;
}

export function setCatalogSnapshot(next: Omit<CatalogSnapshot, "revision">): void {
  snapshot = { ...next, revision: snapshot.revision + 1 };
  listeners.forEach((listener) => listener());
}

export function subscribeCatalog(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getProduct(id: string): Product | undefined {
  return snapshot.products.find((product) => product.id === id);
}

export function getStaticCatalog(): Omit<CatalogSnapshot, "revision"> {
  return {
    products: staticProductsForPublic(products),
    gallery: staticGallery,
    source: "static",
  };
}
