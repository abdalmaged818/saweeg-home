import { withApprovedPhotosNames } from "./helpers/approved-photos-names.ts";
import { withApprovedMenuRedesign } from "./helpers/approved-menu-redesign.ts";
import { getIceCreamNutsAddition } from "../src/menu/i18n/ice-cream-additions.ts";
import { iceCreamNutsAddition, hasIceCreamNutsAddition } from "../src/menu/data/ice-cream-additions.ts";
import { withApprovedHaramPrices } from "./helpers/approved-haram-prices.ts";
import approvedHaramPrices from "./fixtures/approved-haram-prices.json" with { type: "json" };
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import ts from "typescript";
import { products } from "../src/menu/data/products.ts";
import { extras } from "../src/menu/data/extras.ts";
import { categories } from "../src/menu/data/categories.ts";
import { branches } from "../src/menu/data/branches.ts";
// The Al-Haram catalog (every record, visible or hidden); what Al-Haram shows is tested in tests/branch-menu-updates.test.ts.
import { haramCatalogItems as haramMenuItems } from "../src/menu/haram/data.ts";
import { haramLocales, haramItemIds, haramCategoryIds } from "../src/menu/haram/types.ts";
import { haramLocaleContent, getHaramLocale, haramProductName } from "../src/menu/haram/locales.ts";
import { sharedLocaleCatalogs, sharedItemText, sharedNameFor, sharedCatalogFor } from "../src/menu/i18n/catalog.ts";
import { sharedProductIds, sharedExtraIds, sharedCategoryIds, sharedBranchIds } from "../src/menu/i18n/ids.ts";
import { getMessages } from "../src/menu/i18n/index.ts";
import { localizationSnapshot } from "./helpers/menu-localization-snapshot.ts";
import {withApprovedMenuContentUpdates} from "./helpers/approved-menu-content.ts";
import { withoutApprovedWinterMenu } from "./helpers/approved-winter-menu.ts";
const fixture = JSON.parse(fs.readFileSync(new URL("./fixtures/foundation-phase3-localization-baseline.json", import.meta.url), "utf8"));
const exactKeys = (object: object, keys: readonly string[]) => { assert.equal(new Set(keys).size, keys.length); assert.deepEqual(Object.keys(object).sort(), [...keys].sort()); };
test("resolved localization and every commercial record equal the approved Phase 2 semantic baseline outside the approved menu changes", () => {
  const { protectedFileHashes, ...expected } = fixture;
  const changedIds = new Set(["chocolate-ice-cream-cup", "chocolate-ice-cream-biscuit", "mixed-ice-cream-cup", "mixed-ice-cream-biscuit", "mango-ice-cream-cup", "mango-ice-cream-biscuit", "mixed-mango-ice-cream-cup", "mixed-mango-ice-cream-biscuit", "pecan-basbousa-box", "saudi-coffee-dallah", "saudi-coffee-dallah-with-sweets", "talbinah-ice-cream-biscuit", "chocolate-ice-cream-biscuit", "mixed-ice-cream-biscuit", "turkish-coffee-plain", "turkish-coffee-with-milk", "coffee-of-the-day-hot", "coffee-of-the-day-cold", "madini-crepe-cheese", "madini-crepe-signature"]);
  const stripChanges = (value: any): any => {
    if (Array.isArray(value)) return value.filter(item => !(item && typeof item === "object" && changedIds.has(item.id))).map(stripChanges);
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).filter(([key, item]: [string, any]) => !changedIds.has(key) && !(item && typeof item === "object" && changedIds.has(item.id))).map(([key, item]) => [key, stripChanges(item)]));
    return value;
  };
  // Approved photographs and Arabic names release (2026-12): the fixture's photographs and Arabic names only.
  // Menu redesign release (2026-12): exactly the Al-Bustan coffee-of-the-day split.
  // Winter menu release (2026-12-26): the winter product, its category and the Turkish coffee price are pinned in tests/winter-menu.test.ts.
  assert.deepEqual(stripChanges(withoutApprovedWinterMenu(localizationSnapshot())), stripChanges(withApprovedMenuRedesign(withApprovedPhotosNames(withApprovedHaramPrices(withApprovedMenuContentUpdates(expected))))));
});
test("shared product, extra, category and branch catalogs have complete exact stable IDs", () => { const domains = { products: sharedProductIds, extras: sharedExtraIds, categories: sharedCategoryIds, branches: sharedBranchIds }; const records = { products, extras, categories, branches }; for (const locale of ["ar", "en"] as const)
    for (const domain of Object.keys(domains) as (keyof typeof domains)[]) {
        exactKeys(sharedLocaleCatalogs[locale][domain], domains[domain]);
        assert.deepEqual([...domains[domain]].sort(), records[domain].map(x => x.id).sort());
    } assert.equal(new Set([...sharedProductIds, ...sharedExtraIds, ...sharedCategoryIds, ...sharedBranchIds]).size, sharedProductIds.length + sharedExtraIds.length + sharedCategoryIds.length + sharedBranchIds.length); });
test("all ten Haram locales have exact product/category identities and approved direction/native labels", () => { const metadata = { ar: ["العربية", "rtl"], en: ["English", "ltr"], ur: ["اردو", "rtl"], id: ["Bahasa Indonesia", "ltr"], bn: ["বাংলা", "ltr"], tr: ["Türkçe", "ltr"], fa: ["فارسی", "rtl"], fr: ["Français", "ltr"], ms: ["Bahasa Melayu", "ltr"], ru: ["Русский", "ltr"] }; exactKeys(haramLocaleContent, haramLocales); assert.equal(haramItemIds.length, 37); /* 35 + talbinah-hot-chocolate (2026-12-26) + umm-ali-talbinah (2026-12-31) */ assert.deepEqual(haramMenuItems.map(x => x.id), [...haramItemIds]); for (const locale of haramLocales) {
    const copy = getHaramLocale(locale);
    assert.deepEqual([copy.nativeLabel, copy.direction], metadata[locale]);
    assert.equal(copy.locale, locale);
    exactKeys(copy.productNames, haramItemIds);
    exactKeys(copy.categories, haramCategoryIds);
    exactKeys(copy, Object.keys(haramLocaleContent.ar));
    for (const item of haramMenuItems)
        assert.equal(haramProductName(copy, item.id), copy.productNames[item.id]);
} assert.notStrictEqual(haramLocaleContent.id, haramLocaleContent.ms); });
test("missing and unknown locales/IDs throw instead of leaking a fallback language or ID", () => { for (const invalid of ["", "xx", "AR", "in", "my"]) {
    assert.throws(() => getHaramLocale(invalid as never));
    assert.throws(() => getMessages(invalid as never));
    assert.throws(() => sharedCatalogFor(invalid as never));
} for (const locale of ["ar", "en"] as const) {
    assert.throws(() => sharedItemText("unknown-product", locale));
    assert.throws(() => sharedNameFor("Talbinah Ice Cream", locale));
    assert.throws(() => sharedNameFor("talbinah-matcha-2026-10.webp", locale));
} assert.throws(() => haramProductName(haramLocaleContent.ur, "unknown" as never)); });
test("all localized values and applicable quantity/note states are explicit and valid", () => { const walk = (value: unknown) => { if (typeof value === "string") {
    assert(value.trim());
    assert(!value.includes("�"));
}
else if (typeof value === "function") {
    walk(value(25));
}
else if (value && typeof value === "object")
    Object.values(value).forEach(walk); }; walk(sharedLocaleCatalogs); walk(haramLocaleContent); for (const locale of ["ar", "en"] as const) {
    const messages = getMessages(locale);
    exactKeys(messages, Object.keys(getMessages("ar")));
    walk(messages);
    for (const item of [...products, ...extras]) {
        const text = sharedItemText(item.id, locale);
        assert.equal(typeof text.showQuantity, "boolean");
        if (text.quantity === null)
            assert.equal(text.showQuantity, false);
    }
} });
test("catalog syntax has no duplicate properties or positional translation machinery", () => { for (const file of ["src/menu/i18n/catalog.ts", "src/menu/i18n/ar.ts", "src/menu/i18n/en.ts", "src/menu/haram/locales.ts"]) {
    const source = fs.readFileSync(file, "utf8"), ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    const walk = (node: ts.Node) => { if (ts.isPropertyAssignment(node) && node.name.getText(ast) === "productNames")
        assert(ts.isObjectLiteralExpression(node.initializer), "Product translations must be literal ID-keyed entries"); if (ts.isObjectLiteralExpression(node)) {
        const keys = node.properties.flatMap(p => p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? [p.name.text] : []);
        assert.equal(new Set(keys).size, keys.length, file);
    } ts.forEachChild(node, walk); };
    walk(ast);
    assert.doesNotMatch(source, /names\(\[|values\[index\]|\.webp/);
} for (const file of ["products", "extras", "categories", "branches"]) {
    const source = fs.readFileSync("src/menu/data/" + file + ".ts", "utf8");
    assert.doesNotMatch(source, /\b(?:nameAr|nameEn|quantityAr|quantityEn|noteAr|noteEn)\s*:\s*"/);
} const renderer = fs.readFileSync("src/menu/templates/menu-page.ts", "utf8"); assert.doesNotMatch(renderer, /normalizedLabel|item\.nameAr|item\.nameEn|quantityTokens/); });
test("localization does not own prices or images; branch-specific prices remain independent", () => { for (const catalog of Object.values(sharedLocaleCatalogs)) {
    assert(!Object.hasOwn(catalog, "price"));
    for (const item of Object.values(catalog.products)) {
        assert(!Object.hasOwn(item, "price"));
        assert(!Object.hasOwn(item, "image"));
    }
} for (const id of ["talbinah-matcha", "gift-box"]) {
    const shared = products.find(p => p.id === id)!;
    const haram = haramMenuItems.find(p => p.id === id)!;
    assert.equal(shared.price, id === "gift-box" ? 42 : 22);
    assert.equal(haram.price, approvedHaramPrices[id as keyof typeof approvedHaramPrices]);
} for (const [id, price] of [["mixed-nuts-sachet", 12], ["saweeg-powder-sachet", 25], ["talbinah-powder-sachet", 25], ["al-jabirah-sachet", 6]] as const)
    assert.equal(haramMenuItems.find(p => p.id === id)!.price, price); });

test("optional nuts additions use localized labels and SAR formatting only on eligible ice cream", () => {
  const labels = { ar: "إضافة مكسرات", en: "Add nuts", ur: "گری دار میوے شامل کریں", id: "Tambahkan kacang", bn: "বাদাম যোগ করুন", tr: "Kuruyemiş ekle", fa: "افزودن مغزها", fr: "Ajouter des fruits à coque", ms: "Tambah kekacang", ru: "Добавить орехи" };
  const locales = ["ar", "en", ...haramLocales.filter(locale => locale !== "ar" && locale !== "en")];
  assert.equal(iceCreamNutsAddition.price, 2);
  for (const locale of locales) {
    const addition = getIceCreamNutsAddition("mixed-ice-cream-biscuit", locale)!;
    assert.equal(addition.label, labels[locale as keyof typeof labels]);
    assert(addition.price.startsWith("+"), locale);
  }
  // Menu technical repair (SAW-06): the addition follows each locale's base-price formatter;
  // the previous "+2 SAR" English expectation contradicted the "SAR 14" base price.
  const expected = { ar: "+2 ر.س", en: "+SAR 2", ur: "+2 سعودی ریال", id: "+SAR 2", bn: "+SAR 2", tr: "+SAR 2", fa: "+2 ریال سعودی", fr: "+2 SAR", ms: "+SAR 2", ru: "+2 SAR" };
  for (const [locale, price] of Object.entries(expected)) {
    const addition = getIceCreamNutsAddition("mixed-ice-cream-biscuit", locale)!;
    assert.equal(addition.price, price, locale);
    assert.equal(addition.before + addition.amount + addition.after, price, locale);
    assert(!price.endsWith("."), locale);
  }
  for (const id of iceCreamNutsAddition.productIds) assert(hasIceCreamNutsAddition(id));
  for (const id of ["cold-talbinah", "hot-talbinah", "talbinah-matcha", "talbinah-cheesecake"]) assert.equal(getIceCreamNutsAddition(id, "ar"), undefined, id);
});
