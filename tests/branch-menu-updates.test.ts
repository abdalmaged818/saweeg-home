// Branch menu updates (2026-12-13): availability only. Browser checks of the visible menus are in
// tests/product-experience-browser.mjs (section 11).
import { ummAliProductId, winterProductId } from "./helpers/approved-winter-menu.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { products } from "../src/menu/data/products.ts";
import { extras } from "../src/menu/data/extras.ts";
import { haramCatalogItems, haramHiddenItemIds, haramMenuItems } from "../src/menu/haram/data.ts";
import { haramLocaleContent } from "../src/menu/haram/locales.ts";
import { canonicalImageFor } from "../src/menu/data/catalog-images.ts";
import { productCopyFor } from "../src/menu/content/product-copy.ts";
import { sharedNameFor } from "../src/menu/i18n/catalog.ts";
import { hasIceCreamNutsAddition } from "../src/menu/data/ice-cream-additions.ts";

const offered = (branch: "maqsed" | "bustan") => products.filter((item) => item.branches.includes(branch)).map((item) => item.id);
const extrasAt = (branch: "maqsed" | "bustan") => extras.filter((item) => item.branches.includes(branch)).map((item) => [item.id, item.price]);

test("Al-Bustan: hot and cold coffee of the day (SAR 10 each), no generic entry; already live, verified only", () => {
  const coffee = extrasAt("bustan").filter(([id]) => String(id).startsWith("coffee-of-the-day"));
  assert.deepEqual(coffee, [["coffee-of-the-day-hot", 10], ["coffee-of-the-day-cold", 10]]);
  for (const id of ["coffee-of-the-day-hot", "coffee-of-the-day-cold"]) {
    assert.equal(canonicalImageFor(id)?.file, `${id}-2026-12.webp`);
    for (const locale of ["ar", "en"] as const) assert(productCopyFor(id, locale, "bustan").description);
  }
  assert.equal(sharedNameFor("coffee-of-the-day-hot", "ar"), "قهوة اليوم - حارة");
  assert.equal(sharedNameFor("coffee-of-the-day-cold", "ar"), "قهوة اليوم - باردة");
});

test("Al-Bustan ice cream: talbinah, mango and mixed mango cups at SAR 14 with the nuts addition; no chocolate, no cone/biscuit", () => {
  const iceCream = products.filter((item) => item.id.includes("ice-cream") && item.branches.includes("bustan"));
  assert.deepEqual(iceCream.map((item) => [item.id, item.price]), [["talbinah-ice-cream", 14], ["mango-ice-cream-cup", 14], ["mixed-mango-ice-cream-cup", 14]]);
  for (const item of iceCream) {
    assert(hasIceCreamNutsAddition(item.id), item.id + ": nuts +SAR 2");
    assert.doesNotMatch(item.id, /biscuit|cone/);
  }
  // The chocolate ice-cream cups stay hidden (the winter hot chocolate is a different product, 2026-12-26).
  assert.equal(offered("bustan").filter((id) => id !== winterProductId).some((id) => id.includes("chocolate")), false);
  // Same records, photographs, names and copy as at Al-Maqsad: one record each, nothing duplicated.
  for (const id of ["mango-ice-cream-cup", "mixed-mango-ice-cream-cup"]) {
    assert.equal(products.filter((item) => item.catalogId === id).length, 1);
    assert.equal(canonicalImageFor(id)?.file, `${id}-2026-12.webp`);
    assert.deepEqual(productCopyFor(id, "ar", "bustan"), productCopyFor(id, "ar", "maqsed"));
    assert.deepEqual(productCopyFor(id, "en", "bustan"), productCopyFor(id, "en", "maqsed"));
  }
});

test("Al-Haram: both Madini crepes hidden in every language; records, names, photographs and copy kept", () => {
  assert.deepEqual([...haramHiddenItemIds], ["madini-crepe-cheese", "madini-crepe-signature"]);
  // 35 + the winter products (hot chocolate 2026-12-26, Umm Ali 2026-12-31); 35 shown.
  assert.equal(haramCatalogItems.length, 37);
  assert.equal(haramMenuItems.length, 35);
  assert.deepEqual(haramMenuItems, haramCatalogItems.filter((item) => !item.id.startsWith("madini-crepe")));
  // Desserts keep their other products, so the category stays.
  assert.equal(haramMenuItems.filter((item) => item.category === "desserts").length, 6);
  for (const id of haramHiddenItemIds) {
    const record = haramCatalogItems.find((item) => item.id === id)!;
    assert.deepEqual([record.catalogId, record.price, record.category], [id, 9, "desserts"]);
    assert(canonicalImageFor(id));
    for (const locale of Object.keys(haramLocaleContent) as (keyof typeof haramLocaleContent)[]) {
      assert(haramLocaleContent[locale].productNames[id], `${locale} name kept`);
      assert(productCopyFor(id, locale, "haram").description, `${locale} description kept`);
    }
  }
  // Still offered where they were: Al-Bustan.
  for (const id of ["madini-crepe-cheese", "madini-crepe-signature"]) assert.deepEqual(products.find((item) => item.id === id)!.branches, ["bustan"]);
});

test("other branches are unchanged: Al-Maqsad offers exactly what it offered", () => {
  // The winter products (2026-12-26, 2026-12-31) lead the list; everything else is as offered before.
  assert.deepEqual(offered("maqsed").slice(0, 2), [winterProductId, ummAliProductId]);
  assert.deepEqual(offered("maqsed").slice(2), [
    "talbinah-ice-cream", "mango-ice-cream-cup", "mango-ice-cream-biscuit", "mixed-mango-ice-cream-cup", "mixed-mango-ice-cream-biscuit",
    ...offered("maqsed").slice(7)
  ]);
  assert.equal(offered("maqsed").length, 25);
  assert.equal(offered("bustan").length, 23); // + the two winter products
});
