// Winter menu release (2026-12-26): exact values of the new winter product, the winter section and the Al-Haram
// Turkish coffee price. Other tests compare everything else against their baselines via withoutApprovedWinterMenu().
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { categories } from "../src/menu/data/categories.ts";
import { canonicalImageFor } from "../src/menu/data/catalog-images.ts";
import { products } from "../src/menu/data/products.ts";
import { ownerApprovedBeforePrices, referencePriceFor, storeReferencePrice } from "../src/menu/data/store-reference-prices.ts";
import { winterCatalogIds } from "../src/menu/data/winter-products.ts";
import { productCopy, productCopyFor } from "../src/menu/content/product-copy.ts";
import { haramCatalogItems, haramMenuItems } from "../src/menu/haram/data.ts";
import { haramLocaleContent } from "../src/menu/haram/locales.ts";
import { haramCategoryIds, haramLocales } from "../src/menu/haram/types.ts";
import { sharedLocaleCatalogs } from "../src/menu/i18n/catalog.ts";
import { getIceCreamNutsAddition } from "../src/menu/i18n/ice-cream-additions.ts";
import { priceComparisonFor } from "../src/menu/scripts/price-comparison.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const id = "talbinah-hot-chocolate";
const ummAli = "umm-ali-talbinah";

const approved = {
  ar: ["أصناف الشتوية", "هوت شوكلت تلبينة", "١٠ اونز من الشكولاته الغنية بقوام مخملي، تمتزج بأصالة التلبينة وعبق ماء الورد المديني، لتمنحك دفء الشتاء و أصالة المذاق."],
  en: ["Winter Specials", "Talbinah Hot Chocolate", "A 10 oz serving of rich, velvety hot chocolate, blended with traditional talbinah and fragrant Madinah rose water—a comforting taste of winter rooted in tradition."],
  ur: ["سردیوں کی خاص پیشکشیں", "تلبینہ ہاٹ چاکلیٹ", "۱۰ اونس بھرپور، مخملی ہاٹ چاکلیٹ، روایتی تلبینہ اور مدینے کے خوشبودار عرقِ گلاب کے امتزاج کے ساتھ، جو سردیوں کی گرماہٹ اور اصیل ذائقے کا لطف دے۔"],
  id: ["Menu Spesial Musim Dingin", "Cokelat Panas Talbinah", "Cokelat panas kaya rasa bertekstur lembut seperti beludru dalam sajian 10 oz, dipadukan dengan talbinah tradisional dan harumnya air mawar Madinah untuk menghadirkan kehangatan musim dingin dan cita rasa autentik."],
  bn: ["শীতের বিশেষ পদ", "তালবিনা হট চকলেট", "১০ আউন্স সমৃদ্ধ, মখমলি হট চকলেটের সঙ্গে ঐতিহ্যবাহী তালবিনা ও মদিনার সুগন্ধি গোলাপজলের মিশেল—শীতের উষ্ণতা আর খাঁটি স্বাদের এক অনন্য অভিজ্ঞতা।"],
  tr: ["Kışa Özel", "Telbineli Sıcak Çikolata", "10 oz’luk porsiyonda sunulan yoğun ve kadifemsi sıcak çikolata, geleneksel telbine ve Medine’nin hoş kokulu gül suyuyla buluşarak kışın sıcaklığını ve özgün lezzetini sunar."],
  fa: ["ویژه‌های زمستان", "هات چاکلت تلبینه", "۱۰ اونس هات چاکلت غلیظ با بافتی مخملی، آمیخته با تلبینهٔ اصیل و عطر گلاب مدینه؛ ترکیبی برای لذت بردن از گرمای زمستان و طعمی اصیل."],
  fr: ["Spécialités d’hiver", "Chocolat chaud à la talbina", "Une portion de 10 oz de chocolat chaud riche et velouté, associée à la talbina traditionnelle et à l’eau de rose parfumée de Médine, pour retrouver la chaleur de l’hiver et une saveur authentique."],
  ms: ["Menu Istimewa Musim Sejuk", "Coklat Panas Talbinah", "Hidangan 10 oz coklat panas yang kaya dengan tekstur selembut baldu, digabungkan dengan talbinah tradisional dan keharuman air mawar Madinah untuk menikmati kehangatan musim sejuk serta cita rasa asli."],
  ru: ["Зимние предложения", "Горячий шоколад с тальбиной", "Порция насыщенного горячего шоколада объёмом 10 унций с бархатистой текстурой, традиционной тальбиной и ароматной розовой водой из Медины — согревающий зимний напиток с аутентичным вкусом."]
} as const;
const serving = { ar: "10 أونز", en: "10 oz", ur: "10 اونس", id: "10 oz", bn: "10 আউন্স", tr: "10 oz", fa: "10 اونس", fr: "10 oz", ms: "10 oz", ru: "10 унций" } as const;

test("one winter product record per catalog, in the first category, at SAR 19 in all three branches", () => {
  assert.deepEqual([...winterCatalogIds], [id, ummAli]);
  assert.equal(categories[0].id, "winter");
  assert.deepEqual(haramCategoryIds[0], "winter");
  const shared = products.filter((product) => product.catalogId === id);
  assert.equal(shared.length, 1);
  assert.deepEqual({ ...shared[0], nameAr: undefined, nameEn: undefined, quantityAr: undefined, quantityEn: undefined, noteAr: undefined, noteEn: undefined },
    { id, catalogId: id, price: 19, category: "winter", branches: ["maqsed", "bustan"], nameAr: undefined, nameEn: undefined, quantityAr: undefined, quantityEn: undefined, noteAr: undefined, noteEn: undefined });
  assert.deepEqual(haramCatalogItems.filter((item) => item.catalogId === id), [{ id, catalogId: id, category: "winter", price: 19 }]);
  assert.ok(haramMenuItems.some((item) => item.id === id));
  // Hot chocolate first, Umm Ali (2026-12-31) immediately after; nowhere else (no duplicate in drinks or desserts).
  assert.deepEqual(products.filter((product) => product.category === "winter").map((product) => product.id), [id, ummAli]);
  assert.deepEqual(haramMenuItems.filter((item) => item.category === "winter").map((item) => item.id), [id, ummAli]);
});

test("owner-approved SAR 25 before price, kept apart from the online-store references", () => {
  assert.equal(storeReferencePrice(id, 19), undefined, "not an online-store price");
  assert.deepEqual(ownerApprovedBeforePrices.map((entry) => [[...entry.catalogIds], entry.beforePrice]), [[[id], 25]]);
  assert.deepEqual(referencePriceFor(id, 19), { amount: 25, kind: "owner-approved" });
  assert.deepEqual(referencePriceFor("gift-box", 42), { amount: 52, kind: "online-store" }, "existing comparisons unchanged");
  assert.equal(referencePriceFor(id, 25), undefined, "never shown unless higher than the selling price");
  const ar = priceComparisonFor(id, 19, "ar", (price) => `${price} ر.س`);
  assert.deepEqual(ar && [ar.kind, ar.labels.store, ar.storeText, ar.labels.branch, ar.branchText], ["owner-approved", "السعر قبل", "25 ر.س", "السعر بعد", "19 ر.س"]);
  assert.equal(getIceCreamNutsAddition(id, "ar"), undefined, "no nuts addition");
});

test("approved names, section titles, descriptions and 10 oz serving in every language", () => {
  for (const locale of haramLocales) {
    const [section, name, description] = approved[locale];
    assert.equal(haramLocaleContent[locale].categories.winter, section, locale);
    assert.equal(haramLocaleContent[locale].productNames[id], name, locale);
    assert.equal(productCopy[id].description[locale], description, locale);
    for (const branch of ["maqsed", "bustan", "haram"] as const) assert.equal(productCopyFor(id, locale, branch).serving, serving[locale], `${locale} ${branch}`);
  }
  for (const locale of ["ar", "en"] as const) {
    assert.equal(sharedLocaleCatalogs[locale].categories.winter, approved[locale][0]);
    assert.equal(sharedLocaleCatalogs[locale].products[id].name, approved[locale][1]);
  }
});

test("the supplied photograph is registered once and processed square without upscaling", async () => {
  assert.deepEqual(canonicalImageFor(id), { file: "talbinah-hot-chocolate-2026-12.webp", fit: "contain", position: "center" });
  const source = await sharp(path.join(root, "assets-source/menu/product-images/talbinah-hot-chocolate-2026-12.png")).metadata();
  const output = await sharp(path.join(root, "public/menu/assets/products/talbinah-hot-chocolate-2026-12.webp")).metadata();
  assert.deepEqual([source.width, source.height, output.width, output.height], [1024, 1024, 1024, 1024]);
  for (const width of [400, 560, 800]) {
    assert.ok(fs.existsSync(path.join(root, `public/menu/assets/products/responsive/talbinah-hot-chocolate-2026-12-${width}w.webp`)), String(width));
  }
});

test("Al-Haram Turkish coffee, plain and with milk, sells at SAR 10 with no before price; other coffee unchanged", () => {
  const price = (itemId: string) => haramMenuItems.find((item) => item.id === itemId)?.price;
  assert.deepEqual(["turkish-coffee-plain", "turkish-coffee-with-milk"].map(price), [10, 10]);
  for (const itemId of ["turkish-coffee-plain", "turkish-coffee-with-milk"]) assert.equal(referencePriceFor(itemId, 10), undefined);
  assert.deepEqual(["saudi-coffee", "coffee-of-the-day-hot", "coffee-of-the-day-cold"].map(price), [6, 10, 10]);
});

// Winter release 2 (owner brief, 2026-12-31): Umm Ali with Talbinah, SAR 27, single price; photograph assigned 2027-01-01.
const ummAliApproved = {
  ar: ["أم علي بالتلبينة النبوية", "طبقات من الرقاق المحمّص والمكسرات، تتشرّب مزيجًا غنيًا من التلبينة النبوية والحليب المحلّى، بنفحات الهيل والقرفة وماء الورد. تُقدّم ساخنة في كوب فخار، بكمية تقارب ٤٠٠ جرام تكفي شخصين.", "حوالي 400 جرام، يكفي شخصين"],
  en: ["Umm Ali with Talbinah", "Layers of toasted pastry and nuts, soaked in a rich blend of talbinah and sweetened milk, with cardamom, cinnamon, and rose water. Served hot in a pottery cup; approximately 400 g, serves two.", "Approximately 400 g, serves two"]
} as const;

test("Umm Ali with Talbinah: SAR 27 in all three branches, single price, its own photograph, all ten locales", () => {
  const shared = products.filter((product) => product.catalogId === ummAli);
  assert.deepEqual(shared.map((p) => [p.id, p.price, p.category, p.branches]), [[ummAli, 27, "winter", ["maqsed", "bustan"]]]);
  assert.deepEqual(haramCatalogItems.filter((item) => item.catalogId === ummAli), [{ id: ummAli, catalogId: ummAli, category: "winter", price: 27 }]);
  assert.equal(haramMenuItems.filter((item) => item.catalogId === ummAli).length, 1);
  // No before price, no discount, no nuts addition.
  assert.equal(referencePriceFor(ummAli, 27), undefined);
  assert.equal(storeReferencePrice(ummAli, 27), undefined);
  assert.equal(priceComparisonFor(ummAli, 27, "ar", (price) => `${price} ر.س`), undefined);
  assert.equal(getIceCreamNutsAddition(ummAli, "ar"), undefined);
  // The owner's photograph (2027-01-01): its own file, never another product's photo.
  assert.deepEqual(canonicalImageFor(ummAli), { file: "umm-ali-talbinah-2027-01.webp", fit: "contain", position: "center" });
  // Names, descriptions and serving.
  assert.deepEqual([sharedLocaleCatalogs.ar.products[ummAli].name, productCopy[ummAli].description.ar, productCopyFor(ummAli, "ar").serving], [...ummAliApproved.ar]);
  assert.deepEqual([sharedLocaleCatalogs.en.products[ummAli].name, productCopy[ummAli].description.en, productCopyFor(ummAli, "en").serving], [...ummAliApproved.en]);
  for (const locale of haramLocales) {
    const name = haramLocaleContent[locale].productNames[ummAli];
    const copy = productCopyFor(ummAli, locale);
    assert.ok(name && name.trim().length > 3, locale + " name");
    assert.ok(copy.description.length > 40, locale + " description");
    assert.match(copy.serving, /400/, locale + " serving keeps the approximate 400 g");
    assert.doesNotMatch(copy.description + copy.serving, /\d+\s*(kcal|cal|سعر)/i, locale + ": no invented calories");
  }
  assert.equal(haramLocaleContent.ar.productNames[ummAli], ummAliApproved.ar[0]);
  assert.equal(haramLocaleContent.en.productNames[ummAli], ummAliApproved.en[0]);
});
