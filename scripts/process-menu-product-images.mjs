import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { canonicalProductImages } from "../src/menu/data/catalog-images.ts";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDirectory = path.join(projectRoot, "assets-source", "menu", "product-images");
const outputDirectory = path.join(projectRoot, "public", "menu", "assets", "products");
const WEBP_QUALITY = 86;
// Responsive delivery (2026-12). Widths come from measured card sizes: iPad cards render at
// 232-252 CSS px (464-504 device px at 2x), public phone cards at 171 CSS px (513 px at 3x),
// public desktop cards at about 277 CSS px. 400/560/800 cover these without upscaling; the approved
// full-size file stays the largest srcset candidate. Variants are composed with the same crop, fit and
// background as the approved file and resized once from the lossless composition (no re-compression
// of an already compressed WebP).
export const RESPONSIVE_WIDTHS = [400, 560, 800];
const VARIANT_QUALITY = 80;
const responsiveDirectory = path.join(outputDirectory, "responsive");
const variantManifestPath = path.join(projectRoot, "src", "menu", "data", "product-image-variants.ts");
const variantName = (outputName, width) => outputName.replace(/\.webp$/, `-${width}w.webp`);
const CANVAS_COLOR = { r: 247, g: 247, b: 245, alpha: 1 };
const OFFICIAL_PRODUCT_BACKGROUND = { r: 251, g: 245, b: 238, alpha: 1 };

const officialProductImage = (sourceName, outputName) => ({
  sourceName,
  outputName,
  width: 1400,
  height: 1050,
  fullFrame: true,
  fit: "contain",
  background: OFFICIAL_PRODUCT_BACKGROUND
});

const suppliedIceCreamImage = (sourceName, outputName) => ({
  sourceName,
  outputName,
  width: 1080,
  height: 1080,
  fullFrame: true,
  fit: "contain",
  background: { r: 0, g: 0, b: 0, alpha: 0 }
});

const suppliedProductImage = (sourceName, outputName, extract, fit = "contain") => ({
  sourceName,
  outputName,
  width: 1400,
  height: 1050,
  extract,
  fit,
  background: OFFICIAL_PRODUCT_BACKGROUND
});

const imageJobs = [
  officialProductImage("talbinah-nabawi-powder.png", "talbinah-powder.webp"),
  officialProductImage("talbinah-matcha.png", "talbinah-matcha.webp"),
  officialProductImage("hot-talbinah-one-liter.png", "hot-talbinah-one-liter.webp"),
  officialProductImage("mixed-caramelized-nuts-pack.png", "mixed-caramelized-nuts-pack.webp"),
  officialProductImage("damkah-2026-09.png", "damkah-2026-09.webp"),
  officialProductImage("talbinah-ice-cream-2026-09.png", "talbinah-ice-cream-2026-09.webp"),
  suppliedProductImage(
    "talbinah-ice-cream-biscuit-2026-10.png",
    "talbinah-ice-cream-biscuit-2026-10.webp",
    { left: 240, top: 80, width: 600, height: 950 }
  ),
  suppliedProductImage(
    "talbinah-matcha-2026-10.png",
    "talbinah-matcha-2026-10.webp",
    { left: 200, top: 200, width: 680, height: 820 }
  ),
  suppliedProductImage(
    "talbinah-sachet-box-2026-10.png",
    "talbinah-sachet-box-2026-10.webp",
    { left: 40, top: 200, width: 1000, height: 750 },
    "cover"
  ),
  suppliedIceCreamImage(
    "chocolate-ice-cream-cup-2026-10-refresh.png",
    "chocolate-ice-cream-cup-2026-10-refresh.webp"
  ),
  suppliedIceCreamImage(
    "chocolate-ice-cream-biscuit-2026-10-refresh.png",
    "chocolate-ice-cream-biscuit-2026-10-refresh.webp"
  ),
  suppliedIceCreamImage(
    "mixed-ice-cream-cup-2026-10-refresh.png",
    "mixed-ice-cream-cup-2026-10-refresh.webp"
  ),
  suppliedIceCreamImage(
    "mixed-ice-cream-biscuit-2026-10-refresh.png",
    "mixed-ice-cream-biscuit-2026-10-refresh.webp"
  ),
  officialProductImage("saweeg-powder.png", "sawiq-powder.webp"),
  officialProductImage("gift-box-2026-09.png", "gift-box-2026-09.webp"),
  officialProductImage("al-jabirah-box.png", "al-jabirah-box.webp"),
  officialProductImage("date-pecan-tart-box.png", "date-pecan-tart-box.webp"),
  officialProductImage("maamoul-box-2026-09.png", "maamoul-box-2026-09.webp"),
  officialProductImage("cold-talbinah-2026-09.png", "cold-talbinah-2026-09.webp"),
  officialProductImage("hot-talbinah-2026-09.png", "hot-talbinah-2026-09.webp"),
  officialProductImage(
    "talbinah-lotus-cheesecake-2026-09.png",
    "talbinah-lotus-cheesecake-2026-09.webp"
  ),
  officialProductImage("dates-with-saweeg-2026-09.png", "dates-with-saweeg-2026-09.webp"),
  officialProductImage("الجابرة تلبينة.jpg", "haram-al-jabirah-sachet.webp"),
  officialProductImage("بوكس بسبوسه.jpg", "haram-pecan-basbousa-box.webp"),
  {
    sourceName: "كريب مديني أجبان.jpg",
    outputName: "madini-crepe-cheese.webp",
    width: 1400,
    height: 1050,
    extract: { left: 100, top: 650, width: 1960, height: 1470 },
    fit: "cover"
  },
  {
    sourceName: "كريب مديني سجنتشر.jpg",
    outputName: "madini-crepe-signature.webp",
    width: 1400,
    height: 1050,
    extract: { left: 120, top: 530, width: 1920, height: 1440 },
    fit: "cover"
  },
  officialProductImage(
    "safawi-dates-gift-box-2026-09.png",
    "safawi-dates-gift-box-2026-09.webp"
  ),
  officialProductImage(
    "talbinah-sachet-box-12-2026-09.png",
    "talbinah-sachet-box-12-2026-09.webp"
  ),
  officialProductImage("talbinah-sachets.png", "talbinah-sachets.webp")
];

const fileExists = async (filePath) => {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
};

const verifyOnly = process.argv.includes("--verify");
if (new Set(imageJobs.map(job => job.outputName)).size !== imageJobs.length) {
  throw new Error("Duplicate image processor output filename");
}
if (process.argv.includes("--manifest")) {
  console.log(JSON.stringify(imageJobs));
  process.exit(0);
}
if (!verifyOnly) await fs.mkdir(responsiveDirectory, { recursive: true });
const activeOutputs = new Set(Object.values(canonicalProductImages).flatMap(image => image ? [image.file] : []));
const variantManifest = {};
const composedPipelines = new Map();

for (const job of imageJobs) {
  const sourcePath = path.join(sourceDirectory, job.sourceName);
  const outputPath = path.join(outputDirectory, job.outputName);
  if (!(await fileExists(sourcePath))) throw new Error(`Missing source image: ${sourcePath}`);

  const metadata = await sharp(sourcePath).metadata();
  if (!metadata.width || !metadata.height) throw new Error(`Could not read image dimensions: ${sourcePath}`);

  let pipeline = sharp(sourcePath).rotate().toColourspace("srgb");
  let outputWidth = job.width;
  let outputHeight = job.height;
  let summary;
  let outputBuffer;

  if (job.fullFrame) {
    pipeline = pipeline.resize({
      width: job.width,
      height: job.height,
      fit: job.fit,
      position: "centre",
      background: job.background
    });
    summary = "contain, full source image";
  } else if (job.extract) {
    pipeline = pipeline.extract(job.extract).resize({
      width: job.width,
      height: job.height,
      fit: job.fit,
      position: "centre",
      background: job.background ?? CANVAS_COLOR
    });
    summary = `${job.fit}, crop ${job.extract.left}/${job.extract.top}/${job.extract.width}/${job.extract.height}`;
  } else {
    const shouldSwapDimensions = metadata.orientation !== undefined && metadata.orientation >= 5 && metadata.orientation <= 8;
    const orientedWidth = shouldSwapDimensions ? metadata.height : metadata.width;
    const orientedHeight = shouldSwapDimensions ? metadata.width : metadata.height;
    const cropSide = Math.min(orientedWidth, orientedHeight);
    const cropLeft = Math.round((orientedWidth - cropSide) / 2);
    const cropTop = Math.round((orientedHeight - cropSide) * (job.verticalCrop ?? 0.5));
    outputWidth = Math.min(1400, cropSide);
    outputHeight = outputWidth;
    pipeline = pipeline.extract({ left: cropLeft, top: cropTop, width: cropSide, height: cropSide }).resize({
      width: outputWidth,
      height: outputHeight,
      fit: "cover",
      withoutEnlargement: true
    });
    summary = `square crop ${cropLeft}/${cropTop}/${cropSide}`;
  }

  const composedPipeline = pipeline.clone();
  composedPipelines.set(job.outputName, () => composedPipeline.clone());
  outputBuffer ??= await pipeline.webp({ quality: WEBP_QUALITY, effort: 6, smartSubsample: true }).toBuffer();
  const outputMetadata = await sharp(outputBuffer).metadata();
  if (outputMetadata.format !== "webp" || outputMetadata.width !== outputWidth || outputMetadata.height !== outputHeight) {
    throw new Error(`Image verification failed: ${job.outputName}`);
  }

  if (verifyOnly) {
    const existing = await fs.readFile(outputPath);
    if (!existing.equals(outputBuffer)) throw new Error(`Processed image differs from approved bytes: ${job.outputName}`);
  } else {
    await fs.writeFile(outputPath, outputBuffer);
  }
  const outputStats = await fs.stat(outputPath);
  console.log(`${job.sourceName} -> ${job.outputName} (${outputWidth}x${outputHeight}, ${summary}, ${Math.round(outputStats.size / 1024)} KB)`);

  // Retained legacy outputs are not displayed, so they get no responsive variants.
  if (!activeOutputs.has(job.outputName)) continue;
  const composed = await composedPipelines.get(job.outputName)().raw().toBuffer({ resolveWithObject: true });
  const variants = [];
  for (const width of RESPONSIVE_WIDTHS.filter(candidate => candidate < outputWidth)) {
    const height = Math.round(width * outputHeight / outputWidth);
    const buffer = await sharp(composed.data, { raw: composed.info })
      .resize({ width, height, fit: "fill", kernel: "lanczos3" })
      .webp({ quality: VARIANT_QUALITY, alphaQuality: 90, effort: 6, smartSubsample: true })
      .toBuffer();
    const file = variantName(job.outputName, width);
    const target = path.join(responsiveDirectory, file);
    if (verifyOnly) {
      const existing = await fs.readFile(target).catch(() => null);
      if (!existing || !existing.equals(buffer)) throw new Error(`Responsive variant missing or outdated: ${file}`);
    } else {
      await fs.writeFile(target, buffer);
    }
    variants.push(width);
    console.log(`  responsive ${file} (${width}x${height}, ${Math.round(buffer.length / 1024)} KB)`);
  }
  variantManifest[job.outputName] = { width: outputWidth, height: outputHeight, variants };
}

const manifestSource = `// Generated by scripts/process-menu-product-images.mjs. Do not edit by hand:
// run \`pnpm images:optimize:menu\` after changing product images, then \`--verify\`.
export interface ProductImageVariantEntry { width: number; height: number; variants: readonly number[]; }
export const productImageVariants: Readonly<Record<string, ProductImageVariantEntry>> = ${JSON.stringify(variantManifest, null, 2)};
`;
if (verifyOnly) {
  const existing = await fs.readFile(variantManifestPath, "utf8").catch(() => "");
  if (existing !== manifestSource) throw new Error("src/menu/data/product-image-variants.ts is outdated; run pnpm images:optimize:menu");
} else {
  await fs.writeFile(variantManifestPath, manifestSource);
}
