// Build-time validation of the central product-image registry (runs in `pnpm run build`).
// Fails with a message naming the image key and the products that use it when:
//   - a product, drink/extra or Al-Haram item references an unknown image key;
//   - an assigned photograph has no processing job, no file, no generated metadata, or metadata that
//     does not match the processed file and its responsive variants;
//   - generated metadata exists for a file the registry does not assign.
// Generated metadata is never edited by hand: fix the registry or rerun `pnpm images:optimize:menu`.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { canonicalProductImages } from "../src/menu/data/catalog-images.ts";
import { productImageVariants } from "../src/menu/data/product-image-variants.ts";
import { products } from "../src/menu/data/products.ts";
import { extras } from "../src/menu/data/extras.ts";
import { haramCatalogItems as haramMenuItems } from "../src/menu/haram/data.ts";
import { assertJobsCoverRegistry, imageJobs } from "./process-menu-product-images.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const productsDirectory = path.join(root, "public", "menu", "assets", "products");
const errors: string[] = [];
const registry = canonicalProductImages as Record<string, { file: string } | null>;

const references = [
  ...products.map((item) => ({ label: `products.ts ${item.id}`, key: item.catalogId as string })),
  ...extras.map((item) => ({ label: `extras.ts ${item.id}`, key: item.catalogId as string })),
  ...haramMenuItems.map((item) => ({ label: `haram/data.ts ${item.id}`, key: item.catalogId as string }))
];
for (const reference of references) {
  if (typeof reference.key !== "string" || !reference.key) errors.push(`${reference.label}: missing image reference (catalogId)`);
  else if (!Object.hasOwn(registry, reference.key)) errors.push(`${reference.label}: unknown image key "${reference.key}"`);
}
const usersOf = (key: string): string => references.filter((reference) => reference.key === key).map((reference) => reference.label).join(", ") || "no menu record";

try { assertJobsCoverRegistry(imageJobs, registry); } catch (error) { errors.push((error as Error).message); }

const assigned = new Map<string, string[]>();
for (const [key, image] of Object.entries(registry)) if (image) assigned.set(image.file, [...(assigned.get(image.file) ?? []), key]);
for (const [file, keys] of assigned) {
  const where = `image key ${keys.map((key) => `"${key}"`).join(", ")} (${keys.map(usersOf).join("; ")})`;
  const original = path.join(productsDirectory, file);
  if (!fs.existsSync(original)) { errors.push(`${file}: file missing in public/menu/assets/products for ${where}`); continue; }
  const entry = productImageVariants[file];
  if (!entry) { errors.push(`${file}: no generated metadata in src/menu/data/product-image-variants.ts for ${where}; run pnpm images:optimize:menu`); continue; }
  const metadata = await sharp(original).metadata();
  if (metadata.width !== entry.width || metadata.height !== entry.height) {
    errors.push(`${file}: metadata says ${entry.width}x${entry.height} but the file is ${metadata.width}x${metadata.height} (${where})`);
  }
  for (const width of entry.variants) {
    const variant = path.join(productsDirectory, "responsive", file.replace(/\.webp$/, `-${width}w.webp`));
    if (!fs.existsSync(variant)) { errors.push(`${file}: responsive ${width}w variant missing (${where})`); continue; }
    const variantMetadata = await sharp(variant).metadata();
    const expectedHeight = Math.round(width * entry.height / entry.width);
    if (variantMetadata.width !== width || variantMetadata.height !== expectedHeight) {
      errors.push(`${file}: ${width}w variant is ${variantMetadata.width}x${variantMetadata.height}, expected ${width}x${expectedHeight} (${where})`);
    }
  }
}
for (const file of Object.keys(productImageVariants)) {
  if (!assigned.has(file)) errors.push(`${file}: generated metadata exists but no image key assigns this file; rerun pnpm images:optimize:menu`);
}

if (errors.length) {
  console.error("Product image validation failed:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log(JSON.stringify({ productImages: "passed", references: references.length, assignedPhotographs: assigned.size, textOnlyKeys: Object.values(registry).filter((image) => !image).length }));
