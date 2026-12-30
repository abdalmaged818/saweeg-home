import type { Locale } from "../types/site.ts";
import { siteConfig } from "../config/site.ts";
import { getCopy } from "../i18n/index.ts";
import { createPathFor } from "./routes.ts";
import { articles, publishedArticles, type Article, type ArticleLink } from "../seo/articles.ts";
import { escapeHtml } from "../seo/html.ts";
import { storeLinks } from "../seo/links.ts";
import { seoUi, talbinahCopy } from "../seo/content.ts";
import { activePhotos, type ProductPhoto } from "../seo/product-images.ts";
import type { ProductImageKey } from "../menu/data/catalog-images.ts";
import { menuPath, renderBreadcrumbs, renderLink, renderPhoto, type Crumb } from "../seo/components.ts";

export const articlePathFor = (prefix: string, locale: Locale, slug: string): string => `${prefix}${locale === "en" ? "en/" : ""}blog/${slug}/`;
export const articleCanonicalFor = (locale: Locale, slug: string): string => `${siteConfig.brand.origin}${articlePathFor("/", locale, slug)}`;

const photo = (key: ProductImageKey): ProductPhoto | undefined => activePhotos.find((item) => item.key === key);
export const articleHero = (article: Article): ProductPhoto => {
  const hero = photo(article.heroImage);
  if (!hero) throw new Error(`Article ${article.slug} needs an active hero photograph: ${article.heroImage}`);
  return hero;
};
export const articlePhotos = (article: Article): ProductPhoto[] => {
  const keys = [article.heroImage, ...article.text.ar.sections.flatMap((section) => section.photos ?? [])];
  return [...new Set(keys)].flatMap((key) => photo(key) ?? []);
};
export const articleCrumbs = (article: Article, locale: Locale): Crumb[] => [{ name: seoUi[locale].home, page: "home" }, { name: getCopy(locale).nav.blog, page: "blog" }, { name: article.text[locale].title, page: null }];
export const formatDate = (iso: string, locale: Locale): string =>
  new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Riyadh" }).format(new Date(iso));

const linkTarget = (to: ArticleLink, locale: Locale, prefix: string): string => {
  if (to.startsWith("store:")) return storeLinks[to.slice(6) as keyof typeof storeLinks][locale];
  if (to === "menu") return menuPath(locale);
  return createPathFor(prefix)(locale, to as "gallery" | "talbinah" | "branches");
};

export const renderArticlePage = (article: Article, locale: Locale, prefix: string): string => {
  const text = article.text[locale], hero = articleHero(article);
  const author = locale === "ar" ? "فريق سويق" : "The Saweeg team";
  const related = article.related.flatMap((slug) => publishedArticles.find((item) => item.slug === slug) ?? []);
  const paragraphs = (items: string[]): string => items.map((item) => `<p>${escapeHtml(item)}</p>`).join("");
  return `<article class="seo-article"><div class="container seo-article__shell">${renderBreadcrumbs(articleCrumbs(article, locale), locale, prefix)}
      <header><h1 id="page-title">${escapeHtml(text.title)}</h1><p class="seo-article__meta"><span>${author}</span><span aria-hidden="true">•</span><time datetime="${article.published}">${formatDate(article.published, locale)}</time></p></header>
      <figure class="seo-article__hero">${renderPhoto(hero, locale, { sizes: "(min-width: 800px) 720px, 92vw", eager: true, high: true })}<figcaption>${escapeHtml(hero.text[locale].caption)}</figcaption></figure>
      ${paragraphs(text.intro)}
      ${text.sections.map((section) => {
        const photos = (section.photos ?? []).flatMap((key) => photo(key) ?? []);
        return `<section><h2>${escapeHtml(section.title)}</h2>${paragraphs(section.paragraphs)}${photos.length ? `<div class="seo-article__photos seo-article__photos--${photos.length}">${photos.map((item) => `<figure>${renderPhoto(item, locale, { sizes: photos.length === 1 ? "(min-width: 800px) 460px, 92vw" : "(min-width: 800px) 240px, 46vw" })}<figcaption>${escapeHtml(item.text[locale].caption)}</figcaption></figure>`).join("")}</div>` : ""}${section.links?.length ? `<p class="seo-article__links">${section.links.map((link) => renderLink(linkTarget(link.to, locale, prefix), link.label, locale, "seo-inline-link", link.to.startsWith("store:") ? "store_click" : "")).join("")}</p>` : ""}</section>`;
      }).join("")}
      <div class="seo-article__closing">${paragraphs(text.closing)}</div>
      <aside class="talbinah-allergen" aria-label="${talbinahCopy[locale].allergenTitle}"><p><strong>${talbinahCopy[locale].allergenTitle}:</strong> ${escapeHtml(talbinahCopy[locale].allergen)}</p></aside>
      ${article.references.length ? `<section><h2>${locale === "ar" ? "المراجع" : "References"}</h2><ul>${article.references.map((item) => `<li>${renderLink(item.url, item.label[locale], locale, "seo-inline-link")}</li>`).join("")}</ul></section>` : ""}
      ${related.length ? `<section><h2>${locale === "ar" ? "مقالات ذات صلة" : "Related articles"}</h2><ul>${related.map((item) => `<li>${renderLink(articlePathFor(prefix, locale, item.slug), item.text[locale].title, locale, "seo-inline-link")}</li>`).join("")}</ul></section>` : ""}
    </div></article>`;
};
export const findArticle = (slug: string): Article | undefined => articles.find((article) => article.slug === slug && article.status === "published");
