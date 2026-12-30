// SEO and image search foundation: content, registry, schema and sitemap rules that do not need a browser.
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { parseHTML } from "linkedom";
import { canonicalProductImages } from "../src/menu/data/catalog-images.ts";
import { activePhotos, isTalbinahPhoto, productPhotos, productImageText } from "../src/seo/product-images.ts";
import { articles, blogIndexIndexable, minimumForIndex, publishedArticles } from "../src/seo/articles.ts";
import { articlePhotos } from "../src/pages/article.ts";
import { buildImageSitemap, imageSitemapEntries, renderSeoPage } from "../src/seo/pages.ts";
import { branchHours } from "../src/seo/schema.ts";
import { goCopy } from "../src/content/go-redesign.ts";
import { talbinahCopy } from "../src/seo/content.ts";
import { siteConfig } from "../src/config/site.ts";

test("every photograph is described once, in both languages, with unique alternative text", () => {
  const files = new Set(Object.values(canonicalProductImages).flatMap((image) => image ? [image.file] : []));
  assert.equal(productPhotos.length, files.size, "one record per photograph, never per size");
  assert.equal(new Set(productPhotos.map((photo) => photo.file)).size, files.size);
  assert.deepEqual(Object.keys(productImageText).sort(), Object.keys(canonicalProductImages).sort());
  for (const locale of ["ar", "en"] as const) {
    const alts = productPhotos.map((photo) => photo.text[locale].alt);
    assert.equal(new Set(alts).size, alts.length, `${locale} duplicate alternative text`);
    for (const photo of productPhotos) {
      const { alt, title, caption } = photo.text[locale];
      assert(alt.length >= 12 && alt.length <= 110, `${photo.key} ${locale} alt length ${alt.length}`);
      assert(title && caption);
      assert((alt.match(/التلبينة|تلبينة|Talbina/g) ?? []).length <= 1, `${photo.key}: no repeated keyword`);
      if (photo.active) assert(photo.description[locale], `${photo.key} ${locale} description`);
    }
  }
});

test("only genuine Talbinah items are presented as Talbinah", () => {
  for (const photo of productPhotos.filter((item) => !isTalbinahPhoto(item)))
    for (const locale of ["ar", "en"] as const) assert.doesNotMatch(Object.values(photo.text[locale]).join(" "), /تلبينة|Talbina/i, photo.key);
  for (const photo of productPhotos.filter(isTalbinahPhoto))
    assert.match(photo.text.ar.title + photo.text.ar.alt + photo.description.ar, /تلبينة/, photo.key);
});

test("active and inactive products: pages and the image sitemap follow the live menu data", () => {
  const sitemap = buildImageSitemap();
  const html = (["talbinah", "gallery", "products"] as const).map((page) => renderSeoPage(page, "ar", "/")!).join("");
  for (const photo of productPhotos) {
    assert.equal(html.includes(`data-product-photo="${photo.key}"`), photo.active, photo.key);
    assert.equal(sitemap.includes(photo.path), photo.sitemap, photo.key);
  }
  assert.deepEqual(productPhotos.filter((photo) => !photo.active).map((photo) => photo.key).sort(), ["chocolate-ice-cream-biscuit", "mixed-ice-cream-biscuit"]);
  assert.deepEqual(activePhotos.filter((photo) => !photo.sitemap).map((photo) => photo.key), ["bottled-water"], "third-party packaging is not a Saweeg product photograph");
  for (const { page, images } of imageSitemapEntries()) {
    assert.equal(new Set(images).size, images.length, page);
    for (const image of images) assert(fs.existsSync("public" + image.slice(siteConfig.brand.origin.length)), image);
  }
  assert.doesNotMatch(sitemap, /responsive\/|image:(?:title|caption|license)|logo|favicon/);
});

test("the gallery and catalogue need no interaction: real images, names and links in the initial HTML", () => {
  for (const locale of ["ar", "en"] as const) for (const page of ["talbinah", "gallery", "products"] as const) {
    const { document } = parseHTML(renderSeoPage(page, locale, "/")!);
    assert.equal(document.querySelectorAll("h1").length, 1);
    assert.equal(document.querySelectorAll("details,dialog,[hidden] h2").length, 0);
    for (const card of document.querySelectorAll(".seo-card")) {
      const image = card.querySelector("img")!;
      assert(image.getAttribute("src") && image.getAttribute("alt") && image.getAttribute("width") && image.getAttribute("height"));
      assert(card.querySelector("figcaption")!.textContent!.trim() && card.querySelector("a[href]"));
    }
  }
});

test("schema hours equal the visible schedules, and nothing unverified is claimed", () => {
  assert.equal(branchHours.haram.length, 1); assert.match(goCopy.en.aroundClock, /around the clock/);
  assert.deepEqual(goCopy.en.schedules.maqsed, [["Saturday – Wednesday", "4:30 PM – midnight"], ["Thursday and Friday", "4:30 PM – 2:00 AM (next day)"]]);
  assert.deepEqual(branchHours.maqsed.map((item) => [item.opens, item.closes]), [["16:30", "00:00"], ["16:30", "02:00"]]);
  assert.deepEqual(goCopy.en.schedules.bustan, [["Morning", "Saturday to Thursday, from 6:00 AM to noon."], ["Evening", "Daily, from 4:30 PM to 11:30 PM."]]);
  assert.deepEqual(branchHours.bustan.map((item) => [(item.dayOfWeek as string[]).length, item.opens, item.closes]), [[6, "06:00", "12:00"], [7, "16:30", "23:30"]]);
  for (const locale of ["ar", "en"] as const) for (const page of ["talbinah", "gallery", "products"] as const) {
    const html = renderSeoPage(page, locale, "/")!;
    assert.doesNotMatch(html, /"(?:aggregateRating|review|gtin\w*|sku|price|offers|availability|award)"/);
    assert.doesNotMatch(html, /يعالج|يشفي|علاج|اكتئاب|\b(?:cures?|treats?|depression|cholesterol)\b/i, "no medical claims");
  }
  for (const locale of ["ar", "en"] as const) { assert.equal(talbinahCopy[locale].faq.length, 8); assert.match(talbinahCopy[locale].allergen, locale === "ar" ? /الجلوتين/ : /gluten/); }
});

test("articles: complete records only, active photographs, and an index that waits for enough articles", () => {
  assert.equal(blogIndexIndexable, publishedArticles.length >= minimumForIndex);
  for (const article of articles.filter((item) => item.status === "published")) {
    assert(!Number.isNaN(Date.parse(article.published)) && Date.parse(article.modified) >= Date.parse(article.published));
    assert.equal(article.text.ar.sections.length, article.text.en.sections.length);
    assert(articlePhotos(article).every((photo) => photo.active));
    for (const locale of ["ar", "en"] as const) assert.doesNotMatch(JSON.stringify(article.text[locale]), /TODO|lorem|placeholder/i);
  }
});
