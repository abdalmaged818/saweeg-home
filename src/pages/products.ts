import type { Locale } from "../types/site.ts";
import { createPathFor } from "./routes.ts";
import { catalogCopy, seoUi } from "../seo/content.ts";
import { catalogSections, photosIn } from "../seo/product-images.ts";
import { menuPath, renderBreadcrumbs, renderLink, renderProductGrid, type Crumb } from "../seo/components.ts";

export const productsCrumbs = (locale: Locale): Crumb[] => [{ name: seoUi[locale].home, page: "home" }, { name: seoUi[locale].products, page: "products" }];

export const renderProductsPage = (locale: Locale, prefix: string): string => {
  const copy = catalogCopy[locale], pathFor = createPathFor(prefix);
  const sections = catalogSections.filter((section) => photosIn(section).length > 0);
  return `<div class="talbinah-page"><div class="container">${renderBreadcrumbs(productsCrumbs(locale), locale, prefix)}
      <header class="section-heading seo-page-heading"><span class="eyebrow">${copy.eyebrow}</span><h1 id="page-title">${copy.h1}</h1><p>${copy.intro}</p></header>
      <nav class="seo-jump" aria-label="${copy.jump}">${sections.map((section) => `<a href="#${section}">${copy.sections[section].title}</a>`).join("")}</nav>
      ${sections.map((section, index) => `<section class="section" id="${section}" aria-labelledby="${section}-title"><div class="section-heading"><h2 id="${section}-title">${copy.sections[section].title}</h2><p>${copy.sections[section].text}</p></div>${renderProductGrid(photosIn(section), locale, "description", index === 0 ? 2 : 0)}</section>`).join("")}
      <div class="seo-pair"><section class="seo-next" aria-labelledby="talbinah-title"><h2 id="talbinah-title">${copy.talbinahTitle}</h2><p>${copy.talbinah}</p>${renderLink(pathFor(locale, "talbinah"), copy.talbinahLink, locale)}</section>
      <section class="seo-next" aria-labelledby="menu-title"><h2 id="menu-title">${copy.menuTitle}</h2><p>${copy.menu}</p>${renderLink(menuPath(locale), copy.menuLink, locale, "text-link", "menu_click")}</section></div>
    </div></div>`;
};
