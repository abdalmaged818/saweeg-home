import { referencePriceFor, type ReferencePriceKind } from "../data/store-reference-prices.ts";

/**
 * Two-price presentation for products sold in both the online store and the branches (2026-12-20).
 * One shared helper for the public menus, Al-Haram, the iPad menus and the product dialog.
 *
 * - The branch selling price keeps the existing price element and treatment and is never struck through.
 * - The online-store reference price is a quieter separate line labelled "before"; only its amount is crossed by one
 *   terracotta line (the label and the selling price never are).
 * - Both amounts use the page's own priceLabel, so currency text and number formatting are unchanged.
 * - The line-through is presentation only (CSS). The visible labels name each amount for screen readers,
 *   because the store amount is a current price elsewhere, not a removed or outdated one.
 */
export type PriceLocale = "ar" | "en" | "ur" | "id" | "bn" | "tr" | "fa" | "fr" | "ms" | "ru";

export interface PriceComparisonLabels { store: string; branch: string }

export const priceComparisonLabels: Record<PriceLocale, PriceComparisonLabels> = {
  // Owner wording (2026-12-20, second brief): "before" for the higher reference amount, "after" for the selling price.
  ar: { store: "السعر قبل", branch: "السعر بعد" },
  en: { store: "Before", branch: "After" },
  ur: { store: "پہلے", branch: "بعد" },
  id: { store: "Sebelum", branch: "Sesudah" },
  bn: { store: "আগে", branch: "পরে" },
  tr: { store: "Önce", branch: "Sonra" },
  fa: { store: "قبل", branch: "بعد" },
  fr: { store: "Avant", branch: "Après" },
  ms: { store: "Sebelum", branch: "Selepas" },
  ru: { store: "До", branch: "После" }
};

export interface PriceComparison {
  /** online-store: confirmed store price of the same package; owner-approved: explicit owner before price. */
  kind: ReferencePriceKind;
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
  const reference = referencePriceFor(catalogId, branchPrice);
  if (!reference) return undefined;
  const labels = priceComparisonLabels[locale as PriceLocale] ?? priceComparisonLabels.en;
  return { kind: reference.kind, labels, storeText: priceLabel(reference.amount), branchText: priceLabel(branchPrice) };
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

/** The quiet reference line: "before" label, then the crossed-out reference amount (amount and currency only). */
export const createStoreReference = (comparison: PriceComparison, className = ""): HTMLParagraphElement => {
  const line = document.createElement("p");
  line.className = `price-pair__store ${className}`.trim();
  line.dataset.referenceKind = comparison.kind;
  line.append(span("price-pair__label", comparison.labels.store), " ", span("price-pair__struck", comparison.storeText));
  return line;
};

/** Accessible open-button text: "<after label> <amount>, <before label> <amount>" (same wording as shown). */
export const comparisonSpeech = (comparison: PriceComparison, separator: string): string =>
  `${comparison.labels.branch} ${comparison.branchText}${separator}${comparison.labels.store} ${comparison.storeText}`;
