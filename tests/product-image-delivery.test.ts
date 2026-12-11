import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import sharp from "sharp";
import { canonicalProductImages } from "../src/menu/data/catalog-images.ts";
import { productImageVariants } from "../src/menu/data/product-image-variants.ts";
import { productImageSizes, productImageSource } from "../src/menu/scripts/product-image.ts";

const active = [...new Set(Object.values(canonicalProductImages).flatMap((image) => image ? [image.file] : []))].sort();

test("every active photograph has responsive variants and no retained legacy output gets any", () => {
  assert.deepEqual(Object.keys(productImageVariants).sort(), active);
});

test("variants exist, are WebP, never upscale, and keep the approved aspect ratio", async () => {
  for (const [file, entry] of Object.entries(productImageVariants)) {
    const original = await sharp(`public/menu/assets/products/${file}`).metadata();
    assert.equal(original.width, entry.width, file); assert.equal(original.height, entry.height, file);
    assert(entry.variants.length > 0 && entry.variants.every((width) => width < entry.width), file + ": no upscaling");
    for (const width of entry.variants) {
      const variant = `public/menu/assets/products/responsive/${file.replace(/\.webp$/, `-${width}w.webp`)}`;
      const metadata = await sharp(variant).metadata();
      assert.equal(metadata.format, "webp"); assert.equal(metadata.width, width);
      assert.equal(metadata.height, Math.round(width * entry.height / entry.width), variant + ": aspect ratio");
      assert.equal(Boolean(metadata.hasAlpha), Boolean(original.hasAlpha), variant + ": transparency preserved");
      assert(fs.statSync(variant).size < fs.statSync(`public/menu/assets/products/${file}`).size, variant + ": smaller than the original");
    }
  }
});

test("one helper builds src/srcset for every renderer; the approved original is the largest candidate", () => {
  // Approved photographs release (2026-12): the talbinah cup now uses its square 1024 px photograph.
  const source = productImageSource("talbinah-ice-cream-cup-2026-12.webp")!;
  assert.equal(source.src, "/menu/assets/products/responsive/talbinah-ice-cream-cup-2026-12-800w.webp");
  assert.equal(source.srcset, [400, 560, 800].map((width) => `/menu/assets/products/responsive/talbinah-ice-cream-cup-2026-12-${width}w.webp ${width}w`).concat("/menu/assets/products/talbinah-ice-cream-cup-2026-12.webp 1024w").join(", "));
  assert.deepEqual([source.width, source.height], [1024, 1024]);
  // A replaced photograph keeps its original file but no longer has delivery metadata (no guessed size).
  assert.equal(productImageSource("talbinah-ice-cream-2026-09.webp"), undefined);
  for (const renderer of ["src/menu/templates/menu-page.ts", "src/menu/haram/render.ts", "src/menu/ipad-main.ts"]) {
    const code = fs.readFileSync(renderer, "utf8");
    assert.match(code, /applyProductImage\(/, renderer); assert.doesNotMatch(code, /assets\/products\//, renderer + ": no hand-built product image path");
  }
});

test("iPad sizes mirror the kiosk grid breakpoints", () => {
  const css = fs.readFileSync("src/menu/styles/ipad.css", "utf8");
  assert.match(css, /@media \(min-width: 600px\) \{ \.sm-grid \{ grid-template-columns: repeat\(3/);
  assert.match(css, /@media \(min-width: 940px\) \{ \.sm-grid \{ grid-template-columns: repeat\(4/);
  assert.match(css, /--sm-max: 1100px/);
  assert.match(productImageSizes.ipad, /\(min-width: 940px\) calc\(\(100vw - 96px\) \/ 4\)/);
  assert.match(productImageSizes.ipad, /\(min-width: 600px\) calc\(\(100vw - 80px\) \/ 3\)/);
});
