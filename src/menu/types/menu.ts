import type { ProductImageKey } from "../data/catalog-images.ts";

export type Language = "ar" | "en";

export type BranchId = "maqsed" | "bustan" | "haram";

export type CategoryId =
  | "winter"
  | "talbinah"
  | "sweets"
  | "boxes"
  | "ready"
  | "drinks";

export interface Branch {
  id: BranchId;
  nameAr: string;
  nameEn: string;
}

export interface Category {
  id: CategoryId;
  nameAr: string;
  nameEn: string;
}

interface ProductBase {
  id: string;
  /**
   * Required image reference: a key of canonicalProductImages (data/catalog-images.ts). Whether the
   * card shows a photograph or is text-only is decided there, never by a per-product flag.
   */
  catalogId: ProductImageKey;
  nameAr: string;
  nameEn: string;
  quantityAr?: string;
  quantityEn?: string;
  noteAr?: string;
  noteEn?: string;
  price: number;
  category: Exclude<CategoryId, "drinks">;
  branches: BranchId[];
}

export type Product = ProductBase;

export interface Extra {
  id: string;
  /** Required image reference, same rules as Product.catalogId. */
  catalogId: ProductImageKey;
  nameAr: string;
  nameEn: string;
  quantityAr?: string;
  quantityEn?: string;
  price: number;
  branches: BranchId[];
}

export interface AppState {
  language: Language;
  branch: BranchId;
}
