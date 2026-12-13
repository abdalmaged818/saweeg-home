// Approved photographs and Arabic names release (2026-12): every reconciled spreadsheet row is reflected
// exactly once in the central data, cup/cone and hot/cold servings keep independent photographs, and the
// unresolved rows stay unpublished.
import { hiddenByBranchUpdates } from "./helpers/approved-branch-updates.ts";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import sharp from "sharp";
import { products } from "../src/menu/data/products.ts";
import { extras } from "../src/menu/data/extras.ts";
// The Al-Haram catalog (every record, visible or hidden); what Al-Haram shows is tested in tests/branch-menu-updates.test.ts.
import { haramCatalogItems as haramMenuItems, haramHiddenItemIds } from "../src/menu/haram/data.ts";
import { haramLocaleContent } from "../src/menu/haram/locales.ts";
import { sharedItemText } from "../src/menu/i18n/catalog.ts";
import { canonicalImageFor, canonicalProductImages } from "../src/menu/data/catalog-images.ts";
import { productImageVariants } from "../src/menu/data/product-image-variants.ts";
import { approvedPhotosNames } from "./helpers/approved-photos-names.ts";

const root = path.resolve(import.meta.dirname, "..");
const csv = fs.readFileSync(path.join(root, "docs/menu-photo-name-reconciliation-2026-12.csv"), "utf8").replace(/^﻿/, "");
const parse = (line: string) => [...line.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g)].map(([, cell]) => cell.startsWith('"') ? cell.slice(1, -1).replace(/""/g, '"') : cell);
const [header, ...rows] = csv.trim().split("\r\n").map(parse);
const column = (name: string) => header.indexOf(name);
const branchOf: Record<string, string> = { "الحرم": "haram", "المقصد": "maqsed", "البستان": "bustan" };

const recordFor = (reference: string) => {
  const [file, id] = reference.split(":");
  if (file === "haram/data.ts") { const item = haramMenuItems.find((entry) => entry.id === id)!; return { key: item.catalogId as string, name: haramLocaleContent.ar.productNames[item.id], branches: ["haram"] }; }
  const item = (file === "products.ts" ? products : extras).find((entry) => entry.id === id)!;
  return { key: item.catalogId as string, name: sharedItemText(item.id, "ar").name, branches: item.branches as string[] };
};

test("every reconciled spreadsheet row shows its column-B Arabic name and its approved photograph", () => {
  assert.deepEqual(rows.reduce<Record<string, number>>((count, row) => ({ ...count, [row[0]]: (count[row[0]] ?? 0) + 1 }), {}), { "الحرم": 35, "المقصد": 30, "البستان": 32 });
  const mapped = rows.filter((row) => row[column("mapping_status")] !== "unresolved");
  assert.equal(mapped.length, 94);
  for (const row of mapped) {
    const record = recordFor(row[column("product_record")]);
    const label = `${row[0]} row ${row[1]}`;
    assert.equal(record.key, row[column("image_key")], label);
    assert.equal(record.name, row[column("arabic_name_column_B")], label + ": Arabic name");
    assert.equal(canonicalImageFor(record.key)?.file, row[column("current_image_file")], label + ": photograph");
    // Branch menu updates (2026-12-13): rows of records hidden at that branch stay mapped but are not offered.
    const [file, id] = row[column("product_record")].split(":");
    if (hiddenByBranchUpdates(branchOf[row[0]], file, id)) assert(file === "haram/data.ts" ? haramHiddenItemIds.includes(id as never) : !record.branches.includes(branchOf[row[0]]), label + ": hidden at its branch");
    else assert(record.branches.includes(branchOf[row[0]]), label + ": available in its branch");
  }
  // 42 distinct Drive photographs; 41 published (one per square job), the cone photograph awaits a product record.
  assert.equal(new Set(rows.map((row) => row[column("drive_file_id")])).size, 42);
  assert.equal(new Set(Object.values(approvedPhotosNames.photographs).map((image) => image.file)).size, 41);
});

test("unresolved rows of that release published nothing; the Al-Bustan coffee rows were resolved by the menu redesign release", () => {
  const unresolved = rows.filter((row) => row[column("mapping_status")] === "unresolved").map((row) => `${row[0]} ${row[1]} ${row[2]}`);
  assert.deepEqual(unresolved, ["المقصد 3 ايس كريم تلبينة - بسكوت", "البستان 30 قهوة اليوم - حارة", "البستان 31 قهوة اليوم - باردة"]);
  assert.equal(products.some((product) => product.catalogId === ("talbinah-ice-cream-biscuit" as string)), false);
  assert.equal(Object.hasOwn(canonicalProductImages, "talbinah-ice-cream-biscuit"), false);
  // The single record stays text-only and is now inactive (kept for legacy references); rows 30 and 31 are
  // published since the menu redesign release as two records on the established hot/cold keys (owner decision B).
  const coffee = extras.find((extra) => extra.id === "coffee-of-the-day-bustan")!;
  assert.deepEqual(coffee.branches, []);
  assert.equal(canonicalImageFor(coffee.catalogId), undefined);
  assert.equal(sharedItemText("coffee-of-the-day-bustan", "ar").name, "قهوة اليوم");
  for (const [id, name] of [["coffee-of-the-day-hot", "قهوة اليوم - حارة"], ["coffee-of-the-day-cold", "قهوة اليوم - باردة"]] as const) {
    const record = extras.find((extra) => extra.id === id)!;
    assert.deepEqual([record.catalogId, record.price, record.branches], [id, 10, ["bustan"]]);
    assert.equal(canonicalImageFor(record.catalogId)?.file, `${id}-2026-12.webp`);
    assert.equal(sharedItemText(id, "ar").name, name);
  }
  // The cup keeps the cup photograph; the cone photograph is not assigned anywhere.
  assert.equal(canonicalImageFor("talbinah-ice-cream-cup")?.file, "talbinah-ice-cream-cup-2026-12.webp");
  assert(!Object.values(canonicalProductImages).some((image) => image?.file === "talbinah-ice-cream-biscuit-2026-12.webp"));
});

test("serving variants keep independent photographs (cup/cone, hot/cold, cup/litre, piece/box, dallah/with sweets)", () => {
  const file = (key: string) => canonicalImageFor(key)?.file;
  for (const [a, b] of [
    ["mango-ice-cream-cup", "mango-ice-cream-biscuit"], ["mixed-mango-ice-cream-cup", "mixed-mango-ice-cream-biscuit"],
    ["mango-ice-cream-cup", "mixed-mango-ice-cream-cup"], ["chocolate-ice-cream-cup", "mixed-ice-cream-cup"],
    ["chocolate-ice-cream-cup", "chocolate-ice-cream-biscuit"], ["coffee-of-the-day-hot", "coffee-of-the-day-cold"],
    ["hot-talbinah", "hot-talbinah-one-liter"], ["hot-talbinah", "cold-talbinah"], ["saweeg-maamoul", "saweeg-maamoul-box"],
    ["pecan-basbousa", "pecan-basbousa-box"], ["date-tart", "date-tart-box"], ["safawi-dates-nuts-box", "ajwa-dates-nuts-box"],
    ["talbinah-powder-sachet", "al-jabirah-sachet"], ["al-jabirah-sachet", "sachet-box"], ["al-jabirah-box", "sachet-box"],
    ["saudi-coffee-dallah", "saudi-coffee-dallah-with-sweets"], ["saudi-coffee", "saudi-coffee-dallah"], ["tea", "tea-thermos"]
  ]) assert.notEqual(file(a), file(b), `${a} / ${b}`);
  assert.equal(file("coffee-of-the-day-hot"), "coffee-of-the-day-hot-2026-12.webp");
  assert.equal(file("coffee-of-the-day-cold"), "coffee-of-the-day-cold-2026-12.webp");
  // Look-alike records with separate keys share the spreadsheet's single photograph, never a branch copy.
  for (const [a, b] of [["saudi-coffee-cup", "saudi-coffee"], ["water", "bottled-water"], ["tea-extra", "tea"], ["tea-flask", "tea-thermos"], ["maamoul", "saweeg-maamoul"], ["tart", "date-tart"], ["basbousa", "pecan-basbousa"], ["date-pecan-tart-box", "date-tart-box"], ["talbinah-sachets", "al-jabirah-sachet"]]) {
    assert.notEqual(a, b);
    assert.equal(file(a), file(b), `${a} and ${b} share one approved photograph`);
  }
});

test("approved photographs are square, delivered from the site's own assets, with square responsive variants", async () => {
  const files = [...new Set(Object.values(approvedPhotosNames.photographs).map((image) => image.file))];
  for (const file of files) {
    const entry = productImageVariants[file];
    assert(entry, file);
    assert.deepEqual([entry.width, entry.height, entry.variants], [1024, 1024, [400, 560, 800]], file);
    const original = await sharp(path.join(root, "public/menu/assets/products", file)).metadata();
    assert.deepEqual([original.format, original.width, original.height], ["webp", 1024, 1024], file);
    for (const width of entry.variants) {
      const variant = await sharp(path.join(root, "public/menu/assets/products/responsive", file.replace(/\.webp$/, `-${width}w.webp`))).metadata();
      assert.deepEqual([variant.width, variant.height], [width, width], `${file} ${width}w`);
    }
  }
  // Square photo panels in every renderer.
  for (const [file, rule] of [["src/menu/styles/components.css", "product-card__media"], ["src/menu/haram/haram.css", "haram-product__media"], ["src/menu/styles/ipad.css", "sm-card__media"]]) {
    assert.match(fs.readFileSync(path.join(root, file), "utf8"), new RegExp(`\\.${rule}\\s*\\{[^}]*aspect-ratio:\\s*1\\s*/\\s*1`), file);
  }
});
