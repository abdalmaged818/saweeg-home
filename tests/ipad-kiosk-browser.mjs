// iPad kiosk redesign and product-image delivery: browser regression suite.
// Serves dist/ like GitHub Pages and drives Chromium (default) or WebKit (KIOSK_BROWSER=webkit).
// Usage: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs [KIOSK_BROWSER=webkit] node tests/ipad-kiosk-browser.mjs
// Complements tests/menu-repair-browser.mjs, which already exercises category navigation, catalog
// preservation, 404 fallbacks, reduced motion and inactivity on all 14 iPad menus.
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const engine = process.env.KIOSK_BROWSER === "webkit" ? "webkit" : "chromium";
const out = path.join(root, "test-results", "ipad-kiosk", engine);
fs.mkdirSync(out, { recursive: true });
const playwright = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const { productImageVariants } = await import(pathToFileURL(path.join(root, "src/menu/data/product-image-variants.ts")).href);

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".ico": "image/x-icon" };
const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://localhost");
  let file = path.join(dist, decodeURIComponent(url.pathname));
  if (!file.startsWith(dist)) { response.writeHead(403); response.end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) { response.writeHead(404, { "content-type": types[".html"] }); response.end(fs.readFileSync(path.join(dist, "404.html"))); return; }
  response.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream", "cache-control": "max-age=600" });
  response.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await playwright[engine].launch();
const report = { engine, checks: 0, sections: {}, screenshots: [], fonts: {}, images: {} };
const pass = (section, count = 1) => { report.checks += count; report.sections[section] = (report.sections[section] ?? 0) + count; };

const devices = { mini: { width: 744, height: 1133 }, air: { width: 820, height: 1180 }, pro13: { width: 1024, height: 1366 } };
const haramLocales = ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"];
const rtl = new Set(["ar", "ur", "fa"]);
const scriptOf = (locale) => locale === "ar" ? "arabic" : locale === "ur" ? "urdu" : locale === "fa" ? "persian" : locale === "bn" ? "bengali" : "latin";
// Self-hosted kiosk font files each script must actually download (src/menu/styles/ipad-fonts.css).
const fontFileFor = { arabic: /ibm-plex-sans-arabic-arabic-/, latin: /inter-latin-/, urdu: /noto-nastaliq-urdu-/, persian: /vazirmatn-arabic-/, bengali: /noto-sans-bengali-bengali-/ };
const localizedControl = { ur: "زبان تبدیل کریں", id: "Ubah Bahasa", bn: "ভাষা পরিবর্তন", tr: "Dili Değiştir", fa: "تغییر زبان", fr: "Changer de langue", ms: "Tukar Bahasa", ru: "Сменить язык" };
const nativeLabels = { ar: "العربية", en: "English", ur: "اردو", id: "Bahasa Indonesia", bn: "বাংলা", tr: "Türkçe", fa: "فارسی", fr: "Français", ms: "Bahasa Melayu", ru: "Русский" };
const ipadSizes = "(min-width: 1100px) 251px, (min-width: 940px) calc((100vw - 96px) / 4), (min-width: 600px) calc((100vw - 80px) / 3), calc((100vw - 44px) / 2)";

const open = async (pathname, viewport = devices.air, options = {}) => {
  const context = await browser.newContext({ viewport, deviceScaleFactor: options.dpr ?? 2, hasTouch: true, reducedMotion: options.reducedMotion ?? "no-preference" });
  const page = await context.newPage();
  const errors = [], requests = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => { if (message.type() === "error" && !/Failed to load resource/.test(message.text())) errors.push(message.text()); });
  // A request can finish while the page is being closed at the end of a check (seen in WebKit on CI); reading its
  // response then rejects. Such late requests are ignored; any other unreadable response is recorded as failed (-1),
  // so the request checks below still catch it.
  page.on("requestfinished", async (request) => {
    let response;
    try { response = await request.response(); } catch { if (page.isClosed()) return; requests.push({ url: request.url(), status: -1 }); return; }
    requests.push({ url: request.url(), status: response?.status() ?? 0 });
  });
  page.on("requestfailed", (request) => requests.push({ url: request.url(), status: -1 }));
  await context.route((url) => !url.href.startsWith(origin), (route) => route.abort());
  if (options.abortImage) await context.route(options.abortImage, (route) => route.abort());
  if (options.clock) await page.clock.install();
  await page.goto(origin + pathname, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  return { page, context, errors, requests };
};
const shot = async (page, name) => {
  const file = path.join(out, name + ".png");
  await page.screenshot({ path: file });
  report.screenshots.push(path.relative(root, file));
};
const noOverflow = (page) => page.evaluate(() => ({
  overflow: document.documentElement.scrollWidth > innerWidth + 1,
  clipped: [...document.querySelectorAll(".sm-name, .sm-price, .menu-addition, .sm-lang-card__label, .sm-lang-control, .sm-header__branch span, .sm-chip, .sm-section__title")]
    .filter((element) => element.scrollWidth > element.clientWidth + 1).map((element) => element.textContent.trim())
}));
// Pixel width of the file the browser chose (naturalWidth is density-corrected for w-descriptors).
const deliveredWidth = (currentSrc) => { const file = currentSrc.split("/").pop(); const match = file.match(/-(\d+)w\.webp$/); return match ? Number(match[1]) : productImageVariants[file]?.width ?? 0; };
// Scrolls the whole page; at each step waits until the product photos in view have loaded or failed,
// so lazy loading is exercised the same way in Chromium and WebKit (no fixed sleeps).
const scrollThrough = (page, step = 0.5) => page.evaluate(async (step) => {
  const settled = (image) => image.complete || new Promise((resolve) => { image.addEventListener("load", resolve, { once: true }); image.addEventListener("error", resolve, { once: true }); setTimeout(resolve, 5000); });
  for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * step) {
    scrollTo(0, y);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const inView = [...document.querySelectorAll("img[data-product-image]")].filter((image) => { const box = image.getBoundingClientRect(); return box.bottom > 0 && box.top < innerHeight; });
    await Promise.all(inView.map(settled));
  }
  await Promise.all([...document.querySelectorAll("img[data-product-image]")].map(settled));
  scrollTo(0, 0);
}, step);
const fontRequests = (requests) => requests.filter((request) => request.url.endsWith(".woff2")).map((request) => ({ file: request.url.split("/").pop(), status: request.status }));

try {
  // 1. Welcome screens (menu redesign 2026-12): no header, one large logo, greeting, instruction, one link per
  //    language card and the branch name quietly at the end; nothing else.
  for (const branch of ["maqsed", "bustan", "haram"]) {
    for (const [device, viewport] of Object.entries(devices)) {
      const { page, context, errors, requests } = await open(`/menu/ipad/${branch}/`, viewport);
      const state = await page.evaluate(() => ({
        lang: document.documentElement.lang, dir: document.documentElement.dir,
        header: document.querySelectorAll("header").length,
        logos: document.querySelectorAll("img[src*='logo']").length,
        identity: [...document.querySelectorAll(".sm-welcome__branch span")].map((span) => ({ text: span.textContent, lang: span.lang, dir: span.dir })),
        title: [...document.querySelectorAll("h1")].map((heading) => heading.textContent),
        instruction: document.querySelector(".sm-welcome__instruction")?.textContent,
        instructionEn: document.querySelector(".sm-welcome__instruction-en")?.lang,
        divider: document.querySelectorAll(".sm-welcome__divider, hr").length,
        publicChrome: document.querySelectorAll("footer, .site-header, .site-footer, .welcome-strip, .menu-button, .language-link").length,
        control: document.querySelectorAll(".sm-lang-control").length,
        anchors: [...document.querySelectorAll("a")].map((anchor) => ({ href: anchor.getAttribute("href"), card: anchor.classList.contains("sm-lang-card"), nested: anchor.querySelectorAll("a, button, [role=button]").length, name: anchor.textContent.trim() })),
        cards: [...document.querySelectorAll(".sm-lang-card")].map((card) => { const box = card.getBoundingClientRect(), label = card.querySelector(".sm-lang-card__label"); return { width: box.width, height: box.height, bottom: box.bottom, lang: label.lang, dir: label.dir, script: label.dataset.script, font: getComputedStyle(label).fontFamily.split(",")[0].replace(/"/g, "") }; }),
        itemsPerLi: [...document.querySelectorAll(".sm-lang-list > li")].map((item) => item.querySelectorAll("a").length),
        innerHeight
      }));
      const expected = branch === "haram" ? haramLocales : ["ar", "en"];
      assert.equal(state.lang, "ar"); assert.equal(state.dir, "rtl");
      assert.equal(state.header, 0, "no header on the welcome screen"); assert.equal(state.logos, 1, "one large logo");
      assert.equal(state.control, 0, "no language control on the language screen");
      assert.equal(state.identity[0].lang, "ar"); assert.equal(state.identity[1].lang, "en"); assert.equal(state.identity[1].dir, "ltr");
      assert.deepEqual(state.title, ["حيّاكم في سويق"]);
      assert.equal(state.instruction, "اختر لغتك لعرض المينيو"); assert.equal(state.instructionEn, "en");
      assert.equal(state.divider, 0, "decorative divider removed"); assert.equal(state.publicChrome, 0, "no public header, footer or navigation");
      assert.deepEqual(state.anchors.map((anchor) => anchor.href), expected.map((locale) => `/menu/ipad/${branch}/${locale}/`), "only same-branch language links, in order");
      assert(state.anchors.every((anchor) => anchor.card && anchor.nested === 0), "each card is one link with no nested controls");
      assert.deepEqual(state.anchors.map((anchor) => anchor.name), expected.map((locale) => nativeLabels[locale]), "native labels are the accessible names");
      assert(state.itemsPerLi.every((count) => count === 1));
      state.cards.forEach((card, index) => {
        const locale = expected[index];
        assert.equal(card.lang, locale); assert.equal(card.dir, rtl.has(locale) ? "rtl" : "ltr"); assert.equal(card.script, scriptOf(locale));
        assert(card.height >= 56 && card.width >= 200, `${branch}/${locale} touch target ${card.width}x${card.height}`);
      });
      if (branch === "haram" && device !== "mini") assert(Math.max(...state.cards.map((card) => card.bottom)) <= state.innerHeight, `${device}: ten languages fit without scrolling`);
      const layout = await noOverflow(page);
      assert.equal(layout.overflow, false); assert.deepEqual(layout.clipped, []);
      assert.deepEqual(errors, []);
      assert(fontRequests(requests).every((font) => font.status === 200), "fonts load");
      if (branch === "haram") {
        // Every script on the language screen downloads its own font file.
        const files = fontRequests(requests).map((font) => font.file).join(" ");
        for (const script of ["arabic", "latin", "urdu", "persian", "bengali"]) assert.match(files, fontFileFor[script], `welcome loads ${script} font`);
      }
      if (device === "air" || branch === "haram") await shot(page, `welcome-${branch}-${device}`);
      pass("welcome");
      await context.close();
    }
  }

  // 2. All 14 localized menus (iPad Air portrait): header, language control, fonts, cards, images.
  const checkedUrls = new Set();
  const ipadRoutes = [["maqsed", ["ar", "en"]], ["bustan", ["ar", "en"]], ["haram", haramLocales]];
  for (const [branch, locales] of ipadRoutes) {
    for (const locale of locales) {
      const route = `/menu/ipad/${branch}/${locale}/`;
      const { page, context, errors, requests } = await open(route, devices.air);
      // Wait for the chips' 180 ms colour transitions to finish (WebKit in CI can still be mid-fade after a fixed delay).
      await page.evaluate(() => Promise.all([...document.querySelectorAll(".sm-chip")].flatMap((chip) => chip.getAnimations().map((animation) => animation.finished.catch(() => undefined)))));
      const state = await page.evaluate(() => {
        const control = document.querySelector(".sm-lang-control"), label = control?.querySelector(".sm-lang-control__label");
        const chip = document.querySelector('.sm-chip[aria-current="true"]');
        const name = document.querySelector(".sm-name");
        return {
          lang: document.documentElement.lang, dir: document.documentElement.dir, script: document.documentElement.dataset.script,
          control: { text: control?.textContent, href: control?.getAttribute("href"), lang: label?.lang, dir: label?.dir },
          logo: document.querySelector(".sm-header__brand")?.getAttribute("href"),
          anchors: [...document.querySelectorAll("a")].map((anchor) => anchor.getAttribute("href")),
          publicChrome: document.querySelectorAll("footer, .site-header, .site-footer, .welcome-strip, .menu-button, .language-link, .branch-switcher").length,
          duplicateBranding: document.querySelectorAll("main img[src*='logo'], main .sm-header__branch").length,
          vat: document.querySelectorAll(".sm-footnote").length,
          selected: chip && { background: getComputedStyle(chip).backgroundColor, color: getComputedStyle(chip).color },
          nameFont: name && getComputedStyle(name).fontFamily.split(",")[0].replace(/"/g, ""),
          textCardsWithMedia: [...document.querySelectorAll(".sm-card--text")].filter((card) => card.querySelector(".sm-card__media, img")).length
        };
      });
      assert.equal(state.lang, locale); assert.equal(state.dir, rtl.has(locale) ? "rtl" : "ltr"); assert.equal(state.script, scriptOf(locale));
      if (locale === "ar" || locale === "en") {
        assert.equal(state.control.text, "Change language", route + " English control label");
        assert.equal(state.control.lang, "en"); assert.equal(state.control.dir, "ltr");
      } else {
        assert.equal(state.control.text, localizedControl[locale], route + " localized control label");
        assert.equal(state.control.lang, locale);
      }
      assert.equal(state.control.href, `/menu/ipad/${branch}/`, "control returns to this branch's language screen");
      assert.equal(state.logo, `/menu/ipad/${branch}/`, "logo returns to this branch's language screen");
      assert.deepEqual(state.anchors, [`/menu/ipad/${branch}/`, `/menu/ipad/${branch}/`], "no links to other branches, the public site, the store or social channels");
      assert.equal(state.publicChrome, 0); assert.equal(state.duplicateBranding, 0, "no repeated logo or branch heading below the header");
      assert.equal(state.vat, 1, "VAT notice once");
      // Color system release (2026-12-13): approved selected chip (#3D493C with #FFFFFF text).
      assert.deepEqual(state.selected, { background: "rgb(241, 221, 213)", color: "rgb(92, 46, 37)" }, "selected category approved winter colors");
      assert.equal(state.textCardsWithMedia, 0, "text-only cards have no image frame");
      // Real font evidence: the script's own WOFF2 file was downloaded and the face is loaded.
      const fonts = fontRequests(requests);
      assert(fonts.some((font) => fontFileFor[state.script].test(font.file) && font.status === 200), `${route}: ${state.script} font file downloaded (${fonts.map((font) => font.file).join(", ")})`);
      const loaded = await page.evaluate((family) => [...document.fonts].some((face) => face.family.replace(/"/g, "") === family && face.status === "loaded"), state.nameFont);
      assert(loaded, `${route}: ${state.nameFont} face loaded`);
      report.fonts[route] = { family: state.nameFont, files: fonts.map((font) => font.file) };
      // Product images: shared sizes, existing variants, first screen prioritised, the rest lazy.
      const images = await page.evaluate(() => [...document.querySelectorAll("img[data-product-image]")].map((image) => {
        const box = image.getBoundingClientRect();
        return { file: image.dataset.productImage, sizes: image.getAttribute("sizes"), srcset: image.getAttribute("srcset"), loading: image.loading, priority: image.getAttribute("fetchpriority"), top: box.top, width: box.width, current: image.currentSrc, natural: image.naturalWidth };
      }));
      assert(images.length > 0, route + " has product photos");
      // Same margin as firstScreenMargin in src/menu/ipad-main.ts (decided before the font swap).
      const margin = 160;
      const firstScreen = images.filter((image) => image.top < 1180);
      assert(firstScreen.length > 0 && firstScreen.every((image) => image.loading === "eager"), route + ": first-screen photos load eagerly " + JSON.stringify(images.map((image) => [Math.round(image.top), image.loading])));
      assert.equal(images.filter((image) => image.priority === "high").length, 1, route + ": exactly one high-priority photo");
      assert(images.filter((image) => image.top >= 1180 + margin * 2).every((image) => image.loading === "lazy"), route + ": photos well below the fold are lazy");
      for (const image of images) {
        assert.equal(image.sizes, ipadSizes, image.file + " sizes");
        const entry = productImageVariants[image.file];
        assert(entry, image.file + " has a responsive manifest entry");
        const urls = image.srcset.split(",").map((candidate) => candidate.trim().split(" ")[0]);
        assert.equal(urls.length, entry.variants.length + 1);
        for (const url of urls) if (!checkedUrls.has(url)) { const response = await page.request.get(origin + url); assert.equal(response.status(), 200, url); checkedUrls.add(url); }
      }
      // Each photograph is downloaded at most once (no second variant of the same image).
      await scrollThrough(page);
      const photoRequests = requests.filter((request) => request.url.includes("/assets/products/")).map((request) => request.url.split("/").pop().replace(/-\d+w\.webp$|\.webp$/, ""));
      assert.equal(new Set(photoRequests).size, photoRequests.length, route + ": no photograph downloaded twice");
      const loadedImages = (await page.evaluate(() => [...document.querySelectorAll("img[data-product-image]")].map((image) => ({ width: image.getBoundingClientRect().width, current: image.currentSrc, ok: image.complete && image.naturalWidth > 0 })))).map((image) => ({ ...image, natural: deliveredWidth(image.current) }));
      assert(loadedImages.every((image) => image.ok), route + ": every photo decoded; not decoded: " + JSON.stringify(loadedImages.filter((image) => !image.ok).map((image) => image.current)));
      // Not undersized for a 2x display, and not more than one candidate step above the need.
      for (const image of loadedImages) assert(image.natural >= image.width * 2 * 0.9 && image.natural <= Math.max(800, image.width * 2 * 1.6), `${route}: delivered ${image.natural}px for ${image.width.toFixed(0)}px`);
      report.images[route] = { photos: images.length, requests: photoRequests.length, delivered: [...new Set(loadedImages.map((image) => image.natural))] };
      const layout = await noOverflow(page);
      assert.equal(layout.overflow, false, route + " overflow"); assert.deepEqual(layout.clipped, [], route + " clipped text");
      assert.deepEqual(errors, []);
      if (["/menu/ipad/maqsed/ar/", "/menu/ipad/bustan/en/", "/menu/ipad/haram/ur/", "/menu/ipad/haram/bn/", "/menu/ipad/haram/ru/"].includes(route)) await shot(page, `menu-${branch}-${locale}-air`);
      pass("menus");
      await context.close();
    }
  }

  // 3. Representative device sizes and narrower widths: no overflow, no clipping, balanced columns.
  for (const [name, viewport, columns] of [["mini", devices.mini, 3], ["pro13", devices.pro13, 4], ["narrow-600", { width: 600, height: 960 }, 3], ["narrow-390", { width: 390, height: 844 }, 2]]) {
    for (const route of ["/menu/ipad/maqsed/ar/", "/menu/ipad/haram/ur/", "/menu/ipad/haram/bn/"]) {
      const { page, context } = await open(route, viewport);
      const layout = await noOverflow(page);
      assert.equal(layout.overflow, false, `${route} ${name} overflow`); assert.deepEqual(layout.clipped, [], `${route} ${name} clipped`);
      // Product grids (the winter section's grid has its own two-up layout from 720px to 939px, 2027-01-01).
      const grid = await page.evaluate(() => getComputedStyle(document.querySelector(".sm-grid:not(:has(.pe-card--winter))")).gridTemplateColumns.split(" ").length);
      assert.equal(grid, columns, `${route} ${name}: ${columns} columns`);
      const winterColumns = await page.evaluate(() => getComputedStyle(document.querySelector(".sm-grid:has(.pe-card--winter)")).gridTemplateColumns.split(" ").length);
      assert.equal(winterColumns, { mini: 2, pro13: 4, "narrow-600": 3, "narrow-390": 2 }[name], `${route} ${name}: winter grid columns`);
      if (route !== "/menu/ipad/haram/bn/" && !name.startsWith("narrow")) await shot(page, `menu-${route.split("/")[3]}-${route.split("/")[4]}-${name}`);
      pass("sizes");
      await context.close();
    }
  }

  // 4. Category clicks reuse the same cards and images (no rebuild, no new image requests).
  {
    const { page, context, requests } = await open("/menu/ipad/haram/ar/", devices.air);
    await page.evaluate(() => document.querySelectorAll(".sm-card").forEach((card, index) => { card.__kioskId = index; }));
    await scrollThrough(page);
    const before = requests.filter((request) => request.url.includes("/assets/products/")).length;
    const chips = await page.locator(".sm-chip").count();
    for (let index = 0; index < chips; index++) { await page.locator(".sm-chip").nth(index).click(); await page.waitForTimeout(250); }
    const same = await page.evaluate(() => [...document.querySelectorAll(".sm-card")].every((card, index) => card.__kioskId === index));
    assert(same, "category clicks keep the same card nodes");
    assert.equal(requests.filter((request) => request.url.includes("/assets/products/")).length, before, "category clicks start no new image requests");
    pass("navigation");
    await context.close();
  }

  // 5. A failed photo falls back to a compact text card that keeps name, price and addition.
  //    (Approved photographs release 2026-12: the talbinah cup photograph is talbinah-ice-cream-cup-2026-12.webp.)
  {
    const { page, context } = await open("/menu/ipad/maqsed/en/", devices.air, { abortImage: /talbinah-ice-cream-cup-2026-12/ });
    await page.waitForTimeout(400);
    const card = await page.evaluate(() => { const card = document.querySelector('[data-catalog-id="talbinah-ice-cream-cup"]'); return { text: card?.classList.contains("sm-card--text"), media: card?.querySelectorAll(".sm-card__media").length, name: card?.querySelector(".sm-name")?.textContent, price: card?.querySelector(".sm-price")?.textContent }; });
    assert.equal(card.text, true); assert.equal(card.media, 0); assert(card.name && card.price, "fallback keeps name and price");
    pass("fallback");
    await context.close();
  }

  // 6. Same-branch journeys: logo and control return to the branch screen; inactivity returns after 180 s.
  {
    const { page, context } = await open("/menu/ipad/haram/ur/", devices.air, { clock: true });
    await page.clock.runFor(170000);
    await page.mouse.click(400, 700);
    await page.clock.runFor(20000);
    assert.equal(new URL(page.url()).pathname, "/menu/ipad/haram/ur/", "interaction resets the timer");
    await page.clock.runFor(181000);
    await page.waitForURL(origin + "/menu/ipad/haram/");
    await page.locator('.sm-lang-card[hreflang="bn"]').click();
    await page.waitForURL(origin + "/menu/ipad/haram/bn/");
    await page.locator(".sm-header__brand").click();
    await page.waitForURL(origin + "/menu/ipad/haram/");
    pass("journeys");
    await context.close();
  }

  // 7. Public menus share the image delivery: correct sizes for their own layout, identity preserved.
  for (const [route, viewport, dpr] of [["/menu/?branch=maqsed", { width: 390, height: 844 }, 3], ["/menu/?branch=maqsed", devices.air, 2], ["/menu/en/?branch=bustan", { width: 1440, height: 900 }, 1], ["/menu/haram/bn/", { width: 390, height: 844 }, 3], ["/menu/haram/fr/", devices.air, 2]]) {
    const { page, context, requests } = await open(route, viewport, { dpr });
    await scrollThrough(page);
    const images = (await page.evaluate(() => [...document.querySelectorAll("img[data-product-image]")].map((image) => ({ file: image.dataset.productImage, width: image.getBoundingClientRect().width, ok: image.complete && image.naturalWidth > 0, src: image.currentSrc })))).map((image) => ({ ...image, natural: deliveredWidth(image.src), current: image.src.split("/").pop() }));
    assert(images.length > 0 && images.every((image) => image.ok), route + ": photos decode; not decoded: " + JSON.stringify(images.filter((image) => !image.ok).map((image) => image.src)));
    assert(images.every((image) => image.current.startsWith(image.file.replace(/\.webp$/, ""))), route + ": delivered file is a variant of the approved photograph");
    for (const image of images) assert(image.natural >= image.width * dpr * 0.9, `${route} @${viewport.width}: ${image.natural}px for ${image.width.toFixed(0)} CSS px`);
    const photoRequests = requests.filter((request) => request.url.includes("/assets/products/")).map((request) => request.url.split("/").pop().replace(/-\d+w\.webp$|\.webp$/, ""));
    assert.equal(new Set(photoRequests).size, photoRequests.length, route + ": no photograph downloaded twice");
    pass("public");
    await context.close();
  }

  fs.writeFileSync(path.join(out, "report.json"), JSON.stringify({ result: "passed", ...report }, null, 2));
  console.log(JSON.stringify({ result: "passed", engine, checks: report.checks, sections: report.sections, screenshots: report.screenshots.length }));
} finally {
  await browser.close();
  server.close();
}
