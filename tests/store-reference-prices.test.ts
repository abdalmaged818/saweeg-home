// Store/branch two-price presentation (2026-12-20): data rules. Rendering is checked in
// tests/store-price-comparison-browser.mjs on every menu route.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { products } from "../src/menu/data/products.ts";
import { haramMenuItems } from "../src/menu/haram/data.ts";
import { storeReferencePrice, storeReferencePrices } from "../src/menu/data/store-reference-prices.ts";
import { priceComparisonFor, priceComparisonLabels } from "../src/menu/scripts/price-comparison.ts";
import { haramLocales } from "../src/menu/haram/types.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// The owner's approved comparison table: catalog identity, store reference, branch selling price.
const approved: [string[], number, number][] = [
  [["talbinah-powder-sachet"], 30, 25],
  [["saweeg-powder-sachet"], 30, 25],
  [["talbinah-sachets", "al-jabirah-sachet"], 7, 6],
  [["al-jabirah-box"], 79, 68],
  [["sachet-box"], 74, 68],
  [["gift-box"], 52, 42],
  [["saweeg-maamoul-box"], 89, 78],
  [["safawi-dates-nuts-box"], 88, 78],
  [["ajwa-dates-nuts-box"], 88, 85],
  [["mixed-nuts-sachet"], 15, 12]
];
// Package identity confirmed against the store pages and the product sheet; the other four stay single-price.
const confirmed = ["talbinah-powder-sachet", "saweeg-powder-sachet", "talbinah-sachets", "al-jabirah-sachet", "al-jabirah-box", "sachet-box", "gift-box"];
const unresolved = ["saweeg-maamoul-box", "safawi-dates-nuts-box", "ajwa-dates-nuts-box", "mixed-nuts-sachet"];

test("reference amounts equal the approved table and each record maps stable catalog identities", () => {
  assert.equal(storeReferencePrices.length, approved.length);
  for (const [ids, store] of approved) {
    const record = storeReferencePrices.find((entry) => entry.catalogIds.includes(ids[0]));
    assert.ok(record, ids[0]);
    assert.deepEqual([...record.catalogIds], ids);
    assert.equal(record.storePrice, store, ids[0]);
  }
  assert.deepEqual(
    storeReferencePrices.filter((entry) => entry.packageMatch === "confirmed").flatMap((entry) => entry.catalogIds).sort(),
    [...confirmed].sort()
  );
  assert.deepEqual(
    storeReferencePrices.filter((entry) => entry.packageMatch === "unconfirmed").flatMap((entry) => entry.catalogIds).sort(),
    [...unresolved].sort()
  );
});

test("branch selling prices are the approved ones and stay in the branch catalogs", () => {
  for (const [ids, , branch] of approved) {
    const shared = products.filter((product) => ids.includes(product.catalogId));
    const haram = haramMenuItems.filter((item) => ids.includes(item.catalogId));
    assert.ok(shared.length + haram.length > 0, ids[0]);
    for (const entry of [...shared, ...haram]) assert.equal(entry.price, branch, `${entry.catalogId} branch price`);
  }
  // The Ajwah box is an Al-Haram product only; it is not added to another branch.
  assert.equal(products.some((product) => product.catalogId === "ajwa-dates-nuts-box"), false);
  assert.ok(haramMenuItems.some((item) => item.catalogId === "ajwa-dates-nuts-box"));
});

test("a comparison is shown only for a confirmed package with a higher store price", () => {
  for (const [ids, store, branch] of approved) {
    for (const id of ids) assert.equal(storeReferencePrice(id, branch), confirmed.includes(id) ? store : undefined, id);
  }
  // Equal or lower reference prices, and products without a store counterpart, keep the single price.
  assert.equal(storeReferencePrice("gift-box", 52), undefined);
  assert.equal(storeReferencePrice("gift-box", 60), undefined);
  assert.equal(storeReferencePrice("hot-talbinah", 15), undefined);
  assert.equal(storeReferencePrice("talbinah-ice-cream-cup", 14), undefined);
  // Every other visible product of every branch keeps its single price.
  for (const entry of [...products, ...haramMenuItems]) {
    if (!confirmed.includes(entry.catalogId)) assert.equal(storeReferencePrice(entry.catalogId, entry.price), undefined, entry.catalogId);
  }
});

test("labels are the owner's before/after wording in every supported language", () => {
  // Second owner brief (2026-12-20): "السعر قبل" / "السعر بعد" and "Before" / "After", localized naturally.
  const expected = {
    ar: ["السعر قبل", "السعر بعد"], en: ["Before", "After"], ur: ["پہلے", "بعد"], id: ["Sebelum", "Sesudah"], bn: ["আগে", "পরে"],
    tr: ["Önce", "Sonra"], fa: ["قبل", "بعد"], fr: ["Avant", "Après"], ms: ["Sebelum", "Selepas"], ru: ["До", "После"]
  };
  for (const locale of haramLocales) {
    const labels = priceComparisonLabels[locale];
    assert.deepEqual([labels.store, labels.branch], expected[locale], locale);
  }
  const ar = priceComparisonFor("al-jabirah-box", 68, "ar", (price) => `${price} ر.س`);
  assert.deepEqual(ar && { store: ar.storeText, branch: ar.branchText }, { store: "79 ر.س", branch: "68 ر.س" });
});

test("reference amounts live in one source: not in language files, templates or generated HTML", () => {
  const importers = ["src/menu/scripts/price-comparison.ts"];
  const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
  for (const file of walk(path.join(root, "src")).filter((name) => name.endsWith(".ts"))) {
    const source = fs.readFileSync(file, "utf8");
    const relative = path.relative(root, file);
    if (source.includes("store-reference-prices")) assert.ok(importers.includes(relative) || relative === "src/menu/data/store-reference-prices.ts", relative);
    if (relative.includes("/i18n/") || relative.endsWith("locales.ts")) assert.doesNotMatch(source, /storePrice|price-pair/, relative);
  }
  for (const file of walk(path.join(root, "menu")).filter((name) => name.endsWith(".html"))) {
    assert.doesNotMatch(fs.readFileSync(file, "utf8"), /price-pair|سعر المتجر|Online store/, path.relative(root, file));
  }
  // No runtime request to the store or the sheet.
  const runtime = fs.readFileSync(path.join(root, "src/menu/scripts/price-comparison.ts"), "utf8") + fs.readFileSync(path.join(root, "src/menu/data/store-reference-prices.ts"), "utf8");
  assert.doesNotMatch(runtime, /fetch\(|XMLHttpRequest|docs\.google|https:\/\/saweegsa/);
});
