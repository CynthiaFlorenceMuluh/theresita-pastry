import assert from "node:assert/strict";
import test from "node:test";
import {
  assertDocSize,
  estimateDocBytes,
  galleryFromDoc,
  productFromDoc,
  productToDoc,
  deleteMarkerId,
  hideMarkerId,
  mergeAdminProducts,
  mergePublicGallery,
  mergePublicProducts,
  productDeleteMarker,
  productHideMarker,
  staticGalleryForPublic,
  staticGalleryId,
  staticProductsForPublic,
  type GalleryItem,
} from "../src/lib/catalogMap.ts";
import { creations, products as staticProducts } from "../src/config/bakery.ts";
import { describeAdminError } from "../src/lib/adminErrors.ts";
import { canManageBakery, isAllowlistedEmail, isFirebaseConfigured } from "../src/config/firebase.ts";

test("maps a Firestore product document onto the menu product shape", () => {
  const product = productFromDoc("lemon-cake", {
    name: "Lemon Cake",
    category: "cakes",
    priceXaf: 15000,
    description: "A lemon celebration cake.",
    shortDescription: "Lemon cake.",
    image: "data:image/webp;base64,abc",
    alt: "Lemon cake",
    photo: "bakery",
    featured: true,
    available: false,
    visible: true,
    sortOrder: 3,
    unit: "whole cake",
    occasions: ["birthdays", "nope"],
  });

  assert.ok(product);
  assert.equal(product?.id, "lemon-cake");
  assert.equal(product?.available, false);
  assert.equal(product?.sortOrder, 3);
  assert.deepEqual(product?.occasions, ["birthdays"]);
});

test("drops hidden products from the public menu", () => {
  const visible = productFromDoc("a", {
    name: "Visible",
    category: "cookies",
    priceXaf: 1000,
    description: "Cookie",
    image: "/images/choc-chip-cookies.jpg",
    visible: true,
  });
  const hidden = productFromDoc("b", {
    name: "Hidden",
    category: "cookies",
    priceXaf: 1000,
    description: "Cookie",
    image: "/images/choc-chip-cookies.jpg",
    visible: false,
  });
  assert.ok(visible && hidden);
  assert.deepEqual(
    staticProductsForPublic([visible!, hidden!]).map((item) => item.id),
    ["a"],
  );
});

test("round-trips a product through the Firestore document shape", () => {
  const product = productFromDoc("meat-pies", {
    name: "Meat Pies",
    category: "savoury",
    priceXaf: 500,
    description: "Baked meat pies.",
    shortDescription: "Meat pies.",
    image: "/images/creations/meat-pies.jpg",
    alt: "Meat pies",
    photo: "bakery",
    featured: false,
    available: true,
    visible: true,
    sortOrder: 1,
    unit: "each",
    occasions: ["everyday"],
  });
  assert.ok(product);
  const doc = productToDoc(product!);
  assert.equal(doc.name, "Meat Pies");
  assert.equal(doc.priceXaf, 500);
  assert.equal(Number.isInteger(doc.priceXaf), true);
  assert.equal(Number.isInteger(doc.sortOrder), true);
  assert.equal(doc.visible, true);
  assert.equal("id" in doc, false);
  assert.equal("createdAt" in doc, false);
  assert.equal("updatedAt" in doc, false);
  assertDocSize(doc);
});

test("coerces admin form numbers to whole Firestore integers", () => {
  const product = productFromDoc("owner-cake", {
    name: "Owner Cake",
    category: "cakes",
    priceXaf: 18000.4,
    description: "A cake added from the admin form.",
    image: "data:image/webp;base64,abc",
    photo: "bakery",
    occasions: [],
  });
  assert.ok(product);
  const doc = productToDoc({ ...product!, priceXaf: 18000.4, sortOrder: 2.6 });
  assert.equal(doc.priceXaf, 18000);
  assert.equal(doc.sortOrder, 3);
  assert.equal(doc.photo, "bakery");
  assert.deepEqual(doc.occasions, []);
});

const staticGallery: GalleryItem[] = creations.map((item, index) => ({
  id: staticGalleryId(index),
  src: item.src,
  alt: item.alt,
  caption: item.caption,
  sortOrder: index,
  visible: true,
}));

test("an empty Firestore shows all original products and gallery photos", () => {
  const fallback = staticProductsForPublic(staticProducts);
  assert.equal(fallback.length, 22);
  assert.deepEqual(
    mergePublicProducts(staticProducts, null).map((item) => item.id),
    fallback.map((item) => item.id),
  );
  assert.deepEqual(
    mergePublicProducts(staticProducts, []).map((item) => item.id),
    fallback.map((item) => item.id),
  );
  assert.deepEqual(
    mergePublicGallery(staticGallery, []).map((item) => item.id),
    staticGalleryForPublic(staticGallery).map((item) => item.id),
  );
});

test("a hidden original disappears from the public menu", () => {
  const original = staticProducts.find((item) => item.id === "banana-bread");
  assert.ok(original);
  const marker = productFromDoc(hideMarkerId("banana-bread"), {
    ...original!,
    visible: true,
  });
  assert.ok(marker);
  const merged = mergePublicProducts(staticProducts, [marker!]);
  assert.equal(merged.some((item) => item.id === "banana-bread"), false);
  assert.equal(merged.some((item) => item.id === "smiley-face-cake"), true);
  assert.equal(merged.some((item) => item.id.startsWith("marker-")), false);
});

test("a deleted original stays gone from the public menu", () => {
  const original = staticProducts.find((item) => item.id === "meat-pies");
  assert.ok(original);
  const marker = productFromDoc(deleteMarkerId("meat-pies"), {
    ...original!,
    visible: true,
    available: false,
  });
  assert.ok(marker);
  const merged = mergePublicProducts(staticProducts, [marker!]);
  assert.equal(merged.some((item) => item.id === "meat-pies"), false);
  assert.equal(mergeAdminProducts(staticProducts, [marker!]).some((item) => item.id === "meat-pies"), false);
});

test("a new Firestore item shows alongside the original menu", () => {
  const added = productFromDoc("birthday-cake", {
    name: "Birthday cake",
    category: "cakes",
    priceXaf: 35000,
    description: "Pink buttercream 8inch cake",
    image: "data:image/webp;base64,abc",
    visible: true,
    available: true,
  });
  assert.ok(added);
  const merged = mergePublicProducts(staticProducts, [added!]);
  assert.equal(merged.length, 23);
  assert.equal(merged.some((item) => item.id === "birthday-cake"), true);
  assert.equal(merged.some((item) => item.id === "smiley-face-cake"), true);
});

test("a sold-out item stays visible and marked", () => {
  const soldOut = productFromDoc("meat-pies", {
    name: "Meat Pies",
    category: "savoury",
    priceXaf: 500,
    description: "Baked meat pies.",
    image: "/images/creations/meat-pies.jpg",
    visible: true,
    available: false,
  });
  assert.ok(soldOut);
  const merged = mergePublicProducts(staticProducts, [soldOut!]);
  const item = merged.find((product) => product.id === "meat-pies");
  assert.ok(item);
  assert.equal(item?.available, false);
  assert.equal(merged.length, 22);
});

test("imported gallery ids match the static creation ids", () => {
  assert.equal(staticGallery[0]?.id, "creation-1");
  const imported = galleryFromDoc("creation-1", {
    src: "/images/creations/smiley-face.jpg",
    alt: "Smiley face cake",
    caption: "Updated smiley cake",
    sortOrder: 0,
    visible: true,
  });
  assert.ok(imported);
  const merged = mergePublicGallery(staticGallery, [imported!]);
  assert.equal(merged.find((item) => item.id === "creation-1")?.caption, "Updated smiley cake");
  assert.equal(merged.length, staticGallery.length);
});

test("builds hide and delete markers that stay readable as visible docs", () => {
  const original = staticProducts.find((item) => item.id === "banana-bread");
  assert.ok(original);
  assert.equal(productHideMarker(original!).id, "marker-hide-banana-bread");
  assert.equal(productDeleteMarker(original!).visible, true);
});

test("explains a blocked Firestore save in plain language", () => {
  const error = Object.assign(new Error("Missing or insufficient permissions."), { code: "permission-denied" });
  assert.match(describeAdminError(error, "Could not save that product."), /Sign out, sign in again/);
});

test("maps gallery documents and rejects oversized saves", () => {
  const item = galleryFromDoc("g1", {
    src: "data:image/jpeg;base64,abc",
    alt: "Cake",
    caption: "Celebration cake",
    sortOrder: 2,
    visible: true,
  });
  assert.equal(item?.caption, "Celebration cake");
  assert.throws(() => assertDocSize({ image: "x".repeat(900 * 1024) }), /900 KB/);
  assert.ok(estimateDocBytes({ name: "Cake" }) > 0);
});

test("allowlists only the bakery admin emails", () => {
  assert.equal(isAllowlistedEmail("Fontherese6@gmail.com"), true);
  assert.equal(isAllowlistedEmail("cynthiaflorencemuluh@gmail.com"), true);
  assert.equal(isAllowlistedEmail("someone@example.com"), false);
});

test("shows the admin UI only for a verified allowlisted email", () => {
  assert.equal(canManageBakery("fontherese6@gmail.com", true), true);
  assert.equal(canManageBakery("fontherese6@gmail.com", false), false);
  assert.equal(canManageBakery("someone@example.com", true), false);
  assert.equal(canManageBakery("cynthiaflorencemuluh@gmail.com", true), true);
});

test("treats the checked-in Firebase fallbacks as configured", () => {
  assert.equal(
    isFirebaseConfigured({
      apiKey: "AIzaSyExample",
      authDomain: "chef-t-cakes.firebaseapp.com",
      projectId: "chef-t-cakes",
      storageBucket: "chef-t-cakes.firebasestorage.app",
      messagingSenderId: "864997659645",
      appId: "1:864997659645:web:abc",
    }),
    true,
  );
  assert.equal(
    isFirebaseConfigured({
      apiKey: "PLACEHOLDER_FIREBASE_API_KEY",
      authDomain: "PLACEHOLDER.firebaseapp.com",
      projectId: "PLACEHOLDER_PROJECT_ID",
      storageBucket: "",
      messagingSenderId: "",
      appId: "PLACEHOLDER_FIREBASE_APP_ID",
    }),
    false,
  );
});
