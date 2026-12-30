import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { isFirebaseConfigured } from "../config/firebase";
import {
  galleryFromDoc,
  mergePublicGallery,
  mergePublicProducts,
  productFromDoc,
  sortGallery,
  sortProducts,
  type GalleryItem,
} from "./catalogMap";
import { getCatalogSnapshot, getStaticCatalog, setCatalogSnapshot, subscribeCatalog } from "./catalogStore";
import { getFirebaseServices } from "./firebaseApp";
import type { Product } from "../config/bakery";

type CatalogContextValue = {
  products: Product[];
  gallery: GalleryItem[];
  source: "static" | "firestore";
  revision: number;
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

async function loadRemoteCatalog(): Promise<Omit<CatalogContextValue, "revision"> | null> {
  const services = getFirebaseServices();
  if (!services) return null;
  const [productSnap, gallerySnap] = await Promise.all([
    getDocs(query(collection(services.db, "products"), where("visible", "==", true))),
    getDocs(query(collection(services.db, "gallery"), where("visible", "==", true))),
  ]);
  const products = sortProducts(
    productSnap.docs
      .map((docSnap) => productFromDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
      .filter((item): item is Product => Boolean(item)),
  );
  const gallery = sortGallery(
    gallerySnap.docs
      .map((docSnap) => galleryFromDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
      .filter((item): item is GalleryItem => Boolean(item)),
  );
  if (products.length === 0 && gallery.length === 0) return null;
  const fallback = getStaticCatalog();
  return {
    products: mergePublicProducts(fallback.products, products),
    gallery: mergePublicGallery(fallback.gallery, gallery),
    source: "firestore",
  };
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState(getCatalogSnapshot);

  useEffect(() => subscribeCatalog(() => setSnapshot(getCatalogSnapshot())), []);

  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    let cancelled = false;
    loadRemoteCatalog()
      .then((remote) => {
        if (!cancelled && remote) setCatalogSnapshot(remote);
      })
      .catch(() => {
        if (!cancelled) setCatalogSnapshot(getStaticCatalog());
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      products: snapshot.products,
      gallery: snapshot.gallery,
      source: snapshot.source,
      revision: snapshot.revision,
    }),
    [snapshot],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const value = useContext(CatalogContext);
  if (!value) throw new Error("useCatalog must be used within CatalogProvider");
  return value;
}

export async function refreshPublicCatalog(): Promise<void> {
  if (!isFirebaseConfigured()) {
    setCatalogSnapshot(getStaticCatalog());
    return;
  }
  try {
    const remote = await loadRemoteCatalog();
    setCatalogSnapshot(remote ?? getStaticCatalog());
  } catch {
    setCatalogSnapshot(getStaticCatalog());
  }
}
