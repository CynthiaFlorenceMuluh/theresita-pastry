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
  ready: boolean;
};

const CatalogContext = createContext<CatalogContextValue | null>(null);

async function loadVisibleProducts(): Promise<Product[] | null> {
  const services = getFirebaseServices();
  if (!services) return null;
  try {
    const productSnap = await getDocs(query(collection(services.db, "products"), where("visible", "==", true)));
    return sortProducts(
      productSnap.docs
        .map((docSnap) => productFromDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
        .filter((item): item is Product => Boolean(item)),
    );
  } catch {
    return null;
  }
}

async function loadVisibleGallery(): Promise<GalleryItem[] | null> {
  const services = getFirebaseServices();
  if (!services) return null;
  try {
    const gallerySnap = await getDocs(query(collection(services.db, "gallery"), where("visible", "==", true)));
    return sortGallery(
      gallerySnap.docs
        .map((docSnap) => galleryFromDoc(docSnap.id, docSnap.data() as Record<string, unknown>))
        .filter((item): item is GalleryItem => Boolean(item)),
    );
  } catch {
    return null;
  }
}

async function loadRemoteCatalog(): Promise<Omit<CatalogContextValue, "revision" | "ready"> | null> {
  const services = getFirebaseServices();
  if (!services) return null;
  const [remoteProducts, remoteGallery] = await Promise.all([loadVisibleProducts(), loadVisibleGallery()]);
  if (remoteProducts === null && remoteGallery === null) return null;
  const fallback = getStaticCatalog();
  return {
    products: mergePublicProducts(fallback.products, remoteProducts),
    gallery: mergePublicGallery(fallback.gallery, remoteGallery),
    source: remoteProducts || remoteGallery ? "firestore" : "static",
  };
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState(getCatalogSnapshot);
  const [ready, setReady] = useState(!isFirebaseConfigured());

  useEffect(() => subscribeCatalog(() => setSnapshot(getCatalogSnapshot())), []);

  useEffect(() => {
    if (!isFirebaseConfigured()) {
      setReady(true);
      return;
    }
    let cancelled = false;
    loadRemoteCatalog()
      .then((remote) => {
        if (!cancelled && remote) setCatalogSnapshot(remote);
      })
      .catch(() => {
        if (!cancelled) setCatalogSnapshot(getStaticCatalog());
      })
      .finally(() => {
        if (!cancelled) setReady(true);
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
      ready,
    }),
    [snapshot, ready],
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
