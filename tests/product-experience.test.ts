// Menu redesign (2026-12): central product copy, Al-Bustan coffee split, prices, story copy and QR code.
// Browser behaviour (cards, dialog, focus, history, scroll, kiosk) is covered by tests/product-experience-browser.mjs.
import { winterProductIds, winterProductId, withoutApprovedWinterMenu } from "./helpers/approved-winter-menu.ts";
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import jsQR from "jsqr";
import { products } from "../src/menu/data/products.ts";
import { extras } from "../src/menu/data/extras.ts";
// The Al-Haram catalog (every record, visible or hidden); what Al-Haram shows is tested in tests/branch-menu-updates.test.ts.
import { haramCatalogItems as haramMenuItems } from "../src/menu/haram/data.ts";
import { canonicalProductImages } from "../src/menu/data/catalog-images.ts";
import { sharedNameFor } from "../src/menu/i18n/catalog.ts";
import { contentLocales, productCopy, productCopyFor, retiredCopyKeys, servingByBranch } from "../src/menu/content/product-copy.ts";
import { brandStory, productDialogLabels, storeDomain, storeQr, storeQrTarget } from "../src/menu/content/brand-story.ts";
import { servingRepeatsName } from "../src/menu/scripts/product-detail.ts";
import { ipadWelcome } from "../src/menu/ipad-copy.ts";

const fixture = JSON.parse(fs.readFileSync(new URL("./fixtures/menu-redesign-content-2026-12.json", import.meta.url), "utf8"));
const haramLocaleList = ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"] as const;
type Locale = (typeof haramLocaleList)[number];

const activeShared = [
  ...products.filter((item) => item.branches.length).map((item) => ({ kind: "product", item })),
  ...extras.filter((item) => item.branches.length).map((item) => ({ kind: "extra", item }))
];

const scriptOf: Record<Locale, RegExp> = {
  ar: /[؀-ۿ]/, ur: /[؀-ۿ]/, fa: /[؀-ۿ]/, bn: /[ঀ-৿]/, ru: /[Ѐ-ӿ]/,
  en: /[a-z]/i, id: /[a-z]/i, tr: /[a-z]/i, fr: /[a-z]/i, ms: /[a-z]/i
};

test("every active record has its own description and serving, keyed by catalogId, in every locale it is shown in", () => {
  for (const { item } of activeShared) {
    for (const branch of item.branches) for (const locale of ["ar", "en"] as const) {
      const copy = productCopyFor(item.catalogId, locale, branch);
      assert(copy.description && copy.description.length > 20, `${item.id} ${branch}/${locale} description`);
      assert(copy.serving, `${item.id} ${branch}/${locale} serving`);
    }
  }
  for (const item of haramMenuItems) for (const locale of haramLocaleList) {
    const copy = productCopyFor(item.catalogId, locale, "haram");
    assert(copy.description && copy.description.length > 20, `${item.id} haram/${locale} description`);
    assert(copy.serving, `${item.id} haram/${locale} serving`);
    assert.match(copy.description, scriptOf[locale], `${item.id} ${locale} description is written in its own script`);
  }
  // Only stable variant keys: every copy key is a catalog image key, never a name, price or file.
  for (const key of Object.keys(productCopy)) assert(Object.hasOwn(canonicalProductImages, key), key);
});

test("no silent fallback: a locale without copy renders nothing, and no translation repeats the Arabic or English text", () => {
  assert.deepEqual(productCopyFor("mango-ice-cream-cup", "fr", "maqsed"), { description: undefined, serving: undefined });
  assert.deepEqual(productCopyFor("coffee-of-the-day-bustan", "ar", "bustan"), {});
  for (const [key, entry] of Object.entries(productCopy)) {
    for (const locale of contentLocales) {
      const text = (entry.description as Record<string, string | undefined>)[locale];
      if (!text || locale === "ar") continue;
      assert.notEqual(text, entry.description.ar, `${key} ${locale} is not the Arabic text`);
      if (locale !== "en") assert.notEqual(text, entry.description.en, `${key} ${locale} is not the English text`);
    }
  }
});

test("Arabic descriptions and serving equal the approved Google Sheets columns F and D exactly", () => {
  // Winter menu release (2026-12-26): plus the owner-approved winter product copy, pinned exactly here.
  assert.deepEqual(Object.keys(productCopy).filter((key) => !(winterProductIds as readonly string[]).includes(key)).sort(), Object.keys(fixture.descriptionAr).sort());
  assert.equal(productCopy[winterProductId].description.ar, "١٠ اونز من الشكولاته الغنية بقوام مخملي، تمتزج بأصالة التلبينة وعبق ماء الورد المديني، لتمنحك دفء الشتاء و أصالة المذاق.");
  for (const [key, text] of Object.entries(fixture.descriptionAr)) assert.equal(productCopy[key as keyof typeof productCopy].description.ar, text, key);
  for (const [key, byBranch] of Object.entries(fixture.servingAr as Record<string, Record<string, string>>)) {
    for (const [branch, serving] of Object.entries(byBranch)) {
      assert.equal(productCopyFor(key, "ar", branch as "maqsed" | "bustan" | "haram").serving, serving, `${key} ${branch}`);
    }
  }
  assert.deepEqual(Object.keys(servingByBranch), ["maqsed"], "only the dallah with sweets differs per branch");
});

test("English copy keeps the reviewed terminology", () => {
  const english = Object.values(productCopy).map((entry) => entry.description.en ?? "").join("\n");
  assert.doesNotMatch(english, /\bRed tea\b/, "شاهي أحمر is black tea");
  assert.match(productCopy["madini-crepe-signature"].description.en!, /sugar molasses/);
  assert.doesNotMatch(english, /\b(healthy|health|cures?|organic certified|best|award)\b/i, "no health or marketing claims");
});

test("serving text is hidden only when the name already says it", () => {
  assert.equal(servingRepeatsName("ايس كريم تلبينة - كوب", "كوب"), true);
  assert.equal(servingRepeatsName("Talbinah Ice Cream — Cup", "Cup"), true);
  assert.equal(servingRepeatsName("تلبينة حارة", "كوب"), false);
  assert.equal(servingRepeatsName("Damkah", "Pack; 8 pieces"), false);
});

test("Al-Bustan coffee of the day: two entries (hot, cold) at SAR 10 with the established image keys; the old entry is retired", () => {
  const bustanExtras = extras.filter((item) => item.branches.includes("bustan")).map((item) => item.id);
  const hot = extras.find((item) => item.id === "coffee-of-the-day-hot")!;
  const cold = extras.find((item) => item.id === "coffee-of-the-day-cold")!;
  assert.deepEqual([hot.catalogId, hot.price, hot.branches], ["coffee-of-the-day-hot", 10, ["bustan"]]);
  assert.deepEqual([cold.catalogId, cold.price, cold.branches], ["coffee-of-the-day-cold", 10, ["bustan"]]);
  assert.equal(sharedNameFor("coffee-of-the-day-hot", "ar"), "قهوة اليوم - حارة");
  assert.equal(sharedNameFor("coffee-of-the-day-cold", "ar"), "قهوة اليوم - باردة");
  assert.equal(sharedNameFor("coffee-of-the-day-hot", "en"), "Hot Coffee of the Day");
  assert.equal(sharedNameFor("coffee-of-the-day-cold", "en"), "Iced Coffee of the Day");
  // Same place in the list as the former single entry (after the Maqsed record, before tea).
  assert.deepEqual(bustanExtras, ["saudi-coffee-cup", "saudi-coffee-dallah", "saudi-coffee-dallah-with-sweets", "water", "maamoul", "tart", "basbousa", "coffee-of-the-day-hot", "coffee-of-the-day-cold", "tea", "tea-flask"]);
  // Legacy compatibility: the old id and its names still resolve, but the record is shown nowhere.
  const legacy = extras.find((item) => item.id === "coffee-of-the-day-bustan")!;
  assert.deepEqual(legacy.branches, []);
  assert.equal(sharedNameFor("coffee-of-the-day-bustan", "ar"), "قهوة اليوم");
  assert.deepEqual(retiredCopyKeys["coffee-of-the-day-bustan"].replacedBy, ["coffee-of-the-day-hot", "coffee-of-the-day-cold"]);
  // Al-Maqsed's coffee of the day stays inactive; Al-Haram keeps its own price records.
  assert.deepEqual(extras.find((item) => item.id === "coffee-of-the-day-maqsed")!.branches, []);
  assert.equal(extras.some((item) => item.branches.includes("maqsed") && item.id.startsWith("coffee-of-the-day")), false);
  assert.deepEqual(haramMenuItems.filter((item) => item.id.startsWith("coffee-of-the-day")).map((item) => [item.id, item.price]), [["coffee-of-the-day-hot", 10], ["coffee-of-the-day-cold", 10]]);
});

test("prices and availability are the production values; only the approved coffee split changes availability", () => {
  const now: Record<string, number> = {};
  const branchesNow: Record<string, string[]> = {};
  for (const item of products) { now["product:" + item.id] = item.price; branchesNow["product:" + item.id] = item.branches; }
  for (const item of extras) { now["extra:" + item.id] = item.price; branchesNow["extra:" + item.id] = item.branches; }
  for (const item of haramMenuItems) { now["haram:" + item.id] = item.price; branchesNow["haram:" + item.id] = ["haram"]; }
  const added = { "extra:coffee-of-the-day-hot": 10, "extra:coffee-of-the-day-cold": 10 };
  // Winter menu release: the winter product (19 in all three branches) and Al-Haram Turkish coffee 12 -> 10.
  assert.deepEqual(withoutApprovedWinterMenu(now), { ...fixture.pricesBefore, ...added });
  assert.deepEqual([now["product:talbinah-hot-chocolate"], now["haram:talbinah-hot-chocolate"], now["haram:turkish-coffee-plain"], now["haram:turkish-coffee-with-milk"]], [19, 19, 10, 10]);
  assert.equal(now["product:talbinah-ice-cream"], 14, "production ice-cream cup price, not column E");
  assert.equal(now["product:talbinah-matcha"], 22, "production matcha price, not column E");
  // Branch menu updates (2026-12-13): availability only (Al-Bustan chocolate cups -> mango cups).
  assert.deepEqual([branchesNow["product:talbinah-hot-chocolate"], branchesNow["haram:talbinah-hot-chocolate"]], [["maqsed", "bustan"], ["haram"]]);
  assert.deepEqual(withoutApprovedWinterMenu(branchesNow), { ...fixture.branchesBefore, "extra:coffee-of-the-day-bustan": [], "extra:coffee-of-the-day-hot": ["bustan"], "extra:coffee-of-the-day-cold": ["bustan"],
    "product:chocolate-ice-cream-cup": [], "product:mixed-ice-cream-cup": [], "product:mango-ice-cream-cup": ["maqsed", "bustan"], "product:mixed-mango-ice-cream-cup": ["maqsed", "bustan"] });
});

test("story, closing card and dialog labels exist in all ten languages; Arabic is the approved copy", () => {
  assert.deepEqual(Object.keys(brandStory).sort(), [...haramLocaleList].sort());
  for (const locale of haramLocaleList) {
    const story = brandStory[locale];
    for (const [field, value] of Object.entries(story)) {
      if (field === "branches") assert.equal((value as unknown[]).length, 3);
      else assert((value as string).trim().length > 0, `${locale}.${field}`);
    }
    for (const value of Object.values(productDialogLabels[locale])) assert(value.trim());
    if (locale !== "ar") assert.notEqual(story.intro, brandStory.ar.intro);
    assert.match(story.intro, scriptOf[locale]);
  }
  for (const [field, value] of Object.entries(fixture.storyAr)) assert.equal(brandStory.ar[field as keyof typeof brandStory.ar], value, field);
  assert.deepEqual(brandStory.ar.branches.map((entry) => [entry.name, entry.text]), fixture.storyBranchesAr);
  assert.equal(brandStory.ar.closingTitle, "مين سويق؟");
  assert.equal(brandStory.ar.closingText, "تعرّف على قصتنا وفروعنا في المدينة.");
  assert.equal(ipadWelcome.instruction, "اختر لغتك لعرض المينيو");
  assert.equal(ipadWelcome.instructionEnglish, "Choose your language to view the menu");
  assert.equal(storeDomain, "saweegsa.com");
});

test("the story QR code decodes to https://saweegsa.com/", () => {
  const scale = 8, quiet = 4, size = storeQr.size;
  const width = (size + quiet * 2) * scale;
  const dark = new Set<string>();
  for (const match of storeQr.path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)) {
    const [x, y, run] = [Number(match[1]), Number(match[2]), Number(match[3])];
    for (let i = 0; i < run; i++) dark.add(`${x + i},${y}`);
  }
  assert.equal(storeQr.path.replace(/M\d+ \d+h(\d+)v1h-\1z/g, ""), "", "path holds only module runs");
  const pixels = new Uint8ClampedArray(width * width * 4).fill(255);
  for (const cell of dark) {
    const [x, y] = cell.split(",").map(Number);
    for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
      const index = (((y + quiet) * scale + dy) * width + (x + quiet) * scale + dx) * 4;
      pixels[index] = pixels[index + 1] = pixels[index + 2] = 0;
    }
  }
  assert.equal(jsQR(pixels, width, width)?.data, storeQrTarget);
  assert.equal(storeQrTarget, "https://saweegsa.com/");
});
