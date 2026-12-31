// Menu technical repair: browser regression suite (Phases 1–3).
// Serves dist/ like GitHub Pages (directory index, root 404.html with status 404) and drives Chromium.
// Usage: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tests/menu-repair-browser.mjs
// Optional: CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { captureCatalog, catalogRoutes, sortedCatalog } from "./helpers/menu-catalog-capture.mjs";
import { withApprovedCatalogRoute } from "./helpers/approved-photos-names.ts";
import { withApprovedCoffeeCaptureExtras, withApprovedCoffeeCaptureProducts } from "./helpers/approved-menu-redesign.ts";
import { withApprovedBranchCapture } from "./helpers/approved-branch-updates.ts";
import { withoutApprovedWinterMenu } from "./helpers/approved-winter-menu.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const out = path.join(root, "test-results", "menu-repair");
fs.mkdirSync(out, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json" };
const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://localhost");
  let file = path.join(dist, decodeURIComponent(url.pathname));
  if (!file.startsWith(dist)) { response.writeHead(403); response.end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) {
    response.writeHead(404, { "content-type": types[".html"] });
    response.end(fs.readFileSync(path.join(dist, "404.html")));
    return;
  }
  response.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" });
  response.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] } : {});
const report = { checks: 0, routes: {}, screenshots: [] };
const pass = (name) => { report.checks++; report.routes[name] = (report.routes[name] ?? 0) + 1; };

const viewports = {
  mobile: { width: 390, height: 844 },
  ipadPortrait: { width: 820, height: 1180 },
  ipadMini: { width: 768, height: 1024 },
  ipadLandscape: { width: 1180, height: 820 },
  desktop: { width: 1440, height: 900 }
};
const haramLocales = ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"];
const rtl = new Set(["ar", "ur", "fa"]);

const open = async (pathname, viewport = viewports.ipadPortrait, options = {}) => {
  const context = await browser.newContext({ viewport, reducedMotion: options.reducedMotion ?? "no-preference", deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => {
    if (message.type() !== "error") return;
    const source = message.location()?.url ?? "";
    // Third-party resources (e.g. Google Fonts on public pages) may be unreachable in CI sandboxes; the
    // expected 404 status of the GitHub Pages fallback document is not an application error either.
    if (/Failed to load resource/.test(message.text()) && (!source.startsWith(origin) || /404/.test(message.text()))) return;
    errors.push(message.text() + " @ " + source);
  });
  // Keep the run hermetic: third-party requests are not needed for these checks.
  await context.route((url) => !url.href.startsWith(origin), (route) => route.abort());
  // Simulated photo failures (text-card layout): every product photograph request fails.
  if (options.failProductImages) await context.route(/\/menu\/assets\/products\//, (route) => route.abort());
  if (options.clock) await page.clock.install();
  await page.goto(origin + pathname, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  return { page, context, errors };
};
const settle = (page) => page.evaluate(() => new Promise((resolve) => {
  let last = -1, still = 0;
  const tick = () => { const y = scrollY; still = y === last ? still + 1 : 0; last = y; if (still >= 8) resolve(y); else requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}));
const shot = async (page, name) => {
  const file = path.join(out, name + ".png");
  await page.screenshot({ path: file });
  report.screenshots.push(path.relative(root, file));
};

// Reads navigation geometry from the page: the sticky reference line, sections and active index.
const navState = (page, kind) => page.evaluate((kind) => {
  const config = {
    ipad: { bar: ".sm-cats", controls: ".sm-cats .sm-chip", sections: ".sm-section", sticky: () => document.querySelector(".sm-top").getBoundingClientRect().bottom },
    public: { bar: "[data-category-navigation]", controls: "[data-category-navigation] a", sections: "[data-menu-section]", sticky: null },
    haram: { bar: ".haram-category-nav", controls: ".haram-category-nav a", sections: ".haram-category", sticky: null }
  }[kind];
  const bar = document.querySelector(config.bar);
  const line = config.sticky ? config.sticky() : (parseFloat(getComputedStyle(bar).top) + bar.getBoundingClientRect().height);
  const controls = [...document.querySelectorAll(config.controls)];
  const active = controls.findIndex((control) => control.getAttribute("aria-current") === "true");
  const activeCount = controls.filter((control) => control.getAttribute("aria-current") === "true").length;
  const activeBox = controls[active]?.getBoundingClientRect();
  const barBox = bar.getBoundingClientRect();
  return {
    line, active, activeCount, count: controls.length,
    tops: [...document.querySelectorAll(config.sections)].map((section) => section.getBoundingClientRect().top),
    barTop: barBox.top, barBottom: barBox.bottom,
    activeVisible: Boolean(activeBox && activeBox.left >= barBox.left - 1 && activeBox.right <= barBox.right + 1),
    maxScroll: document.documentElement.scrollHeight - innerHeight, scrollY, innerHeight,
    historyLength: history.length
  };
}, kind);
// Independent copy of the documented selection rule (src/menu/scripts/section-navigation.ts).
const expectedActive = ({ tops, line, innerHeight, scrollY, maxScroll }) => {
  const visible = Math.max(1, innerHeight - line), band = Math.max(24, Math.min(64, visible * 0.08));
  const at = tops.map((top) => scrollY + top - line - band);
  const first = at.findIndex((position) => position > maxScroll);
  if (first >= 0) { const count = tops.length - first; const start = Math.max(first > 0 ? Math.min(at[first - 1] + band, maxScroll) : 0, maxScroll - visible / 2, 0); for (let j = 0; j < count; j++) at[first + j] = start + (maxScroll - start) * (j + 1) / (count + 1); }
  let active = 0; at.forEach((position, i) => { if (scrollY >= position - 0.5 && (first < 0 || i < first || tops[i] < innerHeight - 24)) active = i; }); return active;
};
const clickControl = (page, kind, index) => page.locator({ ipad: ".sm-cats .sm-chip", public: "[data-category-navigation] a", haram: ".haram-category-nav a" }[kind]).nth(index).click();

const exerciseNavigation = async (page, kind, label) => {
  const initial = await navState(page, kind);
  assert(initial.count >= 2, label + ": category controls");
  assert.equal(initial.activeCount, 1, label + ": exactly one active control");
  for (let index = 0; index < initial.count; index++) {
    await clickControl(page, kind, index);
    await settle(page);
    const state = await navState(page, kind);
    assert.equal(state.active, index, `${label}: click ${index} selects it`);
    assert(state.activeVisible, `${label}: active control ${index} visible in the bar`);
    const reachable = state.scrollY < state.maxScroll - 1;
    if (reachable) assert(Math.abs(state.tops[index] - state.line) <= 2, `${label}: section ${index} lands below sticky UI (${state.tops[index]} vs ${state.line})`);
    else assert(state.tops[index] >= state.line - 2 && state.tops[index] < state.innerHeight - 24, `${label}: short final section ${index} shown on screen at the bottom`);
    // Small manual scrolling after a click must not select the previous section (SAW-01).
    for (const delta of [-5, 5, -3]) {
      await page.mouse.wheel(0, delta);
      await settle(page);
      assert.equal((await navState(page, kind)).active, index, `${label}: section ${index} stays active after ${delta}px`);
    }
    assert.equal((await navState(page, kind)).historyLength, initial.historyLength, `${label}: category click adds no history entry`);
  }
  // Manual tracking downward and upward (SAW-02, SAW-11).
  const down = [];
  await page.evaluate(() => scrollTo(0, 0));
  await settle(page);
  for (let y = 0; ; y += 200) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await settle(page);
    const state = await navState(page, kind);
    assert.equal(state.active, expectedActive(state), `${label}: tracking at ${state.scrollY}px`);
    down.push(state.active);
    if (state.scrollY >= state.maxScroll) { assert.equal(state.active, state.count - 1, `${label}: last section active at the bottom`); break; }
  }
  for (let i = 1; i < down.length; i++) assert(down[i] >= down[i - 1], `${label}: selection only advances while scrolling down`);
  assert.deepEqual([...new Set(down)], [...Array(initial.count).keys()], `${label}: every section becomes active while scrolling down`);
  const up = [];
  for (let y = (await navState(page, kind)).maxScroll; y >= 0; y -= 200) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await settle(page);
    up.push((await navState(page, kind)).active);
  }
  for (let i = 1; i < up.length; i++) assert(up[i] <= up[i - 1], `${label}: selection only goes back while scrolling up`);
  // Rapid clicks leave the last target, nothing stale (no timer-based lock).
  await clickControl(page, kind, initial.count - 1);
  await clickControl(page, kind, 0);
  await clickControl(page, kind, 1);
  await settle(page);
  let state = await navState(page, kind);
  assert.equal(state.active, 1, `${label}: rapid clicks end on the last click`);
  assert(Math.abs(state.tops[1] - state.line) <= 2, `${label}: rapid clicks land on the last target`);
  // Manual interaction interrupts a programmatic scroll and hands selection back to tracking.
  await page.evaluate(() => scrollTo(0, 0));
  await settle(page);
  await clickControl(page, kind, initial.count - 1);
  await page.mouse.wheel(0, -40);
  await settle(page);
  state = await navState(page, kind);
  const expected = expectedActive(state);
  assert.equal(state.active, expected, `${label}: selection follows position after manual interruption`);
  pass(label);
};

try {
  // ---------- Catalogue preservation on all 28 menu routes ----------
  {
    const before = JSON.parse(fs.readFileSync(path.join(root, "tests/fixtures/menu-repair-catalog-before.json"), "utf8")).routes;
    const after = {};
    for (const route of catalogRoutes) {
      const { page, context } = await open(route, viewports.ipadPortrait);
      after[route] = await captureCatalog(page);
      // Approved photographs and Arabic names release (2026-12): exactly the fixture's names and photographs change.
      // Menu redesign release (2026-12): plus exactly the Al-Bustan coffee-of-the-day split (hot and cold).
      // Branch menu updates (2026-12-13): plus exactly the Al-Bustan mango cups (as at Al-Maqsad) and no Al-Haram crepes.
      const maqsedRoute = route.replace("branch=bustan", "branch=maqsed").replace("/ipad/bustan/", "/ipad/maqsed/");
      const expected = withApprovedBranchCapture(route,
        withApprovedCoffeeCaptureProducts(route, withApprovedCatalogRoute(route, withApprovedCoffeeCaptureExtras(route, before[route]), after[route].extraIds)),
        () => withApprovedCatalogRoute(maqsedRoute, { ...before[maqsedRoute], extras: [] }, []));
      // Winter menu release (2026-12-26): the winter card and Al-Haram Turkish coffee at 10 are pinned in
      // tests/winter-menu.test.ts and tests/store-price-comparison-browser.mjs; everything else is unchanged.
      assert.deepEqual(sortedCatalog(withoutApprovedWinterMenu(after[route])), sortedCatalog(expected), route + " catalogue unchanged");
      await context.close();
      pass("catalogue preserved");
    }
    // Public and iPad menus of the same branch and language now share the catalog sequence (SAW-12).
    for (const [publicRoute, ipadRoute] of [["/menu/?branch=maqsed", "/menu/ipad/maqsed/ar/"], ["/menu/?branch=bustan", "/menu/ipad/bustan/ar/"], ["/menu/en/?branch=maqsed", "/menu/ipad/maqsed/en/"], ["/menu/en/?branch=bustan", "/menu/ipad/bustan/en/"]]) {
      const publicIds = after[publicRoute].products.map((row) => row.id);
      assert.deepEqual(after[ipadRoute].products.map((row) => row.id).filter((id) => publicIds.includes(id)), publicIds, publicRoute + " order equals iPad order");
    }
    for (const locale of haramLocales) assert.deepEqual(after[`/menu/haram/${locale}/`].products.map((row) => row.id), after[`/menu/ipad/haram/${locale}/`].products.map((row) => row.id));
    fs.writeFileSync(path.join(out, "catalog-after.json"), JSON.stringify(after, null, 1));
  }

  // ---------- Phase 1: 404 kiosk isolation ----------
  for (const [from, to] of [["/menu/ipad/maqsed/fr/", "/menu/ipad/maqsed/"], ["/menu/ipad/bustan/xx/", "/menu/ipad/bustan/"], ["/menu/ipad/haram/de/", "/menu/ipad/haram/"]]) {
    const { page, context, errors } = await open(from);
    await page.waitForURL(origin + to);
    assert.equal(await page.locator(".sm-welcome").count(), 1, from + " shows the branch welcome screen");
    assert.equal(await page.locator(".site-header, footer").count(), 0, from + " exposes no general-site navigation");
    assert.deepEqual(errors, [], from + " console");
    await context.close();
    pass("404 kiosk redirect");
  }
  for (const missing of ["/menu/ipad/foo/en/", "/menu/ipad/", "/missing-page/"]) {
    const { page, context, errors } = await open(missing);
    assert.equal(new URL(page.url()).pathname, missing, missing + " keeps the general 404");
    assert.equal(await page.title(), "الصفحة غير موجودة | سويق");
    assert.deepEqual(errors, [], missing + " console");
    await context.close();
    pass("general 404");
  }

  // ---------- Phase 2/3: iPad kiosk ----------
  const ipadRoutes = [["maqsed", ["ar", "en"]], ["bustan", ["ar", "en"]], ["haram", haramLocales]];
  for (const [branch, locales] of ipadRoutes) {
    for (const locale of locales) {
      const route = `/menu/ipad/${branch}/${locale}/`;
      const raw = await (await fetch(origin + route)).text();
      const expectedDir = rtl.has(locale) ? "rtl" : "ltr";
      assert.match(raw, new RegExp(`<html lang="${locale}" dir="${expectedDir}" data-script="`), route + " initial lang/dir");
      const { page, context, errors } = await open(route, viewports.ipadPortrait);
      const meta = await page.evaluate(() => ({ lang: document.documentElement.lang, dir: document.documentElement.dir, title: document.title }));
      assert.equal(meta.lang, locale); assert.equal(meta.dir, expectedDir);
      assert.equal(raw.match(/<title>([^<]*)<\/title>/)[1], meta.title, route + " server title equals runtime title");
      // CSS isolation (SAW-09): no general-site layout rules reach the kiosk.
      const css = await page.evaluate(() => {
        const selectors = [...document.styleSheets].flatMap((sheet) => { try { return [...sheet.cssRules].map((rule) => rule.selectorText ?? ""); } catch { return []; } });
        return { scrollPadding: getComputedStyle(document.documentElement).scrollPaddingTop, sectionMargin: getComputedStyle(document.querySelector(".sm-section")).scrollMarginTop, general: selectors.filter((s) => /^(section\[id\]|\.site-header|\.category-navigation)$/.test(s)), tokens: getComputedStyle(document.documentElement).getPropertyValue("--color-olive").trim(), additionRule: selectors.includes(".menu-addition") };
      });
      assert.deepEqual(css.general, [], route + " general-site rules");
      assert.ok(css.scrollPadding === "auto" || css.scrollPadding === "0px", route + " scroll-padding " + css.scrollPadding);
      assert.equal(css.tokens.toLowerCase(), "#4d5a4a", route + " approved brand tokens reach the kiosk (winter color system 2026-12-19)");
      assert.ok(css.additionRule, route + " addition styling kept");
      // Fonts (SAW-08): the script font was really fetched from this origin and used.
      const family = { ar: "IBM Plex Sans Arabic", ur: "Noto Nastaliq Urdu", fa: "Vazirmatn", bn: "Noto Sans Bengali" }[locale] ?? "Inter";
      const fonts = await page.evaluate((family) => ({
        loaded: [...document.fonts].filter((face) => face.family.replaceAll('"', "") === family && face.status === "loaded").length,
        requests: performance.getEntriesByType("resource").filter((entry) => entry.name.endsWith(".woff2")).map((entry) => new URL(entry.name).origin),
        bodyFamily: getComputedStyle(document.querySelector(".sm-name")).fontFamily
      }), family);
      assert(fonts.loaded >= 1, `${route}: ${family} loaded`);
      assert(fonts.requests.length >= 1 && fonts.requests.every((o) => o === origin), route + " same-origin font files");
      assert(fonts.bodyFamily.includes(family), route + " product names use " + family);
      // Layout after fonts: no clipped chips, names or prices.
      const clipped = await page.evaluate(() => [...document.querySelectorAll(".sm-chip, .sm-name, .sm-price, .menu-addition__price, .sm-header__branch")]
        .filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).textOverflow !== "ellipsis").map((el) => el.textContent));
      assert.deepEqual(clipped, [], route + " clipped text");
      // VAT notice once (SAW-12).
      assert.equal(await page.locator(".sm-footnote").count(), 1, route + " VAT notice once");
      // Additions: once per eligible card, page-direction price with an LTR signed amount, single line.
      const additions = await page.evaluate(() => [...document.querySelectorAll(".menu-addition")].map((line) => ({
        card: line.closest("[data-product-id]").dataset.productId,
        price: line.querySelector(".menu-addition__price").textContent,
        dir: line.querySelector(".menu-addition__price").dir,
        lines: line.querySelector(".menu-addition__price").getClientRects().length,
        perCard: line.closest("[data-product-id]").querySelectorAll(".menu-addition").length
      })));
      assert(additions.length >= 1, route + " has additions");
      for (const addition of additions) {
        assert.equal(addition.perCard, 1); assert.equal(addition.dir, expectedDir); assert.equal(addition.lines, 1, route + " addition price on one line");
        assert(addition.price.startsWith("+") && /2/.test(addition.price) && !addition.price.endsWith("."), route + " " + addition.price);
        assert(/ice-cream/.test(addition.card), route + " addition only on ice cream: " + addition.card);
      }
      await exerciseNavigation(page, "ipad", route);
      assert.deepEqual(errors, [], route + " console");
      if (["/menu/ipad/maqsed/ar/", "/menu/ipad/haram/ur/", "/menu/ipad/haram/en/"].includes(route)) {
        await page.evaluate(() => scrollTo(0, 0)); await settle(page);
        await shot(page, "ipad-" + branch + "-" + locale + "-820x1180");
      }
      await context.close();
    }
  }

  // Text-only cards in every relevant viewport (SAW-05) and reduced motion. Since the menu redesign release
  // (2026-12) every active item of every branch has a photograph (Al-Bustan's coffee of the day is now the hot
  // and the cold record, both photographed), so the text-card layout is exercised through failed photo loads.
  for (const route of ["/menu/ipad/maqsed/ar/", "/menu/ipad/bustan/ar/", "/menu/ipad/haram/ar/", "/menu/ipad/haram/ru/"]) {
    const { page, context } = await open(route, viewports.ipadPortrait);
    const state = await page.evaluate(() => ({ text: [...document.querySelectorAll(".sm-card--text")].map((card) => card.dataset.catalogId), emptyMedia: [...document.querySelectorAll(".sm-card__media")].filter((media) => !media.querySelector("img")).length }));
    // The only exception is Umm Ali with Talbinah (2026-12-31): intentionally text-only until its photograph is supplied.
    assert.deepEqual(state, { text: ["umm-ali-talbinah"], emptyMedia: 0 }, route + ": every item shows its approved photograph (Umm Ali text-only by design)");
    await context.close();
    pass("all photographed");
  }
  for (const route of ["/menu/ipad/bustan/ar/", "/menu/ipad/bustan/en/"]) {
    for (const [name, viewport] of Object.entries({ ipadMini: viewports.ipadMini, ipadPortrait: viewports.ipadPortrait, pro: { width: 1024, height: 1366 }, ipadLandscape: viewports.ipadLandscape, mobile: viewports.mobile })) {
      const { page, context } = await open(route, viewport, { failProductImages: true });
      // Lazy photos fail only once requested: scroll through the menu first.
      await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((resolve) => setTimeout(resolve, 40)); } scrollTo(0, 0); });
      await page.waitForFunction(() => !document.querySelector(".sm-card__media img"));
      const cards = await page.evaluate(() => [...document.querySelectorAll(".sm-card--text")].map((card) => {
        const box = card.getBoundingClientRect();
        const style = getComputedStyle(card);
        const bottom = Math.max(...[...card.children].map((child) => child.getBoundingClientRect().bottom));
        return { id: card.dataset.productId, slack: box.bottom - bottom - parseFloat(style.paddingBottom) - parseFloat(style.borderBottomWidth), media: card.querySelectorAll(".sm-card__media").length, width: box.width };
      }));
      assert(cards.length >= 30, route + " has text cards");
      for (const card of cards) {
        assert(card.slack <= 2, `${route} ${name}: ${card.id} stretched by ${card.slack}px`);
        assert.equal(card.media, 0);
      }
      if (route === "/menu/ipad/bustan/ar/" && (name === "ipadLandscape" || name === "ipadPortrait")) await shot(page, `ipad-bustan-ar-text-cards-${viewport.width}x${viewport.height}`);
      await context.close();
      pass("text cards " + name);
    }
  }
  {
    const { page, context } = await open("/menu/ipad/maqsed/en/", viewports.ipadPortrait, { reducedMotion: "reduce" });
    await clickControl(page, "ipad", 2);
    const state = await navState(page, "ipad");
    assert(Math.abs(state.tops[2] - state.line) <= 2, "reduced motion: immediate landing without animation");
    await context.close();
    pass("reduced motion");
  }
  // Same-branch language return and 180 s inactivity reset.
  {
    const { page, context } = await open("/menu/ipad/bustan/en/", viewports.ipadPortrait, { clock: true });
    assert.equal(await page.locator(".sm-lang-control").getAttribute("href"), "/menu/ipad/bustan/");
    assert.equal(await page.locator(".sm-header__brand").getAttribute("href"), "/menu/ipad/bustan/");
    await page.clock.fastForward(170000);
    assert.equal(new URL(page.url()).pathname, "/menu/ipad/bustan/en/", "no reset before 180 s");
    await page.mouse.wheel(0, 200);
    await page.clock.fastForward(170000);
    assert.equal(new URL(page.url()).pathname, "/menu/ipad/bustan/en/", "scrolling restarts the inactivity timer");
    await page.clock.fastForward(11000);
    await page.waitForURL(origin + "/menu/ipad/bustan/");
    await context.close();
    pass("inactivity reset");
  }

  // ---------- Public Al-Maqsad and Bustan ----------
  for (const [prefix, language] of [["/menu/", "ar"], ["/menu/en/", "en"]]) {
    for (const branch of ["maqsed", "bustan"]) {
      // Desktop is exercised once per language to keep CI time reasonable.
      for (const [name, viewport] of [["mobile", viewports.mobile], ["ipadPortrait", viewports.ipadPortrait], ...(branch === "maqsed" ? [["desktop", viewports.desktop]] : [])]) {
        const route = `${prefix}?branch=${branch}`;
        const { page, context, errors } = await open(route, viewport);
        // Tag every product image; same-menu navigation must keep the same elements (SAW-02).
        const images = await page.evaluate(() => { const list = [...document.querySelectorAll("[data-menu-section] img")]; list.forEach((img, i) => { img.dataset.repairProbe = String(i); }); return list.length; });
        assert(images > 0);
        await exerciseNavigation(page, "public", `${route} ${name}`);
        assert.equal(await page.evaluate(() => document.querySelectorAll("[data-menu-section] img[data-repair-probe]").length), images, route + " image DOM elements preserved");
        // Sticky bar stays visible inside drinks/extras (SAW-03).
        await clickControl(page, "public", (await navState(page, "public")).count - 1);
        await settle(page);
        for (const delta of [0, 120, 240]) {
          await page.mouse.wheel(0, delta); await settle(page);
          const state = await navState(page, "public");
          const extrasVisible = await page.evaluate(() => { const box = document.querySelector("#extras").getBoundingClientRect(); return box.bottom > 0 && box.top < innerHeight; });
          if (extrasVisible) assert(state.barTop >= 0 && Math.abs(state.barBottom - state.line) <= 1, route + " sticky bar visible in extras");
        }
        if (name === "mobile") await shot(page, `public-${branch}-${language}-extras-390x844`);
        assert.equal(await page.locator(".menu-vat-notice").count(), 1, route + " VAT notice once");
        assert.equal(await page.locator(".menu-vat-notice").textContent(), language === "ar" ? "جميع الأسعار بالريال السعودي وتشمل ضريبة القيمة المضافة" : "All prices are in Saudi riyals and include VAT");
        // Compact cards at narrow width: the addition has its own row below name and price.
        const compact = await page.evaluate(() => [...document.querySelectorAll(".compact-product-card")].filter((card) => card.querySelector(".menu-addition")).map((card) => {
          const name = card.querySelector(".compact-product-card__copy").getBoundingClientRect(); const add = card.querySelector(".menu-addition").getBoundingClientRect();
          return { below: add.top >= name.bottom - 1, lines: card.querySelector(".menu-addition__price").getClientRects().length };
        }));
        for (const card of compact) { assert(card.below, route + " addition below name/price"); assert.equal(card.lines, 1); }
        // Site consistency release: branches are chosen on the selector page; "Change branch" returns to it.
        // Back, refresh and the language link keep the branch and language.
        if (name === "ipadPortrait") {
          const other = branch === "maqsed" ? "bustan" : "maqsed";
          await page.locator("[data-change-branch]").click();
          await page.waitForURL(origin + prefix);
          assert.equal(await page.locator("[data-product-id]").count(), 0, "selector shows no products");
          await page.locator(`.destination-gate[data-destination="${other}"]`).click();
          await page.waitForURL((url) => url.searchParams.get("branch") === other);
          await page.goBack();
          await page.waitForURL(origin + prefix);
          await page.goBack();
          await page.waitForURL((url) => url.searchParams.get("branch") === branch);
          await page.waitForSelector("[data-product-id]");
          await page.reload(); await page.waitForLoadState("load");
          assert.equal(new URL(page.url()).searchParams.get("branch"), branch);
          assert.equal(await page.evaluate(() => document.documentElement.lang), language);
          const switchHref = await page.locator(".site-header .language-link").getAttribute("href");
          assert.equal(new URL(switchHref, origin).searchParams.get("branch"), branch, "language link keeps the branch");
        }
        assert.deepEqual(errors, [], route + " console");
        await context.close();
      }
    }
  }
  // Direct section links still work.
  {
    const { page, context } = await open("/menu/?branch=maqsed#category-ready", viewports.mobile);
    await settle(page);
    const state = await navState(page, "public");
    assert.equal(state.active, state.count - 2, "direct #category-ready link selects it");
    assert(Math.abs(state.tops[state.count - 2] - state.line) <= 2 || state.scrollY >= state.maxScroll - 1);
    await context.close();
    pass("direct fragment");
  }
  // SAW-13 redirect keeps English.
  for (const [from, to] of [["/menu/en/?branch=haram", "/menu/haram/en/"], ["/menu/?branch=haram", "/menu/haram/"], ["/menu/en/?branch=haram&utm_source=qr#haram-category-drinks", "/menu/haram/en/?utm_source=qr#haram-category-drinks"], ["/menu/en/?branch=haram#category-ready", "/menu/haram/en/"]]) {
    const { page, context } = await open(from);
    await page.waitForURL(origin + to);
    await context.close();
    pass("haram redirect");
  }

  // Existing "previous page" handler is unchanged: history.back() only for an internal referrer,
  // otherwise its home href is the intended fallback. Category clicks must not break it.
  {
    const { page, context } = await open("/branches/", viewports.mobile);
    await page.evaluate(() => { location.href = "/menu/?branch=bustan"; });
    await page.waitForURL(/\/menu\/\?branch=bustan/); await page.waitForLoadState("load");
    await clickControl(page, "public", 1); await settle(page);
    await page.locator("[data-previous-page]").click();
    await page.waitForURL(origin + "/branches/");
    await context.close();
    pass("return navigation internal");
  }
  for (const [label, referer] of [["external", "https://example.com/"], ["direct", undefined]]) {
    const context = await browser.newContext({ viewport: viewports.mobile });
    await context.route((url) => !url.href.startsWith(origin), (route) => route.abort());
    const page = await context.newPage();
    await page.goto(origin + "/menu/en/?branch=maqsed", referer ? { referer } : {});
    await clickControl(page, "public", 2); await settle(page);
    await page.locator("[data-previous-page]").click();
    await page.waitForURL(origin + "/en/");
    await context.close();
    pass("return navigation " + label);
  }

  // ---------- Public Al-Haram, ten languages ----------
  for (const locale of haramLocales) {
    for (const [name, viewport] of [["mobile", viewports.mobile], ...(["ar", "en", "ur", "ru"].includes(locale) ? [["ipadPortrait", viewports.ipadPortrait]] : [])]) {
      const route = `/menu/haram/${locale}/`;
      const { page, context, errors } = await open(route, viewport);
      assert.equal(await page.evaluate(() => document.documentElement.dir), rtl.has(locale) ? "rtl" : "ltr");
      const labels = await page.locator(".haram-category-nav a").allTextContents();
      const headings = await page.locator(".haram-category__heading").allTextContents();
      assert.deepEqual(labels, headings, route + " bar uses the translated category names");
      assert.equal(labels.length, 6); // + winter section (2026-12-26)
      await exerciseNavigation(page, "haram", `${route} ${name}`);
      assert.equal(await page.locator(".haram-vat-notice").count(), 1, route + " VAT notice once");
      if (name === "mobile" && ["ar", "ur", "ru"].includes(locale)) { await page.evaluate(() => scrollTo(0, document.querySelector(".haram-category").getBoundingClientRect().top + scrollY - 140)); await settle(page); await shot(page, `public-haram-${locale}-390x844`); }
      assert.deepEqual(errors, [], route + " console");
      await context.close();
    }
  }
} finally {
  fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));
  await browser.close();
  server.close();
}
console.log(JSON.stringify({ result: "passed", checks: report.checks, screenshots: report.screenshots.length }));
