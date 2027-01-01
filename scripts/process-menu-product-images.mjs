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

/**
 * Square product photograph (image-readiness release, 2026-12). Reusable for every future square photo:
 *   squareProductImage("<image key>.png", "<image key>-YYYY-MM.webp")
 * The whole photo is kept (fit "contain", centred) on a square canvas; transparency is preserved by
 * default. The side is min(maxSide, usable source side): the longer source side for "contain", the
 * shorter for "cover" - never an upscale. The manifest records the real processed size.
 */
export const squareProductImage = (sourceName, outputName, { maxSide = 1400, fit = "contain", background = { r: 0, g: 0, b: 0, alpha: 0 } } = {}) => ({
  sourceName,
  outputName,
  square: true,
  maxSide,
  fit,
  background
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

export const imageJobs = [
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
  officialProductImage("talbinah-sachets.png", "talbinah-sachets.webp"),
  // Approved 2026-12 square photographs from the Google Sheets product database (column I Drive files),
  // one job per Drive file; see docs/menu-photo-name-reconciliation-2026-12.csv.
  squareProductImage("talbinah-ice-cream-cup-2026-12.png", "talbinah-ice-cream-cup-2026-12.webp"),
  squareProductImage("chocolate-ice-cream-cup-2026-12.png", "chocolate-ice-cream-cup-2026-12.webp"),
  squareProductImage("mixed-ice-cream-cup-2026-12.png", "mixed-ice-cream-cup-2026-12.webp"),
  squareProductImage("mango-ice-cream-cup-2026-12.png", "mango-ice-cream-cup-2026-12.webp"),
  squareProductImage("mango-ice-cream-biscuit-2026-12.png", "mango-ice-cream-biscuit-2026-12.webp"),
  squareProductImage("mixed-mango-ice-cream-cup-2026-12.png", "mixed-mango-ice-cream-cup-2026-12.webp"),
  squareProductImage("mixed-mango-ice-cream-biscuit-2026-12.png", "mixed-mango-ice-cream-biscuit-2026-12.webp"),
  squareProductImage("lotus-cheesecake-2026-12.png", "lotus-cheesecake-2026-12.webp"),
  squareProductImage("damkah-2026-12.png", "damkah-2026-12.webp"),
  squareProductImage("dates-with-saweeg-2026-12.png", "dates-with-saweeg-2026-12.webp"),
  squareProductImage("pecan-basbousa-2026-12.png", "pecan-basbousa-2026-12.webp"),
  squareProductImage("date-tart-2026-12.png", "date-tart-2026-12.webp"),
  squareProductImage("saweeg-maamoul-2026-12.png", "saweeg-maamoul-2026-12.webp"),
  squareProductImage("madini-crepe-cheese-2026-12.png", "madini-crepe-cheese-2026-12.webp"),
  squareProductImage("madini-crepe-signature-2026-12.png", "madini-crepe-signature-2026-12.webp"),
  squareProductImage("cold-talbinah-2026-12.png", "cold-talbinah-2026-12.webp"),
  squareProductImage("hot-talbinah-2026-12.png", "hot-talbinah-2026-12.webp"),
  // Winter product (owner photograph, 2026-12-26): kept whole and square.
  squareProductImage("talbinah-hot-chocolate-2026-12.png", "talbinah-hot-chocolate-2026-12.webp"),
  // Owner's Umm Ali with Talbinah photograph (2027-01-01), square 1024 source, unchanged.
  squareProductImage("umm-ali-talbinah-2027-01.png", "umm-ali-talbinah-2027-01.webp"),
  squareProductImage("hot-talbinah-one-liter-2026-12.png", "hot-talbinah-one-liter-2026-12.webp"),
  squareProductImage("talbinah-matcha-2026-12.png", "talbinah-matcha-2026-12.webp"),
  squareProductImage("saudi-coffee-2026-12.png", "saudi-coffee-2026-12.webp"),
  squareProductImage("turkish-coffee-plain-2026-12.png", "turkish-coffee-plain-2026-12.webp"),
  squareProductImage("turkish-coffee-with-milk-2026-12.png", "turkish-coffee-with-milk-2026-12.webp"),
  squareProductImage("coffee-of-the-day-hot-2026-12.png", "coffee-of-the-day-hot-2026-12.webp"),
  squareProductImage("coffee-of-the-day-cold-2026-12.png", "coffee-of-the-day-cold-2026-12.webp"),
  squareProductImage("tea-2026-12.png", "tea-2026-12.webp"),
  squareProductImage("tea-thermos-2026-12.png", "tea-thermos-2026-12.webp"),
  squareProductImage("bottled-water-2026-12.png", "bottled-water-2026-12.webp"),
  squareProductImage("saudi-coffee-dallah-with-sweets-2026-12.png", "saudi-coffee-dallah-with-sweets-2026-12.webp"),
  squareProductImage("saudi-coffee-dallah-2026-12.png", "saudi-coffee-dallah-2026-12.webp"),
  squareProductImage("talbinah-powder-sachet-2026-12.png", "talbinah-powder-sachet-2026-12.webp"),
  squareProductImage("saweeg-powder-sachet-2026-12.png", "saweeg-powder-sachet-2026-12.webp"),
  squareProductImage("mixed-nuts-sachet-2026-12.png", "mixed-nuts-sachet-2026-12.webp"),
  squareProductImage("al-jabirah-sachet-2026-12.png", "al-jabirah-sachet-2026-12.webp"),
  squareProductImage("safawi-dates-nuts-box-2026-12.png", "safawi-dates-nuts-box-2026-12.webp"),
  squareProductImage("ajwa-dates-nuts-box-2026-12.png", "ajwa-dates-nuts-box-2026-12.webp"),
  squareProductImage("al-jabirah-box-2026-12.png", "al-jabirah-box-2026-12.webp"),
  squareProductImage("gift-box-2026-12.png", "gift-box-2026-12.webp"),
  squareProductImage("saweeg-maamoul-box-2026-12.png", "saweeg-maamoul-box-2026-12.webp"),
  squareProductImage("pecan-basbousa-box-2026-12.png", "pecan-basbousa-box-2026-12.webp"),
  squareProductImage("sachet-box-2026-12.png", "sachet-box-2026-12.webp"),
  squareProductImage("date-tart-box-2026-12.png", "date-tart-box-2026-12.webp")
];

const fileExists = async (filePath) => {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
};

/** Every approved file in the central registry must have a processing job; names the image key if not. */
export const assertJobsCoverRegistry = (jobs, registry) => {
  const outputs = new Set(jobs.map((job) => job.outputName));
  const missing = Object.entries(registry).filter(([, image]) => image && !outputs.has(image.file));
  if (missing.length) {
    throw new Error("Assigned product images without a processing job in scripts/process-menu-product-images.mjs: " +
      missing.map(([key, image]) => `${key} -> ${image.file}`).join(", "));
  }
};

/**
 * Processes jobs into outputDirectory (+ responsive/), returning the manifest entries of the files in
 * activeOutputs. Exported so tests can run it on temporary fixtures; the CLI below runs it for the real
 * catalogue. With verifyOnly, nothing is written and every output must already match byte for byte.
 */
export const processImageJobs = async ({ jobs, sourceDirectory, outputDirectory, activeOutputs, verifyOnly = false, log = console.log }) => {
  if (new Set(jobs.map(job => job.outputName)).size !== jobs.length) {
    throw new Error("Duplicate image processor output filename");
  }
  const responsiveDirectory = path.join(outputDirectory, "responsive");
  if (!verifyOnly) await fs.mkdir(responsiveDirectory, { recursive: true });
  const variantManifest = {};
  const composedPipelines = new Map();
  for (const job of jobs) {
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
    } else if (job.square) {
      const shouldSwapDimensions = metadata.orientation !== undefined && metadata.orientation >= 5 && metadata.orientation <= 8;
      const orientedWidth = shouldSwapDimensions ? metadata.height : metadata.width;
      const orientedHeight = shouldSwapDimensions ? metadata.width : metadata.height;
      const usableSide = job.fit === "cover" ? Math.min(orientedWidth, orientedHeight) : Math.max(orientedWidth, orientedHeight);
      outputWidth = Math.min(job.maxSide, usableSide);
      outputHeight = outputWidth;
      pipeline = pipeline.resize({
        width: outputWidth,
        height: outputHeight,
        fit: job.fit,
        position: "centre",
        background: job.background
      });
      summary = `square ${job.fit}, source ${orientedWidth}x${orientedHeight}, no upscaling`;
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
    log(`${job.sourceName} -> ${job.outputName} (${outputWidth}x${outputHeight}, ${summary}, ${Math.round(outputStats.size / 1024)} KB)`);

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
      log(`  responsive ${file} (${width}x${height}, ${Math.round(buffer.length / 1024)} KB)`);
    }
    // Dimensions recorded from the processed file itself, never from the job's intended size.
    variantManifest[job.outputName] = { width: outputMetadata.width, height: outputMetadata.height, variants };
  }
  return variantManifest;
};

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const verifyOnly = process.argv.includes("--verify");
  if (process.argv.includes("--manifest")) {
    console.log(JSON.stringify(imageJobs));
    process.exit(0);
  }
  // The central registry is read now, so a key assigned in catalog-images.ts is what decides which
  // files get responsive variants and manifest entries.
  assertJobsCoverRegistry(imageJobs, canonicalProductImages);
  const activeOutputs = new Set(Object.values(canonicalProductImages).flatMap(image => image ? [image.file] : []));
  const variantManifest = await processImageJobs({ jobs: imageJobs, sourceDirectory, outputDirectory, activeOutputs, verifyOnly });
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
  // Responsive variants are generated outputs: only those of currently assigned photographs may exist.
  // A replaced photograph keeps its full-size original (retainedLegacyImageOutputs) but loses its variants.
  const expectedVariants = new Set(Object.entries(variantManifest).flatMap(([file, entry]) => entry.variants.map(width => file.replace(/\.webp$/, `-${width}w.webp`))));
  const responsiveDirectory = path.join(outputDirectory, "responsive");
  const stale = (await fs.readdir(responsiveDirectory)).filter(file => !expectedVariants.has(file)).sort();
  if (verifyOnly) {
    if (stale.length) throw new Error("Stale responsive variants (no assigned photograph): " + stale.join(", ") + "; run pnpm images:optimize:menu");
  } else {
    for (const file of stale) await fs.rm(path.join(responsiveDirectory, file));
    if (stale.length) console.log(`removed ${stale.length} stale responsive variants`);
  }
}
