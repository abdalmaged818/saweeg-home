// Generates docs/menu-image-map.csv from the source data: one row per central image key, with every
// product/variant id that references it, names, serving, availability, current file and open identity
// questions. The CSV is a DERIVED maintenance aid for the owner and for whoever prepares the next image
// folder. It is never an input: assignments are made only in src/menu/data/catalog-images.ts.
//   node --experimental-strip-types scripts/generate-menu-image-map.ts          (write)
//   node --experimental-strip-types scripts/generate-menu-image-map.ts --check  (fail if outdated)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalProductImages } from "../src/menu/data/catalog-images.ts";
import { products } from "../src/menu/data/products.ts";
import { extras } from "../src/menu/data/extras.ts";
import { haramCatalogItems as haramMenuItems } from "../src/menu/haram/data.ts";
import { haramLocaleContent } from "../src/menu/haram/locales.ts";
import { sharedItemText } from "../src/menu/i18n/catalog.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = path.join(root, "docs", "menu-image-map.csv");

// Unconfirmed relationships found in the 2026-12 readiness audit. Each side keeps its own key until the
// owner confirms (or rejects) that both records are the same product variant.
// Since the 2026-12 photographs release both keys of each pair use the same approved photograph (the spreadsheet
// rows link the same Drive file); whether they are one product record (one key, one price) is still open.
const pair = (a: string, b: string, price: string) => ({ [a]: `Same product as Al-Haram "${b}" (${price} SAR here)? Shares its approved photograph; separate key and record until the owner confirms.`, [b]: `Same product as Al-Maqsad/Bustan "${a}"? Shares its approved photograph; separate key and record until the owner confirms.` });
export const identityQuestions: Record<string, string> = {
  ...pair("saudi-coffee-cup", "saudi-coffee", "6"),
  ...pair("water", "bottled-water", "1"),
  ...pair("tea-flask", "tea-thermos", "25"),
  ...pair("maamoul", "saweeg-maamoul", "21"),
  ...pair("tart", "date-tart", "11"),
  ...pair("basbousa", "pecan-basbousa", "11"),
  ...pair("date-pecan-tart-box", "date-tart-box", "51"),
  "tea-extra": 'Extras id "tea" equals the Al-Haram id "tea" (both 5 SAR); equal ids are not proof of one product. Shares its approved photograph; separate key "tea-extra" until the owner confirms.',
  "tea": 'Al-Haram "tea" may be the Al-Bustan extra "tea" (image key "tea-extra"). Owner decision pending.',
  "coffee-of-the-day-bustan": 'Retired 2026-12 (owner decision): replaced at Al-Bustan by the records "coffee-of-the-day-hot" and "coffee-of-the-day-cold" (10 SAR each). Kept inactive for legacy references.',
  "coffee-of-the-day-hot": 'Shared by Al-Haram and Al-Bustan since 2026-12 (owner decision): same photograph and description, each branch keeps its own price record (10 SAR).',
  "coffee-of-the-day-cold": 'Shared by Al-Haram and Al-Bustan since 2026-12 (owner decision): same photograph and description, each branch keeps its own price record (10 SAR).',
  "coffee-of-the-day-maqsed": "Retained record with no branch. Keep, reactivate or remove? Owner decision pending."
};

type Row = { key: string; ids: string[]; nameAr: string[]; nameEn: string[]; serving: string[]; branches: Set<string> };
const rows = new Map<string, Row>();
const row = (key: string): Row => {
  if (!rows.has(key)) rows.set(key, { key, ids: [], nameAr: [], nameEn: [], serving: [], branches: new Set() });
  return rows.get(key)!;
};
const add = (list: string[], value: string | null | undefined) => { if (value && !list.includes(value)) list.push(value); };

for (const product of products) {
  const entry = row(product.catalogId);
  entry.ids.push(`products.ts:${product.id}`);
  const ar = sharedItemText(product.id, "ar"), en = sharedItemText(product.id, "en");
  add(entry.nameAr, ar.name); add(entry.nameEn, en.name);
  if (ar.quantity) add(entry.serving, `${ar.quantity} / ${en.quantity ?? ""}`.trim());
  product.branches.forEach((branch) => entry.branches.add(branch));
}
for (const extra of extras) {
  const entry = row(extra.catalogId);
  entry.ids.push(`extras.ts:${extra.id}`);
  const ar = sharedItemText(extra.id, "ar"), en = sharedItemText(extra.id, "en");
  add(entry.nameAr, ar.name); add(entry.nameEn, en.name);
  if (ar.quantity) add(entry.serving, `${ar.quantity} / ${en.quantity ?? ""}`.trim());
  extra.branches.forEach((branch) => entry.branches.add(branch));
}
for (const item of haramMenuItems) {
  const entry = row(item.catalogId);
  entry.ids.push(`haram/data.ts:${item.id}`);
  add(entry.nameAr, haramLocaleContent.ar.productNames[item.id]);
  add(entry.nameEn, haramLocaleContent.en.productNames[item.id]);
  entry.branches.add("haram");
}

const csvCell = (value: string) => /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
const branchOrder = ["maqsed", "bustan", "haram"];
const header = ["image_key", "product_ids", "name_ar", "name_en", "serving_variant", "available_branches", "current_image_file", "current_image_status", "identity_question", "suggested_incoming_filename"];
const lines = [header.join(",")];
for (const [key, image] of Object.entries(canonicalProductImages) as [string, { file: string } | null][]) {
  const entry = rows.get(key);
  if (!entry) throw new Error(`Image key "${key}" is not referenced by any menu record`);
  const branches = branchOrder.filter((branch) => entry.branches.has(branch));
  const status = image ? (branches.length ? "photo" : "photo (retained inactive variant)") : (branches.length ? "text-only (null)" : "text-only (null), retained inactive variant");
  lines.push([
    key,
    entry.ids.join("; "),
    entry.nameAr.join(" | "),
    entry.nameEn.join(" | "),
    entry.serving.join(" | ") || "—",
    branches.join("; ") || "none",
    image?.file ?? "null",
    status,
    identityQuestions[key] ?? "",
    `${key}__${entry.nameAr[0].replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, "-")}.png`
  ].map(csvCell).join(","));
}
const csv = "﻿" + lines.join("\r\n") + "\r\n";

if (process.argv.includes("--check")) {
  const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
  if (current !== csv) { console.error("docs/menu-image-map.csv is outdated; run node --experimental-strip-types scripts/generate-menu-image-map.ts"); process.exit(1); }
  console.log(JSON.stringify({ imageMap: "current", rows: lines.length - 1 }));
} else {
  fs.writeFileSync(target, csv);
  console.log(JSON.stringify({ imageMap: "written", rows: lines.length - 1 }));
}
