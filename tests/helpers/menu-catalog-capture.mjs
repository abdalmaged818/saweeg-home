// Captures the rendered catalogue of every menu route: product id, visible name, price text and
// photo file, in DOM order. Used to prove that the repair changes no product, price, availability
// or image mapping (compare against tests/fixtures/menu-repair-catalog-before.json).
export const haramLocales = ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"];
export const catalogRoutes = [
  "/menu/?branch=maqsed", "/menu/?branch=bustan", "/menu/en/?branch=maqsed", "/menu/en/?branch=bustan",
  ...haramLocales.map((locale) => `/menu/haram/${locale}/`),
  "/menu/ipad/maqsed/ar/", "/menu/ipad/maqsed/en/", "/menu/ipad/bustan/ar/", "/menu/ipad/bustan/en/",
  ...haramLocales.map((locale) => `/menu/ipad/haram/${locale}/`)
];

export const captureCatalog = async (page) => page.evaluate(() => {
  const text = (element) => element?.textContent.replace(/\s+/g, " ").trim() ?? null;
  const products = [...document.querySelectorAll("[data-product-id]")].map((card) => ({
    id: card.dataset.productId,
    name: text(card.querySelector("h3")),
    // Selling price only: the confirmed shared products' branch price also carries a small "branch price" label
    // since the store/branch price release (2026-12-20); the amount is read as before.
    price: text(card.querySelector(".price-pair__amount") ?? card.querySelector(".product-card__price, .compact-product-card__price, .haram-product__price, .sm-price")),
    // Photograph identity: the approved file. Renderers expose it as data-product-image since the image
    // delivery release (the browser may download a smaller variant of the same file).
    image: (() => { const image = card.querySelector("img"); return image ? image.dataset.productImage ?? image.getAttribute("src")?.split("/").pop() ?? null : null; })()
  }));
  // Public drinks/extras: text rows, or photo cards once an approved photograph is assigned (2026-12).
  const extraCards = [...document.querySelectorAll("[data-extra-id]")];
  const extras = extraCards.map((row) => ({
    name: text(row.querySelector("h3")),
    price: text(row.querySelector(".extra-row__price, .product-card__price"))
  }));
  // Ids in page order (not part of the preservation key; the historical fixture has none).
  return { products, extras, extraIds: extraCards.map((row) => row.dataset.extraId) };
});

/** Order-insensitive identity used for preservation: same products, names, prices and photos. */
export const catalogKey = (entry) => JSON.stringify(entry);
export const sortedCatalog = (capture) => ({
  products: capture.products.map(catalogKey).sort(),
  extras: capture.extras.map(catalogKey).sort()
});
