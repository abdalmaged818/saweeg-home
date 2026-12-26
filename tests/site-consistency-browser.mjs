// Site consistency release: browser checks for the homepage cards, the menu branch selector, shared
// headers, selected-category state, compact footer, store-card label and iPad isolation.
// Usage: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tests/site-consistency-browser.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const out = path.join(root, "test-results", "site-consistency");
fs.mkdirSync(out, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const footerBefore = JSON.parse(fs.readFileSync(path.join(root, "tests/fixtures/site-consistency-footer-before.json"), "utf8"));

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".pdf": "application/pdf", ".ico": "image/x-icon" };
const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://localhost");
  let file = path.join(dist, decodeURIComponent(url.pathname));
  if (!file.startsWith(dist)) { response.writeHead(403); response.end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) { response.writeHead(404, { "content-type": types[".html"] }); response.end(fs.readFileSync(path.join(dist, "404.html"))); return; }
  response.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" });
  response.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] } : {});
const report = { checks: 0, footer: {}, screenshots: [] };
const pass = () => { report.checks++; };
const viewports = { "390x844": [390, 844], "768x1024": [768, 1024], "820x1180": [820, 1180], "1024x1366": [1024, 1366], "1440x900": [1440, 900] };

const open = async (pathname, [width, height], options = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce" });
  await context.route((url) => !url.href.startsWith(origin), (route) => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  if (options.clock) await page.clock.install({ time: new Date(options.clock) });
  if (options.storage) await page.addInitScript((entries) => { for (const [key, value] of entries) localStorage.setItem(key, value); }, options.storage);
  await page.goto(origin + pathname, { waitUntil: "load" });
  return { page, context, errors };
};
const shot = async (page, name) => { const file = path.join(out, name + ".png"); await page.screenshot({ path: file }); report.screenshots.push(path.relative(root, file)); };
const settle = (page) => page.evaluate(() => new Promise((resolve) => { let last = -1, still = 0; const tick = () => { still = scrollY === last ? still + 1 : 0; last = scrollY; if (still >= 6) resolve(); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); }));
const chrome = (page) => page.evaluate(() => {
  const box = (selector) => { const element = document.querySelector(selector); if (!element) return null; const rect = element.getBoundingClientRect(); return { top: Math.round(rect.top), left: Math.round(rect.left), width: Math.round(rect.width), height: Math.round(rect.height) }; };
  return { strip: box(".welcome-strip"), header: box(".site-header"), inner: box(".site-header .header-inner"), logo: box(".site-header .brand img"), language: box(".site-header .language-link"), button: box(".site-header [data-menu-button]") };
});
const cardStyle = (page, selector) => page.$$eval(selector, (cards) => cards.map((card) => { const style = getComputedStyle(card); const chip = card.querySelector(".icon-chip").getBoundingClientRect(); return { radius: style.borderTopLeftRadius, border: style.borderTopWidth + " " + style.borderTopColor, shadow: style.boxShadow, chip: Math.round(chip.width), title: getComputedStyle(card.querySelector("strong")).fontSize, cta: getComputedStyle(card.querySelector(".destination-gate__cta")).backgroundColor }; }));
const luminance = (rgb) => { const [r, g, b] = rgb.match(/\d+/g).slice(0, 3).map((v) => { const c = Number(v) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

try {
  const homeChrome = {};
  for (const [vname, size] of Object.entries(viewports)) {
    // ---------- Homepage ----------
    for (const locale of ["ar", "en"]) {
      const { page, context, errors } = await open(locale === "en" ? "/en/" : "/", size);
      const primary = await page.$$eval(".destination-gates--primary .destination-gate", (cards) => cards.map((card) => [card.dataset.destination, card.href.startsWith(location.origin) ? card.href.slice(location.origin.length) : card.href]));
      assert.deepEqual(primary, [["about", locale === "en" ? "/en/about/" : "/about/"], ["menu", locale === "en" ? "/menu/en/" : "/menu/"], ["branches", locale === "en" ? "/en/branches/" : "/branches/"], ["store", "https://saweegsa.com/ar"]]);
      const social = await page.$$eval(".destination-gates--social .destination-gate", (cards) => cards.map((card) => card.getAttribute("href")));
      assert.deepEqual(social, ["https://www.instagram.com/saweeg.sa/", "https://www.snapchat.com/add/saweeg.sa", "https://www.tiktok.com/@saweeg.sa", "https://x.com/saweegsa", "https://wa.me/966570052424"]);
      assert.equal(await page.locator(".home-announcements, .announcement-card, #sabtiya, #sabtiya-slot, .swg-haram").count(), 0, "announcements hidden");
      const styles = await cardStyle(page, ".destination-gate");
      for (const style of styles) for (const key of ["radius", "border", "shadow", "chip", "cta"]) assert.equal(style[key], styles[0][key], `${vname} ${locale} card ${key}`);
      // No empty announcement area: the destinations end where the page content ends.
      const gap = await page.evaluate(() => { const nav = document.querySelector("#destinations").getBoundingClientRect(); const home = document.querySelector(".go-home").getBoundingClientRect(); return Math.round(home.bottom - nav.bottom); });
      assert(gap <= 20, `${vname} ${locale} trailing gap ${gap}`);
      assert.equal(await page.locator(".header-store").first().textContent(), locale === "en" ? "Online Store" : "المتجر الإلكتروني");
      homeChrome[`${vname}:${locale}`] = await chrome(page);
      // Footer
      assert.equal(await page.locator(".footer-downloads, .footer-language, a[download]").count(), 0);
      const footer = await page.evaluate(() => { const f = document.querySelector(".site-footer").getBoundingClientRect(); const content = document.querySelector(".footer-content").getBoundingClientRect(); const copy = document.querySelector(".footer-bottom span").getBoundingClientRect(); return { height: Math.round(f.height), centerOffset: Math.abs((copy.left + copy.right) / 2 - (content.left + content.right) / 2), links: [...document.querySelectorAll(".footer-nav a, .footer-order a, .footer-social a")].map((a) => a.getAttribute("href")), copies: document.querySelectorAll(".footer-bottom span").length, minTarget: Math.min(...[...document.querySelectorAll(".site-footer a")].map((a) => { const r = a.getBoundingClientRect(); return Math.min(r.width, r.height); })) }; });
      assert(footer.centerOffset <= 2, "copyright centred");
      assert.equal(footer.copies, 1);
      assert(footer.minTarget >= 44, "footer touch targets stay at least 44px wide and tall");
      for (const href of ["https://saweegsa.com/ar", "https://linktr.ee/saweeg"]) assert(footer.links.includes(href), href);
      const before = footerBefore[`home-${locale}@${vname}`];
      report.footer[`home-${locale}@${vname}`] = { before, after: footer.height, reduction: Math.round(100 * (1 - footer.height / before)) };
      assert(footer.height <= before * 0.6, `${vname} ${locale} footer ${footer.height} vs ${before}`);
      if (vname === "1440x900" || vname === "390x844") { await shot(page, `home-${locale}-${vname}`); await page.locator(".site-footer").screenshot({ path: path.join(out, `footer-${locale}-${vname}.png`) }); }
      assert.deepEqual(errors, []);
      await context.close(); pass();
    }

    // ---------- Menu selector ----------
    for (const [entry, language] of [["/menu/", "ar"], ["/menu/en/", "en"]]) {
      const { page, context, errors } = await open(entry, size);
      const cards = await page.$$eval(".destination-gates--branches .destination-gate", (list) => list.map((card) => [card.dataset.destination, card.getAttribute("href")]));
      assert.deepEqual(cards, [["maqsed", `${entry}?branch=maqsed`], ["bustan", `${entry}?branch=bustan`], ["haram", "/menu/haram/"]]);
      assert.equal(await page.locator("[data-product-id], [data-category-navigation], [data-menu-section]").count(), 0, "no products before choosing");
      const home = homeChrome[`${vname}:${language}`];
      const menu = await chrome(page);
      for (const key of ["strip", "header", "inner", "logo", "language", "button"]) assert.deepEqual(menu[key], home[key], `${vname} ${entry} ${key} matches homepage`);
      const styles = await cardStyle(page, ".destination-gate");
      assert.equal(styles.length, 3);
      for (const style of styles) for (const key of ["radius", "border", "shadow", "chip", "cta"]) assert.equal(style[key], styles[0][key]);
      if (vname === "390x844" || vname === "1440x900") await shot(page, `selector-${language}-${vname}`);
      assert.deepEqual(errors, []);
      await context.close(); pass();
    }

    // ---------- Branch menus: header, selected category, category positioning ----------
    for (const route of ["/menu/?branch=maqsed", "/menu/en/?branch=bustan", "/menu/?branch=bustan", "/menu/en/?branch=maqsed"]) {
      const language = route.includes("/en/") ? "en" : "ar";
      const { page, context, errors } = await open(route, size);
      const menu = await chrome(page);
      const home = homeChrome[`${vname}:${language}`];
      for (const key of ["strip", "header", "inner", "logo", "language", "button"]) assert.deepEqual(menu[key], home[key], `${vname} ${route} ${key}`);
      assert.equal(await page.locator(".site-header .desktop-nav a[aria-current=page], .site-header .mobile-navigation a[aria-current=page]").first().getAttribute("href"), language === "en" ? "/menu/en/" : "/menu/");
      const links = page.locator("[data-category-navigation] a");
      const count = await links.count();
      for (let index = 0; index < count; index++) {
        await links.nth(index).click(); await settle(page);
        const state = await page.evaluate((index) => {
          const nav = document.querySelector("[data-category-navigation]"); const line = parseFloat(getComputedStyle(nav).top) + nav.getBoundingClientRect().height;
          const control = nav.querySelectorAll("a")[index]; const style = getComputedStyle(control);
          const section = document.querySelector(`[data-menu-section="${control.dataset.sectionLink}"]`).getBoundingClientRect();
          return { current: control.getAttribute("aria-current"), bg: style.backgroundColor, color: style.color, border: style.borderTopColor, offset: Math.round(section.top - line), atBottom: scrollY >= document.documentElement.scrollHeight - innerHeight - 1, headerBottom: Math.round(document.querySelector(".site-header").getBoundingClientRect().bottom), navTop: Math.round(nav.getBoundingClientRect().top) };
        }, index);
        assert.equal(state.current, "true");
        // Winter color release (2026-12-19): approved selected state, bg terracotta-100 #F1DDD5 / text terracotta-800 #5C2E25 / border terracotta #8C4638.
        assert.equal(state.bg, "rgb(241, 221, 213)"); assert.equal(state.color, "rgb(92, 46, 37)"); assert.equal(state.border, "rgb(140, 70, 56)");
        assert(state.atBottom || Math.abs(state.offset) <= 2, `${vname} ${route} category ${index} offset ${state.offset}`);
        assert.equal(state.navTop, state.headerBottom, "category bar sits directly below the header");
      }
      const label = await page.evaluate(() => { const element = document.querySelector(".store-card__eyebrow"); return { color: getComputedStyle(element).color, background: getComputedStyle(element.closest(".store-card")).backgroundColor, light: document.querySelectorAll(".store-card .eyebrow--light").length }; });
      assert.equal(label.light, 0); assert.equal(label.color, "rgb(63, 74, 61)"); // approved winter heading green #3F4A3D
      assert(contrast(label.color, label.background) >= 4.5, "store label contrast");
      assert.equal(await page.locator(".footer-downloads, .footer-language").count(), 0);
      if (vname === "390x844") {
        await page.evaluate(() => scrollTo(0, 0));
        await shot(page, `menu-${route.includes("maqsed") ? "maqsed" : "bustan"}-${language}-${vname}`);
        await page.locator("[data-menu-button]").click();
        assert(await page.locator("[data-mobile-navigation]").isVisible());
        assert.equal(await page.locator('[data-mobile-navigation] a[aria-current="page"]').getAttribute("href"), language === "en" ? "/menu/en/" : "/menu/");
        await shot(page, `menu-mobile-navigation-${language}-${vname}`);
        await page.keyboard.press("Escape");
        assert(!(await page.locator("[data-mobile-navigation]").isVisible()));
      }
      assert.deepEqual(errors, []);
      await context.close(); pass();
    }

    // ---------- Al-Haram public header reference stays intact ----------
    for (const locale of ["ar", "en", "ur", "fr"]) {
      const { page, context, errors } = await open(`/menu/haram/${locale}/`, size);
      const haram = await chrome(page);
      const home = homeChrome[`${vname}:${locale === "ar" || locale === "ur" ? "ar" : "en"}`];
      for (const key of ["strip", "header", "inner", "logo"]) assert.deepEqual(haram[key], home[key], `${vname} haram ${locale} ${key}`);
      assert.equal(await page.locator(".haram-category-nav a").count(), 6); // + winter section (2026-12-26)
      assert.equal(await page.locator(".footer-downloads, .footer-language").count(), 0);
      assert.deepEqual(errors, []);
      await context.close(); pass();
    }
  }

  // ---------- Journey and routing ----------
  for (const [route, expectSelector, notice] of [["/menu/?utm_source=qr", true, false], ["/menu/?branch=foo", true, true], ["/menu/en/?branch=", true, true], ["/menu/?branch=bustan#extras", false, false]]) {
    const { page, context } = await open(route, viewports["390x844"], { storage: [["saweeg:selected-branch", "bustan"]] });
    assert.equal(await page.locator(".destination-gates--branches").count(), expectSelector ? 1 : 0, route);
    assert.equal(await page.locator(".branch-selector-page__notice").count(), notice ? 1 : 0, route);
    if (!expectSelector) assert.equal(await page.evaluate(() => document.querySelector(".hero__title").textContent), "فرع بستان المستظل");
    await context.close(); pass();
  }
  {
    const { page, context } = await open("/menu/", viewports["1440x900"]);
    await page.locator('.destination-gate[data-destination="haram"]').click();
    await page.waitForURL(origin + "/menu/haram/");
    assert(await page.locator(".haram-language-card").count() === 10);
    await page.goBack(); await page.waitForURL(origin + "/menu/");
    await page.locator(".site-header .language-link").click();
    await page.waitForURL(origin + "/menu/en/");
    assert.equal(await page.locator(".destination-gates--branches .destination-gate").count(), 3);
    await page.goto(origin + "/menu/en/?branch=haram"); await page.waitForURL(origin + "/menu/haram/en/");
    await context.close(); pass();
  }
  // Sabtiya stays hidden on future Saturdays (mocked clock) in both locales.
  for (const time of ["2027-01-02T18:00:00+03:00", "2027-06-05T10:00:00+03:00"]) for (const route of ["/", "/en/"]) {
    const { page, context } = await open(route, viewports["1440x900"], { clock: time });
    await page.waitForTimeout(100);
    assert.equal(await page.locator("#sabtiya, .sabtiya-section, .swg-haram").count(), 0, `${route} ${time}`);
    await context.close(); pass();
  }
  // Contact page: no downloads panel and no empty grid row; PDFs still published.
  {
    const { page, context } = await open("/contact/", viewports["1440x900"]);
    assert.equal(await page.locator("#downloads, a[download]").count(), 0);
    const gaps = await page.evaluate(() => { const grid = document.querySelector(".contact-grid").getBoundingClientRect(); const last = Math.max(...[...document.querySelectorAll(".contact-panel")].map((panel) => panel.getBoundingClientRect().bottom)); return Math.round(grid.bottom - last); });
    assert(gaps <= 1, "no reserved downloads row");
    for (const pdf of ["/assets/documents/saweeg-official-profile-2026.pdf", "/assets/documents/saweeg-hotels-hospitality-profile-2026.pdf"]) assert.equal((await fetch(origin + pdf)).status, 200, pdf);
    await context.close(); pass();
  }
  // Dedicated iPad menus remain free of public chrome.
  for (const route of ["/menu/ipad/maqsed/ar/", "/menu/ipad/bustan/", "/menu/ipad/haram/en/"]) {
    const { page, context } = await open(route, viewports["820x1180"]);
    assert.equal(await page.locator(".site-header, .site-footer, .welcome-strip, .destination-gate").count(), 0, route);
    await context.close(); pass();
  }
} finally {
  fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));
  await browser.close();
  server.close();
}
console.log(JSON.stringify({ result: "passed", checks: report.checks, screenshots: report.screenshots.length }));
