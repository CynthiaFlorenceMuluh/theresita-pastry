import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const PUBLIC_ROOTS = ["src/pages", "src/components", "src/lib", "src/config"];
const SAMPLE_PRICE_PATTERNS = [
  /sample price/i,
  /sample prices/i,
  /sample total/i,
  /sample sizes/i,
  /all prices are samples/i,
  /pricesArePlaceholder/,
  /samplePriceNote/,
];

function collectFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return collectFiles(path);
    return /\.(tsx|ts|css)$/.test(name) ? [path] : [];
  });
}

test("public site copy does not label prices as samples", () => {
  const files = PUBLIC_ROOTS.flatMap((root) => collectFiles(root)).filter(
    (path) => !path.endsWith("AdminPage.tsx"),
  );
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const pattern of SAMPLE_PRICE_PATTERNS) {
      assert.equal(pattern.test(source), false, `${file} still matches ${pattern}`);
    }
  }
});

test("sample photo copy stays in place", () => {
  const productPage = readFileSync("src/pages/ProductPage.tsx", "utf8");
  assert.match(productPage, /Sample photo until the bakery adds a picture of this item/);
});

test("public prices use the FCFA label", () => {
  const formatSource = readFileSync("src/lib/format.ts", "utf8");
  assert.match(formatSource, /bakery\.currencyLabel/);
  const bakerySource = readFileSync("src/config/bakery.ts", "utf8");
  assert.match(bakerySource, /currencyLabel: "FCFA"/);
});

test("menu waits for the live catalog before showing products", () => {
  const menuSource = readFileSync("src/pages/MenuPage.tsx", "utf8");
  const catalogSource = readFileSync("src/lib/catalog.tsx", "utf8");
  assert.match(catalogSource, /ready/);
  assert.match(menuSource, /const \{ products, ready \} = useCatalog\(\)/);
  assert.match(menuSource, /const loading = !ready/);
  assert.doesNotMatch(menuSource, /setTimeout\(\(\) => setLoading\(false\), 180\)/);
});
