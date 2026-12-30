import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

const PROJECT_ID = "chef-t-cakes";

const validProduct = {
  name: "Lemon Cake",
  category: "cakes",
  priceXaf: 15000,
  description: "A lemon cake.",
  shortDescription: "Lemon cake.",
  image: "/images/lemon.jpg",
  alt: "Lemon cake",
  photo: "bakery",
  featured: false,
  available: true,
  visible: true,
  sortOrder: 1,
  unit: "whole cake",
  occasions: ["birthdays"],
};

let env: RulesTestEnvironment;

test.before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "products/visible-cake"), validProduct);
    await setDoc(doc(db, "products/hidden-cake"), { ...validProduct, name: "Hidden Cake", visible: false });
  });
});

test.after(async () => {
  await env.cleanup();
});

function adminDb(email: string, emailVerified: boolean) {
  return env.authenticatedContext("admin-" + email, { email, email_verified: emailVerified }).firestore();
}

test("public readers can open visible products and cannot open hidden ones", async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertSucceeds(getDoc(doc(db, "products/visible-cake")));
  await assertFails(getDoc(doc(db, "products/hidden-cake")));
});

test("unverified allowlisted users cannot write or read hidden products", async () => {
  const db = adminDb("fontherese6@gmail.com", false);
  await assertFails(setDoc(doc(db, "products/new-cake"), validProduct));
  await assertFails(getDoc(doc(db, "products/hidden-cake")));
  await assertSucceeds(getDoc(doc(db, "products/visible-cake")));
});

test("verified non-allowlisted users cannot write", async () => {
  const db = adminDb("someone@example.com", true);
  await assertFails(setDoc(doc(db, "products/new-cake"), validProduct));
  await assertFails(updateDoc(doc(db, "products/visible-cake"), { priceXaf: 1 }));
});

test("verified allowlisted users can write valid products and read hidden ones", async () => {
  const db = adminDb("cynthiaflorencemuluh@gmail.com", true);
  await assertSucceeds(setDoc(doc(db, "products/owner-cake"), validProduct));
  await assertSucceeds(getDoc(doc(db, "products/hidden-cake")));
  await assertFails(setDoc(doc(db, "products/bad-cake"), { ...validProduct, priceXaf: -4 }));
});

test("the admin form payload with a photo data URL is accepted", async () => {
  const db = adminDb("cynthiaflorencemuluh@gmail.com", true);
  const image = `data:image/webp;base64,${"A".repeat(1200)}`;
  const payload = {
    ...validProduct,
    name: "Live Repro Cake",
    image,
    alt: "Live Repro Cake",
    occasions: [],
    unit: "each",
    sortOrder: 0,
  };
  assert.equal(Number.isInteger(payload.priceXaf), true);
  assert.equal(payload.image.length < 400000, true);
  assert.deepEqual(Object.keys(payload).sort(), [
    "alt",
    "available",
    "category",
    "description",
    "featured",
    "image",
    "name",
    "occasions",
    "photo",
    "priceXaf",
    "shortDescription",
    "sortOrder",
    "unit",
    "visible",
  ]);
  await assertSucceeds(setDoc(doc(db, "products/live-repro-cake"), payload));
  await assertFails(setDoc(doc(db, "products/float-price"), { ...payload, priceXaf: 18000.5 }));
  await assertFails(setDoc(doc(db, "products/extra-id"), { ...payload, id: "extra-id" }));
});

test("unverified tokens cannot write even if the account email is allowlisted", async () => {
  const db = adminDb("cynthiaflorencemuluh@gmail.com", false);
  await assertFails(setDoc(doc(db, "products/stale-token-cake"), validProduct));
});

test("rules require email verification even when the email matches", () => {
  const rules = readFileSync("firestore.rules", "utf8");
  assert.match(rules, /email_verified == true/);
  assert.doesNotMatch(rules, /email_verified == true\s*\|\|/);
});
