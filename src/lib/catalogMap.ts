import type { CategoryId, OccasionId, Product, ProductSize } from "../config/bakery";

export type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  sortOrder: number;
  visible: boolean;
};

export const CATEGORY_IDS: CategoryId[] = [
  "cakes",
  "cupcakes",
  "savoury",
  "doughnuts",
  "cookies",
  "bread",
  "treats",
];

export const MAX_DOC_BYTES = 900 * 1024;
export const MAX_IMAGE_CHARS = 400_000;

export function estimateDocBytes(data: unknown): number {
  return new TextEncoder().encode(JSON.stringify(data)).length;
}

export function assertDocSize(data: unknown): void {
  const bytes = estimateDocBytes(data);
  if (bytes > MAX_DOC_BYTES) {
    throw new Error(`This item is ${Math.round(bytes / 1024)} KB. Keep each saved item under 900 KB.`);
  }
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function asCategory(value: unknown): CategoryId {
  return CATEGORY_IDS.includes(value as CategoryId) ? (value as CategoryId) : "treats";
}

function asOccasions(value: unknown): OccasionId[] {
  if (!Array.isArray(value)) return [];
  const allowed: OccasionId[] = ["birthdays", "weddings", "celebrations", "everyday"];
  return value.filter((item): item is OccasionId => allowed.includes(item as OccasionId));
}

function asSizes(value: unknown): ProductSize[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const sizes = value
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const row = item as Record<string, unknown>;
      if (typeof row.id !== "string" || typeof row.label !== "string") return null;
      return {
        id: row.id,
        label: row.label,
        servings: asString(row.servings),
        priceXaf: asNumber(row.priceXaf),
      };
    })
    .filter((item): item is ProductSize => Boolean(item));
  return sizes.length > 0 ? sizes : undefined;
}

function asStringList(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const list = value.filter((item): item is string => typeof item === "string");
  return list.length > 0 ? list : undefined;
}

export function productFromDoc(id: string, data: Record<string, unknown>): Product | null {
  const name = asString(data.name).trim();
  if (!name) return null;
  const description = asString(data.description);
  return {
    id,
    name,
    category: asCategory(data.category),
    description,
    shortDescription: asString(data.shortDescription, description).slice(0, 180),
    priceXaf: Math.max(0, Math.round(asNumber(data.priceXaf))),
    unit: asString(data.unit, "each"),
    image: asString(data.image),
    alt: asString(data.alt, name),
    photo: data.photo === "sample" ? "sample" : "bakery",
    featured: asBoolean(data.featured, false),
    available: asBoolean(data.available, true),
    visible: asBoolean(data.visible, true),
    sortOrder: asNumber(data.sortOrder, 0),
    occasions: asOccasions(data.occasions),
    requiresOptions: asBoolean(data.requiresOptions, false) || undefined,
    sizes: asSizes(data.sizes),
    fillings: asStringList(data.fillings),
    allowMessage: asBoolean(data.allowMessage, false) || undefined,
  };
}

export function productToDoc(product: Product): Record<string, unknown> {
  const doc: Record<string, unknown> = {
    name: product.name,
    category: product.category,
    priceXaf: product.priceXaf,
    description: product.description,
    shortDescription: product.shortDescription,
    image: product.image,
    alt: product.alt,
    photo: product.photo,
    featured: Boolean(product.featured),
    available: product.available,
    visible: product.visible !== false,
    sortOrder: product.sortOrder ?? 0,
    unit: product.unit,
    occasions: product.occasions,
  };
  if (product.requiresOptions) doc.requiresOptions = true;
  if (product.sizes) doc.sizes = product.sizes;
  if (product.fillings) doc.fillings = product.fillings;
  if (product.allowMessage) doc.allowMessage = true;
  return doc;
}

export function galleryFromDoc(id: string, data: Record<string, unknown>): GalleryItem | null {
  const src = asString(data.src || data.image);
  if (!src) return null;
  return {
    id,
    src,
    alt: asString(data.alt, asString(data.caption, "Bakery creation")),
    caption: asString(data.caption, "Bakery creation"),
    sortOrder: asNumber(data.sortOrder, 0),
    visible: asBoolean(data.visible, true),
  };
}

export function galleryToDoc(item: GalleryItem): Record<string, unknown> {
  return {
    src: item.src,
    alt: item.alt,
    caption: item.caption,
    sortOrder: item.sortOrder,
    visible: item.visible,
  };
}

export function sortProducts(list: Product[]): Product[] {
  return [...list].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name));
}

export function sortGallery(list: GalleryItem[]): GalleryItem[] {
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder || a.caption.localeCompare(b.caption));
}

export function staticProductsForPublic(list: Product[]): Product[] {
  return sortProducts(list.filter((product) => product.visible !== false));
}
