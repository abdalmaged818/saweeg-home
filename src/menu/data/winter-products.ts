import { productCopyFor, type ContentLocale } from "../content/product-copy.ts";

/**
 * Winter products (2026-12-26): shown in the winter section at the top of every menu and given the restrained
 * winter card accent (styles/product-experience.css, .pe-card--winter). One list for public, Al-Haram and iPad.
 */
export const winterCatalogIds: readonly string[] = ["talbinah-hot-chocolate"];

export const isWinterProduct = (catalogId: string): boolean => winterCatalogIds.includes(catalogId);

/**
 * Marks a winter card and adds its approved localized description (from content/product-copy.ts, the same text
 * as the product dialog) under the name, so the featured card's information panel is not empty.
 */
export const decorateWinterCard = (card: HTMLElement, catalogId: string, locale: string): void => {
  if (!isWinterProduct(catalogId)) return;
  card.classList.add("pe-card--winter");
  const description = productCopyFor(catalogId, locale as ContentLocale).description;
  const name = card.querySelector("h3");
  if (!description || !name) return;
  const summary = document.createElement("p");
  summary.className = "pe-winter-summary";
  summary.textContent = description;
  name.after(summary);
};
