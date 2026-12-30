import { siteConfig } from "../config/site.ts";
import { renderIcon } from "../components/icons.ts";
import { renderResponsiveImage } from "../components/responsive-image.ts";
import { goCopy } from "../content/go-redesign.ts";
import { getCopy } from "../i18n/index.ts";
import { canonicalFor, createPathFor, participationPathFor } from "../pages/routes.ts";
import type { BranchId, Locale, PageId } from "../types/site.ts";
import { seoUi, type ExperiencePhoto } from "./content.ts";
import { escapeHtml } from "./html.ts";
import { storeLinkByImage, storeLinks } from "./links.ts";
import type { ProductPhoto } from "./product-images.ts";

export const branchOrder: BranchId[] = ["haram", "maqsed", "bustan"];

export const branchMenuPath = (branch: BranchId, locale: Locale): string =>
  branch === "haram" ? `/menu/haram/${locale}/`
    : locale === "en" ? siteConfig.links[`${branch}Menu`].replace("/menu/?", "/menu/en/?") : siteConfig.links[`${branch}Menu`];
export const branchMapUrl = (branch: BranchId): string => siteConfig.links[`${branch}Map`];
export const menuPath = (locale: Locale): string => locale === "en" ? "/menu/en/" : siteConfig.links.menu;

/** A crawlable link; external links open in a new tab and say so to screen readers. */
export const renderLink = (href: string, label: string, locale: Locale, className = "text-link", analytics = ""): string => {
  const external = href.startsWith("https://");
  return `<a class="${className}" href="${escapeHtml(href)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}${analytics ? ` data-analytics-event="${analytics}"` : ""}>${escapeHtml(label)}${external ? `<span aria-hidden="true"> ↗</span><span class="visually-hidden"> (${seoUi[locale].newTab})</span>` : ""}</a>`;
};

export interface Crumb { name: string; page: PageId | null; url?: string }
export const renderBreadcrumbs = (crumbs: Crumb[], locale: Locale, prefix: string): string => {
  const pathFor = createPathFor(prefix);
  return `<nav class="breadcrumbs" aria-label="${seoUi[locale].breadcrumb}">${crumbs.map((crumb, index) =>
    index === crumbs.length - 1 || !crumb.page
      ? `<span aria-current="page">${escapeHtml(crumb.name)}</span>`
      : `<a href="${pathFor(locale, crumb.page)}">${escapeHtml(crumb.name)}</a><span aria-hidden="true">/</span>`).join("")}</nav>`;
};
export const crumbUrls = (crumbs: Crumb[], locale: Locale, canonical: string): { name: string; url: string }[] =>
  crumbs.map((crumb, index) => ({ name: crumb.name, url: index === crumbs.length - 1 || !crumb.page ? canonical : canonicalFor(locale, crumb.page) }));

export interface PhotoOptions { sizes: string; eager?: boolean; high?: boolean }
/** Full-size approved photograph in `src` (one stable URL for search), responsive widths in `srcset`. */
export const renderPhoto = (photo: ProductPhoto, locale: Locale, { sizes, eager = false, high = false }: PhotoOptions): string =>
  `<img src="${photo.path}" srcset="${photo.srcset}" sizes="${sizes}" alt="${escapeHtml(photo.text[locale].alt)}" width="${photo.width}" height="${photo.height}" loading="${eager ? "eager" : "lazy"}"${high ? ' fetchpriority="high"' : ""} decoding="async">`;

export const cardSizes = "(min-width: 1024px) 280px, (min-width: 700px) 31vw, 46vw";

const servedAt = (photo: ProductPhoto, locale: Locale): string =>
  photo.branches.map((branch) => seoUi[locale].branch[branch]).join(locale === "ar" ? "، " : ", ");

/** One product photograph with its name, text, branches and a single destination. */
export const renderProductCard = (photo: ProductPhoto, locale: Locale, text: "description" | "caption", eager = false): string => {
  const ui = seoUi[locale], storeKey = storeLinkByImage[photo.key];
  const link = storeKey
    ? renderLink(storeLinks[storeKey][locale], ui.inStore, locale, "seo-card__link", "store_click")
    : renderLink(branchMenuPath(photo.branches[0], locale), ui.inMenu, locale, "seo-card__link", "menu_click");
  const serving = photo.serving[locale];
  return `<li class="seo-card" id="${photo.key}" data-product-photo="${photo.key}"><figure>
      <div class="seo-card__media">${renderPhoto(photo, locale, { sizes: cardSizes, eager })}${photo.winter ? `<span class="seo-card__badge">${ui.winter}</span>` : ""}</div>
      <figcaption><h3>${escapeHtml(photo.text[locale].title)}</h3><p>${escapeHtml(text === "description" ? photo.description[locale] : photo.text[locale].caption)}</p>
      <p class="seo-card__meta">${text === "description" && serving && serving.length <= 28 ? `<span>${ui.serving} ${escapeHtml(serving)}</span>` : ""}<span>${ui.servedAt} ${servedAt(photo, locale)}</span></p></figcaption></figure>${link}</li>`;
};
export const renderProductGrid = (photos: ProductPhoto[], locale: Locale, text: "description" | "caption", eager = 0): string =>
  `<ul class="seo-grid">${photos.map((photo, index) => renderProductCard(photo, locale, text, index < eager)).join("")}</ul>`;

export const experienceImagePath = (photo: ExperiencePhoto): string => `/${photo.base}${photo.responsive ? "-1440.webp" : ""}`;
export const renderExperienceCard = (photo: ExperiencePhoto, locale: Locale, prefix: string): string => {
  const text = photo.text[locale];
  const href = photo.page === "branches" ? createPathFor(prefix)(locale, "branches") : participationPathFor(prefix, locale, photo.page);
  const image = photo.responsive
    ? renderResponsiveImage({ prefix, base: photo.base, alt: escapeHtml(text.alt), width: photo.width, height: photo.height, sizes: "(min-width: 900px) 280px, (min-width: 700px) 46vw, 92vw" })
    : `<img src="${prefix}${photo.base}" alt="${escapeHtml(text.alt)}" width="${photo.width}" height="${photo.height}" loading="lazy" decoding="async">`;
  return `<li class="seo-card seo-card--portrait"><figure><div class="seo-card__media">${image}</div><figcaption><p>${escapeHtml(text.caption)}</p></figcaption></figure>${renderLink(href, text.link, locale, "seo-card__link")}</li>`;
};

/** Branch summary cards, read from the same verified copy as the branches page. */
export const renderBranchSummaries = (locale: Locale): string => {
  const ui = goCopy[locale], copy = getCopy(locale);
  return `<ul class="seo-branches">${branchOrder.map((branch) => `<li class="branch-card" id="branch-${branch}">
      <h3>${ui.branchNames[branch]}</h3><p class="branch-card__location">${renderIcon("pin")}${ui.branchLocations[branch]}</p>
      <div class="branch-hours"><p class="seo-branch-hours__title">${renderIcon("clock")}${ui.hours}</p>${branch === "haram" ? `<p>${ui.aroundClock}</p>` : `<dl>${ui.schedules[branch].map(([label, time]) => `<div><dt>${label}</dt><dd>${time}</dd></div>`).join("")}</dl>`}</div>
      <div class="branch-actions"><a class="button button-primary" href="${branchMenuPath(branch, locale)}" data-analytics-event="branch_menu_click" data-analytics-label="${branch}">${copy.branches.menuCta}</a>
      <a class="button button-outline" href="${branchMapUrl(branch)}" target="_blank" rel="noopener noreferrer" data-analytics-event="branch_map_click" data-analytics-label="${branch}">${copy.branches.locationCta}<span aria-hidden="true">↗</span></a></div></li>`).join("")}</ul>`;
};
