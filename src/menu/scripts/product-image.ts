import { assetUrl } from "../config/site.ts";
import { canonicalImageFor, type CanonicalProductImage } from "../data/catalog-images.ts";
import { productImageVariants } from "../data/product-image-variants.ts";

/**
 * One place that turns an approved product-image file (from catalog-images.ts) into the attributes a
 * renderer needs: src, srcset, intrinsic size. The photograph identity never changes here; only the
 * delivered width does. Renderers pass their own `sizes`, because each layout has its own columns.
 */
export interface ProductImageSource {
  src: string;
  srcset: string;
  width: number;
  height: number;
}

const productsPath = "assets/products/";

/**
 * Delivery attributes for one approved file. Width and height always come from the generated metadata
 * of the processed file (square, 4:3 or any other composition); there is no guessed default size.
 * Returns undefined when the file has no generated metadata.
 */
export const productImageSource = (file: string): ProductImageSource | undefined => {
  const entry = productImageVariants[file];
  if (!entry) return undefined;
  const original = assetUrl(productsPath + file);
  const variant = (width: number): string => assetUrl(`${productsPath}responsive/${file.replace(/\.webp$/, `-${width}w.webp`)}`);
  const candidates = [...entry.variants.map((width) => `${variant(width)} ${width}w`), `${original} ${entry.width}w`];
  const middle = entry.variants.includes(800) ? variant(800) : original;
  return { src: middle, srcset: candidates.join(", "), width: entry.width, height: entry.height };
};

export interface ProductImageOptions {
  sizes: string;
  /** "eager" only for images the renderer has confirmed are on the first screen. */
  loading?: "eager" | "lazy";
  fetchPriority?: "high" | "low" | "auto";
}

export interface ResolvedProductPhoto {
  image: CanonicalProductImage;
  source: ProductImageSource;
}

const reported = new Set<string>();

/**
 * THE image decision for every product card in every menu (public Al-Maqsad/Bustan, public Al-Haram,
 * all iPad menus). Input is the product's explicit catalogId; output is either the approved photograph
 * with its delivery metadata, or undefined = text-only card.
 *   - registry entry null           -> undefined (intentional, silent)
 *   - unknown catalogId             -> throws (data error; caught at build time by tsc and tests)
 *   - photograph without metadata   -> undefined + console.error (the build validation
 *                                      scripts/verify-product-images.ts normally stops this first)
 */
export const resolveProductPhoto = (catalogId: string): ResolvedProductPhoto | undefined => {
  const image = canonicalImageFor(catalogId);
  if (!image) return undefined;
  const source = productImageSource(image.file);
  if (!source) {
    if (!reported.has(image.file)) {
      reported.add(image.file);
      console.error(`Product image "${image.file}" (image key "${catalogId}") has no generated metadata; showing a text-only card. Run pnpm images:optimize:menu.`);
    }
    return undefined;
  }
  return { image, source };
};

/**
 * Sets the delivery attributes in the order browsers expect (loading/sizes before srcset/src).
 * Returns false, without touching the element, when the file has no generated metadata.
 */
export const applyProductImage = (image: HTMLImageElement, file: string, options: ProductImageOptions): boolean => {
  const source = productImageSource(file);
  if (!source) return false;
  image.loading = options.loading ?? "lazy";
  image.decoding = "async";
  if (options.fetchPriority) image.fetchPriority = options.fetchPriority;
  image.width = source.width;
  image.height = source.height;
  image.dataset.productImage = file;
  if (source.srcset) {
    image.sizes = options.sizes;
    image.srcset = source.srcset;
  }
  image.src = source.src;
  return true;
};

/** Layout-accurate `sizes` for each renderer. Keep in step with the grid rules named beside them. */
export const productImageSizes = {
  // src/menu/styles/layout.css .product-grid: 2 columns, 3 from 640px, 4 from 1024px (container max 1180px).
  publicMenu: "(min-width: 1024px) min(24vw, 280px), (min-width: 640px) 31vw, 47vw",
  // src/menu/haram/haram.css .haram-product-grid--media: same column steps as the public menu.
  publicHaram: "(min-width: 1024px) min(24vw, 280px), (min-width: 640px) 31vw, 47vw",
  // src/menu/styles/ipad.css .sm-grid: 2 columns, 3 from 600px, 4 from 940px, content max 1100px.
  // Product dialog (scripts/product-detail.ts, styles/product-experience.css): full width on phones,
  // a sheet of at most 680px (and 66vh) from 700px.
  publicDetail: "(min-width: 700px) min(680px, 66vh), 100vw",
  ipadDetail: "(min-width: 700px) min(680px, 66vh), 100vw",
  ipad: "(min-width: 1100px) 251px, (min-width: 940px) calc((100vw - 96px) / 4), (min-width: 600px) calc((100vw - 80px) / 3), calc((100vw - 44px) / 2)"
} as const;
