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
  galleryFromDoc,
  galleryToDoc,
  productFromDoc,
  productToDoc,
  sortGallery,
  sortProducts,
  type GalleryItem,
} from "./catalogMap";
import { compressImageFromUrl } from "./compressImage";
import { getFirebaseServices } from "./firebaseApp";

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

export async function listAdminProducts(): Promise<Product[]> {
  const snap = await getDocs(collection(await requireDb(), "products"));
  return sortProducts(
    snap.docs
      .map((item) => productFromDoc(item.id, item.data() as Record<string, unknown>))
      .filter((item): item is Product => Boolean(item)),
  );
}

export async function saveAdminProduct(product: Product): Promise<void> {
  const payload = productToDoc(product);
  assertDocSize(payload);
  await setDoc(doc(await requireDb(), "products", product.id), payload);
}

export async function deleteAdminProduct(id: string): Promise<void> {
  await deleteDoc(doc(await requireDb(), "products", id));
}

export async function listAdminGallery(): Promise<GalleryItem[]> {
  const snap = await getDocs(collection(await requireDb(), "gallery"));
  return sortGallery(
    snap.docs
      .map((item) => galleryFromDoc(item.id, item.data() as Record<string, unknown>))
      .filter((item): item is GalleryItem => Boolean(item)),
  );
}

export async function saveAdminGalleryItem(item: GalleryItem): Promise<void> {
  const payload = galleryToDoc(item);
  assertDocSize(payload);
  await setDoc(doc(await requireDb(), "gallery", item.id), payload);
}

export async function deleteAdminGalleryItem(id: string): Promise<void> {
  await deleteDoc(doc(await requireDb(), "gallery", id));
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
      id: `creation-${index + 1}`,
      src: photo.dataUrl,
      alt: item.alt,
      caption: item.caption,
      sortOrder: index,
      visible: true,
    };
    const payload = galleryToDoc(galleryItem);
    assertDocSize(payload);
    await setDoc(doc(db, "gallery", galleryItem.id), payload);
    done += 1;
  }

  onProgress?.("Import complete", 100);
  return { products: products.length, gallery: creations.length };
}
