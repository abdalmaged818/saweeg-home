import type { Locale } from "../types/site.ts";
import { createPathFor } from "./routes.ts";
import { articlePathFor } from "./article.ts";
import { renderResponsiveImage } from "../components/responsive-image.ts";
import { talbinahCopy, experiencePhotos, seoUi } from "../seo/content.ts";
import { publishedArticles } from "../seo/articles.ts";
import { escapeHtml } from "../seo/html.ts";
import { hadithReference, storeLinks } from "../seo/links.ts";
import { activePhotos, type ProductPhoto } from "../seo/product-images.ts";
import { menuPath, renderBranchSummaries, renderBreadcrumbs, renderLink, renderPhoto, renderProductGrid, type Crumb } from "../seo/components.ts";
import type { ProductImageKey } from "../menu/data/catalog-images.ts";

/** Landing selection, in the approved order; the gallery holds every variant. Inactive items drop out. */
const selection: ProductImageKey[] = ["hot-talbinah", "cold-talbinah", "talbinah-ice-cream-cup", "lotus-cheesecake", "talbinah-matcha", "talbinah-hot-chocolate", "talbinah-powder-sachet", "al-jabirah-sachet", "sachet-box", "al-jabirah-box"];
export const landingPhotos = (): ProductPhoto[] => selection.flatMap((key) => activePhotos.filter((photo) => photo.key === key));
export const landingHero = (): ProductPhoto => landingPhotos()[0] ?? activePhotos[0];
export const talbinahCrumbs = (locale: Locale): Crumb[] => [{ name: seoUi[locale].home, page: "home" }, { name: seoUi[locale].talbinah, page: "talbinah" }];

export const renderTalbinahPage = (locale: Locale, prefix: string): string => {
  const copy = talbinahCopy[locale], pathFor = createPathFor(prefix), hero = landingHero();
  const storefront = experiencePhotos[0], article = publishedArticles.find((item) => item.slug === "talbinah-experience");
  const paragraphs = (items: string[]): string => items.map((item) => `<p>${escapeHtml(item)}</p>`).join("");
  return `<div class="talbinah-page">
    <div class="container">${renderBreadcrumbs(talbinahCrumbs(locale), locale, prefix)}
      <section class="talbinah-hero" aria-labelledby="page-title">
        <div class="talbinah-hero__copy"><span class="eyebrow">${copy.eyebrow}</span><h1 id="page-title">${copy.h1}</h1><p>${escapeHtml(copy.intro)}</p>
          <div class="button-row"><a class="button button-primary" href="${menuPath(locale)}" data-analytics-event="menu_click">${copy.heroMenu}</a><a class="button button-outline" href="${pathFor(locale, "gallery")}">${copy.heroGallery}</a></div></div>
        <figure class="talbinah-hero__media">${renderPhoto(hero, locale, { sizes: "(min-width: 900px) 520px, 92vw", eager: true, high: true })}<figcaption>${copy.heroCaption}</figcaption></figure>
      </section>
      <section class="section talbinah-text" id="what-is-talbinah" aria-labelledby="what-title"><h2 id="what-title">${copy.whatTitle}</h2>${paragraphs(copy.what)}
        <p class="talbinah-reference">${copy.hadithLabel} ${renderLink(hadithReference, copy.hadithLink, locale, "seo-inline-link")}</p>
        <p>${copy.guideLead} ${renderLink(storeLinks.guide[locale], copy.guideLink, locale, "seo-inline-link", "store_click")}</p></section>
    </div>
    <section class="section talbinah-band" aria-labelledby="saweeg-title"><div class="container talbinah-split">
      <div><h2 id="saweeg-title">${copy.saweegTitle}</h2><p>${escapeHtml(copy.saweeg)}</p>${renderLink(pathFor(locale, "about"), copy.aboutLink, locale)}</div>
      <figure>${renderResponsiveImage({ prefix, base: "assets/participations/umrah-forum-2026/umrah-forum-2026-gallery-03", alt: copy.toppingAlt, width: 1440, height: 1800, sizes: "(min-width: 900px) 420px, 92vw", className: "talbinah-photo" })}<figcaption>${copy.toppingCaption}</figcaption></figure>
    </div></section>
    <section class="section" id="products" aria-labelledby="products-title"><div class="container">
      <div class="section-heading"><h2 id="products-title">${copy.productsTitle}</h2><p>${copy.productsText}</p></div>
      ${renderProductGrid(landingPhotos(), locale, "description")}
      <p class="seo-after-grid">${renderLink(pathFor(locale, "gallery"), copy.galleryLink, locale, "button button-outline")}</p>
      <p>${copy.iceCreamLead} ${renderLink(storeLinks.iceCreamStory[locale], copy.iceCreamLink, locale, "seo-inline-link", "store_click")}</p>
    </div></section>
    <section class="section talbinah-band" id="at-home" aria-labelledby="home-title"><div class="container talbinah-split">
      <div><h2 id="home-title">${copy.homeTitle}</h2>${paragraphs(copy.home)}${renderLink(storeLinks.category[locale], copy.storeLink, locale, "text-link", "store_click")}</div>
      <div class="talbinah-steps"><h3>${copy.stepsTitle}</h3><ol>${copy.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol><p>${copy.stepsNote}</p></div>
    </div></section>
    <section class="section" id="visit" aria-labelledby="visit-title"><div class="container">
      <div class="talbinah-visit"><div class="section-heading"><h2 id="visit-title">${copy.visitTitle}</h2><p>${escapeHtml(copy.visit)}</p>${renderLink(pathFor(locale, "branches"), copy.branchesLink, locale)}</div>
      <figure><img class="talbinah-photo" src="${prefix}${storefront.base}" alt="${copy.storefrontAlt}" width="${storefront.width}" height="${storefront.height}" loading="lazy" decoding="async"><figcaption>${copy.storefrontCaption}</figcaption></figure></div>
      ${renderBranchSummaries(locale)}
    </div></section>
    <div class="container"><aside class="talbinah-allergen" aria-labelledby="allergen-title"><h2 id="allergen-title">${copy.allergenTitle}</h2><p>${escapeHtml(copy.allergen)}</p></aside>
      <section class="section talbinah-text" id="faq" aria-labelledby="faq-title"><h2 id="faq-title">${copy.faqTitle}</h2>
        ${copy.faq.map(({ q, a }) => `<div class="talbinah-question"><h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p></div>`).join("")}</section>
      ${article ? `<p class="talbinah-article">${copy.articleLead} ${renderLink(articlePathFor(prefix, locale, article.slug), copy.articleLink, locale, "seo-inline-link")}</p>` : ""}</div>
  </div>`;
};
