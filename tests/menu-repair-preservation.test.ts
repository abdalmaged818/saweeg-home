import { withApprovedBustanProductRows } from "./helpers/approved-branch-updates.ts";
import { withoutApprovedWinterMenu } from "./helpers/approved-winter-menu.ts";
import { approvedPhotoFor, approvedSharedArabicName } from "./helpers/approved-photos-names.ts";
import { withApprovedCoffeeRows } from "./helpers/approved-menu-redesign.ts";
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { parseHTML } from "linkedom";
import { createServer } from "vite";
import { products } from "../src/menu/data/products.ts";
import { extras } from "../src/menu/data/extras.ts";
import { categories } from "../src/menu/data/categories.ts";

// Captured from production main before the repair (tests/helpers/menu-catalog-capture.mjs).
const before = JSON.parse(fs.readFileSync("tests/fixtures/menu-repair-catalog-before.json", "utf8")).routes as
  Record<string, { products: { id: string; name: string; price: string; image: string | null }[]; extras: { name: string; price: string }[] }>;
const sorted = (rows: unknown[]) => rows.map((row) => JSON.stringify(row)).sort();

test("public Al-Maqsad and Bustan keep every product, name, price, photo and extra; order follows the catalog", async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  const previous = Object.getOwnPropertyDescriptor(globalThis, "document");
  try {
    const { renderMenuSections, renderExtras } = await vite.ssrLoadModule("/src/menu/templates/menu-page.ts");
    for (const language of ["ar", "en"] as const) {
      for (const branch of ["maqsed", "bustan"] as const) {
        const { document } = parseHTML("<html><body></body></html>");
        Object.defineProperty(globalThis, "document", { configurable: true, value: document });
        const sections = document.createElement("div");
        const extraList = document.createElement("div");
        renderMenuSections(sections, { branch, language }, products);
        renderExtras(extraList, { branch, language }, extras);
        const text = (element: Element | null) => element?.textContent?.replace(/\s+/g, " ").trim() ?? null;
        const rendered = [...sections.querySelectorAll("[data-product-id]")].map((card) => ({
          id: (card as HTMLElement).dataset.productId!,
          name: text(card.querySelector("h3")),
          // Selling price only: since the store/branch price release (2026-12-20) the branch price of the confirmed
          // shared products also carries a small "branch price" label; the amount is read as before.
          price: text(card.querySelector(".price-pair__amount") ?? card.querySelector(".product-card__price, .compact-product-card__price")),
          // Photograph identity = the approved file (data-product-image). Since the image delivery release the
          // browser may fetch a smaller variant of that same file; the original stays the largest candidate.
          image: card.querySelector("img")?.getAttribute("data-product-image") ?? null
        }));
        for (const image of sections.querySelectorAll("img[data-product-image]")) {
          const file = image.getAttribute("data-product-image")!;
          assert.ok(image.getAttribute("srcset")?.trim().endsWith(`/menu/assets/products/${file} ${image.getAttribute("width")}w`), file + ": approved original is the largest srcset candidate");
          assert.ok((image.getAttribute("src") ?? "").includes(file.replace(/\.webp$/, "")), file + ": src is a variant of the same photograph");
        }
        // Drinks/extras: text rows, or photo cards once an approved photograph is assigned (2026-12).
        const extraCards = [...extraList.querySelectorAll("[data-extra-id]")];
        const renderedExtras = extraCards.map((row) => ({ name: text(row.querySelector("h3")), price: text(row.querySelector("[class*='price']:not([class*='addition'])")) }));
        const route = `/menu/${language === "en" ? "en/" : ""}?branch=${branch}`;
        // Approved photographs and Arabic names release: exactly the fixture's Arabic names and photographs change.
        const approvedProducts = before[route].products.map((row) => {
          const key = products.find((product) => product.id === row.id)!.catalogId;
          return { ...row, name: language === "ar" ? approvedSharedArabicName(row.id, row.name) : row.name, image: approvedPhotoFor(key)?.file ?? row.image };
        });
        // Branch menu updates (2026-12-13): at Al-Bustan the chocolate cups become the Al-Maqsad mango cups.
        const maqsedRows = before[`/menu/${language === "en" ? "en/" : ""}?branch=maqsed`].products;
        const expectedProducts = branch === "bustan"
          ? withApprovedBustanProductRows(approvedProducts, (id) => { const row = maqsedRows.find((entry) => entry.id === id)!; return { ...row, name: language === "ar" ? approvedSharedArabicName(id, row.name) : row.name, image: approvedPhotoFor(id)?.file ?? row.image }; })
          : approvedProducts;
        // Winter menu release (2026-12-26): the winter product card is pinned in tests/winter-menu.test.ts.
        assert.deepEqual(sorted(withoutApprovedWinterMenu(rendered)), sorted(expectedProducts), route + " products, names, prices and photos unchanged");
        const branchExtras = extras.filter((extra) => extra.branches.includes(branch));
        assert.deepEqual(extraCards.map((row) => (row as HTMLElement).dataset.extraId), branchExtras.map((extra) => extra.id), route + " extras in order");
        // Menu redesign release: the Al-Bustan coffee-of-the-day row is now the hot and the cold row.
        const beforeExtras = branch === "bustan" ? withApprovedCoffeeRows(before[route].extras, language) : before[route].extras;
        assert.deepEqual(renderedExtras, beforeExtras.map((row, index) => ({ ...row, name: language === "ar" ? approvedSharedArabicName(branchExtras[index].id, row.name) : row.name })), route + " extras unchanged and in order");
        for (const [index, extra] of branchExtras.entries()) {
          assert.equal(extraCards[index].querySelector("img")?.getAttribute("data-product-image") ?? null, approvedPhotoFor(extra.catalogId)?.file ?? null, `${route} ${extra.id}: approved photograph`);
        }
        const catalogOrder = categories.filter((category) => category.id !== "drinks").flatMap((category) =>
          products.filter((product) => product.category === category.id && product.branches.includes(branch)).map((product) => product.id));
        assert.deepEqual(rendered.map((row) => row.id), catalogOrder, route + " follows the approved catalog sequence");
      }
    }
  } finally {
    if (previous) Object.defineProperty(globalThis, "document", previous); else Reflect.deleteProperty(globalThis, "document");
    await vite.close();
  }
});

test("before-repair fixture covers every menu route and the approved counts", () => {
  assert.equal(Object.keys(before).length, 28);
  for (const locale of ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"]) {
    assert.equal(before[`/menu/haram/${locale}/`].products.length, 35);
    assert.equal(before[`/menu/ipad/haram/${locale}/`].products.length, 35);
  }
});
