import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import { creations, products, type Product } from "../config/bakery";
import { canManageBakery } from "../config/firebase";
import {
  assertDocSize,
  deleteMarkerId,
  galleryDeleteMarker,
  galleryFromDoc,
  galleryHideMarker,
  galleryToDoc,
  hideMarkerId,
  isCatalogMarkerId,
  mergeAdminGallery,
  mergeAdminProducts,
  productDeleteMarker,
  productFromDoc,
  productHideMarker,
  productToDoc,
  staticGalleryId,
  type GalleryItem,
} from "./catalogMap";
import { staticGallery } from "./catalogStore";
import { compressImageFromUrl } from "./compressImage";
import { getFirebaseServices } from "./firebaseApp";

const STATIC_PRODUCT_IDS = new Set(products.map((product) => product.id));
const STATIC_GALLERY_IDS = new Set(staticGallery.map((item) => item.id));

export async function refreshAdminSession(): Promise<void> {
  const services = getFirebaseServices();
  if (!services) throw new Error("Firebase is not configured.");
  const user = services.auth.currentUser;
  if (!user) throw new Error("Sign in again to manage the bakery.");
  await user.reload();
  const token = await user.getIdTokenResult(true);
  const email = typeof token.claims.email === "string" ? token.claims.email : user.email;
  const verified = token.claims.email_verified === true;
  if (!canManageBakery(email, verified)) {
    throw new Error("This sign-in cannot save yet. Verify the owner email, then try again.");
  }
}

async function requireDb() {
  await refreshAdminSession();
  const services = getFirebaseServices();
  if (!services) throw new Error("Firebase is not configured.");
  return services.db;
}

async function readAdminProducts(): Promise<Product[]> {
  const snap = await getDocs(collection(await requireDb(), "products"));
  return snap.docs
    .map((item) => productFromDoc(item.id, item.data() as Record<string, unknown>))
    .filter((item): item is Product => Boolean(item));
}

async function readAdminGallery(): Promise<GalleryItem[]> {
  const snap = await getDocs(collection(await requireDb(), "gallery"));
  return snap.docs
    .map((item) => galleryFromDoc(item.id, item.data() as Record<string, unknown>))
    .filter((item): item is GalleryItem => Boolean(item));
}

async function writeProductDoc(product: Product): Promise<void> {
  const payload = productToDoc(product);
  assertDocSize(payload);
  await setDoc(doc(await requireDb(), "products", product.id), payload);
}

async function writeGalleryDoc(item: GalleryItem): Promise<void> {
  const payload = galleryToDoc(item);
  assertDocSize(payload);
  await setDoc(doc(await requireDb(), "gallery", item.id), payload);
}

async function clearProductMarkers(id: string): Promise<void> {
  const db = await requireDb();
  await Promise.all([
    deleteDoc(doc(db, "products", hideMarkerId(id))),
    deleteDoc(doc(db, "products", deleteMarkerId(id))),
  ]);
}

async function clearGalleryMarkers(id: string): Promise<void> {
  const db = await requireDb();
  await Promise.all([
    deleteDoc(doc(db, "gallery", hideMarkerId(id))),
    deleteDoc(doc(db, "gallery", deleteMarkerId(id))),
  ]);
}

export async function listAdminProducts(): Promise<Product[]> {
  return mergeAdminProducts(products, await readAdminProducts());
}

export async function saveAdminProduct(product: Product): Promise<void> {
  if (isCatalogMarkerId(product.id)) throw new Error("That product id is reserved.");
  await writeProductDoc(product);
  if (product.visible === false) {
    await writeProductDoc(productHideMarker(product));
    await deleteDoc(doc(await requireDb(), "products", deleteMarkerId(product.id)));
  } else {
    await clearProductMarkers(product.id);
  }
}

export async function deleteAdminProduct(id: string): Promise<void> {
  const db = await requireDb();
  if (!STATIC_PRODUCT_IDS.has(id)) {
    await deleteDoc(doc(db, "products", id));
    await clearProductMarkers(id);
    return;
  }
  const current =
    (await readAdminProducts()).find((item) => item.id === id) ?? products.find((item) => item.id === id);
  if (!current) throw new Error("Could not find that original product.");
  await writeProductDoc({ ...current, id, visible: false });
  await writeProductDoc(productDeleteMarker({ ...current, id }));
  await deleteDoc(doc(db, "products", hideMarkerId(id)));
}

export async function listAdminGallery(): Promise<GalleryItem[]> {
  return mergeAdminGallery(staticGallery, await readAdminGallery());
}

export async function saveAdminGalleryItem(item: GalleryItem): Promise<void> {
  if (isCatalogMarkerId(item.id)) throw new Error("That gallery id is reserved.");
  await writeGalleryDoc(item);
  if (item.visible === false) {
    await writeGalleryDoc(galleryHideMarker(item));
    await deleteDoc(doc(await requireDb(), "gallery", deleteMarkerId(item.id)));
  } else {
    await clearGalleryMarkers(item.id);
  }
}

export async function deleteAdminGalleryItem(id: string): Promise<void> {
  const db = await requireDb();
  if (!STATIC_GALLERY_IDS.has(id)) {
    await deleteDoc(doc(db, "gallery", id));
    await clearGalleryMarkers(id);
    return;
  }
  const current =
    (await readAdminGallery()).find((item) => item.id === id) ?? staticGallery.find((item) => item.id === id);
  if (!current) throw new Error("Could not find that original gallery photo.");
  await writeGalleryDoc({ ...current, id, visible: false });
  await writeGalleryDoc(galleryDeleteMarker({ ...current, id }));
  await deleteDoc(doc(db, "gallery", hideMarkerId(id)));
}

export async function importStaticMenu(
  onProgress?: (label: string, percent: number) => void,
): Promise<{ products: number; gallery: number }> {
  const db = await requireDb();
  let done = 0;
  const total = products.length + creations.length;

  for (const [index, product] of products.entries()) {
    onProgress?.(`Importing ${product.name}`, Math.round((done / total) * 100));
    const photo = await compressImageFromUrl(product.image);
    const next: Product = {
      ...product,
      image: photo.dataUrl,
      visible: true,
      sortOrder: index,
    };
    const payload = productToDoc(next);
    assertDocSize(payload);
    await setDoc(doc(db, "products", product.id), payload);
    done += 1;
  }

  for (const [index, item] of creations.entries()) {
    onProgress?.(`Importing ${item.caption}`, Math.round((done / total) * 100));
    const photo = await compressImageFromUrl(item.src);
    const galleryItem: GalleryItem = {
      id: staticGalleryId(index),
      src: photo.dataUrl,
      alt: item.alt,
      caption: item.caption,
      sortOrder: index,
      visible: true,
    };
    const payload = galleryToDoc(galleryItem);
    assertDocSize(payload);
    await setDoc(doc(db, "gallery", galleryItem.id), payload);
    await clearGalleryMarkers(galleryItem.id);
    done += 1;
  }

  for (const product of products) {
    await clearProductMarkers(product.id);
  }

  onProgress?.("Import complete", 100);
  return { products: products.length, gallery: creations.length };
}
