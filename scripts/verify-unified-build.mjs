import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { canonicalProductImages } from "../src/menu/data/catalog-images.ts";
import { execFileSync } from "node:child_process";
import { siteVisibility } from "../src/config/visibility.ts";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distRoot = path.join(projectRoot, "dist");
execFileSync(process.execPath,["--experimental-strip-types","scripts/global-wave1.mjs"],{cwd:projectRoot,stdio:"inherit"});
execFileSync(process.execPath,["--experimental-strip-types","scripts/global-wave2.mjs"],{cwd:projectRoot,stdio:"inherit"});
execFileSync(process.execPath, ["--experimental-strip-types", "--test-concurrency=1", "--test",
  "tests/go-redesign-v2.test.ts", "tests/sabtiya.test.ts", "tests/menu-official-data.test.ts", "tests/haram-store-card.test.ts",
  "tests/brand-color-tokens.test.mjs", "tests/product-image-catalog.test.ts", "tests/menu-localization.test.ts", "tests/visual-redesign.test.ts", "tests/saweeg-global-foundation.test.ts", "tests/saweeg-global-wave1.test.ts", "tests/saweeg-global-v1.test.ts", "tests/saweeg-global-wave2.test.ts", "tests/menu-kiosk-404.test.ts", "tests/menu-navigation.test.ts", "tests/menu-repair-preservation.test.ts", "tests/site-consistency.test.ts", "tests/product-image-delivery.test.ts", "tests/product-image-readiness.test.ts", "tests/approved-photos-names.test.ts", "tests/product-experience.test.ts", "tests/branch-menu-updates.test.ts", "tests/store-reference-prices.test.ts", "tests/winter-menu.test.ts"], { cwd: projectRoot, stdio: "inherit" });
const sabtiyaHome = fs.readFileSync(path.join(distRoot, "index.html"), "utf8");
const sabtiyaEnglishHome = fs.readFileSync(path.join(distRoot, "en/index.html"), "utf8");
// Homepage announcements follow src/config/visibility.ts. When enabled they keep the approved
// Arabic-only order and content; when hidden they leave no markup, slot or empty container.
if (siteVisibility.homeHaramAnnouncement) {
  if ((sabtiyaHome.match(/class="swg-haram announcement-card"/g) ?? []).length !== 1 ||
      sabtiyaEnglishHome.includes('class="swg-haram announcement-card"') ||
      sabtiyaHome.indexOf('class="swg-haram announcement-card"') > sabtiyaHome.indexOf('id="sabtiya-slot"')) {
    throw new Error("Haram introduction must exist once, on Arabic home only, before Sabtiya.");
  }
  for (const value of ["جديدنا", "جرعة سلام من جوار خير الأنام", "باب السلام ٣١٤",
    "نستقبلكم على مدار الساعة", "https://maps.app.goo.gl/t7VQtDZSWHREcnXL6?g_st=ic",
    "saweeg-haram-storefront-2026-10.webp"]) {
    if (!sabtiyaHome.includes(value)) throw new Error("Missing Haram introduction content: " + value);
  }
} else if (/swg-haram|home-announcements/.test(sabtiyaHome + sabtiyaEnglishHome)) {
  throw new Error("Hidden Haram announcement must not render on the homepage.");
}
if (/swg-preview|media-mark|PUT-REAL-PHOTO|COMPONENT START|Salla insertion/.test(sabtiyaHome)) {
  throw new Error("Preview/placeholder guidance must never reach generated home.");
}
if (!fs.existsSync(path.join(distRoot, "assets/images/saweeg-haram-storefront-2026-10.webp"))) {
  throw new Error("Missing approved Haram storefront photograph.");
}
if (siteVisibility.homeSabtiyaAnnouncement
  ? (!sabtiyaHome.includes('id="sabtiya-slot"') || sabtiyaEnglishHome.includes('id="sabtiya-slot"'))
  : (sabtiyaHome + sabtiyaEnglishHome).includes('id="sabtiya-slot"')) {
  throw new Error("Sabtiya mount must follow its visibility setting (Arabic homepage only when enabled).");
}

const expectedFiles = [
  "index.html",
  "en/index.html",
  "branches/index.html",
  "en/branches/index.html",
  "contact/index.html",
  "en/contact/index.html",
  "about/index.html",
  "en/about/index.html",
  "news/index.html",
  "en/news/index.html",
  "news/umrah-forum-2026/index.html",
  "en/news/umrah-forum-2026/index.html",
  "news/cultures-festival-2026/index.html",
  "en/news/cultures-festival-2026/index.html",
  "news/bustan-emir-visit/index.html",
  "en/news/bustan-emir-visit/index.html",
  "news/princess-sara-meeting/index.html",
  "en/news/princess-sara-meeting/index.html",
  "menu/index.html",
  "menu/en/index.html",
  "menu/haram/index.html",
  "menu/haram/ar/index.html",
  "menu/haram/en/index.html",
  "menu/haram/ur/index.html",
  "menu/haram/id/index.html",
  "menu/haram/bn/index.html",
  "menu/haram/tr/index.html",
  "menu/haram/fa/index.html",
  "menu/haram/fr/index.html",
  "menu/haram/ms/index.html",
  "menu/haram/ru/index.html",
  "menu/haram/404.html",
  "menu/404.html",
  "menu/site.webmanifest",
  "menu/assets/brand/logo-saweeg.svg",
  "assets/social/saweeg-gateway-preview-20260910.png",
  "assets/documents/saweeg-official-profile-2026.pdf",
  "assets/documents/saweeg-hotels-hospitality-profile-2026.pdf",
  "favicon-saweeg-202609.ico",
  "favicon-saweeg-202609-16.png",
  "favicon-saweeg-202609-32.png",
  "favicon-saweeg-202609-apple-touch-180.png",
  "assets/brand/favicon-saweeg-202609-192.png",
  "assets/brand/favicon-saweeg-202609-512.png",
  "menu/favicon-saweeg-202609.ico",
  "menu/favicon-saweeg-202609-16.png",
  "menu/favicon-saweeg-202609-32.png",
  "menu/favicon-saweeg-202609-apple-touch-180.png",
  "menu/assets/brand/favicon-saweeg-202609-192.png",
  "menu/assets/brand/favicon-saweeg-202609-512.png",
  "CNAME",
  "robots.txt",
  "sitemap.xml"
];

const failures = [];

for (const relative of expectedFiles) {
  if (!fs.existsSync(path.join(distRoot, ...relative.split("/")))) {
    failures.push(`Missing build file: ${relative}`);
  }
}

const readDist = (relative) =>
  fs.readFileSync(path.join(distRoot, ...relative.split("/")), "utf8");

const menuAr = readDist("menu/index.html");
const menuEn = readDist("menu/en/index.html");
const menuHaramSelector = readDist("menu/haram/index.html");
const haramLocales = ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"];
const menuHaramPages = Object.fromEntries(
  haramLocales.map((locale) => [locale, readDist(`menu/haram/${locale}/index.html`)])
);
const menuHaramAr = menuHaramPages.ar;
const menuHaramEn = menuHaramPages.en;
const menuNotFound = readDist("menu/404.html");
const homeAr = readDist("index.html");
const homeEn = readDist("en/index.html");
const sitemap = readDist("sitemap.xml");
const manifest = JSON.parse(readDist("menu/site.webmanifest"));
const homeManifest = JSON.parse(readDist("site.webmanifest"));
const cname = readDist("CNAME").trim();
const homepageWelcome = "سلام من لدن أرض السلام";
const socialPreview = "https://go.saweegsa.com/assets/social/saweeg-gateway-preview-20260910.png";

for (const [html, label] of [[homeAr, "Arabic homepage"], [homeEn, "English homepage"]]) {
  const occurrences = html.split(homepageWelcome).length - 1;
  if (occurrences !== 1) failures.push(`${label} must contain the welcome phrase exactly once`);
}

for (const relative of expectedFiles.filter((file) => file.endsWith(".html") && !["index.html", "en/index.html"].includes(file))) {
  const occurrences=readDist(relative).split(homepageWelcome).length-1;
  // Go v2 uses the same welcome/header shell on every statically rendered Go
  // page. Menu shells are rendered once by their existing client entry points.
  const expected=relative.startsWith("menu/")?0:1;
  if(occurrences!==expected)failures.push(`Expected ${expected} static welcome strip(s), found ${occurrences}: ${relative}`);
}

const requiredHtmlSnippets = [
  [menuAr, "https://go.saweegsa.com/menu/", "Arabic menu canonical"],
  [menuAr, "https://go.saweegsa.com/menu/en/", "Arabic menu alternate"],
  [menuEn, "https://go.saweegsa.com/menu/en/", "English menu canonical"],
  [menuEn, "https://go.saweegsa.com/menu/", "English menu alternate"],
  [menuHaramSelector, "https://go.saweegsa.com/menu/haram/", "Al Haram selector canonical"],
  [menuHaramAr, "https://go.saweegsa.com/menu/haram/ar/", "Al Haram Arabic canonical"],
  [menuHaramAr, "https://go.saweegsa.com/menu/haram/en/", "Al Haram Arabic alternate"],
  [menuHaramEn, "https://go.saweegsa.com/menu/haram/en/", "Al Haram English canonical"],
  [menuHaramEn, "https://go.saweegsa.com/menu/haram/", "Al Haram English alternate"],
  [menuAr, "/menu/site.webmanifest?v=202609", "Arabic menu manifest"],
  [menuEn, "/menu/site.webmanifest?v=202609", "English menu manifest"],
  [menuAr, "/menu/favicon-saweeg-202609.ico", "Arabic menu favicon"],
  [menuEn, "/menu/favicon-saweeg-202609.ico", "English menu favicon"],
  [homeAr, "favicon-saweeg-202609.ico", "Arabic homepage favicon"],
  [homeEn, "favicon-saweeg-202609.ico", "English homepage favicon"]
];

for (const [html, snippet, label] of requiredHtmlSnippets) {
  if (!html.includes(snippet)) failures.push(`Missing ${label}: ${snippet}`);
}

for (const [html, label] of [[homeAr, "Arabic homepage"], [homeEn, "English homepage"]]) {
  for (const [path, download] of [
    ["/assets/documents/saweeg-official-profile-2026.pdf", "saweeg-official-profile-2026.pdf"],
    ["/assets/documents/saweeg-hotels-hospitality-profile-2026.pdf", "saweeg-hotels-hospitality-profile-2026.pdf"]
  ]) {
    // Downloads follow src/config/visibility.ts; the PDFs themselves are always checked in dist.
    const linked = html.includes(`href="${path}" download="${download}"`);
    if (siteVisibility.profileDownloads && !linked) failures.push(`Missing profile download in ${label}: ${path}`);
    if (!siteVisibility.profileDownloads && html.includes(path)) failures.push(`Hidden profile download still linked in ${label}: ${path}`);
    if (!fs.existsSync(`${distRoot}${path}`)) failures.push(`Missing published profile PDF: ${path}`);
  }
}

const socialMetadataPages = [
  [homeAr, "Arabic homepage"],
  [homeEn, "English homepage"],
  [menuAr, "Arabic menu"],
  [menuEn, "English menu"],
  [menuHaramSelector, "Al Haram language selector"],
  ...haramLocales.map((locale) => [menuHaramPages[locale], `Al Haram ${locale} menu`]),
  [menuNotFound, "Menu not found page"]
];
for (const [html, label] of socialMetadataPages) {
  const normalizedHtml = html.replace(/\s+/g, " ");
  const ogImageCount = (html.match(/property="og:image"/g) ?? []).length;
  if (ogImageCount !== 1) failures.push(`${label} must contain exactly one og:image`);
  for (const required of [
    `property="og:image" content="${socialPreview}"`,
    `property="og:image:secure_url" content="${socialPreview}"`,
    'property="og:image:type" content="image/png"',
    'property="og:image:width" content="1200"',
    'property="og:image:height" content="630"',
    'name="twitter:card" content="summary_large_image"',
    `name="twitter:image" content="${socialPreview}"`,
    'name="twitter:image:alt"'
  ]) {
    if (!normalizedHtml.includes(required)) failures.push(`Missing social metadata in ${label}: ${required}`);
  }
}

const publicSeoPages = expectedFiles
  .filter((file) => file.endsWith("index.html") && !file.startsWith("blog/") && !file.startsWith("opportunities/") && !file.startsWith("en/blog/") && !file.startsWith("en/opportunities/"));
for (const relative of publicSeoPages) {
  const html = readDist(relative);
  const titleCount = (html.match(/<title>/g) ?? []).length;
  const descriptionCount = (html.match(/<meta\s+name="description"/g) ?? []).length;
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="(https:\/\/[^\"]+)"/);
  const alternateCount = (html.match(/<link\s+rel="alternate"\s+hreflang="(?:ar|en|ur|id|bn|tr|fa|fr|ms|ru|x-default)"\s+href="https:\/\//g) ?? []).length;
  const expectedAlternates = relative.startsWith("menu/haram/") ? 11 : 3;
  if (titleCount !== 1) failures.push(`${relative} must contain exactly one title`);
  if (descriptionCount !== 1) failures.push(`${relative} must contain exactly one meta description`);
  if (!canonicalMatch) failures.push(`${relative} must contain an absolute HTTPS canonical URL`);
  if (alternateCount !== expectedAlternates) failures.push(`${relative} must contain its expected hreflang links`);
}

const parseJsonLd = (html, label) => {
  const matches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (matches.length !== 1) {
    failures.push(`${label} must contain exactly one JSON-LD script`);
    return null;
  }
  try {
    return JSON.parse(matches[0][1]);
  } catch {
    failures.push(`${label} contains invalid JSON-LD`);
    return null;
  }
};

for (const [html, label, canonical] of [
  [menuAr, "Arabic menu", "https://go.saweegsa.com/menu/"],
  [menuEn, "English menu", "https://go.saweegsa.com/menu/en/"],
  [menuHaramAr, "Al Haram Arabic menu", "https://go.saweegsa.com/menu/haram/ar/"],
  [menuHaramEn, "Al Haram English menu", "https://go.saweegsa.com/menu/haram/en/"]
]) {
  const jsonLd = parseJsonLd(html, label);
  const graph = jsonLd?.["@graph"];
  const menu = Array.isArray(graph) ? graph.find((item) => item?.["@type"] === "Menu") : null;
  if (!menu || menu.url !== canonical) failures.push(`${label} must expose a canonical Menu JSON-LD entity in initial HTML`);
  if (!new RegExp(`<link\\s+rel="canonical"\\s+href="${canonical}"`).test(html)) {
    failures.push(`${label} canonical must not include a branch query parameter`);
  }
  if ((html.match(/<h1(?:\s|>)/g) ?? []).length !== 1) {
    failures.push(`${label} must expose one meaningful H1 in initial HTML`);
  }
}

const sitemapUrls = [
  "https://go.saweegsa.com/menu/",
  "https://go.saweegsa.com/menu/en/",
  "https://go.saweegsa.com/menu/haram/",
  ...haramLocales.map((locale) => `https://go.saweegsa.com/menu/haram/${locale}/`)
];
for (const url of sitemapUrls) {
  if (!sitemap.includes(url)) failures.push(`Missing sitemap URL: ${url}`);
}
if (/\?branch=(?:maqsed|bustan)/.test(sitemap)) {
  failures.push("Sitemap must not contain query-parameter menu variants");
}
const robots = readDist("robots.txt");
if (!robots.includes("Sitemap: https://go.saweegsa.com/sitemap.xml")) {
  failures.push("robots.txt must reference the absolute sitemap URL");
}

if (cname !== "go.saweegsa.com") failures.push(`Unexpected CNAME: ${cname}`);
if (manifest.start_url !== "/menu/") failures.push(`Unexpected menu start_url: ${manifest.start_url}`);
if (manifest.scope !== "/menu/") failures.push(`Unexpected menu scope: ${manifest.scope}`);
const menuIconSources = manifest.icons.map((icon) => icon.src);
const homeIconSources = homeManifest.icons.map((icon) => icon.src);
for (const source of [
  "/menu/assets/brand/favicon-saweeg-202609-192.png",
  "/menu/assets/brand/favicon-saweeg-202609-512.png"
]) {
  if (!menuIconSources.includes(source)) failures.push(`Missing menu manifest icon: ${source}`);
}
for (const source of [
  "assets/brand/favicon-saweeg-202609-192.png",
  "assets/brand/favicon-saweeg-202609-512.png"
]) {
  if (!homeIconSources.includes(source)) failures.push(`Missing homepage manifest icon: ${source}`);
}

const productDirectory = path.join(distRoot, "menu", "assets", "products");
const productImages = fs.existsSync(productDirectory)
  ? fs.readdirSync(productDirectory).filter((name) => name.endsWith(".webp"))
  : [];
for (const [key, image] of Object.entries(canonicalProductImages)) {
  if (image && !fs.existsSync(path.join(productDirectory, image.file))) {
    failures.push("Missing generated canonical image for " + key + ": " + image.file);
  }
}
const requiredProductImages = new Map([
  ["chocolate-ice-cream-cup-2026-10-refresh.webp", [1080, 1080]],
  ["chocolate-ice-cream-biscuit-2026-10-refresh.webp", [1080, 1080]],
  ["mixed-ice-cream-cup-2026-10-refresh.webp", [1080, 1080]],
  ["mixed-ice-cream-biscuit-2026-10-refresh.webp", [1080, 1080]],
  ["talbinah-ice-cream-biscuit-2026-10.webp", [1400, 1050]],
  ["talbinah-sachet-box-2026-10.webp", [1400, 1050]],
  ["talbinah-matcha-2026-10.webp", [1400, 1050]]
]);
// Approved photographs release (2026-12): the 41 square 1024 px photographs assigned in catalog-images.ts are
// added to the 29 earlier product images (the replaced originals stay published).
const approvedSquarePhotographs = [...new Set(Object.values(canonicalProductImages).flatMap((image) => image && (image.file.endsWith("-2026-12.webp") || image.file === "umm-ali-talbinah-2027-01.webp") ? [image.file] : []))];
// Winter menu release (2026-12-26): + the owner's Talbinah Hot Chocolate photograph (42).
// Umm Ali photograph (2027-01-01): + umm-ali-talbinah-2027-01.webp (43).
if (approvedSquarePhotographs.length !== 43) failures.push(`Expected 43 approved square photographs, found ${approvedSquarePhotographs.length}`);
for (const image of approvedSquarePhotographs) {
  if (!productImages.includes(image)) { failures.push(`Missing approved square photograph: ${image}`); continue; }
  const metadata = await sharp(path.join(productDirectory, image)).metadata();
  if (metadata.format !== "webp" || metadata.width !== 1024 || metadata.height !== 1024) failures.push(`Unexpected approved photograph output: ${image} must be a 1024x1024 WebP`);
}
if (productImages.length !== 29 + approvedSquarePhotographs.length) {
  failures.push(`Expected ${29 + approvedSquarePhotographs.length} menu product images, found ${productImages.length}`);
}
for (const [image, [width, height]] of requiredProductImages) {
  if (!productImages.includes(image)) {
    failures.push(`Missing required ice cream product image: ${image}`);
    continue;
  }

  const metadata = await sharp(path.join(productDirectory, image)).metadata();
  if (metadata.format !== "webp" || metadata.width !== width || metadata.height !== height) {
    failures.push(`Unexpected product image output: ${image} must be a ${width}x${height} WebP`);
  }
}

const textExtensions = new Set([".html", ".js", ".css", ".xml", ".json", ".webmanifest", ".txt"]);
const textFiles = [];
const walk = (directory) => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(absolute);
    else if (entry.isFile() && textExtensions.has(path.extname(entry.name).toLowerCase())) textFiles.push(absolute);
  }
};
walk(distRoot);

for (const absolute of textFiles) {
  const content = fs.readFileSync(absolute, "utf8");
  if (content.includes("menu.saweegsa.com")) {
    failures.push(`Legacy menu domain remains in build: ${path.relative(distRoot, absolute)}`);
  }
}

const verifyLocalReferences = (relative, html) => {
  const htmlPath = path.join(distRoot, ...relative.split("/"));
  const pattern = /(?:src|href)="([^"]+)"/g;
  for (const match of html.matchAll(pattern)) {
    const raw = match[1];
    if (/^(?:https?:|mailto:|tel:|#|data:)/i.test(raw)) continue;
    const clean = raw.split("#", 1)[0].split("?", 1)[0];
    if (!clean) continue;
    const resolved = clean.startsWith("/")
      ? path.join(distRoot, ...clean.slice(1).split("/"))
      : path.resolve(path.dirname(htmlPath), clean);
    if (!fs.existsSync(resolved)) failures.push(`Broken local reference in ${relative}: ${raw}`);
  }
};

for (const relative of expectedFiles.filter((file) => file.endsWith(".html"))) {
  verifyLocalReferences(relative, readDist(relative));
}

const localeSeoBaseline = JSON.parse(fs.readFileSync(path.join(projectRoot,"tests/fixtures/foundation-phase3-menu-seo.json"),"utf8"));
const localeMetadata = html=>({title:html.match(/<title>([\s\S]*?)<\/title>/)?.[1],description:html.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1],canonical:html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/)?.[1],alternates:[...html.matchAll(/<link\s+rel="alternate"\s+hreflang="([^"]*)"\s+href="([^"]*)"/g)].map(x=>[x[1],x[2]]),jsonLd:[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(x=>JSON.parse(x[1]))});
for (const [file, expected] of Object.entries(localeSeoBaseline)) {
  const actual = localeMetadata(readDist(file));
  if (JSON.stringify(actual) !== JSON.stringify(expected)) failures.push("Localization SEO/structured-data regression: " + file);
}

const result = {
  expectedFiles: expectedFiles.length,
  checkedTextFiles: textFiles.length,
  productImages: productImages.length,
  legacyDomainReferences: failures.filter((item) => item.includes("Legacy menu domain")).length,
  failures
};

console.log(JSON.stringify(result, null, 2));
if (failures.length) process.exitCode = 1;
