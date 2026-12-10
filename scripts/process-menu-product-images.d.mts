// Types for the parts of process-menu-product-images.mjs used by TypeScript (verify-product-images.ts, tests).
export interface ImageJob { sourceName: string; outputName: string; [option: string]: unknown; }
export interface ManifestEntry { width: number; height: number; variants: number[]; }
export const RESPONSIVE_WIDTHS: number[];
export const imageJobs: ImageJob[];
export function squareProductImage(
  sourceName: string,
  outputName: string,
  options?: { maxSide?: number; fit?: "contain" | "cover"; background?: { r: number; g: number; b: number; alpha: number } }
): ImageJob;
export function assertJobsCoverRegistry(jobs: ImageJob[], registry: Record<string, { file: string } | null>): void;
export function processImageJobs(options: {
  jobs: ImageJob[];
  sourceDirectory: string;
  outputDirectory: string;
  activeOutputs: Set<string>;
  verifyOnly?: boolean;
  log?: (message: string) => void;
}): Promise<Record<string, ManifestEntry>>;
