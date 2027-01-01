import { withApprovedBustanPriceRows } from "./helpers/approved-branch-updates.ts";
import { ummAliProductId, winterProductId, withoutApprovedWinterMenu } from "./helpers/approved-winter-menu.ts";
import { withApprovedCoffeePriceRows, withApprovedMenuRedesign } from "./helpers/approved-menu-redesign.ts";
import { withApprovedHaramPrices } from "./helpers/approved-haram-prices.ts";
import approvedHaramPrices from "./fixtures/approved-haram-prices.json" with { type: "json" };
import { localizationSnapshot } from "./helpers/menu-localization-snapshot.ts";
import {withApprovedMenuContentUpdates} from "./helpers/approved-menu-content.ts";
import { approvedPhotosNames, withApprovedPhotoRows, withApprovedPhotosNames } from "./helpers/approved-photos-names.ts";
import {approvedMenuDataHashes} from "./helpers/approved-haram-update.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import test from "node:test";
import ts from "typescript";
import { fileURLToPath } from "node:url";
import { products } from "../src/menu/data/products.ts";
import { extras } from "../src/menu/data/extras.ts";
import { haramProducts } from "../src/menu/data/haram.ts";
// The Al-Haram catalog (every record, visible or hidden); what Al-Haram shows is tested in tests/branch-menu-updates.test.ts.
import { haramCatalogItems as haramMenuItems } from "../src/menu/haram/data.ts";
import { canonicalProductImages, canonicalImageFor, retainedLegacyImageOutputs } from "../src/menu/data/catalog-images.ts";
import type { CanonicalProductImage } from "../src/menu/data/catalog-images.ts";
type Image = { file: string; fit: string; position: string; scale: number } | null;
type Row = { id: string; key: string; image: Image };
interface Baseline {
  baseline: string;
  sharedProducts: unknown[]; sharedExtras: unknown[]; haramProducts: unknown[];
  prices: Record<string, (string | number)[][]>;
  sharedImages: Row[]; haramImages: Row[];
  assetHashes: Record<string, string>; protectedFiles: Record<string, string>;
  processingJobs: { outputName: string; sourceName: string }[];
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const baseline: Baseline = withApprovedMenuContentUpdates(JSON.parse(fs.readFileSync(path.join(root, "tests/fixtures/foundation-phase2-baseline.json"), "utf8")));
const normalizeImage = (image: CanonicalProductImage | undefined): Image => image ? { file: image.file, fit: image.fit, position: image.position, scale: 1 } : null;
// Image-readiness release: displayMode was removed (presentation comes from the central image entry) and
// catalogId became an explicit required reference on every record; both are verified separately below.
const dataOnly = (value: object) => Object.fromEntries(Object.entries(value).filter(([key]) => !["image", "imageFit", "imagePosition", "imageScale", "displayMode", "catalogId"].includes(key)));
const hash = (file: string) => createHash("sha256").update(fs.readFileSync(path.join(root, file))).digest("hex");
const expectedRows = [...baseline.sharedImages, ...baseline.haramImages.filter(row => row.id !== "talbinah-ice-cream-biscuit"), { id: "mango-ice-cream-cup", key: "mango-ice-cream-cup", image: null }, { id: "mango-ice-cream-biscuit", key: "mango-ice-cream-biscuit", image: null }, { id: "mixed-mango-ice-cream-cup", key: "mixed-mango-ice-cream-cup", image: null }, { id: "mixed-mango-ice-cream-biscuit", key: "mixed-mango-ice-cream-biscuit", image: null }];
// Image-readiness release (2026-12): every remaining record got an explicit key. All intentionally text-only.
const imageReadinessKeys = ["turkish-coffee-plain", "turkish-coffee-with-milk", "coffee-of-the-day-hot", "coffee-of-the-day-cold", "saudi-coffee-cup", "water", "maamoul", "tart", "basbousa", "coffee-of-the-day-maqsed", "coffee-of-the-day-bustan", "tea-extra", "tea-flask"];
expectedRows.push(...imageReadinessKeys.map(key => ({ id: key, key, image: null })));
// Approved photographs release (2026-12): exactly the fixture's photographs replace the recorded images.
const approvedExpectedRows = withApprovedPhotoRows(expectedRows as Row[]);

test("canonical image keys are unique, exhaustive, explicitly text-only, and never contain prices", () => {
  assert.equal(baseline.baseline, "d76a18bcbcac650289c585e5573009580dc6243e");
  const source = fs.readFileSync(path.join(root, "src/menu/data/catalog-images.ts"), "utf8");
  const ast = ts.createSourceFile("catalog-images.ts", source, ts.ScriptTarget.Latest, true);
  let object: ts.ObjectLiteralExpression | undefined;
  const visit = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === "canonicalProductImages") {
      const value = node.initializer;
      const expression = value && ts.isSatisfiesExpression(value) ? value.expression : value;
      if (expression && ts.isObjectLiteralExpression(expression)) object = expression;
    }
    ts.forEachChild(node, visit);
  };
  visit(ast);
  assert(object);
  const declaredKeys = object.properties.map(property => {
    assert(ts.isPropertyAssignment(property));
    const name = property.name;
    assert(ts.isIdentifier(name) || ts.isStringLiteral(name));
    return name.text;
  });
  assert.equal(new Set(declaredKeys).size, declaredKeys.length);
  // Winter menu release (2026-12-26): plus the registry entry of the new winter product's photograph.
  const expectedKeys = [...new Set([...approvedExpectedRows.map(row => row.key), winterProductId, ummAliProductId])].sort();
  assert.deepEqual(Object.keys(canonicalProductImages).sort(), expectedKeys);
  assert.deepEqual(declaredKeys.sort(), expectedKeys);
  assert.deepEqual(canonicalProductImages[winterProductId], { file: "talbinah-hot-chocolate-2026-12.webp", fit: "contain", position: "center" });
  // Umm Ali (2026-12-31): the owner's photograph assigned 2027-01-01 (square 1024 source, contained, centred).
  assert.deepEqual(canonicalProductImages[ummAliProductId], { file: "umm-ali-talbinah-2027-01.webp", fit: "contain", position: "center" });
  for (const [key, image] of Object.entries(canonicalProductImages)) {
    if (key === winterProductId || key === ummAliProductId) continue;
    const expected = approvedExpectedRows.find(row => row.key === key)!;
    if (!image) { assert.equal(expected.image, null); assert.equal(canonicalImageFor(key), undefined); }
    else { assert(expected.image); assert.deepEqual(Object.keys(image).sort(), ["file", "fit", "position"]); assert.equal(typeof image.position, "string"); }
  }
  assert.throws(() => canonicalImageFor("unregistered-variant"), /Unknown product-image key/);
});

test("every approved variant resolves identically; product records cannot declare competing image metadata", () => {
  const shared = products.map(product => ({ id: product.id, key: product.catalogId ?? product.id, image: normalizeImage(canonicalImageFor(product.catalogId ?? product.id)) }));
  const haram = haramMenuItems.map(item => ({ id: item.id, key: item.catalogId as string, image: normalizeImage(canonicalImageFor(item.catalogId)) }));
  const maqsedAddedIds = ["mango-ice-cream-cup", "mango-ice-cream-biscuit", "mixed-mango-ice-cream-cup", "mixed-mango-ice-cream-biscuit", "pecan-basbousa-box"];
  assert.deepEqual(withoutApprovedWinterMenu(shared.filter(row => !maqsedAddedIds.includes(row.id))), withApprovedPhotoRows(baseline.sharedImages));
  assert.deepEqual(shared.filter(row => maqsedAddedIds.includes(row.id)), withApprovedPhotoRows([
    { id: "mango-ice-cream-cup", key: "mango-ice-cream-cup", image: null },
    { id: "mango-ice-cream-biscuit", key: "mango-ice-cream-biscuit", image: null },
    { id: "mixed-mango-ice-cream-cup", key: "mixed-mango-ice-cream-cup", image: null },
    { id: "mixed-mango-ice-cream-biscuit", key: "mixed-mango-ice-cream-biscuit", image: null },
    { id: "pecan-basbousa-box", key: "pecan-basbousa-box", image: { file: "haram-pecan-basbousa-box.webp", fit: "contain", position: "center", scale: 1 } }
  ] as Row[]));
  const removedHaramIds = new Set(["talbinah-ice-cream-biscuit", "chocolate-ice-cream-biscuit", "mixed-ice-cream-biscuit", "saudi-coffee-dallah", "saudi-coffee-dallah-with-sweets"]);
  const addedHaramIds = ["turkish-coffee-plain", "turkish-coffee-with-milk", "coffee-of-the-day-hot", "coffee-of-the-day-cold", "madini-crepe-cheese", "madini-crepe-signature"];
  assert.deepEqual(withoutApprovedWinterMenu(haram.filter(row => !addedHaramIds.includes(row.id))), withApprovedPhotoRows(baseline.haramImages.filter(row => !removedHaramIds.has(row.id))));
  assert.deepEqual(haram.filter(row => addedHaramIds.includes(row.id)), withApprovedPhotoRows(addedHaramIds.map(id => ({
    id,
    key: id,
    image: id === "madini-crepe-cheese" ? { file: "madini-crepe-cheese.webp", fit: "cover", position: "center", scale: 1 } : id === "madini-crepe-signature" ? { file: "madini-crepe-signature.webp", fit: "cover", position: "center", scale: 1 } : null
  })) as Row[]));
  for (const record of [...products, ...haramProducts]) for (const field of ["image", "imageFit", "imagePosition", "imageScale"]) assert(!Object.hasOwn(record, field), record.id + ": competing " + field);
  for (const file of ["src/menu/data/products.ts", "src/menu/data/haram.ts"]) assert.doesNotMatch(fs.readFileSync(path.join(root, file), "utf8"), /\.webp|\bimage(?:Fit|Position|Scale)?\s*:/);

  const haramSource = fs.readFileSync(path.join(root, "src/menu/haram/data.ts"), "utf8");
  assert.doesNotMatch(haramSource, /\.webp|\b(?:file|fit|position|imageFit|imagePosition)\s*:/);
  // No per-item image flag or precomputed image: the central registry is the only decision.
  assert.doesNotMatch(haramSource, /hasImage|\bimage\s*:|canonicalImageFor/);
  const renderer = fs.readFileSync(path.join(root, "src/menu/templates/menu-page.ts"), "utf8");
  assert.match(renderer, /resolveProductPhoto\(item\.catalogId\)/);
  assert.doesNotMatch(renderer, /displayMode|product\.image(?:Fit|Position|Scale)?\b/);
  const byFile = (rows: Row[]) => Object.fromEntries([...new Set(rows.flatMap(r => r.image ? [r.image.file] : []))].sort().map(file => [file, [...new Set(rows.filter(r => r.image?.file === file).map(r => r.key))].sort()]));
  // Drinks/extras carry image references too (image-readiness release) and now receive approved photographs.
  const extraRows = extras.map(extra => ({ id: extra.id, key: extra.catalogId as string, image: normalizeImage(canonicalImageFor(extra.catalogId)) }));
  assert.deepEqual(byFile(withoutApprovedWinterMenu([...shared, ...haram, ...extraRows])), byFile(approvedExpectedRows));
  for (const item of shared) for (const other of haram.filter(r => r.key === item.key)) assert.deepEqual(item.image, other.image);
});

test("approved menu changes are limited to the exact intended source files", () => {
    assert.deepEqual(Object.keys(approvedMenuDataHashes).sort(), ["src/menu/data/catalog-images.ts", "src/menu/data/extras.ts", "src/menu/data/products.ts", "src/menu/haram/data.ts", "src/menu/haram/locales.ts", "src/menu/haram/render.ts", "src/menu/haram/types.ts", "src/menu/i18n/catalog.ts", "src/menu/i18n/ice-cream-additions.ts", "src/menu/i18n/ids.ts", "src/menu/templates/menu-page.ts", "src/styles/components.css"]);
  assert.equal(hash("src/menu/data/products.ts"), approvedMenuDataHashes["src/menu/data/products.ts"]);
  assert.equal(hash("src/menu/data/extras.ts"), approvedMenuDataHashes["src/menu/data/extras.ts"]);
  assert.equal(hash("src/menu/data/catalog-images.ts"), approvedMenuDataHashes["src/menu/data/catalog-images.ts"]);
  assert.equal(hash("src/menu/haram/locales.ts"), approvedMenuDataHashes["src/menu/haram/locales.ts"]);
  assert.equal(hash("src/menu/haram/types.ts"), approvedMenuDataHashes["src/menu/haram/types.ts"]);
  assert.equal(hash("src/menu/i18n/catalog.ts"), approvedMenuDataHashes["src/menu/i18n/catalog.ts"]);
  assert.equal(hash("src/menu/i18n/ids.ts"), approvedMenuDataHashes["src/menu/i18n/ids.ts"]);
  assert.equal(hash("src/menu/haram/data.ts"), approvedMenuDataHashes["src/menu/haram/data.ts"]);
  assert.equal(hash("src/menu/haram/render.ts"), approvedMenuDataHashes["src/menu/haram/render.ts"]);
    assert.equal(hash("src/menu/templates/menu-page.ts"), approvedMenuDataHashes["src/menu/templates/menu-page.ts"]);
  assert.equal(hash("src/styles/components.css"), approvedMenuDataHashes["src/styles/components.css"]);
  assert.equal(hash("src/menu/i18n/ice-cream-additions.ts"), approvedMenuDataHashes["src/menu/i18n/ice-cream-additions.ts"]);
  assert.equal(hash("src/styles/components.css"), approvedMenuDataHashes["src/styles/components.css"]);
});

test("complete shared-branch and independent Haram price tables equal the approved baseline", () => {
  const sharedPrices = (branch: "maqsed" | "bustan") => [...products.filter(p => p.branches.includes(branch)).map(p => ["product", p.id, p.price]), ...extras.filter(p => p.branches.includes(branch)).map(p => ["extra", p.id, p.price])];
  const maqsedChanged = new Set(["chocolate-ice-cream-cup", "chocolate-ice-cream-biscuit", "mixed-ice-cream-cup", "mixed-ice-cream-biscuit", "mango-ice-cream-cup", "mango-ice-cream-biscuit", "mixed-mango-ice-cream-cup", "mixed-mango-ice-cream-biscuit", "pecan-basbousa-box", "saudi-coffee-dallah", "saudi-coffee-dallah-with-sweets"]);
  // Winter menu release: the winter product rows are pinned in tests/winter-menu.test.ts.
  const currentMaqsed = withoutApprovedWinterMenu(sharedPrices("maqsed"));
  assert.deepEqual(currentMaqsed.filter(([, id]) => !maqsedChanged.has(String(id))), baseline.prices.maqsed.filter(([, id]) => !maqsedChanged.has(String(id))));
  assert.deepEqual(Object.fromEntries(currentMaqsed.filter(([, id]) => maqsedChanged.has(String(id))).map(([, id, price]) => [id, price])), { "mango-ice-cream-cup": 14, "mango-ice-cream-biscuit": 10, "mixed-mango-ice-cream-cup": 14, "mixed-mango-ice-cream-biscuit": 10, "pecan-basbousa-box": 51, "saudi-coffee-dallah-with-sweets": 39 });
  // Menu redesign release: the Al-Bustan coffee of the day row becomes the hot and the cold row (SAR 10 each).
  // Branch menu updates (2026-12-13): plus the chocolate cups replaced by the mango cups (SAR 14).
  assert.deepEqual(withoutApprovedWinterMenu(sharedPrices("bustan")), withApprovedBustanPriceRows(withApprovedCoffeePriceRows(baseline.prices.bustan)));
  const haramChanged = new Set(["talbinah-ice-cream-biscuit", "chocolate-ice-cream-biscuit", "mixed-ice-cream-biscuit", "saudi-coffee-dallah", "saudi-coffee-dallah-with-sweets", "turkish-coffee-plain", "turkish-coffee-with-milk", "coffee-of-the-day-hot", "coffee-of-the-day-cold", "madini-crepe-cheese", "madini-crepe-signature"]);
  const currentHaram = haramMenuItems.filter(p => p.id !== winterProductId && p.id !== ummAliProductId).map(p => ["product", p.id, p.price]);
  const baselineHaram = baseline.prices.haram.map(([kind, id]) => [kind, id, approvedHaramPrices[id as keyof typeof approvedHaramPrices]]);
  assert.deepEqual(currentHaram.filter(([, id]) => !haramChanged.has(String(id))), baselineHaram.filter(([, id]) => !haramChanged.has(String(id))));
  assert.deepEqual(Object.fromEntries(currentHaram.filter(([, id]) => haramChanged.has(String(id))).map(([, id, price]) => [id, price])), { "turkish-coffee-plain": 10, "turkish-coffee-with-milk": 10, "coffee-of-the-day-hot": 10, "coffee-of-the-day-cold": 10, "madini-crepe-cheese": 9, "madini-crepe-signature": 9 }); // Turkish coffee 12 -> 10 (2026-12-26)
  assert.equal(products.find(p => p.id === "talbinah-matcha")!.price, 22);
  assert.equal(haramMenuItems.find(p => p.id === "talbinah-matcha")!.price, 22);
});

test("all non-image product data, availability, ordering, categories and translations remain unchanged", () => {
  const sharedChangedIds = new Set(["chocolate-ice-cream-cup", "chocolate-ice-cream-biscuit", "mixed-ice-cream-cup", "mixed-ice-cream-biscuit", "mango-ice-cream-cup", "mango-ice-cream-biscuit", "mixed-mango-ice-cream-cup", "mixed-mango-ice-cream-biscuit", "pecan-basbousa-box"]);
  // Approved photographs and Arabic names release: the recorded Arabic names are updated by the fixture only.
  // Menu redesign release: plus exactly the Al-Bustan coffee-of-the-day split.
  const approvedBaseline = withApprovedMenuRedesign(withApprovedPhotosNames(baseline));
  assert.deepEqual(withoutApprovedWinterMenu(products.filter(product => !sharedChangedIds.has(product.id)).map(dataOnly)), approvedBaseline.sharedProducts.filter((product: {id:string}) => !sharedChangedIds.has(product.id)).map(dataOnly));
  // The removed displayMode flag is now derived from the central entry: it must equal the approved flag.
  for (const before of baseline.sharedProducts as { id: string; catalogId?: string; displayMode: string }[]) {
    const current = products.find(product => product.id === before.id);
    // Presentation follows the photograph: a product that received an approved photograph becomes an image card.
    if (current) assert.equal(canonicalImageFor(current.catalogId) ? "image" : "compact", approvedPhotosNames.photographs[current.catalogId] ? "image" : before.displayMode, before.id + ": presentation follows the approved photograph");
  }
  assert.deepEqual(extras.filter(extra => extra.id !== "saudi-coffee-dallah").map(dataOnly), approvedBaseline.sharedExtras.filter((extra: {id:string}) => extra.id !== "saudi-coffee-dallah"));
  // Image references: products keep their former key (catalogId ?? id); extras got new explicit keys.
  for (const product of products) {
    const before = (baseline.sharedProducts as { id: string; catalogId?: string }[]).find(record => record.id === product.id);
    if (before) assert.equal(product.catalogId, before.catalogId ?? before.id, product.id + ": image key preserved");
  }
  assert.deepEqual(Object.fromEntries(extras.map(extra => [extra.id, extra.catalogId])), {
    "saudi-coffee-cup": "saudi-coffee-cup", "saudi-coffee-dallah": "saudi-coffee-dallah", "saudi-coffee-dallah-with-sweets": "saudi-coffee-dallah-with-sweets",
    "water": "water", "maamoul": "maamoul", "tart": "tart", "basbousa": "basbousa", "coffee-of-the-day-maqsed": "coffee-of-the-day-maqsed",
    "coffee-of-the-day-bustan": "coffee-of-the-day-bustan", "coffee-of-the-day-hot": "coffee-of-the-day-hot", "coffee-of-the-day-cold": "coffee-of-the-day-cold",
    "tea": "tea-extra", "tea-flask": "tea-flask"
  });
  const haramChangedIds = new Set(["talbinah-ice-cream-biscuit", "chocolate-ice-cream-biscuit", "mixed-ice-cream-biscuit", "saudi-coffee-dallah", "saudi-coffee-dallah-with-sweets", "turkish-coffee-plain", "turkish-coffee-with-milk", "coffee-of-the-day-hot", "coffee-of-the-day-cold", "madini-crepe-cheese", "madini-crepe-signature"]);
  assert.deepEqual(withoutApprovedWinterMenu(haramMenuItems.filter(item => !haramChangedIds.has(item.id))).map(item => ({ ...dataOnly(item), catalogId: item.catalogId })), baseline.haramProducts.filter((record: {id:string}) => !haramChangedIds.has(record.id)).map(record => { const item = record as {id: keyof typeof approvedHaramPrices}; return {...item, price: approvedHaramPrices[item.id]}; }));
  const { protectedFileHashes, ...semanticBaseline } = JSON.parse(fs.readFileSync(path.join(root, "tests/fixtures/foundation-phase3-localization-baseline.json"), "utf8"));
  const stripApprovedMenuItems = (value: any): any => {
    if (Array.isArray(value)) return value.filter(item => !(item && typeof item === "object" && (sharedChangedIds.has(item.id) || haramChangedIds.has(item.id) || item.id === "saudi-coffee-dallah"))).map(stripApprovedMenuItems);
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).filter(([key, item]: [string, any]) => !sharedChangedIds.has(key) && !haramChangedIds.has(key) && key !== "saudi-coffee-dallah" && !(item && typeof item === "object" && (sharedChangedIds.has(item.id) || haramChangedIds.has(item.id)))).map(([key, item]) => [key, stripApprovedMenuItems(item)]));
    return value;
  };
  assert.deepEqual(stripApprovedMenuItems(withoutApprovedWinterMenu(localizationSnapshot())), stripApprovedMenuItems(withApprovedMenuRedesign(withApprovedPhotosNames(withApprovedHaramPrices(withApprovedMenuContentUpdates(semanticBaseline))))));
  for (const [file, expected] of Object.entries(baseline.protectedFiles)) assert.equal(protectedFileHashes[file], expected, file + ": original baseline provenance");
});

test("all approved source and generated product-image assets remain byte-for-byte unchanged", () => {
  for (const [file, expected] of Object.entries(baseline.assetHashes)) assert.equal(hash(file), expected, file);
  for (const image of Object.values(canonicalProductImages)) if (image) assert(fs.existsSync(path.join(root, "public/menu/assets/products", image.file)), image.file);
});

test("processor jobs are unique, baseline-identical, and cover active or explicitly retained outputs", () => {
  const jobs = JSON.parse(execFileSync(process.execPath, ["scripts/process-menu-product-images.mjs", "--manifest"], { cwd: root, encoding: "utf8" })) as Baseline["processingJobs"];
  assert.deepEqual(jobs.slice(0, baseline.processingJobs.length), baseline.processingJobs);
  // Approved photographs release: one square job per approved photograph file, nothing else.
  const squareJobs = jobs.slice(baseline.processingJobs.length) as (Baseline["processingJobs"][number] & { square?: boolean })[];
  // Winter menu release: plus the square job of the owner's winter product photograph.
  assert.deepEqual(squareJobs.map(job => job.outputName).sort(), [...new Set([...Object.values(approvedPhotosNames.photographs).map(image => image.file), "talbinah-hot-chocolate-2026-12.webp", "umm-ali-talbinah-2027-01.webp"])].sort()); // + Umm Ali photograph (2027-01-01)
  for (const job of squareJobs) { assert.equal(job.square, true, job.outputName); assert.equal(job.sourceName, job.outputName.replace(/\.webp$/, ".png")); }
  const outputs = jobs.map(job => job.outputName);
  assert.equal(new Set(outputs).size, outputs.length);
  const active = Object.values(canonicalProductImages).flatMap(image => image ? [image.file] : []);
  assert.deepEqual(outputs.sort(), [...new Set([...active, ...Object.keys(retainedLegacyImageOutputs)])].sort());
  for (const legacy of Object.keys(retainedLegacyImageOutputs)) assert(!active.includes(legacy));
});

test("image processing reproduces approved output bytes in memory without modifying assets", { timeout: 180000 }, () => {
  execFileSync(process.execPath, ["scripts/process-menu-product-images.mjs", "--verify"], { cwd: root, timeout: 180000, stdio: "pipe" });
  for (const [file, expected] of Object.entries(baseline.assetHashes)) assert.equal(hash(file), expected, file);
});
