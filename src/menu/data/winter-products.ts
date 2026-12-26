import { priceComparisonFor } from "../scripts/price-comparison.ts";
import { createRiyalAmount } from "../scripts/riyal-symbol.ts";

/**
 * Winter products (2026-12-26): shown in the winter section at the top of every menu with the winter card
 * (styles/product-experience.css, .pe-card--winter). One list for public, Al-Haram and iPad.
 */
export const winterCatalogIds: readonly string[] = ["talbinah-hot-chocolate"];

export const isWinterProduct = (catalogId: string): boolean => winterCatalogIds.includes(catalogId);

const digitsOf = (text: string): string => text.match(/[\d٠-٩۰-۹০-৯]+/)?.[0] ?? text;

const create = (tag: string, className: string, text?: string): HTMLElement => {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};

/**
 * Winter card (owner refinements, 2026-12-26): winter brown card with cream type and a framed photograph;
 * no offer line and no description on the card (the dialog keeps it in full); the selling price large and bold, the before price
 * smaller and struck through, both with the Saudi Riyal symbol and without visible labels. The standard price
 * notch and reference line stay in the DOM (shared behaviour, text-card fallback) but are hidden on this card;
 * screen readers get the labelled prices from visually hidden text.
 */
export const decorateWinterCard = (card: HTMLElement, catalogId: string, locale: string, price: number, priceLabel: (price: number) => string): void => {
  if (!isWinterProduct(catalogId)) return;
  card.classList.add("pe-card--winter");
  const name = card.querySelector("h3");
  const comparison = priceComparisonFor(catalogId, price, locale, priceLabel);
  if (!name || !comparison) return;

  const block = create("div", "pe-winter-price");
  const now = create("p", "pe-winter-price__now");
  now.append(create("span", "pe-visually-hidden", `${comparison.labels.branch} ${comparison.branchText}`));
  const nowVisual = createRiyalAmount(digitsOf(comparison.branchText), "pe-winter-price__amount");
  nowVisual.setAttribute("aria-hidden", "true");
  now.append(nowVisual);
  const was = create("p", "pe-winter-price__was");
  was.append(create("span", "pe-visually-hidden", `${comparison.labels.store} ${comparison.storeText}`));
  const wasVisual = createRiyalAmount(digitsOf(comparison.storeText), "pe-winter-price__struck");
  wasVisual.setAttribute("aria-hidden", "true");
  was.append(wasVisual);
  block.append(now, was);
  name.after(block);
};
