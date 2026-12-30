import type { Locale, PageId } from "../types/site.ts";
import { siteConfig } from "../config/site.ts";
import { getCopy } from "../i18n/index.ts";
import { canonicalFor } from "../pages/routes.ts";
import { renderDocument } from "../pages/document.ts";
import { renderBlogPage } from "../pages/blog.ts";
import { renderBranchesPage } from "../pages/branches.ts";
import { galleryCrumbs, renderGalleryPage } from "../pages/gallery.ts";
import { productsCrumbs, renderProductsPage } from "../pages/products.ts";
import { landingHero, landingPhotos, renderTalbinahPage, talbinahCrumbs } from "../pages/talbinah.ts";
import { articleCanonicalFor, articleCrumbs, articleHero, articlePathFor, articlePhotos, findArticle, renderArticlePage } from "../pages/article.ts";
import { blogIndexIndexable, publishedArticles } from "./articles.ts";
import { crumbUrls, experienceImagePath, type Crumb } from "./components.ts";
import { catalogCopy, experiencePhotos } from "./content.ts";
import { hadithReference } from "./links.ts";
import { catalogSections, photosIn, talbinahSections, type ProductPhoto } from "./product-images.ts";
import { absolute, branchNodes, imageNode, itemListNode, menuItemNode, organizationId, photoNode, type SchemaNode } from "./schema.ts";

const stylesheets = ["src/styles/talbinah.css"];

/** Public pages that search engines may index; the blog index waits for enough articles. */
export const isIndexable = (page: PageId): boolean => page !== "blog" || blogIndexIndexable;

const galleryPhotos = (): ProductPhoto[] => talbinahSections.flatMap((section) => photosIn(section));
const catalogPhotos = (): ProductPhoto[] => catalogSections.flatMap((section) => photosIn(section));

const document = (page: PageId, locale: Locale, prefix: string, content: string, crumbs: Crumb[], hero: ProductPhoto, pageNode: SchemaNode, graph: SchemaNode[]): string => renderDocument({
  locale, page, prefix, content, stylesheets,
  socialImage: absolute(hero.path), socialImageAlt: hero.text[locale].alt, socialImageWidth: hero.width, socialImageHeight: hero.height,
  breadcrumbs: crumbUrls(crumbs, locale, canonicalFor(locale, page)),
  pageNode: { description: getCopy(locale).meta[page].description, primaryImageOfPage: photoNode(hero, locale), ...pageNode }, graph
});

/** Renders the pages owned by this module, or undefined for every other page. */
export const renderSeoPage = (page: PageId, locale: Locale, prefix: string): string | undefined => {
  const canonical = canonicalFor(locale, page);
  if (page === "talbinah") return document(page, locale, prefix, renderTalbinahPage(locale, prefix), talbinahCrumbs(locale), landingHero(),
    { about: { "@type": "Thing", name: locale === "ar" ? "التلبينة النبوية" : "Prophetic Talbinah", alternateName: locale === "ar" ? ["التلبينة", "Talbinah"] : ["Talbina", "Talbinah", "التلبينة"] }, publisher: { "@id": organizationId }, citation: hadithReference, mainEntity: { "@id": `${canonical}#products-list` } },
    [itemListNode(`${canonical}#products-list`, landingPhotos().map((photo) => menuItemNode(photo, locale))), ...branchNodes(locale)]);
  if (page === "gallery") return document(page, locale, prefix, renderGalleryPage(locale, prefix), galleryCrumbs(locale), galleryPhotos()[0],
    { "@type": "CollectionPage", mainEntity: { "@id": `${canonical}#photos` } },
    [itemListNode(`${canonical}#photos`, [
      ...galleryPhotos().map((photo) => photoNode(photo, locale)),
      ...experiencePhotos.map((photo) => imageNode(experienceImagePath(photo), photo.width, photo.height, photo.text[locale].alt, photo.text[locale].caption, locale))
    ])]);
  if (page === "products") return document(page, locale, prefix, renderProductsPage(locale, prefix), productsCrumbs(locale), photosIn("sweets").find((photo) => photo.key === "dates-with-saweeg") ?? catalogPhotos()[0],
    { "@type": "CollectionPage", mainEntity: { "@id": `${canonical}#menu` } },
    [{ "@type": "Menu", "@id": `${canonical}#menu`, name: catalogCopy[locale].h1, url: canonical, inLanguage: locale, provider: { "@id": organizationId },
      hasMenuSection: catalogSections.filter((section) => photosIn(section).length > 0).map((section) => ({ "@type": "MenuSection", name: catalogCopy[locale].sections[section].title, hasMenuItem: photosIn(section).map((photo) => menuItemNode(photo, locale)) })) }]);
  if (page === "branches") return renderDocument({ locale, page, prefix, content: renderBranchesPage(locale, getCopy(locale), prefix), graph: branchNodes(locale) });
  if (page === "blog") return renderDocument({ locale, page, prefix, content: renderBlogPage(getCopy(locale), locale, prefix), stylesheets, noIndex: !isIndexable("blog") });
  return undefined;
};

export const renderArticleDocument = (slug: string, locale: Locale, prefix: string): string => {
  const article = findArticle(slug);
  if (!article) throw new Error(`Missing published article: ${slug}`);
  const text = article.text[locale], hero = articleHero(article), canonical = articleCanonicalFor(locale, slug);
  return renderDocument({
    locale, page: "blog", prefix, content: renderArticlePage(article, locale, prefix), stylesheets,
    title: `${text.seoTitle}`, description: text.description, canonical,
    alternateAr: articleCanonicalFor("ar", slug), alternateEn: articleCanonicalFor("en", slug),
    localeSwitchPath: articlePathFor(prefix, locale === "ar" ? "en" : "ar", slug),
    socialImage: absolute(hero.path), socialImageAlt: hero.text[locale].alt, socialImageWidth: hero.width, socialImageHeight: hero.height,
    articleHeadline: text.title, breadcrumbs: crumbUrls(articleCrumbs(article, locale), locale, canonical),
    pageNode: { "@type": "BlogPosting", "@id": `${canonical}#article`, description: text.description, datePublished: article.published, dateModified: article.modified, author: { "@id": organizationId }, image: articlePhotos(article).map((photo) => absolute(photo.path)) }
  });
};

/**
 * Image sitemap (Google image extension: only image:loc is supported). Every active Saweeg product
 * photograph is listed once per language, on the page that presents it; sizes in srcset are not listed
 * separately because they are the same photograph.
 */
export const imageSitemapEntries = (): { page: string; images: string[] }[] => (["ar", "en"] as const).flatMap((locale) => {
  const inSitemap = (photos: ProductPhoto[]): string[] => photos.filter((photo) => photo.sitemap).map((photo) => absolute(photo.path));
  return [
    { page: canonicalFor(locale, "talbinah"), images: inSitemap(landingPhotos()) },
    { page: canonicalFor(locale, "gallery"), images: [...inSitemap(galleryPhotos()), ...experiencePhotos.map((photo) => absolute(experienceImagePath(photo)))] },
    { page: canonicalFor(locale, "products"), images: inSitemap(catalogPhotos()) },
    ...publishedArticles.map((article) => ({ page: articleCanonicalFor(locale, article.slug), images: inSitemap(articlePhotos(article)) }))
  ];
});
export const buildImageSitemap = (): string => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${imageSitemapEntries().map(({ page, images }) => `  <url><loc>${page}</loc>\n${images.map((image) => `    <image:image><image:loc>${image}</image:loc></image:image>`).join("\n")}\n  </url>`).join("\n")}
</urlset>
`;

/** Pages created in this phase, for build checks: output file and canonical URL. */
export const seoOutputs = (["ar", "en"] as const).flatMap((locale) => [
  ...(["talbinah", "gallery", "products"] as const).map((page) => canonicalFor(locale, page)),
  ...publishedArticles.map((article) => articleCanonicalFor(locale, article.slug))
]).map((url) => ({ url, file: `${url.slice(siteConfig.brand.origin.length + 1)}index.html` }));
