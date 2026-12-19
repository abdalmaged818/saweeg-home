import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { parseHTML } from "linkedom";
import { createServer } from "vite";
import { siteVisibility } from "../src/config/visibility.ts";
import { siteConfig } from "../src/config/site.ts";
import { goCopy } from "../src/content/go-redesign.ts";

test("reversible features are hidden through one central visibility file", () => {
  assert.deepEqual(siteVisibility, { homeHaramAnnouncement: false, homeSabtiyaAnnouncement: false, profileDownloads: false, footerLanguageSwitch: false });
  for (const file of ["src/components/haram-store-card.ts", "src/components/sabtiya.ts", "src/styles/sabtiya.css", "public/assets/documents/saweeg-official-profile-2026.pdf", "public/assets/documents/saweeg-hotels-hospitality-profile-2026.pdf"]) {
    assert(fs.existsSync(file), file + " is retained");
  }
});

test("social destinations are defined once, in the site configuration", () => {
  assert.equal(siteConfig.links.instagram, "https://www.instagram.com/saweeg.sa/");
  assert.equal(siteConfig.links.snapchat, "https://www.snapchat.com/add/saweeg.sa");
  assert.equal(siteConfig.links.tiktok, "https://www.tiktok.com/@saweeg.sa");
  assert.equal(siteConfig.links.x, "https://x.com/saweegsa");
  assert.equal(siteConfig.links.whatsapp, "https://wa.me/966570052424");
  const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
  const sources = walk("src").filter((file) => /\.ts$/.test(file) && !file.startsWith("src/saweeg-global/") && !file.startsWith("src/menu/config/"));
  for (const needle of ["instagram.com/", "snapchat.com/", "tiktok.com/"]) {
    assert.deepEqual(sources.filter((file) => fs.readFileSync(file, "utf8").includes(needle)), ["src/config/site.ts"], needle);
  }
});

test("homepage store, header and footer labels come from named fields", () => {
  for (const locale of ["ar", "en"] as const) {
    assert.equal(goCopy[locale].storeLabel, goCopy[locale].destinations.store.title);
    assert.deepEqual(Object.keys(goCopy[locale].destinations), ["about", "menu", "branches", "store"]);
    assert.deepEqual(Object.keys(goCopy[locale].social), ["instagram", "snapchat", "tiktok", "x", "whatsapp"]);
  }
  for (const file of ["src/components/header.ts", "src/components/footer.ts", "src/pages/home.ts"]) assert(!/gates\[/.test(fs.readFileSync(file, "utf8")), file);
});

test("menu entry routing: selector without a branch, the branch when valid, never a guessed branch", async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  try {
    const { resolveMenuRoute } = await vite.ssrLoadModule("/src/menu/scripts/app.ts");
    assert.deepEqual(resolveMenuRoute(""), { kind: "selector", invalidBranch: false });
    assert.deepEqual(resolveMenuRoute("?utm_source=qr&utm_medium=table"), { kind: "selector", invalidBranch: false });
    assert.deepEqual(resolveMenuRoute("?branch=maqsed"), { kind: "menu", branch: "maqsed" });
    assert.deepEqual(resolveMenuRoute("?utm_source=qr&branch=bustan"), { kind: "menu", branch: "bustan" });
    for (const value of ["?branch=", "?branch=foo", "?branch=MAQSED", "?branch=haramx"]) assert.deepEqual(resolveMenuRoute(value), { kind: "selector", invalidBranch: true }, value);
    assert.deepEqual(resolveMenuRoute("", "bustan"), { kind: "menu", branch: "bustan" });
    const app = fs.readFileSync("src/menu/scripts/app.ts", "utf8");
    assert(!/localStorage\.getItem/.test(app), "stored preferences cannot bypass the selector");
  } finally {
    await vite.close();
  }
});

test("selector and branch pages share the canonical header, compact footer and card design", async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  const previous = Object.getOwnPropertyDescriptor(globalThis, "document");
  try {
    const { renderMenuSelectorPage, renderMenuPage } = await vite.ssrLoadModule("/src/menu/templates/menu-page.ts");
    for (const language of ["ar", "en"] as const) {
      const { document } = parseHTML("<html><body><div id=app></div></body></html>");
      Object.defineProperty(globalThis, "document", { configurable: true, value: document });
      const root = document.querySelector("#app")!;
      renderMenuSelectorPage(root, { language, invalidBranch: false, query: "?utm_source=qr" });
      const cards = [...root.querySelectorAll(".destination-gates--branches .destination-gate")];
      const prefix = language === "en" ? "/menu/en/" : "/menu/";
      assert.deepEqual(cards.map((card) => card.getAttribute("href")), [`${prefix}?utm_source=qr&branch=maqsed`, `${prefix}?utm_source=qr&branch=bustan`, "/menu/haram/"]);
      assert.deepEqual(cards.map((card) => card.querySelector("strong")!.textContent), ["maqsed", "bustan", "haram"].map((id) => goCopy[language].menuSelector.branches[id as "maqsed"].title));
      assert.equal(root.querySelector("h1")!.textContent, goCopy[language].menuSelector.title);
      assert.equal(root.querySelectorAll("[data-product-id],[data-menu-section],[data-category-navigation],.branch-selector-page__notice").length, 0);
      assert.equal(root.querySelectorAll(".header-shell,.mobile-menu,.brand__mark,.footer-downloads,.footer-language,.menu-footer-context-links").length, 0);
      assert.equal(root.querySelector('.desktop-nav a[aria-current="page"]')!.getAttribute("href"), language === "en" ? "/menu/en/" : "/menu/");
      assert.equal(root.querySelector(".language-link")!.getAttribute("href"), language === "en" ? "/menu/?utm_source=qr" : "/menu/en/?utm_source=qr");
      assert(root.querySelector("[data-mobile-navigation] nav") && root.querySelector("[data-menu-button]"));
      assert(!root.querySelector(".eyebrow--light") && root.querySelector(".store-card .store-card__eyebrow"));

      root.replaceChildren();
      renderMenuSelectorPage(root, { language, invalidBranch: true, query: "?branch=foo" });
      assert.equal(root.querySelector(".branch-selector-page__notice")!.textContent, goCopy[language].menuSelector.invalid);
      assert(!root.querySelector(".destination-gate")!.getAttribute("href")!.includes("foo"));

      root.replaceChildren();
      renderMenuPage(root, { language, branch: "bustan" });
      assert.equal(root.querySelectorAll(".destination-gates--branches").length, 0, "no repeated three-card selector above a menu");
      assert.equal(root.querySelector("[data-change-branch]")!.textContent, goCopy[language].menuSelector.changeBranch);
      assert.equal(root.querySelector(".language-link")!.getAttribute("href")!.split("#")[0], `${language === "en" ? "/menu/" : "/menu/en/"}?branch=bustan`);
      assert.equal(root.querySelectorAll(".menu-vat-notice").length, 1);
      assert(!root.querySelector(".eyebrow--light"));
    }
  } finally {
    if (previous) Object.defineProperty(globalThis, "document", previous); else Reflect.deleteProperty(globalThis, "document");
    await vite.close();
  }
});

test("selected public categories use the same approved selected-chip tokens as the Al-Haram menus", () => {
  // Winter color release (2026-12-19): the approved selected-state pair (selected border / bg / text).
  const selected = /a\[aria-current="true"\] \{ border-color: var\(--sw-color-selected-border\); background: var\(--sw-color-selected-bg\); color: var\(--sw-color-selected-text\);/;
  assert.match(fs.readFileSync("src/menu/styles/layout.css", "utf8"), new RegExp("\\.category-navigation " + selected.source));
  assert.match(fs.readFileSync("src/menu/haram/haram.css", "utf8"), new RegExp("\\.haram-category-nav " + selected.source));
  for (const file of ["src/menu/styles/layout.css", "src/menu/styles/components.css"]) {
    assert(!/^\.site-header \{|^\.header-shell \{|^\.brand \{|^\.language-link \{/m.test(fs.readFileSync(file, "utf8")), file + " keeps no header override");
  }
});
