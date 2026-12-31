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

function asWholeNumber(value: unknown, fallback = 0): number {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.round(numeric);
}

function clip(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export function productToDoc(product: Product): Record<string, unknown> {
  const name = clip(product.name, 80);
  const description = clip(product.description, 2000);
  const shortDescription = clip(product.shortDescription || description, 180);
  const image = product.image.trim();
  const alt = clip(product.alt || name, 180);
  const unit = clip(product.unit || "each", 40);
  if (!name) throw new Error("Enter a product name before saving.");
  if (!image) throw new Error("Add a photo before saving.");
  if (image.length > MAX_IMAGE_CHARS) {
    throw new Error(
      `This photo is ${image.length} characters. Keep photos under ${MAX_IMAGE_CHARS} characters.`,
    );
  }
  const occasions = asOccasions(product.occasions).slice(0, 4);
  const doc: Record<string, unknown> = {
    name,
    category: asCategory(product.category),
    priceXaf: Math.min(10000000, Math.max(0, asWholeNumber(product.priceXaf))),
    description,
    shortDescription,
    image,
    alt: alt || name,
    photo: product.photo === "sample" ? "sample" : "bakery",
    featured: Boolean(product.featured),
    available: Boolean(product.available),
    visible: product.visible !== false,
    sortOrder: Math.min(10000, Math.max(0, asWholeNumber(product.sortOrder ?? 0))),
    unit: unit || "each",
    occasions,
  };
  if (product.requiresOptions) doc.requiresOptions = true;
  if (product.sizes) {
    doc.sizes = product.sizes.slice(0, 6).map((size) => ({
      id: size.id,
      label: size.label,
      servings: size.servings,
      priceXaf: Math.max(0, asWholeNumber(size.priceXaf)),
    }));
  }
  if (product.fillings) doc.fillings = product.fillings.filter((item) => item.trim()).slice(0, 8);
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
  const src = item.src.trim();
  const caption = clip(item.caption, 80);
  const alt = clip(item.alt || caption, 180);
  if (!src) throw new Error("Add a gallery photo before saving.");
  if (!caption) throw new Error("Enter a caption before saving.");
  if (src.length > MAX_IMAGE_CHARS) {
    throw new Error(
      `This photo is ${src.length} characters. Keep photos under ${MAX_IMAGE_CHARS} characters.`,
    );
  }
  return {
    src,
    alt: alt || caption,
    caption,
    sortOrder: Math.min(10000, Math.max(0, asWholeNumber(item.sortOrder))),
    visible: item.visible !== false,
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

export function staticGalleryForPublic(list: GalleryItem[]): GalleryItem[] {
  return sortGallery(list.filter((item) => item.visible !== false));
}

/**
 * Public catalog selection for one collection.
 * `remoteVisible === null` means Firestore was unreachable.
 * An empty remote list means that collection has no public Firestore items.
 * Once Firestore returns any visible items, static copies are ignored so deletes
 * and hides (including gallery ids that do not match static ids) take effect.
 * Sold-out products (`available: false`) stay in the list when they are visible.
 */
export function selectPublicProducts(
  staticProducts: Product[],
  remoteVisible: Product[] | null,
): Product[] {
  if (!remoteVisible || remoteVisible.length === 0) {
    return staticProductsForPublic(staticProducts);
  }
  return sortProducts(remoteVisible.filter((product) => product.visible !== false));
}

export function selectPublicGallery(
  staticGallery: GalleryItem[],
  remoteVisible: GalleryItem[] | null,
): GalleryItem[] {
  if (!remoteVisible || remoteVisible.length === 0) {
    return staticGalleryForPublic(staticGallery);
  }
  return sortGallery(remoteVisible.filter((item) => item.visible !== false));
}
