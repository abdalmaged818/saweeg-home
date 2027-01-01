// Built-site check of the before/after two-price presentation (2026-12-20) on every menu route:
// public Maqsed/Bustan (ar, en), Al-Haram (10 languages), all iPad menus, phone and portrait iPad,
// plus the product dialog. Usage: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tests/store-price-comparison-browser.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const playwright = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((request, response) => {
  let file = path.join(dist, decodeURIComponent(new URL(request.url, "http://localhost").pathname));
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) { response.writeHead(404); response.end(); return; }
  response.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" });
  response.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

// Confirmed comparisons: [store reference, branch price]. The four unresolved packages must stay single-price.
const confirmed = {
  "talbinah-powder-sachet": [30, 25], "saweeg-powder-sachet": [30, 25], "talbinah-sachets": [7, 6], "al-jabirah-sachet": [7, 6],
  "al-jabirah-box": [79, 68], "sachet-box": [74, 68], "gift-box": [52, 42],
  // Winter product (2026-12-26): owner-approved before price, same presentation.
  "talbinah-hot-chocolate": [25, 19]
};
const sections = {
  ar: "أصناف الشتوية", en: "Winter Specials", ur: "سردیوں کی خاص پیشکشیں", id: "Menu Spesial Musim Dingin", bn: "শীতের বিশেষ পদ",
  tr: "Kışa Özel", fa: "ویژه‌های زمستان", fr: "Spécialités d’hiver", ms: "Menu Istimewa Musim Sejuk", ru: "Зимние предложения"
};
const singlePrice = ["saweeg-maamoul-box", "safawi-dates-nuts-box", "ajwa-dates-nuts-box", "mixed-nuts-sachet"];
const labels = {
  ar: ["السعر قبل", "السعر بعد"], en: ["Before", "After"], ur: ["پہلے", "بعد"], id: ["Sebelum", "Sesudah"], bn: ["আগে", "পরে"],
  tr: ["Önce", "Sonra"], fa: ["قبل", "بعد"], fr: ["Avant", "Après"], ms: ["Sebelum", "Selepas"], ru: ["До", "После"]
};
const routes = [
  ["/menu/?branch=maqsed", "ar", 7], ["/menu/en/?branch=maqsed", "en", 7], ["/menu/?branch=bustan", "ar", 7], ["/menu/en/?branch=bustan", "en", 7],
  ...["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"].map((locale) => [`/menu/haram/${locale}/`, locale, 7]),
  ["/menu/ipad/maqsed/ar/", "ar", 7], ["/menu/ipad/maqsed/en/", "en", 7], ["/menu/ipad/bustan/ar/", "ar", 7], ["/menu/ipad/bustan/en/", "en", 7],
  ...["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"].map((locale) => [`/menu/ipad/haram/${locale}/`, locale, 7])
];

const inspect = ({ confirmed, singlePrice }) => {
  const number = (text) => Number((text ?? "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).match(/\d+/)?.[0]);
  const lum = (rgb) => rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const background = (element) => { for (let e = element; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c && !/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; } return "rgb(255, 255, 255)"; };
  const contrast = (element) => { const a = lum(getComputedStyle(element).color), b = lum(background(element)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); };
  const cards = [...document.querySelectorAll("[data-catalog-id], .product-card, .compact-product-card")].filter((card) => card.matches("article"));
  const rows = [];
  for (const card of cards) {
    const id = card.dataset.catalogId ?? card.querySelector("[data-catalog-id]")?.dataset.catalogId;
    const store = card.querySelector(".price-pair__store");
    const branch = card.querySelector(".price-pair__branch");
    const price = branch ?? card.querySelector(".pe-price, .product-card__price, .compact-product-card__price, .haram-product__price, .sm-price");
    const rect = card.getBoundingClientRect();
    const inside = (element) => { if (!element) return true; const r = element.getBoundingClientRect(); return r.left >= rect.left - 1 && r.right <= rect.right + 1 && r.top >= rect.top - 1 && r.bottom <= rect.bottom + 1; };
    rows.push({
      id,
      hasStore: Boolean(store), hasBranchLabel: Boolean(branch),
      storeLabel: store?.querySelector(".price-pair__label")?.textContent, branchLabel: branch?.querySelector(".price-pair__label")?.textContent,
      storeNumber: number(store?.querySelector(".price-pair__struck")?.textContent), branchNumber: number(branch?.querySelector(".price-pair__amount")?.textContent ?? price?.textContent),
      storeCurrency: store?.querySelector(".price-pair__struck")?.textContent.replace(/[\d٠-٩]+/, "#"), branchCurrency: (branch?.querySelector(".price-pair__amount") ?? price)?.textContent.replace(/[\d٠-٩]+/, "#"),
      struck: store ? getComputedStyle(store.querySelector(".price-pair__struck")).textDecorationLine : "",
      // One brown line on the amount only: dark-green digits, terracotta solid 2px line; label and ancestors undecorated.
      strike: store ? (() => { const st = getComputedStyle(store.querySelector(".price-pair__struck")); return [st.color, st.textDecorationColor, st.textDecorationStyle, st.textDecorationThickness].join(" | "); })() : "",
      labelDecorated: store ? [store, store.querySelector(".price-pair__label"), ...(card.querySelectorAll(".price-pair__branch, .price-pair__branch *"))].some((e) => getComputedStyle(e).textDecorationLine !== "none") : false,
      branchStruck: [price, ...(price ? price.querySelectorAll("*") : [])].some((e) => getComputedStyle(e).textDecorationLine.includes("line-through")),
      storeContrast: store ? Math.min(contrast(store.querySelector(".price-pair__label")), contrast(store.querySelector(".price-pair__struck"))) : 99,
      branchLabelContrast: branch ? contrast(branch.querySelector(".price-pair__label")) : 99,
      branchSize: parseFloat(getComputedStyle(branch?.querySelector(".price-pair__amount") ?? price ?? card).fontSize),
      storeSize: store ? parseFloat(getComputedStyle(store.querySelector(".price-pair__struck")).fontSize) : 0,
      fits: inside(store) && inside(price) && (!store || store.scrollWidth <= store.clientWidth + 1) && (!price || price.scrollWidth <= price.clientWidth + 1),
      openLabel: card.querySelector(".pe-open")?.getAttribute("aria-label") ?? "",
      addition: card.querySelector(".menu-addition")?.textContent.replace(/\s+/g, " ").trim() ?? ""
    });
  }
  return { rows, confirmed, singlePrice };
};

const browser = await playwright.chromium.launch();
let checked = 0;
let dialogs = 0;
try {
  for (const [route, locale, expected] of routes) {
    for (const viewport of [{ width: 390, height: 844 }, { width: 820, height: 1180 }]) {
      const page = await browser.newPage({ viewport });
      await page.route((url) => !url.href.startsWith(origin), (r) => r.abort());
      await page.goto(origin + route, { waitUntil: "load" });
      await page.waitForTimeout(300);
      const { rows } = await page.evaluate(inspect, { confirmed, singlePrice });
      const where = `${route} @${viewport.width}`;
      const compared = rows.filter((row) => row.hasStore);
      assert.equal(compared.length, expected, `${where}: comparison count`);
      for (const row of rows) {
        // The winter card (owner refinements, 2026-12-26) shows its prices in its own block; the shared notch and
        // reference line stay in its DOM but hidden, so only their data is checked here (visual checks below).
        const winterRow = row.id === "talbinah-hot-chocolate" || row.id === "umm-ali-talbinah";
        if (confirmed[row.id]) {
          const [store, branch] = confirmed[row.id];
          assert.ok(row.hasStore && row.hasBranchLabel, `${where} ${row.id}: comparison shown`);
          assert.equal(row.storeNumber, store, `${where} ${row.id}: store amount`);
          assert.equal(row.branchNumber, branch, `${where} ${row.id}: branch amount unchanged`);
          assert.deepEqual([row.storeLabel, row.branchLabel], labels[locale], `${where} ${row.id}: labels`);
          assert.equal(row.storeCurrency, row.branchCurrency, `${where} ${row.id}: same currency formatting`);
          if (!winterRow) {
            assert.match(row.struck, /line-through/, `${where} ${row.id}: store amount struck through`);
            assert.equal(row.strike, "rgb(63, 74, 61) | rgb(140, 70, 56) | solid | 2px", `${where} ${row.id}: strikethrough style`);
            assert.equal(row.labelDecorated, false, `${where} ${row.id}: labels and selling price are not crossed`);
            assert.ok(row.storeSize < row.branchSize, `${where} ${row.id}: branch price is the larger amount`);
            assert.ok(row.storeContrast >= 4.5 && row.branchLabelContrast >= 4.5, `${where} ${row.id}: contrast ${row.storeContrast.toFixed(2)} / ${row.branchLabelContrast.toFixed(2)}`);
          }
          assert.ok(row.openLabel.includes(labels[locale][1]) && row.openLabel.includes(labels[locale][0]), `${where} ${row.id}: accessible name names both prices`);
        } else {
          assert.equal(row.hasStore || row.hasBranchLabel, false, `${where} ${row.id}: single price only`);
        }
        assert.equal(row.branchStruck, false, `${where} ${row.id}: branch price is never struck through`);
        if (!winterRow) assert.ok(row.fits, `${where} ${row.id}: no overflow or clipping`);
        checked += 1;
      }
      // The four unresolved packages, where the branch sells them, keep the single price.
      for (const id of singlePrice) for (const row of rows.filter((entry) => entry.id === id)) assert.equal(row.hasStore, false, `${where} ${id}`);
      // The optional nuts addition is still separate (+2) and never part of a comparison.
      for (const row of rows.filter((entry) => entry.addition)) assert.match(row.addition, /2/, `${where} ${row.id}: addition`);

      // Winter section (2026-12-26): first section and first category link, one winter card, no nuts addition,
      // no horizontal overflow; Al-Haram Turkish coffee at a plain SAR 10.
      const winter = await page.evaluate(() => {
        const cards = [...document.querySelectorAll(".pe-card--winter")];
        const card = cards[0];
        const sectionsInPage = [...document.querySelectorAll("section.menu-category, section.haram-category, section.sm-section")];
        const firstLink = document.querySelector(".category-navigation a, .haram-category-nav a, .sm-chip");
        const coffee = ["turkish-coffee-plain", "turkish-coffee-with-milk"].map((id) => {
          const row = document.querySelector(`article[data-catalog-id="${id}"]`);
          return row ? [row.querySelector(".pe-price, .haram-product__price, .sm-price")?.textContent.replace(/[^\d٠-٩۰-۹০-৯]/g, ""), Boolean(row.querySelector(".price-pair__store"))] : null;
        });
        const r = card?.getBoundingClientRect();
        return {
          count: cards.length, sameId: document.querySelectorAll('article[data-catalog-id="talbinah-hot-chocolate"]').length,
          firstSection: sectionsInPage[0]?.contains(card) ?? false, heading: card?.closest("section")?.querySelector("h2")?.textContent.trim(),
          firstLink: firstLink?.textContent.trim(), firstLinkCurrent: firstLink?.getAttribute("aria-current"),
          addition: Boolean(card?.querySelector(".menu-addition")),
          // Approved winter card: brown with cream type, framed photograph, no offer line or description on the card,
          // 19 large and 25 smaller and struck, both with the Riyal symbol, labels only for screen readers.
          design: card ? (() => {
            const style = (selector) => { const element = card.querySelector(selector); return element ? getComputedStyle(element) : null; };
            const digits = (selector) => (card.querySelector(selector)?.textContent ?? "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/\D/g, "");
            const media = card.querySelector('[class$="__media"]').getBoundingClientRect();
            const image = card.querySelector('[class$="__media"] > img').getBoundingClientRect();
            const block = card.querySelector(".pe-winter-price").getBoundingClientRect();
            const cardBox = card.getBoundingClientRect();
            const hidden = [...card.querySelectorAll(".pe-price, .price-pair__store")].every((element) => getComputedStyle(element).display === "none");
            return {
              colors: [getComputedStyle(card).backgroundColor, style("h3").color, style(".pe-winter-price__amount").color].join(" | "),
              noExtras: !card.querySelector(".pe-winter-summary, .pe-winter-offer"),
              now: digits(".pe-winter-price__amount-number"), was: digits(".pe-winter-price__struck-number"),
              symbols: card.querySelectorAll(".pe-winter-price .riyal-symbol").length,
              bigger: parseFloat(style(".pe-winter-price__amount").fontSize) > 1.5 * parseFloat(style(".pe-winter-price__struck").fontSize),
              nameSize: parseFloat(style("h3").fontSize),
              strike: getComputedStyle(card.querySelector(".pe-winter-price__struck"), "::after").backgroundColor,
              speech: [...card.querySelectorAll(".pe-winter-price .pe-visually-hidden")].map((element) => element.textContent).join(" | "),
              hidden,
              framed: image.left - media.left >= 8 && media.right - image.right >= 8 && image.top - media.top >= 8 && parseFloat(style('[class$="__media"] > img').borderTopLeftRadius) >= 8,
              blockInside: block.left >= cardBox.left && block.right <= cardBox.right + 1 && block.bottom <= cardBox.bottom + 1
            };
          })() : null,
          kind: card?.querySelector(".price-pair__store")?.dataset.referenceKind,
          inside: r ? r.left >= -1 && r.right <= document.documentElement.clientWidth + 1 : false,
          pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, coffee,
          // Umm Ali with Talbinah (2026-12-31): second winter card, single SAR 27; owner's photograph since 2027-01-01.
          ummAli: (() => {
            const all = document.querySelectorAll('article[data-catalog-id="umm-ali-talbinah"]');
            const second = cards[1];
            if (!second || !card) return { count: all.length };
            const a = card.getBoundingClientRect(), b = second.getBoundingClientRect();
            const name = second.querySelector("h3");
            const clipped = [...second.querySelectorAll("h3, .pe-winter-serving, .pe-winter-price")].filter((element) => getComputedStyle(element).display !== "none").some((element) => element.scrollWidth > element.clientWidth + 1 || element.getBoundingClientRect().right > b.right + 1 || element.getBoundingClientRect().left < b.left - 1);
            const digits = (second.querySelector(".pe-winter-price__amount-number")?.textContent ?? "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/\D/g, "");
            const sameRow = Math.abs(a.top - b.top) < 2;
            return {
              count: all.length, id: second.dataset.catalogId, now: digits,
              struck: Boolean(second.querySelector(".pe-winter-price__was, .pe-winter-price__struck, .price-pair__store")),
              symbols: second.querySelectorAll(".pe-winter-price .riyal-symbol").length,
              // Same square image area as Hot Chocolate, the owner's photograph fully loaded, contained (no crop, no stretch).
              photo: (() => {
                const image = second.querySelector('[class$="__media"] img'); const other = card.querySelector('[class$="__media"] img');
                if (!image || !other) return "missing";
                const box = image.getBoundingClientRect(), ref = other.getBoundingClientRect();
                return [/umm-ali-talbinah-2027-01/.test(image.currentSrc || image.src), image.complete && image.naturalWidth > 0 && image.naturalWidth === image.naturalHeight,
                  Math.abs(box.width - box.height) <= 1, Math.abs(box.width - ref.width) <= 1, getComputedStyle(image).objectFit].join(" ");
              })(),
              servingShown: getComputedStyle(second.querySelector(".pe-winter-serving") ?? second).display !== "none" && Boolean(second.querySelector(".pe-winter-serving")),
              colors: [getComputedStyle(second).backgroundColor, getComputedStyle(name).color].join(" | "), nameSize: parseFloat(getComputedStyle(name).fontSize),
              // Same card boundaries: same width; same left and right edges when stacked, same height side by side.
              aligned: Math.abs(a.width - b.width) <= 1 && (sameRow ? Math.abs(a.height - b.height) <= 1 : Math.abs(a.left - b.left) <= 1),
              clipped, emptyRoom: b.height - name.getBoundingClientRect().height < 40 ? "tight" : b.height > 360 ? "excessive" : "ok"
            };
          })()
        };
      });
      assert.deepEqual([winter.count, winter.sameId, winter.firstSection, winter.addition, winter.kind], [2, 1, true, false, "owner-approved"], `${where}: winter cards`);
      const ummAli = winter.ummAli;
      assert.deepEqual([ummAli.count, ummAli.id, ummAli.now, ummAli.struck, ummAli.symbols, ummAli.photo, ummAli.servingShown, ummAli.aligned, ummAli.clipped, ummAli.emptyRoom],
        [1, "umm-ali-talbinah", "27", false, 1, "true true true true contain", false, true, false, "ok"], `${where}: Umm Ali card ${JSON.stringify(ummAli)}`);
      assert.equal(ummAli.colors, "rgb(140, 70, 56) | rgb(245, 232, 217)", `${where}: Umm Ali card colours`);
      assert.ok(ummAli.nameSize >= 20, `${where}: Umm Ali name size ${ummAli.nameSize}`);
      assert.deepEqual([winter.heading, winter.firstLink], [sections[locale], sections[locale]], `${where}: winter section title and first category link`);
      assert.ok(winter.inside && winter.pageOverflow <= 1, `${where}: winter card layout ${JSON.stringify(winter)}`);
      const design = winter.design;
      assert.equal(design.colors, "rgb(140, 70, 56) | rgb(245, 232, 217) | rgb(245, 232, 217)", `${where}: winter card colours`);
      assert.deepEqual([design.noExtras, design.now, design.was, design.symbols, design.bigger, design.hidden, design.framed, design.blockInside],
        [true, "19", "25", 2, true, true, true, true], `${where}: winter card design ${JSON.stringify(design)}`);
      assert.ok(design.nameSize >= 20, `${where}: winter name size ${design.nameSize}`);
      assert.equal(design.strike, "rgb(222, 179, 122)", `${where}: winter before-price line`);
      assert.ok(design.speech.includes(labels[locale][1]) && design.speech.includes(labels[locale][0]), `${where}: winter prices for screen readers`);
      if (route.includes("/haram/")) {
        for (const [digits, compared] of winter.coffee) {
          assert.ok(["10", "١٠", "۱۰", "১০"].includes(digits) && !compared, `${where}: Turkish coffee ${digits}`);
        }
      }

      // Product dialog: same amounts and labels as the card.
      if (viewport.width === 820) {
        const card = page.locator("article:has(.price-pair__store)").first();
        const cardData = await card.evaluate((element) => ({
          store: element.querySelector(".price-pair__store")?.textContent.replace(/\s+/g, " ").trim(),
          branch: element.querySelector(".price-pair__branch")?.textContent.replace(/\s+/g, " ").trim()
        }));
        await card.locator(".pe-open").click();
        const dialog = page.locator("dialog[open], .pe-dialog[open], [data-product-dialog]").first();
        await dialog.waitFor({ state: "visible" });
        const dialogData = await dialog.evaluate((element) => ({
          store: element.querySelector(".pe-dialog__store-price")?.textContent.replace(/\s+/g, " ").trim(),
          branch: element.querySelector(".pe-dialog__price")?.textContent.replace(/\s+/g, " ").trim(),
          struck: getComputedStyle(element.querySelector(".pe-dialog__store-price .price-pair__struck")).textDecorationLine,
          strike: (() => { const st = getComputedStyle(element.querySelector(".pe-dialog__store-price .price-pair__struck")); return [st.color, st.textDecorationColor, st.textDecorationStyle, st.textDecorationThickness].join(" | "); })(),
          branchStruck: getComputedStyle(element.querySelector(".pe-dialog__price .price-pair__amount")).textDecorationLine,
          serving: element.querySelector(".pe-dialog__serving")?.textContent.trim(),
          description: element.querySelector(".pe-dialog__description")?.textContent.trim(),
          photo: element.querySelector("img")?.getAttribute("src") ?? ""
        }));
        assert.deepEqual({ store: dialogData.store, branch: dialogData.branch }, cardData, `${where}: dialog matches card`);
        // The first comparison card is the winter card: its dialog has the photo, 10 oz and the full description.
        assert.ok((dialogData.description ?? "").length > 60, `${where}: winter dialog description`);
        assert.match(dialogData.serving ?? "", /10|١٠|۱۰|১০/, `${where}: winter dialog serving`);
        assert.match(dialogData.photo, /talbinah-hot-chocolate-2026-12/, `${where}: winter dialog photograph`);
        assert.match(dialogData.struck, /line-through/);
        assert.equal(dialogData.strike, "rgb(63, 74, 61) | rgb(140, 70, 56) | solid | 2px", `${where}: dialog strikethrough style`);
        assert.doesNotMatch(dialogData.branchStruck, /line-through/);
        await page.keyboard.press("Escape");
        // Umm Ali opens the same dialog with SAR 27, the serving, the description and its own photograph.
        const umm = page.locator('article[data-catalog-id="umm-ali-talbinah"]').first();
        await umm.locator(".pe-open").click();
        const ummDialog = page.locator("dialog[open], .pe-dialog[open], [data-product-dialog]").first();
        await ummDialog.waitFor({ state: "visible" });
        const ummData = await ummDialog.evaluate((element) => ({
          price: (element.querySelector(".pe-dialog__price")?.textContent ?? "").replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d)).replace(/\D/g, ""),
          store: Boolean(element.querySelector(".pe-dialog__store-price .price-pair__struck")),
          serving: element.querySelector(".pe-dialog__serving")?.textContent.trim() ?? "",
          description: element.querySelector(".pe-dialog__description")?.textContent.trim() ?? "",
          photo: element.querySelector("img")?.getAttribute("src") ?? ""
        }));
        assert.deepEqual([ummData.price, ummData.store], ["27", false], `${where}: Umm Ali dialog ${JSON.stringify(ummData)}`);
        assert.match(ummData.photo, /umm-ali-talbinah-2027-01/, `${where}: Umm Ali dialog photograph`);
        assert.match(ummData.serving, /400|٤٠٠|۴۰۰|৪০০/, `${where}: Umm Ali dialog serving`);
        assert.ok(ummData.description.length > 60, `${where}: Umm Ali dialog description`);
        await page.keyboard.press("Escape");
        dialogs += 1;
      }
      await page.close();
    }
  }
  // Failed photographs: the cards become text cards and keep the same labelled comparison.
  let fallbackCards = 0;
  for (const route of ["/menu/?branch=maqsed", "/menu/haram/en/", "/menu/ipad/bustan/ar/"]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.route((url) => !url.href.startsWith(origin) || /\.(webp|png|jpe?g)(\?|$)/.test(url.pathname), (r) => r.abort());
    await page.goto(origin + route, { waitUntil: "load" });
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
    await page.waitForFunction(() => document.querySelectorAll("article:has(.price-pair__store) .pe-price").length === 0, null, { timeout: 15000 });
    const states = await page.evaluate(() => [...document.querySelectorAll("article:has(.price-pair__store)")].map((card) => {
      const store = card.querySelector(".price-pair__store"); const branch = card.querySelector(".price-pair__branch");
      return { both: Boolean(store && branch), storeFirst: Boolean(store && branch && (store.compareDocumentPosition(branch) & Node.DOCUMENT_POSITION_FOLLOWING)) };
    }));
    assert.equal(states.length, 7, route + " fallback comparison count");
    // Umm Ali keeps its single SAR 27 and serving line as a text-only winter card when its photograph fails.
    const umm = await page.evaluate(() => {
      const card = document.querySelector('article[data-catalog-id="umm-ali-talbinah"]');
      const serving = card?.querySelector(".pe-winter-serving");
      return { media: Boolean(card?.querySelector('[class$="__media"]')), winter: card?.classList.contains("pe-card--winter"),
        price: card?.querySelectorAll(".pe-winter-price__amount").length, serving: Boolean(serving) && getComputedStyle(serving).display !== "none" };
    });
    assert.deepEqual(umm, { media: false, winter: true, price: 1, serving: true }, route + " Umm Ali text-only fallback");
    for (const state of states) assert.deepEqual(state, { both: true, storeFirst: true }, route + " fallback order");
    fallbackCards += states.length;
    await page.close();
  }
  console.log(JSON.stringify({ result: "passed", routes: routes.length, viewports: 2, cards: checked, dialogs, fallbackCards }));
} finally {
  await browser.close();
  server.close();
}
