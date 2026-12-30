import assert from "node:assert/strict";
import test from "node:test";
import {
  assertDocSize,
  estimateDocBytes,
  galleryFromDoc,
  productFromDoc,
  productToDoc,
  staticProductsForPublic,
} from "../src/lib/catalogMap.ts";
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
  assert.equal(doc.visible, true);
  assertDocSize(doc);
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
