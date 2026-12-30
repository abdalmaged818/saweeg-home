// Automated SEO checks on the finished dist/ folder. Runs last in `pnpm run build`; any finding fails the build.
import fs from "node:fs";
import path from "node:path";
import { parseHTML } from "linkedom";
import { seoOutputs, imageSitemapEntries } from "../src/seo/pages.ts";

const dist = "dist", origin = "https://go.saweegsa.com";
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
const fileFor = (url) => { const pathname = decodeURIComponent(new URL(url).pathname); return path.join(dist, pathname.endsWith("/") ? pathname + "index.html" : pathname); };
const load = (file) => { const html = fs.readFileSync(file, "utf8"); return { html, document: parseHTML(html).document }; };

const sitemapUrls = [...fs.readFileSync(`${dist}/sitemap.xml`, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
check(new Set(sitemapUrls).size === sitemapUrls.length, "sitemap.xml lists a URL twice");
const pages = new Map();
for (const url of sitemapUrls) {
  check(url.startsWith(origin + "/") && url.endsWith("/") && !url.includes("?"), `sitemap.xml: not a clean canonical address: ${url}`);
  if (!fs.existsSync(fileFor(url))) { failures.push(`sitemap.xml: missing page ${url}`); continue; }
  pages.set(url, load(fileFor(url)));
}
for (const { url } of seoOutputs) check(pages.has(url), `New page missing from sitemap.xml: ${url}`);

const seen = { title: new Map(), description: new Map() };
for (const [url, { html, document }] of pages) {
  const attr = (selector, name) => document.querySelector(selector)?.getAttribute(name) ?? "";
  const title = document.querySelector("title")?.textContent.trim() ?? "", description = attr('meta[name="description"]', "content");
  check(!/noindex/i.test(attr('meta[name="robots"]', "content")), `${url}: accidental noindex`);
  check(attr('link[rel="canonical"]', "href") === url, `${url}: canonical is ${attr('link[rel="canonical"]', "href")}`);
  for (const [name, value] of [["title", title], ["description", description]]) {
    check(value.length > 8, `${url}: missing ${name}`);
    check(!seen[name].has(value), `${url}: same ${name} as ${seen[name].get(value)}`);
    seen[name].set(value, url);
  }
  check(document.querySelectorAll("h1").length === 1, `${url}: needs exactly one h1`);
  const lang = document.documentElement.getAttribute("lang"), alternates = [...document.querySelectorAll('link[rel="alternate"][hreflang]')];
  const own = alternates.find((link) => link.getAttribute("href") === url);
  check(own, `${url}: hreflang set does not include the page itself`);
  if (!url.endsWith("/menu/haram/")) check(own?.getAttribute("hreflang") === lang, `${url}: html lang ${lang} differs from its hreflang`);
  for (const link of alternates) {
    const href = link.getAttribute("href");
    if (!fs.existsSync(fileFor(href))) { failures.push(`${url}: hreflang target missing ${href}`); continue; }
    check(load(fileFor(href)).document.querySelector(`link[rel="alternate"][href="${url}"]`) , `${url}: ${href} does not link back`);
  }
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const nodes = JSON.parse(script.textContent)["@graph"] ?? [];
      const ids = new Set(nodes.map((node) => node["@id"]).filter(Boolean));
      check(nodes.filter((node) => node["@type"] === "Organization").length === 1 && ids.has(`${origin}/#organization`), `${url}: one organization identity expected`);
      const visit = (value, key) => {
        if (Array.isArray(value)) value.forEach((item) => visit(item, key));
        else if (value && typeof value === "object") {
          if (Object.keys(value).length === 1 && value["@id"]) check(ids.has(value["@id"]), `${url}: unresolved schema reference ${value["@id"]}`);
          for (const [name, item] of Object.entries(value)) visit(item, name);
        } else if (typeof value === "string" && ["contentUrl", "image", "logo"].includes(key) && value.startsWith(origin)) check(fs.existsSync(fileFor(value)), `${url}: schema image missing ${value}`);
      };
      visit(nodes);
    } catch (error) { failures.push(`${url}: invalid JSON-LD (${error.message})`); }
  }
  check(html.includes('type="application/ld+json"'), `${url}: no structured data`);
  const social = attr('meta[property="og:image"]', "content");
  check(social.startsWith(origin) && fs.existsSync(fileFor(social)), `${url}: social image missing ${social}`);
  for (const image of document.querySelectorAll("img")) {
    const src = image.getAttribute("src");
    check(src && fs.existsSync(fileFor(new URL(src, url).href)), `${url}: image not found ${src}`);
    check(image.hasAttribute("alt") && image.getAttribute("alt").trim(), `${url}: image without alternative text ${src}`);
    check(image.getAttribute("width") && image.getAttribute("height"), `${url}: image without dimensions ${src}`);
    for (const candidate of (image.getAttribute("srcset") ?? "").split(",").map((item) => item.trim().split(/\s+/)[0]).filter(Boolean)) check(fs.existsSync(fileFor(new URL(candidate, url).href)), `${url}: srcset image missing ${candidate}`);
  }
  for (const link of document.querySelectorAll("a[href]")) {
    const target = new URL(link.getAttribute("href"), url);
    if (target.origin !== origin) continue;
    if (!fs.existsSync(fileFor(target.href))) { failures.push(`${url}: broken link ${target.pathname}`); continue; }
    if (target.hash && target.pathname === new URL(url).pathname) check(document.getElementById(decodeURIComponent(target.hash.slice(1))), `${url}: missing anchor ${target.hash}`);
  }
}

// Every indexable page must be reachable from the homepage through plain links in the initial HTML.
const reachable = new Set(), queue = [`${origin}/`, `${origin}/en/`];
while (queue.length) {
  const url = queue.pop();
  if (reachable.has(url) || !fs.existsSync(fileFor(url))) continue;
  reachable.add(url);
  for (const link of load(fileFor(url)).document.querySelectorAll("a[href]")) { const target = new URL(link.getAttribute("href"), url); if (target.origin === origin && target.pathname.endsWith("/")) queue.push(origin + target.pathname); }
}
for (const { url } of seoOutputs) check(reachable.has(url), `${url}: not reachable through crawlable links`);

const imageXml = fs.readFileSync(`${dist}/sitemap-images.xml`, "utf8");
check((imageXml.match(/<url>/g) ?? []).length === (imageXml.match(/<\/url>/g) ?? []).length && imageXml.includes("http://www.google.com/schemas/sitemap-image/1.1"), "sitemap-images.xml is malformed");
let imageCount = new Set();
for (const { page, images } of imageSitemapEntries()) {
  check(pages.has(page), `sitemap-images.xml: page is not indexable ${page}`);
  const html = pages.get(page)?.html ?? "";
  check(images.length > 0 && images.length <= 1000, `sitemap-images.xml: ${page} lists ${images.length} images`);
  for (const image of images) { imageCount.add(image); check(imageXml.includes(`<image:loc>${image}</image:loc>`), `sitemap-images.xml: missing ${image}`); check(fs.existsSync(fileFor(image)), `sitemap-images.xml: file missing ${image}`); check(html.includes(path.basename(image)), `sitemap-images.xml: ${image} is not on ${page}`); }
}
const robots = fs.readFileSync(`${dist}/robots.txt`, "utf8");
check(!/Disallow:\s*\S/.test(robots), "robots.txt blocks resources");
for (const file of ["sitemap.xml", "sitemap-images.xml"]) check(robots.includes(`Sitemap: ${origin}/${file}`), `robots.txt does not list ${file}`);
// Kiosk pages stay out of search.
for (const file of walk(`${dist}/menu/ipad`).filter((item) => item.endsWith(".html"))) check(/noindex/.test(fs.readFileSync(file, "utf8")), `${file}: kiosk page must be noindex`);
check(!sitemapUrls.some((url) => url.includes("/ipad/")), "sitemap.xml lists a kiosk page");

console.log(JSON.stringify({ seoPages: pages.size, uniqueSitemapImages: imageCount.size, reachable: reachable.size, failures }, null, 2));
if (failures.length) process.exitCode = 1;
