// Menu redesign (2026-12) browser regression: product cards, product dialog, Al-Bustan coffee split, iPad
// welcome/header/closing card/story, history, focus, scroll, category navigation and the kiosk reset.
// Serves dist/ like GitHub Pages. Chromium by default; PE_BROWSER=webkit runs the WebKit engine (an engine
// check, not a physical iPad).
// Usage: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs [PE_BROWSER=webkit] node tests/product-experience-browser.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const engine = process.env.PE_BROWSER === "webkit" ? "webkit" : "chromium";
const out = path.join(root, "test-results", "product-experience", engine);
fs.mkdirSync(out, { recursive: true });
const playwright = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const { productCopyFor } = await import(pathToFileURL(path.join(root, "src/menu/content/product-copy.ts")).href);
const { brandStory } = await import(pathToFileURL(path.join(root, "src/menu/content/brand-story.ts")).href);

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".ico": "image/x-icon" };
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
const browser = await playwright[engine].launch();
const report = { engine, checks: 0, sections: {}, screenshots: [] };
const pass = (section) => { report.checks++; report.sections[section] = (report.sections[section] ?? 0) + 1; };

const viewports = { phone: { width: 390, height: 844 }, ipad768: { width: 768, height: 1024 }, air: { width: 820, height: 1180 }, pro: { width: 1024, height: 1366 } };
const open = async (pathname, viewport, options = {}) => {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, hasTouch: true, reducedMotion: options.reducedMotion ?? "no-preference" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => { if (message.type() === "error" && !/Failed to load resource/.test(message.text())) errors.push(message.text()); });
  await context.route((url) => !url.href.startsWith(origin), (route) => route.abort());
  if (options.abortImages) await context.route(/\/menu\/assets\/products\//, (route) => route.abort());
  if (options.clock) await page.clock.install();
  await page.goto(origin + pathname, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  return { page, context, errors };
};
const shot = async (page, name) => {
  const file = path.join(out, name + ".png");
  await page.screenshot({ path: file });
  report.screenshots.push(path.relative(root, file));
};
const settle = (page) => page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

/** Opens the dialog of one card and returns everything the assertions need. */
const openDialog = async (page, catalogId) => {
  const button = page.locator(`[data-catalog-id="${catalogId}"] .pe-open`).first();
  await button.scrollIntoViewIfNeeded();
  await settle(page);
  const before = await page.evaluate(() => ({ y: scrollY, url: location.href, length: history.length }));
  await button.click();
  await page.waitForSelector("dialog.pe-dialog[open]");
  await settle(page);
  const state = await page.evaluate(() => {
    const dialog = document.querySelector("dialog.pe-dialog[open]");
    const sheet = dialog.querySelector(".pe-dialog__sheet").getBoundingClientRect();
    const title = document.getElementById(dialog.getAttribute("aria-labelledby"));
    return {
      modal: dialog.matches(":modal"), lang: dialog.lang, dir: dialog.dir,
      title: title?.textContent, price: dialog.querySelector(".pe-dialog__price")?.textContent,
      serving: dialog.querySelector(".pe-dialog__serving")?.textContent ?? null,
      description: dialog.querySelector(".pe-dialog__description")?.textContent ?? null,
      addition: dialog.querySelector(".pe-dialog__addition .menu-addition")?.textContent.replace(/\s+/g, " ").trim() ?? null,
      image: dialog.querySelector(".pe-dialog__image")?.dataset.productImage ?? null,
      closeLabel: dialog.querySelector(".pe-dialog__close")?.getAttribute("aria-label"),
      focusInside: dialog.contains(document.activeElement), focusIsClose: document.activeElement?.classList.contains("pe-dialog__close"),
      sheet: { left: sheet.left, right: sheet.right, width: sheet.width, height: sheet.height, top: sheet.top },
      links: dialog.querySelectorAll("a").length,
      locked: getComputedStyle(document.documentElement).overflow === "hidden",
      y: scrollY, length: history.length, url: location.href, flagged: Boolean(history.state?.saweegProductDialog)
    };
  });
  return { before, state, button };
};
const closedState = (page) => page.evaluate(() => ({
  open: document.querySelectorAll("dialog.pe-dialog").length, y: scrollY, url: location.href, length: history.length,
  flagged: Boolean(history.state?.saweegProductDialog), focusOpen: document.activeElement?.classList.contains("pe-open"),
  locked: document.documentElement.classList.contains("pe-scroll-locked")
}));

try {
  // 1. Public menus: cards, dialog content, layout per viewport, Escape / close button / Back.
  const publicCases = [
    { route: "/menu/?branch=bustan", locale: "ar", branch: "bustan", id: "talbinah-ice-cream-cup", nuts: true },
    { route: "/menu/en/?branch=maqsed", locale: "en", branch: "maqsed", id: "saudi-coffee-dallah-with-sweets", nuts: false },
    { route: "/menu/haram/ur/", locale: "ur", branch: "haram", id: "safawi-dates-nuts-box", nuts: false },
    { route: "/menu/haram/fr/", locale: "fr", branch: "haram", id: "chocolate-ice-cream-cup", nuts: true },
    { route: "/menu/haram/ru/", locale: "ru", branch: "haram", id: "hot-talbinah", nuts: false }
  ];
  for (const testCase of publicCases) {
    for (const [device, viewport] of Object.entries(viewports)) {
      const { page, context, errors } = await open(testCase.route, viewport);
      const card = await page.evaluate((id) => {
        const element = document.querySelector(`[data-catalog-id="${id}"]`);
        const media = element.querySelector("[class*='__media']").getBoundingClientRect();
        const price = element.querySelector(".pe-price");
        const box = price.getBoundingClientRect();
        return {
          name: element.querySelector("h3").textContent, price: price.textContent,
          priceInMedia: Boolean(element.querySelector("[class*='__media'] .pe-price")),
          notchAtEnd: document.documentElement.dir === "rtl" ? Math.abs(box.left - media.left) < 1.5 : Math.abs(box.right - media.right) < 1.5,
          notchAtBottom: Math.abs(box.bottom - media.bottom) < 1.5,
          square: Math.abs(media.width - media.height) < 1.5,
          strip: element.querySelectorAll(":scope > .pe-addition").length,
          cue: element.querySelectorAll(".pe-cue").length,
          buttonName: element.querySelector(".pe-open").getAttribute("aria-label"),
          stars: document.querySelectorAll("[class*='star'], [class*='cart'], [class*='order-button']").length
        };
      }, testCase.id);
      assert(card.priceInMedia && card.notchAtEnd && card.notchAtBottom && card.square, `${testCase.route} ${device}: price notch on the square photo`);
      assert.equal(card.strip, testCase.nuts ? 1 : 0, "nuts strip only on eligible ice cream");
      assert.equal(card.cue, 1); assert.equal(card.stars, 0, "no stars, cart or ordering");
      assert(card.buttonName.startsWith(card.name) && card.buttonName.includes(card.price), "open control names the product and price");
      const { before, state } = await openDialog(page, testCase.id);
      const copy = productCopyFor(testCase.id, testCase.locale, testCase.branch);
      assert.equal(state.modal, true, "native modal dialog: the page behind is inert");
      assert.equal(state.lang, testCase.locale); assert.equal(state.dir, ["ar", "ur", "fa"].includes(testCase.locale) ? "rtl" : "ltr");
      assert.equal(state.title, card.name); assert.equal(state.price, card.price);
      assert.equal(state.description, copy.description, "full localized description from the central copy layer");
      if (card.name.toLocaleLowerCase().includes(copy.serving.toLocaleLowerCase())) assert.equal(state.serving, null, "serving not repeated");
      else assert(state.serving.endsWith(copy.serving), "serving shown");
      assert.equal(Boolean(state.addition), testCase.nuts); if (testCase.nuts) assert.match(state.addition, /\+/);
      assert(state.image, "larger photograph"); assert.equal(state.links, 0);
      assert(state.focusIsClose && state.closeLabel, "focus starts on the localized close button");
      assert.equal(state.locked, true, "page scrolling locked");
      assert.equal(state.y, before.y, "opening keeps the scroll position"); assert.equal(state.url, before.url, "URL unchanged");
      if (viewport.width < 700) assert(state.sheet.width >= viewport.width - 1 && state.sheet.height >= viewport.height - 1, "full screen on phones");
      else assert(state.sheet.width <= 681 && Math.abs(state.sheet.left + state.sheet.right - viewport.width) < 2 && state.sheet.top > 0, "centred sheet from 700px");
      // Tab stays inside.
      for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
      assert(await page.evaluate(() => document.querySelector("dialog[open]").contains(document.activeElement)), "focus trapped");
      if (device === "phone" || device === "air") await shot(page, `dialog-${testCase.locale}-${testCase.branch}-${device}`);
      // Close: Escape on phones, the close button on 768, Back elsewhere.
      if (device === "phone") await page.keyboard.press("Escape");
      else if (device === "ipad768") await page.locator(".pe-dialog__close").click();
      else await page.goBack();
      await page.waitForFunction(() => !document.querySelector("dialog.pe-dialog") && !history.state?.saweegProductDialog);
      await settle(page);
      const after = await closedState(page);
      assert.equal(after.open, 0); assert.equal(after.locked, false);
      assert.equal(after.url, before.url, "same page, same fragment"); assert.equal(after.y, before.y, "exact scroll restored");
      assert.equal(after.flagged, false, "no dialog history entry left");
      assert.equal(after.focusOpen, true, "focus returns to the card");
      assert.deepEqual(errors, []);
      pass("public-dialog");
      await context.close();
    }
  }

  // 2. Long text scrolls inside the dialog, not the page (phone).
  {
    const { page, context } = await open("/menu/haram/bn/", { width: 390, height: 640 });
    await openDialog(page, "al-jabirah-box");
    const scrolled = await page.evaluate(() => { const scroller = document.querySelector(".pe-dialog__scroll"); const y = scrollY; const overflow = scroller.scrollHeight > scroller.clientHeight; scroller.scrollTop = 10000; return { overflow, inner: scroller.scrollTop > 0, page: scrollY === y, y }; });
    assert(scrolled.overflow && scrolled.inner && scrolled.page, JSON.stringify(scrolled));
    await page.mouse.wheel(0, 800); await settle(page);
    assert.equal(await page.evaluate(() => scrollY), scrolled.y, "the page behind does not scroll");
    pass("long-text");
    await context.close();
  }

  // 3. Category navigation is paused, not changed, by the dialog.
  {
    const { page, context } = await open("/menu/?branch=maqsed#category-boxes", viewports.air);
    await page.waitForTimeout(300);
    const active = () => page.evaluate(() => document.querySelector("[data-section-link][aria-current='true']")?.dataset.sectionLink);
    // Hand the selection to scroll tracking (as any visitor's first touch does), then use a fully visible card.
    await page.mouse.wheel(0, 40); await page.waitForTimeout(400);
    const id = await page.evaluate(() => [...document.querySelectorAll("[data-catalog-id]")].find((card) => { const box = card.getBoundingClientRect(); return box.top > 160 && box.bottom < innerHeight; }).dataset.catalogId);
    const startActive = await active();
    const { before } = await openDialog(page, id);
    assert.equal(await active(), startActive, "selection unchanged while the dialog is open");
    await page.locator(".pe-dialog__close").click(); await settle(page); await page.waitForTimeout(200);
    assert.equal(await active(), startActive, "selection unchanged after closing"); assert.equal(await page.evaluate(() => location.hash), "#category-boxes", "fragment unchanged");
    assert.equal(await page.evaluate(() => scrollY), before.y);
    // A category click afterwards still lands on its section.
    await page.locator("[data-section-link='category-sweets']").click(); await page.waitForTimeout(900);
    assert.equal(await active(), "category-sweets");
    pass("category-navigation");
    await context.close();
  }

  // 4. Failed photographs degrade to clean text cards and a text dialog.
  {
    const { page, context } = await open("/menu/en/?branch=bustan", viewports.phone, { abortImages: true });
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
    // Every aborted photo has fired its error event (WebKit can report the last ones a little later).
    await page.waitForFunction(() => !document.querySelector(".product-card__media"), null, { timeout: 10000 });
    const state = await page.evaluate(() => ({
      media: document.querySelectorAll(".product-card__media").length,
      failed: document.querySelectorAll("[data-image-state='failed']").length,
      pricesOutside: [...document.querySelectorAll("[data-image-state='failed']")].every((card) => card.querySelector("[class*='price']") && !card.querySelector(".pe-price"))
    }));
    assert.equal(state.media, 0); assert(state.failed > 20); assert(state.pricesOutside);
    await page.locator('[data-catalog-id="hot-talbinah"] .pe-open').click();
    await page.waitForSelector("dialog.pe-dialog[open]"); await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => document.querySelector("dialog[open]").classList.contains("pe-dialog--text") && !document.querySelector("dialog[open] .pe-dialog__media")), true);
    pass("image-failure");
    await context.close();
  }

  // 5. Al-Bustan coffee of the day: hot and cold on public and iPad, Arabic and English; never the generic entry.
  for (const [route, names] of [
    ["/menu/?branch=bustan", ["قهوة اليوم - حارة", "قهوة اليوم - باردة"]], ["/menu/en/?branch=bustan", ["Hot Coffee of the Day", "Iced Coffee of the Day"]],
    ["/menu/ipad/bustan/ar/", ["قهوة اليوم - حارة", "قهوة اليوم - باردة"]], ["/menu/ipad/bustan/en/", ["Hot Coffee of the Day", "Iced Coffee of the Day"]]
  ]) {
    const { page, context } = await open(route, viewports.air);
    const state = await page.evaluate(() => ({
      coffee: [...document.querySelectorAll("[data-catalog-id^='coffee-of-the-day']")].map((card) => ({ id: card.dataset.catalogId, name: card.querySelector("h3").textContent, price: card.querySelector("[class*='price']").textContent, photo: Boolean(card.querySelector("img")) })),
      generic: document.querySelectorAll("[data-catalog-id='coffee-of-the-day-bustan'], [data-extra-id='coffee-of-the-day-bustan'], [data-product-id='coffee-of-the-day-bustan']").length
    }));
    assert.deepEqual(state.coffee.map((entry) => entry.id), ["coffee-of-the-day-hot", "coffee-of-the-day-cold"]);
    assert.deepEqual(state.coffee.map((entry) => entry.name), names);
    assert(state.coffee.every((entry) => /10/.test(entry.price) && entry.photo)); assert.equal(state.generic, 0);
    await openDialog(page, "coffee-of-the-day-cold");
    assert.equal(await page.evaluate(() => document.querySelector(".pe-dialog__description").textContent), productCopyFor("coffee-of-the-day-cold", route.includes("/en/") ? "en" : "ar", "bustan").description);
    pass("bustan-coffee");
    await context.close();
  }
  for (const route of ["/menu/?branch=maqsed", "/menu/en/?branch=maqsed", "/menu/ipad/maqsed/ar/", "/menu/ipad/maqsed/en/"]) {
    const { page, context } = await open(route, viewports.air);
    assert.equal(await page.locator("[data-catalog-id^='coffee-of-the-day']").count(), 0, route + ": Al-Maqsed coffee of the day stays inactive");
    await context.close();
  }

  // 6. iPad welcome: no header, one large logo, greeting, instruction, language cards, quiet branch name.
  for (const branch of ["maqsed", "bustan", "haram"]) {
    for (const device of ["air", "pro"]) {
      const { page, context, errors } = await open(`/menu/ipad/${branch}/`, viewports[device]);
      const state = await page.evaluate(() => ({
        header: document.querySelectorAll("header").length, logos: document.querySelectorAll("img[src*='logo']").length,
        logoWidth: document.querySelector(".sm-welcome__logo")?.getBoundingClientRect().width,
        title: document.querySelector("h1")?.textContent, instruction: document.querySelector(".sm-welcome__instruction")?.textContent,
        english: document.querySelector(".sm-welcome__instruction-en")?.textContent, cards: document.querySelectorAll(".sm-lang-card").length,
        branch: [...document.querySelectorAll(".sm-welcome__branch span")].map((span) => span.lang),
        bottom: Math.max(...[...document.querySelectorAll(".sm-lang-card, .sm-welcome__branch")].map((element) => element.getBoundingClientRect().bottom)), height: innerHeight
      }));
      assert.equal(state.header, 0); assert.equal(state.logos, 1); assert(state.logoWidth >= 112);
      assert.equal(state.title, "حيّاكم في سويق"); assert.equal(state.instruction, "اختر لغتك لعرض المينيو"); assert.equal(state.english, "Choose your language to view the menu");
      assert.equal(state.cards, branch === "haram" ? 10 : 2); assert.deepEqual(state.branch, ["ar", "en"]);
      assert(state.bottom <= state.height, `${branch} ${device}: welcome fits without scrolling`);
      assert.deepEqual(errors, []);
      if (device === "air") await shot(page, `welcome-${branch}`);
      pass("ipad-welcome");
      await context.close();
    }
  }

  // 7. iPad menus: centred logo header, closing card once, VAT once, story with QR and no links, reset.
  for (const [branch, locale] of [["haram", "ar"], ["haram", "fr"], ["haram", "ur"], ["bustan", "en"], ["maqsed", "ar"]]) {
    const { page, context, errors } = await open(`/menu/ipad/${branch}/${locale}/`, viewports.air);
    const header = await page.evaluate(() => {
      const logo = document.querySelector(".sm-header__brand").getBoundingClientRect();
      return { centre: logo.left + logo.width / 2, width: innerWidth, control: document.querySelector(".sm-lang-control").textContent.trim(), cards: document.querySelectorAll(".sm-closing__card").length, vat: document.querySelectorAll(".sm-footnote").length, anchors: [...document.querySelectorAll("a")].map((a) => a.getAttribute("href")) };
    });
    assert(Math.abs(header.centre - header.width / 2) < 2, "logo centred");
    assert.equal(header.cards, 1); assert.equal(header.vat, 1);
    assert.deepEqual(header.anchors, [`/menu/ipad/${branch}/`, `/menu/ipad/${branch}/`], "kiosk stays contained");
    assert.equal(await page.locator(".sm-closing__title").textContent(), brandStory[locale].closingTitle);
    const card = page.locator(".sm-closing__card");
    await card.scrollIntoViewIfNeeded(); await settle(page);
    const y = await page.evaluate(() => scrollY);
    await card.click();
    await page.waitForSelector("dialog.sm-story[open]");
    const story = await page.evaluate(() => {
      const dialog = document.querySelector("dialog.sm-story[open]");
      const qr = dialog.querySelector(".sm-qr__code");
      return {
        lang: dialog.lang, title: dialog.querySelector(".sm-story__title").textContent, intro: dialog.querySelector(".sm-story__text").textContent,
        branches: dialog.querySelectorAll(".sm-story__branch").length, links: dialog.querySelectorAll("a, [href]").length,
        qrRole: qr.getAttribute("role"), qrInLink: Boolean(qr.closest("a, button")), qrSize: qr.getBoundingClientRect().width,
        domain: dialog.querySelector(".sm-qr__domain").textContent, domainDir: dialog.querySelector(".sm-qr__domain").dir
      };
    });
    assert.equal(story.lang, locale); assert.equal(story.title, brandStory[locale].title); assert.equal(story.intro, brandStory[locale].intro);
    assert.equal(story.branches, 3); assert.equal(story.links, 0, "no external links in the story");
    assert.equal(story.qrRole, "img"); assert.equal(story.qrInLink, false); assert(story.qrSize >= 160);
    assert.equal(story.domain, "saweegsa.com"); assert.equal(story.domainDir, "ltr");
    await shot(page, `story-${branch}-${locale}`);
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog.sm-story") && !history.state?.saweegProductDialog);
    assert.equal(await page.evaluate(() => scrollY), y); assert.equal(await page.evaluate(() => document.activeElement?.classList.contains("sm-closing__card")), true);
    assert.deepEqual(errors, []);
    pass("ipad-story");
    await context.close();
  }

  // 8. Kiosk reset: closes an open dialog, leaves no dialog history entry, returns to the same branch's welcome.
  for (const branch of ["bustan", "haram"]) {
    const { page, context } = await open(`/menu/ipad/${branch}/en/`, viewports.air, { clock: true });
    await openDialog(page, "hot-talbinah");
    await page.evaluate(() => document.querySelector(".pe-dialog__scroll").dispatchEvent(new Event("scroll")));
    await page.clock.runFor(179000);
    assert.equal(new URL(page.url()).pathname, `/menu/ipad/${branch}/en/`, "activity inside the dialog keeps the menu");
    await page.clock.runFor(2000);
    await page.waitForURL(`**/menu/ipad/${branch}/`);
    assert.equal(await page.evaluate(() => history.state?.saweegProductDialog ?? null), null);
    assert.equal(await page.locator(".sm-welcome").count(), 1);
    // The dialog's entry was undone before the reset replaced the menu entry: Back from the welcome screen goes
    // where it would have gone without the dialog (here the blank start page), never to a menu or dialog state.
    await page.goBack();
    assert.equal(page.url(), "about:blank", "no menu or dialog entry left behind the welcome screen");
    pass("kiosk-reset");
    await context.close();
  }

  // 9. Reduced motion: no dialog animation.
  {
    const { page, context } = await open("/menu/ipad/maqsed/en/", viewports.air, { reducedMotion: "reduce" });
    await openDialog(page, "hot-talbinah");
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector(".pe-dialog__sheet")).animationName), "none");
    pass("reduced-motion");
    await context.close();
  }

  // 10. A reload on a dialog history entry never reopens a dialog or keeps the flag.
  {
    const { page, context } = await open("/menu/en/?branch=maqsed", viewports.phone);
    await openDialog(page, "hot-talbinah");
    await page.reload(); await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => [document.querySelectorAll("dialog").length, Boolean(history.state?.saweegProductDialog)].join()), "0,false");
    pass("reload");
    await context.close();
  }

  // 11. Branch menu updates (2026-12-13): the visible lists, not only the configuration.
  for (const route of ["/menu/?branch=bustan", "/menu/en/?branch=bustan", "/menu/ipad/bustan/ar/", "/menu/ipad/bustan/en/"]) {
    const { page, context, errors } = await open(route, viewports.air);
    const state = await page.evaluate(() => ({
      ids: [...document.querySelectorAll("[data-catalog-id]")].map((card) => card.dataset.catalogId),
      iceCream: [...document.querySelectorAll("[data-catalog-id*='ice-cream']")].map((card) => ({ id: card.dataset.catalogId, price: card.querySelector("[class*='price']:not([class*='addition'])").textContent, addition: card.querySelector(".menu-addition")?.textContent.replace(/\s+/g, " ").trim() ?? null, photo: card.querySelector("img")?.dataset.productImage ?? card.querySelector("img")?.dataset.pendingImage ?? null }))
    }));
    assert.deepEqual(state.iceCream.map((card) => card.id), ["talbinah-ice-cream-cup", "mango-ice-cream-cup", "mixed-mango-ice-cream-cup"], route);
    for (const card of state.iceCream) {
      assert.match(card.price, /14/); assert.match(card.addition, /\+/); assert.match(card.addition, /2/);
      assert.equal(card.photo, `${card.id}-2026-12.webp`, route + " " + card.id + " photograph");
    }
    // The chocolate ice-cream cups stay hidden; the winter hot chocolate (2026-12-26) is a different product.
    assert.equal(state.ids.filter((id) => id !== "talbinah-hot-chocolate" && /chocolate|biscuit|cone/.test(id)).length, 0, route + ": no chocolate, cone or biscuit");
    assert.deepEqual(state.ids.filter((id) => id.startsWith("coffee-of-the-day")), ["coffee-of-the-day-hot", "coffee-of-the-day-cold"]);
    for (const id of ["mango-ice-cream-cup", "mixed-mango-ice-cream-cup", "coffee-of-the-day-hot", "coffee-of-the-day-cold"]) {
      await openDialog(page, id);
      const dialog = await page.evaluate(() => ({ description: document.querySelector(".pe-dialog__description")?.textContent, image: document.querySelector(".pe-dialog__image")?.dataset.productImage ?? null, addition: Boolean(document.querySelector(".pe-dialog__addition")) }));
      assert.equal(dialog.description, productCopyFor(id, route.includes("/en/") ? "en" : "ar", "bustan").description, route + " " + id + " description");
      assert.equal(dialog.addition, id.includes("ice-cream"));
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector("dialog.pe-dialog"));
    }
    assert.deepEqual(errors, []);
    pass("branch-updates-bustan");
    await context.close();
  }
  for (const locale of ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"]) {
    for (const route of [`/menu/haram/${locale}/`, `/menu/ipad/haram/${locale}/`]) {
      const { page, context } = await open(route, viewports.air);
      const state = await page.evaluate(() => ({
        crepes: document.querySelectorAll("[data-catalog-id^='madini-crepe'], [data-product-id^='madini-crepe']").length,
        cards: document.querySelectorAll("[data-catalog-id]").length,
        desserts: document.querySelectorAll("[data-catalog-id='lotus-cheesecake']").length,
        categories: document.querySelectorAll(".haram-category, .sm-section").length,
        emptySections: [...document.querySelectorAll(".haram-category, .sm-section")].filter((section) => !section.querySelector("[data-catalog-id]")).length
      }));
      assert.equal(state.crepes, 0, route + ": no Madini crepe"); assert.equal(state.cards, 35, route); /* 33 + winter products (hot chocolate 2026-12-26, Umm Ali 2026-12-31) */ assert.equal(state.desserts, 1);
      assert.equal(state.categories, 6, route + ": all six categories stay (winter added 2026-12-26)"); assert.equal(state.emptySections, 0, route + ": no empty section");
      pass("branch-updates-haram");
      await context.close();
    }
  }
  for (const route of ["/menu/?branch=maqsed", "/menu/ipad/maqsed/en/"]) {
    const { page, context } = await open(route, viewports.air);
    const ids = await page.evaluate(() => [...document.querySelectorAll("[data-catalog-id*='ice-cream']")].map((card) => card.dataset.catalogId));
    assert.deepEqual(ids, ["talbinah-ice-cream-cup", "mango-ice-cream-cup", "mango-ice-cream-biscuit", "mixed-mango-ice-cream-cup", "mixed-mango-ice-cream-biscuit"], route + " unchanged");
    pass("branch-updates-maqsed");
    await context.close();
  }

  report.ok = true;
  console.log(JSON.stringify({ engine, checks: report.checks, sections: report.sections }));
} finally {
  fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(report, null, 2));
  await browser.close();
  server.close();
}
