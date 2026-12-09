import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "vite";
import { activationBand, pickActiveSection } from "../src/menu/scripts/section-navigation.ts";
import { getIceCreamNutsAddition } from "../src/menu/i18n/ice-cream-additions.ts";
import { ipadMenuDocument, ipadWelcomeDocument } from "../src/menu/ipad-copy.ts";
import { haramVatNotice, sharedVatNotice } from "../src/menu/i18n/vat-notice.ts";
import { getHaramLocale } from "../src/menu/haram/locales.ts";
import { haramLocales } from "../src/menu/haram/types.ts";
import { iceCreamNutsAddition } from "../src/menu/data/ice-cream-additions.ts";

// Layout: sticky bottom at 125 px in a 1180 px viewport; sections at document tops.
const line = 125, viewport = 1180;
const docTops = [300, 1500, 2700, 3900, 4500];
const maxScroll = 4428;
const at = (scrollY: number) => pickActiveSection(docTops.map((top) => top - scrollY), line, viewport, scrollY, maxScroll);

test("a clicked section landing on the sticky line is active and stays active after small scrolls (SAW-01)", () => {
  for (const [index, top] of docTops.entries()) {
    const landing = Math.min(top - line, maxScroll);
    if (landing === top - line) {
      assert.equal(at(landing), index);
      for (const delta of [-5, -3, 3, 5]) assert.equal(at(landing + delta), index, `section ${index} at ${delta}px`);
    }
  }
  assert(activationBand(viewport - line) >= 24);
});

test("selection follows scrolling in both directions and never skips back while moving down", () => {
  let previous = 0;
  const seen = new Set<number>();
  for (let y = 0; y <= maxScroll; y += 10) { const active = at(y); assert(active >= previous); previous = active; seen.add(active); }
  assert.deepEqual([...seen], [0, 1, 2, 3, 4]);
  for (let y = maxScroll; y >= 0; y -= 10) { const active = at(y); assert(active <= previous); previous = active; }
});

test("short final sections are selected before the last pixels (SAW-11)", () => {
  assert.equal(at(maxScroll), 4);
  assert.equal(at(maxScroll - 40), 4, "not only within the final 2 px");
  // Two short unreachable sections share the last half-screen in order.
  const tops = [300, 1500, 4300, 4450], max = 4200;
  const pick = (y: number) => pickActiveSection(tops.map((top) => top - y), line, viewport, y, max);
  const order = [...Array(max + 1).keys()].filter((y) => y % 5 === 0).map(pick);
  assert.deepEqual([...new Set(order)], [0, 1, 2, 3]);
  assert.equal(pick(max), 3);
  assert.equal(pickActiveSection([], line, viewport, 0, 0), -1);
});

test("the nuts addition reuses each locale's base-price formatter and stays SAR 2", () => {
  assert.equal(iceCreamNutsAddition.price, 2);
  for (const locale of haramLocales) {
    const priceLabel = getHaramLocale(locale).priceLabel;
    const addition = getIceCreamNutsAddition("talbinah-ice-cream-cup", locale)!;
    assert.equal(addition.price.replace("+", ""), priceLabel(2), locale + " matches base formatter");
    assert(addition.price.startsWith("+"), locale);
    assert.match(addition.amount, /^\+?2$/);
    assert(!addition.price.endsWith("."));
  }
  assert.equal(getIceCreamNutsAddition("talbinah-ice-cream", "ar", (p) => `${p} ر.س`)!.price, "+2 ر.س");
  assert.equal(getIceCreamNutsAddition("talbinah-ice-cream", "en", (p) => `SAR ${p}`)!.price, "+SAR 2");
  assert.equal(getIceCreamNutsAddition("hot-talbinah", "ar"), undefined);
  assert.throws(() => getIceCreamNutsAddition("talbinah-ice-cream", "en", () => "2 or 2"));
});

test("iPad documents carry the final lang, dir and localized title from the locale definitions (SAW-15)", () => {
  for (const branch of ["maqsed", "bustan"] as const) {
    assert.deepEqual(ipadMenuDocument(branch, "ar").direction, "rtl");
    assert.equal(ipadMenuDocument(branch, "en").direction, "ltr");
    assert.match(ipadMenuDocument(branch, "en").title, /^Saweeg Menu \| /);
    assert.throws(() => ipadMenuDocument(branch, "ur"));
    assert.equal(ipadWelcomeDocument(branch).lang, "ar");
  }
  for (const locale of haramLocales) {
    const copy = getHaramLocale(locale);
    const document = ipadMenuDocument("haram", locale);
    assert.equal(document.direction, copy.direction);
    assert.equal(document.direction, ["ar", "ur", "fa"].includes(locale) ? "rtl" : "ltr");
    assert.equal(document.title, copy.menuTitle + " | " + copy.branchName);
  }
});

test("VAT notices reuse the approved wording", () => {
  assert.equal(sharedVatNotice.ar, "جميع الأسعار بالريال السعودي وتشمل ضريبة القيمة المضافة");
  assert.equal(sharedVatNotice.en, "All prices are in Saudi riyals and include VAT");
  for (const locale of haramLocales) assert.equal(haramVatNotice(locale), getHaramLocale(locale).vatNotice);
});

test("/menu/en/?branch=haram keeps English, parameters and only valid Haram fragments (SAW-13)", async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  try {
    const { haramRedirectFor } = await vite.ssrLoadModule("/src/menu/scripts/app.ts");
    assert.equal(haramRedirectFor({ search: "?branch=haram", hash: "" }, "en"), "/menu/haram/en/");
    assert.equal(haramRedirectFor({ search: "?branch=haram", hash: "" }, "ar"), "/menu/haram/");
    assert.equal(haramRedirectFor({ search: "?branch=haram&utm_source=qr", hash: "#haram-category-drinks" }, "en"), "/menu/haram/en/?utm_source=qr#haram-category-drinks");
    assert.equal(haramRedirectFor({ search: "?branch=haram", hash: "#category-ready" }, "en"), "/menu/haram/en/");
    assert.equal(haramRedirectFor({ search: "?branch=haram", hash: "#x\"><img>" }, "en"), "/menu/haram/en/");
  } finally {
    await vite.close();
  }
});

test("a reachable section near the end stays active for small manual scrolls after its click (iPad redesign geometry)", () => {
  // Measured on /menu/ipad/maqsed/ar/ at 820x1180 after the 2026-12 redesign: section 3 lands at 2309,
  // section 4 cannot reach the line (max scroll 2336). A 5 px scroll either way must keep section 3.
  const docTops = [138, 1088, 1455, 2439, 3096], line = 130, viewport = 1180, max = 2336;
  const pick = (y: number) => pickActiveSection(docTops.map((top) => top - y), line, viewport, y, max);
  for (const y of [2304, 2309, 2314]) assert.equal(pick(y), 3, `scroll ${y}`);
  assert.equal(pick(max), 4, "the short final section is still selected at the bottom");
});
