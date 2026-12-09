import { assetUrl } from "../config/site.ts";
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

export const productImageSource = (file: string): ProductImageSource => {
  const entry = productImageVariants[file];
  const original = assetUrl(productsPath + file);
  if (!entry) return { src: original, srcset: "", width: 1400, height: 1050 };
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

/** Sets the delivery attributes in the order browsers expect (loading/sizes before srcset/src). */
export const applyProductImage = (image: HTMLImageElement, file: string, options: ProductImageOptions): void => {
  const source = productImageSource(file);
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
};

/** Layout-accurate `sizes` for each renderer. Keep in step with the grid rules named beside them. */
export const productImageSizes = {
  // src/menu/styles/layout.css .product-grid: 2 columns, 3 from 640px, 4 from 1024px (container max 1180px).
  publicMenu: "(min-width: 1024px) min(24vw, 280px), (min-width: 640px) 31vw, 47vw",
  // src/menu/haram/haram.css .haram-product-grid--media: same column steps as the public menu.
  publicHaram: "(min-width: 1024px) min(24vw, 280px), (min-width: 640px) 31vw, 47vw",
  // src/menu/styles/ipad.css .sm-grid: 2 columns, 3 from 600px, 4 from 940px, content max 1100px.
  ipad: "(min-width: 1100px) 251px, (min-width: 940px) calc((100vw - 96px) / 4), (min-width: 600px) calc((100vw - 80px) / 3), calc((100vw - 44px) / 2)"
} as const;
