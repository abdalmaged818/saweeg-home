import { storeReferencePrice } from "../data/store-reference-prices.ts";

/**
 * Two-price presentation for products sold in both the online store and the branches (2026-12-20).
 * One shared helper for the public menus, Al-Haram, the iPad menus and the product dialog.
 *
 * - The branch selling price keeps the existing price element and treatment and is never struck through.
 * - The online-store reference price is a quieter separate line with a line-through, labelled as the store price.
 * - Both amounts use the page's own priceLabel, so currency text and number formatting are unchanged.
 * - The line-through is presentation only (CSS). The visible labels name each amount for screen readers,
 *   because the store amount is a current price elsewhere, not a removed or outdated one.
 */
export type PriceLocale = "ar" | "en" | "ur" | "id" | "bn" | "tr" | "fa" | "fr" | "ms" | "ru";

export interface PriceComparisonLabels { store: string; branch: string }

export const priceComparisonLabels: Record<PriceLocale, PriceComparisonLabels> = {
  ar: { store: "سعر المتجر", branch: "سعر الفرع" },
  en: { store: "Online store", branch: "Branch price" },
  ur: { store: "آن لائن اسٹور", branch: "برانچ قیمت" },
  id: { store: "Toko online", branch: "Harga cabang" },
  bn: { store: "অনলাইন স্টোর", branch: "শাখার মূল্য" },
  tr: { store: "Online mağaza", branch: "Şube fiyatı" },
  fa: { store: "فروشگاه اینترنتی", branch: "قیمت شعبه" },
  fr: { store: "Boutique en ligne", branch: "Prix en magasin" },
  ms: { store: "Kedai dalam talian", branch: "Harga cawangan" },
  ru: { store: "Интернет-магазин", branch: "Цена в филиале" }
};

export interface PriceComparison {
  labels: PriceComparisonLabels;
  storeText: string;
  branchText: string;
}

/** The comparison for one product, or undefined when it keeps the normal single price. */
export const priceComparisonFor = (
  catalogId: string,
  branchPrice: number,
  locale: string,
  priceLabel: (price: number) => string
): PriceComparison | undefined => {
  const store = storeReferencePrice(catalogId, branchPrice);
  if (store === undefined) return undefined;
  const labels = priceComparisonLabels[locale as PriceLocale] ?? priceComparisonLabels.en;
  return { labels, storeText: priceLabel(store), branchText: priceLabel(branchPrice) };
};

const span = (className: string, text: string): HTMLSpanElement => {
  const element = document.createElement("span");
  element.className = className;
  element.textContent = text;
  return element;
};

/**
 * Labels the existing branch price element: a small "branch price" label above the unchanged amount.
 * The element keeps its classes, so the notch, card and dialog price styles still apply.
 */
export const labelBranchPrice = (price: HTMLElement, comparison: PriceComparison): void => {
  price.classList.add("price-pair__branch");
  price.replaceChildren(span("price-pair__label", comparison.labels.branch), span("price-pair__amount", comparison.branchText));
};

/** The quiet online-store reference line: label, then the struck-through store amount. */
export const createStoreReference = (comparison: PriceComparison, className = ""): HTMLParagraphElement => {
  const line = document.createElement("p");
  line.className = `price-pair__store ${className}`.trim();
  line.append(span("price-pair__label", comparison.labels.store), " ", span("price-pair__struck", comparison.storeText));
  return line;
};

/** Accessible open-button text: "<branch label> <amount>, <store label> <amount>". */
export const comparisonSpeech = (comparison: PriceComparison, separator: string): string =>
  `${comparison.labels.branch} ${comparison.branchText}${separator}${comparison.labels.store} ${comparison.storeText}`;
