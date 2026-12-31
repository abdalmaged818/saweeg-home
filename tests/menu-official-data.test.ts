import { approvedHaramArabicName, approvedPhotoFor, approvedPhotosNames, approvedSharedArabicName, withApprovedPhotosNames } from "./helpers/approved-photos-names.ts";
import { parseHTML } from "linkedom";
import approvedHaramPrices from "./fixtures/approved-haram-prices.json" with { type: "json" };
import { localizationSnapshot } from "./helpers/menu-localization-snapshot.ts";
import { withApprovedWinterPrices, withoutApprovedWinterMenu } from "./helpers/approved-winter-menu.ts";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { createServer } from "vite";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

import { canonicalImageFor, canonicalProductImages, retainedLegacyImageOutputs } from "../src/menu/data/catalog-images.ts";
import { extras } from "../src/menu/data/extras.ts";
import { hasIceCreamNutsAddition, iceCreamNutsAddition } from "../src/menu/data/ice-cream-additions.ts";
import { getIceCreamNutsAddition } from "../src/menu/i18n/ice-cream-additions.ts";
import { categories } from "../src/menu/data/categories.ts";
import { ar as sharedArabic } from "../src/menu/i18n/ar.ts";
import { products } from "../src/menu/data/products.ts";
// The Al-Haram catalog (every record, visible or hidden); what Al-Haram shows is tested in tests/branch-menu-updates.test.ts.
import { haramCatalogItems as haramMenuItems } from "../src/menu/haram/data.ts";
import { haramLocaleContent } from "../src/menu/haram/locales.ts";
import { haramItemIds, haramLocales } from "../src/menu/haram/types.ts";
import type { BranchId } from "../src/menu/types/menu.ts";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
test("Arabic terminology changes are targeted to approved categories and stable products", () => {
  assert.equal(sharedArabic.extrasTitle, "مشروبات وإضافات");
  assert.deepEqual(categories.map(category => [category.id, category.nameAr, category.nameEn]), [
    // Winter menu release (2026-12-26): the seasonal section comes first.
    ["winter", "أصناف الشتوية", "Winter Specials"],
    ["talbinah", "تلبينة وآيس كريم", "Talbinah & Ice Cream"],
    ["sweets", "حلويات", "Desserts"],
    ["boxes", "بوكسات وهدايا", "Boxes & Gifts"],
    ["ready", "منتجات رف", "Packaged Products"],
    ["drinks", "مشروبات وإضافات", "Drinks & Extras"]
  ]);
  assert.deepEqual(haramLocaleContent.ar.categories, {
    winter: "أصناف الشتوية", iceCream: "آيس كريم", desserts: "حلويات", drinks: "مشروبات",
    powders: "منتجات رف", boxes: "بوكسات وهدايا"
  });
  for (const title of [...categories.map(category => category.nameAr), ...Object.values(haramLocaleContent.ar.categories)]) {
    assert.ok(!title.startsWith("ال"), title);
    assert.doesNotMatch(title, /(?:^|\s)وال|آيسكريم|الآيس كريم/);
  }
  const expected = {
    "talbinah-ice-cream-cup": "آيس كريم تلبينة — كوب",
    "lotus-cheesecake": "تشيز كيك تلبينة",
    "talbinah-matcha": "ماتشا تلبينة"
  };
  assert.equal(haramMenuItems.some(item => item.id.endsWith("-biscuit")), false);
  for (const [id, name] of Object.entries(expected)) {
    // Approved photographs and Arabic names release: the spreadsheet's column B name, applied by the fixture.
    assert.equal(haramLocaleContent.ar.productNames[id as keyof typeof haramLocaleContent.ar.productNames], approvedHaramArabicName(id, name));
    assert.equal(haramMenuItems.filter(item => item.id === id).length, 1);
  }
  assert.equal(new Set(products.map(product => product.id)).size, products.length);
  assert.equal(products.find(product => product.id === "talbinah-ice-cream")?.nameAr, approvedSharedArabicName("talbinah-ice-cream", "آيس كريم تلبينة"));
  assert.equal(products.find(product => product.id === "al-jabirah-box")?.nameAr.includes("الجابرة"), true);
  const renderer = fs.readFileSync(path.join(projectRoot, "src/menu/haram/render.ts"), "utf8");
  assert.match(renderer, /haramProductName\(copy, item\.id\)/);
  assert.match(renderer, /copy\.categories/);
  for (const name of [...products.map(product => product.nameAr), ...Object.values(haramLocaleContent.ar.productNames)]) {
    assert.doesNotMatch(name, /آيس\s*كريم التلبينة|آيس كريم تلبينة النبوية|تشيز\s*كيك (?:بالتلبينة|التلبينة)|ماتشا التلبينة/);
  }
  // Protect every resolved locale value while allowing the approved ID-keyed source representation.
  const expectedLocales = withApprovedPhotosNames({ haramLocales: JSON.parse(fs.readFileSync(path.join(projectRoot, "tests/fixtures/foundation-phase3-localization-baseline.json"), "utf8")).haramLocales }).haramLocales;
  // Winter menu release: the new product and category are pinned in tests/winter-menu.test.ts; all else is unchanged.
  const actualLocales = withoutApprovedWinterMenu(localizationSnapshot().haramLocales);
  const addedHaramIds = ["turkish-coffee-plain", "turkish-coffee-with-milk", "coffee-of-the-day-hot", "coffee-of-the-day-cold", "madini-crepe-cheese", "madini-crepe-signature"] as const;
const removedHaramIds = ["talbinah-ice-cream-biscuit", "chocolate-ice-cream-biscuit", "mixed-ice-cream-biscuit", "saudi-coffee-dallah", "saudi-coffee-dallah-with-sweets"] as const;
  for (const locale of haramLocales) for (const id of addedHaramIds) {
    assert.ok(haramLocaleContent[locale].productNames[id].trim(), "Missing " + locale + " translation for " + id);
    delete actualLocales[locale].productNames[id];
  }
  for (const locale of haramLocales) for (const id of removedHaramIds) {
    assert.equal(Object.hasOwn(haramLocaleContent[locale].productNames, id), false, "Removed Haram translation remains: " + locale + "/" + id);
    delete expectedLocales[locale].productNames[id];
  }
  assert.deepEqual(actualLocales, expectedLocales);
});
test("Only the approved Haram price and availability rows may change", () => {
  const source = fs.readFileSync(path.join(projectRoot, "src/menu/haram/data.ts"), "utf8").replace(/\r/g, "");
  
  const sourceRows = [...source.matchAll(/item\(\"([^\"]+)\", \"([^\"]+)\", (\d+)/g)].map(([, id]) => id).sort();
  // Winter menu release: the approved fixture plus the winter product (19) and Turkish coffee 12 -> 10.
  const approvedPrices = withApprovedWinterPrices(approvedHaramPrices);
  assert.deepEqual(sourceRows, Object.keys(approvedPrices).sort());
  for (const locale of haramLocales) for (const item of haramMenuItems) {
    assert.equal(item.price, approvedPrices[item.id]);
    assert.equal(haramLocaleContent[locale].priceLabel(item.price),
      haramLocaleContent[locale].priceLabel(approvedPrices[item.id]));
  }
});
test("Shared product records outside the approved Maqsed changes remain unchanged", () => {
  // Keep the approved PR #34 snapshot for all products outside this request's exact scope.
  const approved = JSON.parse(fs.readFileSync(
    path.join(projectRoot, "tests/fixtures/shared-products-approved-pr34.json"), "utf8"));
  const approvedArabicNames: Record<string, string> = {
    "talbinah-ice-cream": "آيس كريم تلبينة",
    "talbinah-lotus-cheesecake": "تشيز كيك تلبينة",
    "talbinah-matcha": "ماتشا تلبينة"
  };
  for (const product of approved) {
    if (approvedArabicNames[product.id]) product.nameAr = approvedArabicNames[product.id];
    // Approved photographs and Arabic names release (fixture-driven).
    product.nameAr = approvedSharedArabicName(product.id, product.nameAr);
  }
  const changedAvailabilityIds = new Set([
    "chocolate-ice-cream-cup", "chocolate-ice-cream-biscuit",
    "mixed-ice-cream-cup", "mixed-ice-cream-biscuit"
  ]);
  const addedMaqsedIds = new Set([
    "mango-ice-cream-cup", "mango-ice-cream-biscuit",
    "mixed-mango-ice-cream-cup", "mixed-mango-ice-cream-biscuit", "pecan-basbousa-box"
  ]);
  // Image-readiness release: displayMode removed (presentation is derived from the central image entry);
  // catalogId is now an explicit required reference, checked against the former key below.
  const withoutLegacyImageFields = ({ image, imageFit, imagePosition, imageScale, displayMode, catalogId, ...data }: Record<string, unknown>) => data;
  assert.deepEqual(
    withoutApprovedWinterMenu(products.filter(product => !changedAvailabilityIds.has(product.id) && !addedMaqsedIds.has(product.id)).map(product => withoutLegacyImageFields({ ...product }))),
    approved.filter((product: { id: string }) => !changedAvailabilityIds.has(product.id)).map(withoutLegacyImageFields)
  );
  for (const id of changedAvailabilityIds) {
    const current = products.find(product => product.id === id);
    const baseline = approved.find((product: { id: string }) => product.id === id);
    assert(current && baseline, "Expected stable shared ice-cream record " + id);
    assert.equal(current.price, baseline.price);
    assert.equal(current.category, baseline.category);
    assert.equal(current.catalogId, baseline.catalogId ?? baseline.id);
  }
  for (const product of products) {
    const baseline = approved.find((record: { id: string }) => record.id === product.id);
    if (baseline) assert.equal(product.catalogId, baseline.catalogId ?? baseline.id, product.id + ": image key preserved");
  }
});

test("Management-approved terminology is consistent across all ten Haram locales", () => {
  const expected = {
  "ar": {
    "chocolate-ice-cream-cup": "آيس كريم تلبينة شوكلت — كوب",
    "lotus-cheesecake": "تشيز كيك تلبينة",
    "talbinah-powder-sachet": "ظرف بودرة تلبينة",
    "saweeg-powder-sachet": "ظرف بودرة سويق",
    "mixed-nuts-sachet": "ظرف مكسرات مكس",
    "al-jabirah-box": "بوكس أظرف الجابرة",
    "pecan-basbousa-box": "بوكس بسبوسة بيكان"
  },
  "en": {
    "chocolate-ice-cream-cup": "Talbinah Chocolate Ice Cream — Cup",
    "lotus-cheesecake": "Talbinah Cheesecake",
    "talbinah-powder-sachet": "Talbinah Powder Pack",
    "saweeg-powder-sachet": "Saweeg Powder Pack",
    "mixed-nuts-sachet": "Mixed Nuts Pack",
    "al-jabirah-box": "Al Jabirah Sachet Box",
    "pecan-basbousa-box": "Pecan Basbousa Box"
  },
  "ur": {
    "chocolate-ice-cream-cup": "تلبینہ چاکلیٹ آئس کریم — کپ",
    "lotus-cheesecake": "تلبینہ چیز کیک",
    "talbinah-powder-sachet": "تلبینہ پاؤڈر پیک",
    "saweeg-powder-sachet": "سویق پاؤڈر پیک",
    "mixed-nuts-sachet": "مکس خشک میوہ پیک",
    "al-jabirah-box": "الجبیرہ ساشوں کا باکس",
    "pecan-basbousa-box": "پیکان بسبوسہ باکس"
  },
  "id": {
    "chocolate-ice-cream-cup": "Es Krim Talbinah Cokelat — Cup",
    "lotus-cheesecake": "Cheesecake Talbinah",
    "talbinah-powder-sachet": "Kemasan Bubuk Talbinah",
    "saweeg-powder-sachet": "Kemasan Bubuk Saweeg",
    "mixed-nuts-sachet": "Kemasan Kacang Campur",
    "al-jabirah-box": "Kotak Saset Al Jabirah",
    "pecan-basbousa-box": "Kotak Basbousa Pecan"
  },
  "bn": {
    "chocolate-ice-cream-cup": "তালবিনা চকলেট আইসক্রিম — কাপ",
    "lotus-cheesecake": "তালবিনা চিজকেক",
    "talbinah-powder-sachet": "তালবিনা পাউডারের প্যাকেট",
    "saweeg-powder-sachet": "Saweeg পাউডারের প্যাকেট",
    "mixed-nuts-sachet": "মিশ্র বাদামের প্যাকেট",
    "al-jabirah-box": "আল জাবিরাহ স্যাশের বক্স",
    "pecan-basbousa-box": "পেকান বাদামের বাসবুসা বক্স"
  },
  "tr": {
    "chocolate-ice-cream-cup": "Talbinah Çikolatalı Dondurma — Kap",
    "lotus-cheesecake": "Talbinah Cheesecake",
    "talbinah-powder-sachet": "Talbina Tozu Paketi",
    "saweeg-powder-sachet": "Saweeg Tozu Paketi",
    "mixed-nuts-sachet": "Karışık Kuruyemiş Paketi",
    "al-jabirah-box": "Al Jabirah Saşe Kutusu",
    "pecan-basbousa-box": "Pekanlı Basbousa Kutusu"
  },
  "fa": {
    "chocolate-ice-cream-cup": "بستنی تلبینه شکلاتی — لیوانی",
    "lotus-cheesecake": "چیزکیک تلبینه",
    "talbinah-powder-sachet": "بسته پودر تلبینه",
    "saweeg-powder-sachet": "بسته پودر سوییق",
    "mixed-nuts-sachet": "بسته آجیل مخلوط",
    "al-jabirah-box": "باکس ساشه‌های الجابره",
    "pecan-basbousa-box": "باکس بسبوسه پکان"
  },
  "fr": {
    "chocolate-ice-cream-cup": "Glace à la talbinah au chocolat — Pot",
    "lotus-cheesecake": "Cheesecake à la talbinah",
    "talbinah-powder-sachet": "Paquet de poudre de talbinah",
    "saweeg-powder-sachet": "Paquet de poudre Saweeg",
    "mixed-nuts-sachet": "Paquet de fruits à coque mélangés",
    "al-jabirah-box": "Boîte de sachets Al Jabirah",
    "pecan-basbousa-box": "Boîte de Basbousa aux noix de pécan"
  },
  "ms": {
    "chocolate-ice-cream-cup": "Ais Krim Talbinah Coklat — Cawan",
    "lotus-cheesecake": "Kek Keju Talbinah",
    "talbinah-powder-sachet": "Pek Serbuk Talbinah",
    "saweeg-powder-sachet": "Pek Serbuk Saweeg",
    "mixed-nuts-sachet": "Pek Kacang Campuran",
    "al-jabirah-box": "Kotak Saset Al Jabirah",
    "pecan-basbousa-box": "Kotak Basbousa Pecan"
  },
  "ru": {
    "chocolate-ice-cream-cup": "Шоколадное мороженое из тальбины — стаканчик",
    "lotus-cheesecake": "Чизкейк из тальбины",
    "talbinah-powder-sachet": "Упаковка порошка тальбины",
    "saweeg-powder-sachet": "Упаковка порошка Saweeg",
    "mixed-nuts-sachet": "Упаковка ореховой смеси",
    "al-jabirah-box": "Коробка саше Al Jabirah",
    "pecan-basbousa-box": "Набор басбусы с пеканом"
  }
};
  const shelfTitles = {"ar":"منتجات رف","en":"Packaged Products","ur":"پیک شدہ مصنوعات","id":"Produk Kemasan","bn":"প্যাকেটজাত পণ্য","tr":"Paketli Ürünler","fa":"محصولات بسته‌بندی‌شده","fr":"Produits emballés","ms":"Produk Berbungkus","ru":"Упакованные продукты"};
  for (const locale of haramLocales) {
    const content = haramLocaleContent[locale];
    for (const [id, name] of Object.entries(expected[locale])) {
      // Arabic names follow the approved 2026-12 spreadsheet names; every other locale is unchanged.
      assert.equal(content.productNames[id as keyof typeof content.productNames], locale === "ar" ? approvedHaramArabicName(id, name) : name);
      assert.equal(haramMenuItems.filter(item => item.id === id).length, 1);
    }
    assert.equal(content.categories.powders, shelfTitles[locale]);
  }
  assert.equal(haramLocaleContent.ar.categories.desserts, "حلويات");
  assert.equal(haramMenuItems.find(item => item.id === "gift-box")?.price, 42);
  assert.equal(products.find(item => item.id === "gift-box")?.price, 42);
  assert.equal(haramLocaleContent.tr.productNames["talbinah-ice-cream-cup"], "Talbinah Dondurma — Kap");
});

const branchProductIds = (branch: BranchId): string[] =>
  products.filter((product) => product.branches.includes(branch)).map((product) => product.id);

const branchExtraPrices = (branch: BranchId): Record<string, number> =>
  Object.fromEntries(
    extras.filter((extra) => extra.branches.includes(branch)).map((extra) => [extra.id, extra.price])
  );

test("Maqsed and Bustan product availability reflects the approved branch updates", () => {
  const maqsed = branchProductIds("maqsed");
  const bustan = branchProductIds("bustan");
  // Winter menu releases: + talbinah-hot-chocolate and umm-ali-talbinah at both branches.
  assert.equal(maqsed.length, 25);
  assert.equal(bustan.length, 23);
  // Branch menu updates (2026-12-13): the chocolate cups are hidden at Al-Bustan (records kept, price unchanged).
  for (const productId of ["chocolate-ice-cream-cup", "mixed-ice-cream-cup"]) {
    const product = products.find((candidate) => candidate.id === productId);
    assert(product, "Missing shared product " + productId);
    assert.deepEqual(product.branches, []);
    assert.equal(product.price, 14);
    assert(!maqsed.includes(productId));
    assert(!bustan.includes(productId));
  }
  for (const productId of ["chocolate-ice-cream-biscuit", "mixed-ice-cream-biscuit"]) {
    const product = products.find((candidate) => candidate.id === productId);
    assert(product, "Missing shared product " + productId);
    assert.deepEqual(product.branches, []);
    assert.equal(product.price, 10);
    assert(!maqsed.includes(productId));
    assert(!bustan.includes(productId));
  }
  const newMaqsedPrices = {
    "mango-ice-cream-cup": 14,
    "mango-ice-cream-biscuit": 10,
    "mixed-mango-ice-cream-cup": 14,
    "mixed-mango-ice-cream-biscuit": 10,
    "pecan-basbousa-box": 51
  } as const;
  for (const [id, price] of Object.entries(newMaqsedPrices)) {
    const product = products.find((candidate) => candidate.id === id);
    assert(product, "Missing Maqsed product " + id);
    assert.equal(product.price, price);
    // Branch menu updates (2026-12-13): the two mango cups are offered at Al-Bustan too; the biscuits are not.
    const atBustan = id === "mango-ice-cream-cup" || id === "mixed-mango-ice-cream-cup";
    assert.deepEqual(product.branches, atBustan ? ["maqsed", "bustan"] : ["maqsed"]);
    assert(maqsed.includes(id));
    assert.equal(bustan.includes(id), atBustan);
  }
  assert.equal(products.find((item) => item.id === "mixed-mango-ice-cream-cup")?.nameAr, approvedSharedArabicName("mixed-mango-ice-cream-cup", "آيس كريم مكس (تلبينة + مانجا) – كوب"));
  assert.equal(products.find((item) => item.id === "mixed-mango-ice-cream-biscuit")?.nameEn, "Mixed Ice Cream (Talbinah + Mango) – Biscuit");
  // Approved photographs release: both now use their approved 2026-12 photographs.
  assert.equal(canonicalImageFor("pecan-basbousa-box")?.file, approvedPhotoFor("pecan-basbousa-box")?.file ?? "haram-pecan-basbousa-box.webp");
  assert.equal(canonicalImageFor("mango-ice-cream-cup")?.file, approvedPhotoFor("mango-ice-cream-cup")?.file);
  assert(maqsed.includes("hot-talbinah-one-liter"));
  assert(!bustan.includes("hot-talbinah-one-liter"));
  assert.deepEqual(branchExtraPrices("maqsed"), {
    "saudi-coffee-cup": 6, "saudi-coffee-dallah-with-sweets": 39,
    water: 1, maamoul: 21, tart: 11, basbousa: 11
  });
  assert.deepEqual(branchExtraPrices("bustan"), {
    "saudi-coffee-cup": 6, "saudi-coffee-dallah": 21, "saudi-coffee-dallah-with-sweets": 39,
    water: 1, maamoul: 21, tart: 11, basbousa: 11,
    // Menu redesign release (owner decision B): the single coffee of the day is now hot and cold, SAR 10 each.
    "coffee-of-the-day-hot": 10, "coffee-of-the-day-cold": 10, tea: 5, "tea-flask": 25
  });
});

test("optional nuts addition is centrally priced and scoped to ice-cream variants", () => {
  assert.equal(iceCreamNutsAddition.price, 2);
  const eligibleIds = ["talbinah-ice-cream", "talbinah-ice-cream-cup", "talbinah-ice-cream-biscuit", "chocolate-ice-cream-cup", "chocolate-ice-cream-biscuit", "mixed-ice-cream-cup", "mixed-ice-cream-biscuit", "mango-ice-cream-cup", "mango-ice-cream-biscuit", "mixed-mango-ice-cream-cup", "mixed-mango-ice-cream-biscuit"];
  for (const id of eligibleIds) assert.equal(hasIceCreamNutsAddition(id), true, id);
  for (const id of ["hot-talbinah", "cold-talbinah", "talbinah-matcha", "talbinah-lotus-cheesecake", "lotus-cheesecake"]) assert.equal(hasIceCreamNutsAddition(id), false, id);
  for (const locale of haramLocales) {
    const addition = getIceCreamNutsAddition("talbinah-ice-cream-cup", locale);
    assert(addition?.label, "Missing localized nuts addition for " + locale);
          assert.match(addition.price, /^\+/);
  }
  assert.equal(getIceCreamNutsAddition("talbinah-ice-cream", "ar")?.label, "إضافة مكسرات");
  assert.equal(getIceCreamNutsAddition("talbinah-ice-cream", "en")?.label, "Add nuts");
  assert.equal(getIceCreamNutsAddition("hot-talbinah", "ar"), undefined);
});

test("Al Haram has exactly the approved 37 priced variants without duplicates", () => {
  // Winter menu releases: 35 approved variants + talbinah-hot-chocolate + umm-ali-talbinah; Turkish coffee 12 -> 10.
  const expectedPrices = withApprovedWinterPrices(approvedHaramPrices);
  assert.equal(haramMenuItems.length, 37);
  assert.equal(new Set(haramMenuItems.map((item) => item.id)).size, 37);
  assert.deepEqual(Object.fromEntries(haramMenuItems.map((item) => [item.id, item.price])), expectedPrices);
  const matcha = haramMenuItems.find((item) => item.id === "talbinah-matcha");
  assert.equal(matcha?.category, "drinks");
  assert.equal(haramMenuItems.filter((item) => item.category === "iceCream").length, 3);
  assert.equal(haramMenuItems.filter((item) => item.category === "drinks").length, 12);
  assert.equal(haramMenuItems.some((item) => item.id.endsWith("-biscuit")), false);
  assert.equal(haramMenuItems.some((item) => item.id === "saudi-coffee-dallah" || item.id === "saudi-coffee-dallah-with-sweets"), false);
  // Turkish coffee: SAR 10 since the winter menu release (2026-12-26), previously 12.
  const additions = { "turkish-coffee-plain": 10, "turkish-coffee-with-milk": 10, "coffee-of-the-day-hot": 10, "coffee-of-the-day-cold": 10, "madini-crepe-cheese": 9, "madini-crepe-signature": 9 } as const;
  for (const [id, price] of Object.entries(additions)) {
    const item = haramMenuItems.find(candidate => candidate.id === id);
    assert(item, "Missing approved Haram product " + id);
    assert.equal(item.price, price);
  }
});

for (const id of ["turkish-coffee-plain", "turkish-coffee-with-milk", "coffee-of-the-day-hot", "coffee-of-the-day-cold"]) {
  // Formerly hasImage=false; the central registry decides. The approved 2026-12 photographs now assign one each.
  const key = haramMenuItems.find(item => item.id === id)!.catalogId;
  assert.equal(canonicalImageFor(key)?.file, approvedPhotoFor(key)?.file, id + " uses exactly its approved central image entry");
}
test("Al Haram shelf sachet prices are centralized, unique, and scoped to the approved products", () => {
  const approvedShelfPrices = {
    "mixed-nuts-sachet": 12,
    "saweeg-powder-sachet": 25,
    "talbinah-powder-sachet": 25,
    "al-jabirah-sachet": 6
  } as const;
  const expectedNames = {
    "mixed-nuts-sachet": { ar: "ظرف مكسرات مكس", en: "Mixed Nuts Pack" },
    "saweeg-powder-sachet": { ar: "ظرف بودرة سويق", en: "Saweeg Powder Pack" },
    "talbinah-powder-sachet": { ar: "ظرف بودرة تلبينة", en: "Talbinah Powder Pack" },
    "al-jabirah-sachet": { ar: "ظرف الجابرة", en: "Al Jabirah Sachet" }
  } as const;

  for (const [id, price] of Object.entries(approvedShelfPrices)) {
    const matches = haramMenuItems.filter((item) => item.id === id);
    assert.equal(matches.length, 1, `Expected one centralized Al Haram record for ${id}`);
    assert.equal(matches[0]?.price, price);
    assert.equal(matches[0]?.category, "powders");
    assert.equal(matches[0]?.catalogId, id);
    assert.equal(haramItemIds.indexOf(id as (typeof haramItemIds)[number]), haramMenuItems.indexOf(matches[0]!));

    for (const locale of haramLocales) {
      assert.ok(haramLocaleContent[locale].productNames[id as (typeof haramItemIds)[number]].trim());
    }
    assert.equal(haramLocaleContent.ar.productNames[id as (typeof haramItemIds)[number]], expectedNames[id as keyof typeof expectedNames].ar);
    assert.equal(haramLocaleContent.en.productNames[id as (typeof haramItemIds)[number]], expectedNames[id as keyof typeof expectedNames].en);
  }

  const sharedCataloguePrices = Object.fromEntries(
    products
      .filter((product) => ["talbinah-powder-sachet", "saweeg-powder-sachet", "mixed-nuts-sachet"].includes(product.catalogId ?? product.id))
      .map((product) => [product.catalogId ?? product.id, { price: product.price, branches: product.branches }])
  );
  assert.deepEqual(sharedCataloguePrices, {
    "talbinah-powder-sachet": { price: 25, branches: ["maqsed", "bustan"] },
    "saweeg-powder-sachet": { price: 25, branches: ["maqsed", "bustan"] },
    "mixed-nuts-sachet": { price: 12, branches: ["maqsed", "bustan"] }
  });
});

test("every Haram locale supplies all translations, UI labels, and the approved direction", () => {
  const rtlLocales = new Set(["ar", "ur", "fa"]);
  for (const locale of haramLocales) {
    const copy = haramLocaleContent[locale];
    assert.equal(copy.direction, rtlLocales.has(locale) ? "rtl" : "ltr");
    assert.equal(Object.keys(copy.productNames).length, haramItemIds.length);
    for (const itemId of haramItemIds) {
      assert.ok(copy.productNames[itemId].trim(), `${locale} is missing ${itemId}`);
    }
    assert.ok(copy.changeLanguage.trim());
    assert.ok(copy.vatNotice.trim());
    assert.ok(copy.imageAlt(copy.productNames[haramItemIds[0]]).trim());
  }
  assert.equal(haramLocaleContent.ar.productNames["talbinah-matcha"], "ماتشا تلبينة");
  assert.equal(haramLocaleContent.en.productNames["talbinah-matcha"], "Talbinah Matcha");
});

test("canonical product photos map only to their stable product variants", () => {
  const approvedCanonicalImages = {
    "chocolate-ice-cream-cup": "chocolate-ice-cream-cup-2026-10-refresh.webp",
    "chocolate-ice-cream-biscuit": "chocolate-ice-cream-biscuit-2026-10-refresh.webp",
    "mixed-ice-cream-cup": "mixed-ice-cream-cup-2026-10-refresh.webp",
    "mixed-ice-cream-biscuit": "mixed-ice-cream-biscuit-2026-10-refresh.webp",
    "talbinah-matcha": "talbinah-matcha-2026-10.webp",
    "sachet-box": "talbinah-sachet-box-2026-10.webp"
  } as const;
  assert.equal(Object.hasOwn(canonicalProductImages, "talbinah-ice-cream-biscuit"), false);
  assert.equal(retainedLegacyImageOutputs["talbinah-ice-cream-biscuit-2026-10.webp"], "Biscuit serving removed from all active branches");
  for (const [catalogId, recorded] of Object.entries(approvedCanonicalImages)) {
    // Approved photographs release: the fixture's photograph replaces the recorded one where assigned.
    const file = approvedPhotoFor(catalogId)?.file ?? recorded;
    assert.equal(canonicalImageFor(catalogId)?.file, file);
    const users = Object.entries(canonicalProductImages)
      .filter(([, image]) => image?.file === file)
      .map(([id]) => id);
    assert.deepEqual(users, [catalogId]);
  }
  assert.equal(canonicalImageFor("talbinah-ice-cream-cup")?.file, approvedPhotoFor("talbinah-ice-cream-cup")?.file ?? "talbinah-ice-cream-2026-09.webp");
  for (const key of ["pecan-basbousa", "date-tart", "saweeg-maamoul"]) assert.equal(canonicalImageFor(key)?.file, approvedPhotoFor(key)?.file, key);
});

test("approved Talbinah photos follow existing availability in every applicable menu", () => {
  const sharedProductImages = {
    "talbinah-matcha": "talbinah-matcha-2026-10.webp",
    "sachet-box": "talbinah-sachet-box-2026-10.webp"
  } as const;
  for (const [catalogId, recorded] of Object.entries(sharedProductImages)) {
    const file = approvedPhotoFor(catalogId)?.file ?? recorded;
    const product = products.find((candidate) => (candidate.catalogId ?? candidate.id) === catalogId);
    assert(product, `Missing shared ${catalogId} product`);
    assert.deepEqual(product.branches, ["maqsed", "bustan"]);
    assert.equal(canonicalImageFor(product.catalogId ?? product.id)?.file, file);
  }
  assert.equal(
    products.some((product) => (product.catalogId ?? product.id) === "talbinah-ice-cream-biscuit"),
    false
  );

  const haramProductImages = {
    "talbinah-matcha": "talbinah-matcha-2026-10.webp",
    "sachet-box": "talbinah-sachet-box-2026-10.webp"
  } as const;
  for (const [catalogId, recorded] of Object.entries(haramProductImages)) {
    const file = approvedPhotoFor(catalogId)?.file ?? recorded;
    const item = haramMenuItems.find((candidate) => candidate.catalogId === catalogId);
    assert(item, `Missing Al Haram ${catalogId} product`);
    assert.equal(canonicalImageFor(item.catalogId)?.file, file);
    for (const locale of haramLocales) {
      assert.ok(haramLocaleContent[locale].productNames[item.id].trim(), `${locale} is missing ${item.id}`);
    }
  }
});

test("Haram source pages route every locale through one renderer and one price source", () => {
  const main = fs.readFileSync(path.join(projectRoot, "src", "menu", "haram-main.ts"), "utf8");
  const renderer = fs.readFileSync(path.join(projectRoot, "src", "menu", "haram", "render.ts"), "utf8");
  assert.match(main, /renderHaramMenu/);
  assert.match(main, /window\.location\.replace\("\/menu\/haram\/"\)/);
  assert.match(renderer, /haramMenuItems/);
  assert.match(renderer, /haram-product--text-only/);
  assert.doesNotMatch(renderer, /fallback|placeholder/i);
});

test("Haram refinement keeps the shared site shell and compact accessible menu presentation", () => {
  const haramMain = fs.readFileSync(path.join(projectRoot, "src", "menu", "haram-main.ts"), "utf8");
  const renderer = fs.readFileSync(path.join(projectRoot, "src", "menu", "haram", "render.ts"), "utf8");
  const styles = fs.readFileSync(path.join(projectRoot, "src", "menu", "haram", "haram.css"), "utf8");
  const headerController = fs.readFileSync(path.join(projectRoot, "src", "components", "header-controller.ts"), "utf8");

  assert.match(haramMain, /\.\.\/styles\/main\.css/);
  assert.match(haramMain, /bindSharedHeader\(root\)/);
  assert.match(renderer, /welcome-strip haram-welcome-strip/);
  assert.match(renderer, /site-header haram-site-header/);
  assert.match(renderer, /menu-button/);
  assert.match(headerController, /\[data-menu-button\]/);
  assert.match(headerController, /\[data-mobile-navigation\]/);
  assert.match(renderer, /haram-language-card__arrow/);
  assert.doesNotMatch(renderer, /haram-language-card__flag|copy\.flag|copy\.vatNotice/);
  assert.doesNotMatch(styles, /haram-category__heading::after|haram-selector-hero|haram-menu-intro__vat/);
  // Approved photographs release: square photo panels for the square approved photographs.
  assert.match(styles, /\.haram-product__media\s*\{[\s\S]*?aspect-ratio:\s*1\s*\/\s*1/);
  assert.match(styles, /\.haram-product__media\s*\{[\s\S]*?background:\s*var\(--color-product-media\)/);
  const palette = fs.readFileSync(new URL("../src/styles/tokens.css", import.meta.url), "utf8");
  // Color system release (2026-12-13): product photo surfaces use the approved product image background.
  assert.match(palette, /--color-product-media:\s*var\(--sw-color-product-media-bg\);/);
  assert.match(styles, /\.haram-product--text-only\s*\.haram-product__body/);
  assert.match(renderer, /if \(!photo\) return undefined/);
  assert.match(styles, /\.haram-language-card\[dir="rtl"\]\s+\.haram-language-card__arrow/);
  assert.match(styles, /\.haram-language-grid\s*\{[\s\S]*?grid-auto-rows:\s*var\(--haram-language-card-block-size\)/);
  assert.match(styles, /\.haram-language-card\s*\{[\s\S]*?height:\s*100%/);
  assert.match(styles, /\.haram-language-card__label\s*\{[\s\S]*?flex:\s*1 1 auto/);
  assert.match(styles, /\.haram-language-card__arrow\s*\{[\s\S]*?inline-size:\s*1\.25rem/);
  assert.match(renderer, /createProductRuns/);
  assert.match(renderer, /hasMedia \? "media" : "text-only"/);
});

test("supplied product source assets, outputs, and processing jobs remain one-to-one", async () => {
  const processor = fs.readFileSync(path.join(projectRoot, "scripts", "process-menu-product-images.mjs"), "utf8");
  const assetRoot = path.join(projectRoot, "assets-source", "menu", "product-images");
  const outputRoot = path.join(projectRoot, "public", "menu", "assets", "products");
  const expectedIceCreamJobs = [
    ["chocolate-ice-cream-cup-2026-10-refresh.png", "chocolate-ice-cream-cup-2026-10-refresh.webp"],
    ["chocolate-ice-cream-biscuit-2026-10-refresh.png", "chocolate-ice-cream-biscuit-2026-10-refresh.webp"],
    ["mixed-ice-cream-cup-2026-10-refresh.png", "mixed-ice-cream-cup-2026-10-refresh.webp"],
    ["mixed-ice-cream-biscuit-2026-10-refresh.png", "mixed-ice-cream-biscuit-2026-10-refresh.webp"]
  ] as const;
  const expectedProductJobs = [
    ["talbinah-ice-cream-biscuit-2026-10.png", "talbinah-ice-cream-biscuit-2026-10.webp"],
    ["talbinah-sachet-box-2026-10.png", "talbinah-sachet-box-2026-10.webp"],
    ["talbinah-matcha-2026-10.png", "talbinah-matcha-2026-10.webp"]
  ] as const;
  for (const [source, output] of [...expectedIceCreamJobs, ...expectedProductJobs]) {
    assert.ok(fs.existsSync(path.join(assetRoot, source)), `Missing protected source asset: ${source}`);
    assert.ok(fs.existsSync(path.join(outputRoot, output)), `Missing generated WebP asset: ${output}`);
  }
  for (const [source, output] of expectedIceCreamJobs) {
    assert.match(processor, new RegExp(`suppliedIceCreamImage\\([\\s\\S]*?"${source}"[\\s\\S]*?"${output}"`));
  }
  // Approved photographs release: every approved square photograph has its preserved PNG source, a square job
  // and a square WebP output of the source's own size (no upscaling).
  for (const file of new Set(Object.values(approvedPhotosNames.photographs).map(image => image.file))) {
    const source = file.replace(/\.webp$/, ".png");
    assert.ok(fs.existsSync(path.join(assetRoot, source)), `Missing approved source photograph: ${source}`);
    assert.match(processor, new RegExp(`squareProductImage\\("${source}", "${file}"\\)`));
    const [input, output] = await Promise.all([sharp(path.join(assetRoot, source)).metadata(), sharp(path.join(outputRoot, file)).metadata()]);
    assert.equal(output.format, "webp");
    assert.equal(output.width, output.height, file + " is square");
    assert.equal(output.width, Math.min(1400, Math.max(input.width!, input.height!)), file + " keeps the source size");
  }
  for (const [source, output] of expectedProductJobs) {
    assert.match(processor, new RegExp(`suppliedProductImage\\([\\s\\S]*?"${source}"[\\s\\S]*?"${output}"`));
    const metadata = await sharp(path.join(outputRoot, output)).metadata();
    assert.equal(metadata.format, "webp");
    assert.equal(metadata.width, 1400);
    assert.equal(metadata.height, 1050);
  }
});

test("compact ice-cream cards show the nuts addition in Arabic and English without changing base prices", async () => {
  const eligibleIds = [
    "mango-ice-cream-cup",
    "mango-ice-cream-biscuit",
    "mixed-mango-ice-cream-cup",
    "mixed-mango-ice-cream-biscuit"
  ];

  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom"
  });

  try {
    const [{ renderMenuSections }, { getMessages }] = await Promise.all([
      vite.ssrLoadModule("/src/menu/templates/menu-page.ts"),
      vite.ssrLoadModule("/src/menu/i18n/index.ts")
    ]);

    for (const language of ["ar", "en"] as const) {
      const { document } = parseHTML("<html><body></body></html>");
      const previousDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
      Object.defineProperty(globalThis, "document", { configurable: true, value: document });

      try {
        const container = document.createElement("div");
        renderMenuSections(container, { branch: "maqsed", language }, products);

        for (const id of eligibleIds) {
          const product = products.find((item) => item.id === id);
          assert.ok(product, `Missing approved product ${id}`);
          const card = container.querySelector(`[data-product-id="${id}"]`);
          assert.ok(card, `Missing ${language} card for ${id}`);
          // Approved photographs release: a formerly compact product with an approved photograph becomes a photo
          // card automatically; the nuts addition and base price must survive the change of presentation.
          const approved = approvedPhotoFor(product.catalogId);
          if (approved) assert.equal(card.querySelector("img")?.getAttribute("data-product-image"), approved.file, `${id} shows its approved photograph`);
          else assert.equal(card.querySelector("img"), null, `${id} should use a compact text-only card`);

          const addition = getIceCreamNutsAddition(id, language);
          assert.ok(addition, `Missing centralized nuts addition for ${id}`);
          assert.equal(card.querySelector(".menu-addition span")?.textContent, addition.label);
          assert.equal(card.querySelector(".menu-addition__price")?.textContent, addition.price);
          assert.equal(card.querySelectorAll(".menu-addition").length, 1);
          assert.equal(
            card.querySelector(approved ? ".product-card__price" : ".compact-product-card__price")?.textContent,
            getMessages(language).priceLabel(product.price)
          );
        }

        const unrelated = container.querySelector(`[data-product-id="talbinah-matcha"]`);
        assert.ok(unrelated, "Expected an unrelated Talbinah product for the exclusion check");
        assert.equal(unrelated.querySelector(".menu-addition"), null);
      } finally {
        if (previousDocument) Object.defineProperty(globalThis, "document", previousDocument);
        else Reflect.deleteProperty(globalThis, "document");
      }
    }
  } finally {
    await vite.close();
  }
});
