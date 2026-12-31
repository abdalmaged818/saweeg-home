// Image-readiness release (2026-12): every product, serving variant, drink/extra and Al-Haram item has an
// explicit reference to one central image entry, and every renderer uses the same decision.
// Propagation cases assign photographs IN MEMORY (on the Vite module instance the renderers use) and
// restore them in `finally`; no temporary assignment is ever written to a source file.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { parseHTML } from "linkedom";
import sharp from "sharp";
import { createServer, type ViteDevServer } from "vite";
import { products } from "../src/menu/data/products.ts";
import { extras } from "../src/menu/data/extras.ts";
import { haramProducts, haramExtras } from "../src/menu/data/haram.ts";
// The Al-Haram catalog (every record, visible or hidden); what Al-Haram shows is tested in tests/branch-menu-updates.test.ts.
import { haramCatalogItems as haramMenuItems } from "../src/menu/haram/data.ts";
import { haramLocales, type HaramLocale } from "../src/menu/haram/types.ts";
import { canonicalProductImages, canonicalImageFor } from "../src/menu/data/catalog-images.ts";
import { assertJobsCoverRegistry, imageJobs, processImageJobs, squareProductImage } from "../scripts/process-menu-product-images.mjs";

const root = path.resolve(import.meta.dirname, "..");
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
const registry = canonicalProductImages as Record<string, { file: string; fit: string; position: string } | null>;
const records = [
  ...products.map((item) => ({ source: "products.ts", id: item.id, key: item.catalogId as string, record: item as object })),
  ...extras.map((item) => ({ source: "extras.ts", id: item.id, key: item.catalogId as string, record: item as object })),
  ...haramMenuItems.map((item) => ({ source: "haram/data.ts", id: item.id, key: item.catalogId as string, record: item as object }))
];

test("every product, serving variant, drink/extra and Al-Haram item has a valid explicit image reference", () => {
  // Menu redesign release: two Al-Bustan extras (hot and cold coffee of the day) were added.
  // Winter menu release (2026-12-26): + talbinah-hot-chocolate in the shared catalog and at Al-Haram.
  assert.equal(records.length, 31 + 13 + 37); // + umm-ali-talbinah shared and at Al-Haram (2026-12-31)
  for (const { source, id, key, record } of records) {
    assert.equal(typeof key, "string", `${source} ${id}: missing image reference`);
    assert(Object.hasOwn(registry, key), `${source} ${id}: unknown image key ${key}`);
    for (const legacy of ["image", "hasImage", "displayMode", "imageFit", "imagePosition", "imageScale"]) {
      assert(!Object.hasOwn(record, legacy), `${source} ${id}: legacy image flag ${legacy}`);
    }
  }
  // Retained inactive variants are covered too.
  for (const id of ["chocolate-ice-cream-biscuit", "mixed-ice-cream-biscuit"]) assert.deepEqual(products.find((item) => item.id === id)!.branches, []);
  assert.deepEqual(extras.find((item) => item.id === "coffee-of-the-day-maqsed")!.branches, []);
  assert.deepEqual(extras.find((item) => item.id === "coffee-of-the-day-bustan")!.branches, [], "retired by the menu redesign release");
  // Compatibility exports carry the same references.
  for (const item of [...haramProducts, ...haramExtras]) assert.equal(item.catalogId, haramMenuItems.find((source) => "haram-" + source.id === item.id)!.catalogId);
  // Every registry key is used by at least one record: no orphaned or guessed entries.
  const used = new Set(records.map((entry) => entry.key));
  assert.deepEqual(Object.keys(registry).filter((key) => !used.has(key)), []);
});

test("intentional absence is an explicit null entry; unknown keys are rejected", () => {
  for (const [key, image] of Object.entries(registry)) {
    if (image === null) assert.equal(canonicalImageFor(key), undefined, key);
    else assert.deepEqual(Object.keys(image).sort(), ["file", "fit", "position"], key);
  }
  // After the approved photographs release (2026-12) only the coffee-of-the-day records remain text-only.
  // Both are inactive since the menu redesign release (Al-Bustan's single record was replaced by the hot and
  // cold records; the Al-Maqsad record has no branch).
  // + umm-ali-talbinah (2026-12-31) until its photograph is supplied.
  const explicitTextOnly = ["coffee-of-the-day-bustan", "coffee-of-the-day-maqsed", "umm-ali-talbinah"];
  assert.deepEqual(Object.keys(registry).filter((key) => registry[key] === null).sort(), [...explicitTextOnly].sort());
  for (const key of explicitTextOnly) assert.equal(registry[key], null, key + " is explicitly text-only");
  assert.throws(() => canonicalImageFor("unknown-product"), /Unknown product-image key: unknown-product/);
  // Keys come from stable variant ids, never from display names, branches, locales or file names.
  for (const key of Object.keys(registry)) assert.match(key, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, key);
  for (const { key } of records) assert.doesNotMatch(key, /\.webp$|\s/);
});

test("confirmed shared variants resolve to one entry; unresolved look-alikes stay separate", () => {
  const sharedKey = (id: string) => products.find((item) => item.id === id)!.catalogId;
  const haramKey = (id: string) => haramMenuItems.find((item) => item.id === id)!.catalogId;
  const confirmed: [string, string][] = [
    ["talbinah-ice-cream", "talbinah-ice-cream-cup"], ["chocolate-ice-cream-cup", "chocolate-ice-cream-cup"], ["mixed-ice-cream-cup", "mixed-ice-cream-cup"],
    ["cold-talbinah", "cold-talbinah"], ["hot-talbinah", "hot-talbinah"], ["talbinah-matcha", "talbinah-matcha"], ["hot-talbinah-one-liter", "hot-talbinah-one-liter"],
    ["talbinah-lotus-cheesecake", "lotus-cheesecake"], ["dates-with-saweeg", "dates-with-saweeg"], ["damkah", "damkah"], ["madini-crepe-cheese", "madini-crepe-cheese"],
    ["madini-crepe-signature", "madini-crepe-signature"], ["maamoul-box", "saweeg-maamoul-box"], ["safawi-dates-gift-box", "safawi-dates-nuts-box"],
    ["pecan-basbousa-box", "pecan-basbousa-box"], ["talbinah-sachet-box", "sachet-box"], ["al-jabirah-box", "al-jabirah-box"], ["gift-box", "gift-box"],
    ["talbinah-powder", "talbinah-powder-sachet"], ["saweeg-powder", "saweeg-powder-sachet"], ["mixed-caramelized-nuts-sachet", "mixed-nuts-sachet"]
  ];
  for (const [shared, haram] of confirmed) assert.equal(sharedKey(shared), haramKey(haram), `${shared} = ${haram}`);
  // The biscuit serving keeps its own photograph identity.
  assert.notEqual(sharedKey("chocolate-ice-cream-biscuit"), sharedKey("chocolate-ice-cream-cup"));
  // Identity questions recorded in docs/menu-image-map.csv: separate keys until the owner decides.
  const extraKey = (id: string) => extras.find((item) => item.id === id)!.catalogId;
  const unresolved: [string, string][] = [
    ["saudi-coffee-cup", "saudi-coffee"], ["water", "bottled-water"], ["tea", "tea"], ["tea-flask", "tea-thermos"], ["maamoul", "saweeg-maamoul"],
    ["tart", "date-tart"], ["basbousa", "pecan-basbousa"], ["coffee-of-the-day-bustan", "coffee-of-the-day-hot"], ["coffee-of-the-day-bustan", "coffee-of-the-day-cold"]
  ];
  for (const [extra, haram] of unresolved) assert.notEqual(extraKey(extra), haramKey(haram), `${extra} / ${haram} must not share an image key yet`);
  assert.notEqual(sharedKey("date-pecan-tart-box"), haramKey("date-tart-box"));
});

test("every renderer asks the central resolver; no legacy flag or guessed size can bypass it", () => {
  for (const file of ["src/menu/templates/menu-page.ts", "src/menu/haram/render.ts", "src/menu/ipad-main.ts"]) {
    const code = read(file);
    assert.match(code, /resolveProductPhoto\(/, file);
    assert.doesNotMatch(code, /canonicalImageFor|hasImage|displayMode|item\.image\b|product\.image\b|1400|1050/, file);
  }
  // iPad: Al-Haram items, shared products and drinks/extras all resolve centrally.
  assert.equal(read("src/menu/ipad-main.ts").match(/photo: resolveProductPhoto\(\w+\.catalogId\)/g)?.length, 3);
  assert.doesNotMatch(read("src/menu/haram/data.ts"), /hasImage|canonicalImageFor|image\s*:/);
  assert.doesNotMatch(read("src/menu/types/menu.ts"), /displayMode/);
  assert.doesNotMatch(read("src/menu/scripts/product-image.ts"), /1400|1050/);
});

test("assigned files, processing jobs and generated metadata are consistent (build validation)", () => {
  assertJobsCoverRegistry(imageJobs, registry);
  const output = execFileSync(process.execPath, ["--experimental-strip-types", "scripts/verify-product-images.ts"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  assert.match(output, /"productImages":"passed"/);
  assert.throws(() => assertJobsCoverRegistry(imageJobs, { ...registry, "water": { file: "water-2027-01.webp", fit: "contain", position: "center" } }), /water -> water-2027-01\.webp/);
});

test("docs/menu-image-map.csv is the current derived view of the registry (never an input)", () => {
  const output = execFileSync(process.execPath, ["--experimental-strip-types", "scripts/generate-menu-image-map.ts", "--check"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  assert.match(output, /"imageMap":"current","rows":56/); // + talbinah-hot-chocolate (2026-12-26) + umm-ali-talbinah (2026-12-31)
  // Only comments may mention it; the generator is the only code that touches it (and only writes it).
  const mentions = execFileSync("grep", ["-rn", "menu-image-map.csv", "src", "scripts"], { cwd: root, encoding: "utf8" }).split("\n").filter(Boolean);
  for (const line of mentions.filter((entry) => !entry.startsWith("scripts/generate-menu-image-map.ts:"))) {
    assert.match(line.replace(/^[^:]+:\d+:/, "").trim(), /^\/\/|^\*/, "no code reads the CSV: " + line);
  }
});

// ---- Rendering with temporary in-memory assignments ----

const text = (element: Element | null) => element?.textContent?.replace(/\s+/g, " ").trim() ?? null;
type Card = { id: string; name: string | null; price: string | null; image: string | null; media: boolean; details: (string | null)[]; addition: string | null; section: string | null };
const cardsOf = (scope: Element): Card[] => [...scope.querySelectorAll("[data-product-id], [data-extra-id]")].map((card) => ({
  id: (card as HTMLElement).dataset.productId ?? "extra:" + (card as HTMLElement).dataset.extraId,
  name: text(card.querySelector("h3")),
  // Selling price: the labelled branch amount where the store/branch comparison applies (2026-12-20), never the store reference line.
  price: text(card.querySelector(".price-pair__amount") ?? card.querySelector("[class*='price']:not([class*='addition'])")),
  image: card.querySelector("img")?.getAttribute("data-product-image") ?? null,
  media: Boolean(card.querySelector("[class*='__media']")),
  details: [...card.querySelectorAll("[class*='quantity'], [class*='__note']")].map(text),
  addition: text(card.querySelector("[class*='addition']")),
  section: card.closest("section")?.getAttribute("data-menu-section") ?? card.closest("section")?.getAttribute("aria-labelledby") ?? null
}));

interface Renderers {
  publicMenu: (branch: "maqsed" | "bustan", language: "ar" | "en") => Card[];
  haramMenu: (locale: HaramLocale) => Card[];
  registry: Record<string, unknown>;
  manifest: Record<string, unknown>;
  dom: () => Document;
}

const withRenderers = async (run: (renderers: Renderers) => void | Promise<void>) => {
  const vite: ViteDevServer = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "silent" });
  const previous = Object.getOwnPropertyDescriptor(globalThis, "document");
  let current: Document;
  const fresh = () => { current = parseHTML("<html><body></body></html>").document as unknown as Document; Object.defineProperty(globalThis, "document", { configurable: true, value: current }); return current; };
  try {
    const page = await vite.ssrLoadModule("/src/menu/templates/menu-page.ts");
    const haram = await vite.ssrLoadModule("/src/menu/haram/render.ts");
    const locales = await vite.ssrLoadModule("/src/menu/haram/locales.ts");
    const haramData = await vite.ssrLoadModule("/src/menu/haram/data.ts");
    const images = await vite.ssrLoadModule("/src/menu/data/catalog-images.ts");
    const variants = await vite.ssrLoadModule("/src/menu/data/product-image-variants.ts");
    await run({
      publicMenu: (branch, language) => {
        const document = fresh();
        const main = document.createElement("main");
        const sections = document.createElement("div");
        const extrasSection = document.createElement("section");
        extrasSection.setAttribute("data-menu-section", "extras");
        const extrasList = document.createElement("div");
        extrasSection.append(extrasList);
        main.append(sections, extrasSection);
        document.body.append(main);
        page.renderMenuSections(sections, { branch, language });
        page.renderExtras(extrasList, { branch, language });
        return cardsOf(main);
      },
      haramMenu: (locale) => {
        const document = fresh();
        const main = document.createElement("main");
        const copy = locales.haramLocaleContent[locale];
        for (const category of ["iceCream", "desserts", "drinks", "powders", "boxes"]) {
          const section = document.createElement("section");
          section.setAttribute("data-menu-section", category);
          section.append(...haram.createProductRuns(haramData.haramMenuItems.filter((item: { category: string }) => item.category === category), copy));
          main.append(section);
        }
        document.body.append(main);
        return cardsOf(main);
      },
      registry: images.canonicalProductImages,
      manifest: variants.productImageVariants,
      dom: () => current
    });
  } finally {
    if (previous) Object.defineProperty(globalThis, "document", previous); else delete (globalThis as { document?: unknown }).document;
    await vite.close();
  }
};

const assign = (renderers: Renderers, changes: Record<string, unknown>, action: () => void) => {
  const saved = Object.fromEntries(Object.keys(changes).map((key) => [key, renderers.registry[key]]));
  Object.assign(renderers.registry, changes);
  try { action(); } finally { Object.assign(renderers.registry, saved); }
};
const routes = (renderers: Renderers) => ({
  ...Object.fromEntries((["maqsed", "bustan"] as const).flatMap((branch) => (["ar", "en"] as const).map((language) => [`public ${branch} ${language}`, renderers.publicMenu(branch, language)]))),
  ...Object.fromEntries(haramLocales.map((locale) => [`haram ${locale}`, renderers.haramMenu(locale)]))
}) as Record<string, Card[]>;
const photo = (file: string) => ({ file, fit: "contain", position: "center" });

/** Asserts that only the expected cards changed image, and that every other field stayed identical. */
const assertOnlyImages = (before: Record<string, Card[]>, after: Record<string, Card[]>, expected: (route: string, card: Card) => string | null | undefined) => {
  for (const route of Object.keys(before)) {
    assert.equal(after[route].length, before[route].length, route + ": same products (availability unchanged)");
    after[route].forEach((card, index) => {
      const old = before[route][index];
      const { image, media, ...rest } = card;
      const { image: oldImage, media: oldMedia, ...oldRest } = old;
      assert.deepEqual(rest, oldRest, `${route} ${card.id}: order, name, price, details, addition and section unchanged`);
      const want = expected(route, card);
      if (want === undefined) assert.deepEqual([image, media], [oldImage, oldMedia], `${route} ${card.id}: unchanged image`);
      else assert.deepEqual([image, media], [want, want !== null], `${route} ${card.id}: expected ${want}`);
    });
  }
};

test("assigned photographs propagate to every eligible menu and language; removal yields clean text-only cards", async () => {
  await withRenderers((renderers) => {
    const before = routes(renderers);
    // Current production catalogue: text-only cards never have a media area.
    for (const cards of Object.values(before)) for (const card of cards) if (!card.image) assert.equal(card.media, false, card.id);

    // Temporary in-memory photographs: existing approved files assigned to different keys (never written).
    const A = "al-jabirah-box-2026-12.webp", B = "gift-box-2026-12.webp", C = "hot-talbinah-2026-12.webp";
    // 1. Replace the photograph of a confirmed shared product (Al-Haram; hidden at Al-Bustan since 2026-12-13),
    //    biscuit stays independent.
    assign(renderers, { "chocolate-ice-cream-cup": photo(A) }, () => {
      const after = routes(renderers);
      assertOnlyImages(before, after, (route, card) => card.id === "chocolate-ice-cream-cup" ? A : undefined);
      assert.equal(after["haram ar"].find((card) => card.id === "chocolate-ice-cream-cup")?.image, A);
      assert(!after["public bustan ar"].some((card) => card.id === "chocolate-ice-cream-cup"), "hidden at Al-Bustan stays hidden");
      assert(!after["public maqsed ar"].some((card) => card.id === "chocolate-ice-cream-cup"), "unavailable products stay unavailable");
      assert.equal(canonicalImageFor("chocolate-ice-cream-biscuit")?.file, "chocolate-ice-cream-biscuit-2026-10-refresh.webp");
    });
    // 2. Compact <-> photo card: the mango cup without a photograph is a clean text card, and with one it
    //    becomes a photo card automatically, keeping the nuts addition; the cone serving is independent.
    assign(renderers, { "mango-ice-cream-cup": null }, () => {
      const after = routes(renderers);
      assertOnlyImages(before, after, (route, card) => card.id === "mango-ice-cream-cup" ? null : undefined);
      const card = after["public maqsed ar"].find((entry) => entry.id === "mango-ice-cream-cup")!;
      assert(card.addition, "nuts addition kept on the text card");
    });
    // 3. A shared key (menu redesign release: the Al-Bustan hot coffee of the day uses the Al-Haram key) changes
    //    photograph in both branches at once; the cold key is independent.
    // 4. An Al-Haram product formerly suppressed by hasImage=false receives a different photograph.
    // 5. The extras "water" photograph changes without touching Al-Haram bottled water (separate key).
    assign(renderers, { "coffee-of-the-day-hot": photo(B), "turkish-coffee-plain": photo(C), "water": photo(A) }, () => {
      const after = routes(renderers);
      assertOnlyImages(before, after, (route, card) => card.id === "extra:coffee-of-the-day-hot" || card.id === "coffee-of-the-day-hot" ? B
        : card.id === "turkish-coffee-plain" ? C : card.id === "extra:water" ? A : undefined);
      for (const language of ["ar", "en"] as const) {
        assert.equal(after[`public bustan ${language}`].find((card) => card.id === "extra:coffee-of-the-day-hot")?.image, B);
        assert.equal(after[`public bustan ${language}`].find((card) => card.id === "extra:coffee-of-the-day-cold")?.image, "coffee-of-the-day-cold-2026-12.webp");
        assert(!after[`public maqsed ${language}`].some((card) => card.id.startsWith("extra:coffee-of-the-day")), "Al-Maqsad has no coffee of the day");
        assert.equal(after[`public maqsed ${language}`].find((card) => card.id === "extra:water")?.image, A);
      }
      for (const locale of haramLocales) {
        assert.equal(after[`haram ${locale}`].find((card) => card.id === "turkish-coffee-plain")?.image, C);
        assert.equal(after[`haram ${locale}`].find((card) => card.id === "coffee-of-the-day-hot")?.image, B);
        assert.equal(after[`haram ${locale}`].find((card) => card.id === "bottled-water")?.image, "bottled-water-2026-12.webp");
      }
    });
    // 6. Removing an assignment (null) removes the photograph everywhere, never the product.
    assign(renderers, { "gift-box": null }, () => {
      const after = routes(renderers);
      assertOnlyImages(before, after, (route, card) => card.id === "gift-box" ? null : undefined);
    });
    // Restored after every case: identical to the start.
    assert.deepEqual(routes(renderers), before);
  });
});

test("a failed image load turns the card into a text-only card without an empty media area", async () => {
  await withRenderers((renderers) => {
    for (const render of [() => renderers.publicMenu("bustan", "ar"), () => renderers.haramMenu("en")]) {
      render();
      const document = renderers.dom();
      const image = document.querySelector('[data-product-id="damkah"] img')!;
      assert(image, "damkah photo rendered");
      const card = image.closest("[data-product-id]") as HTMLElement;
      const before = { name: text(card.querySelector("h3")), price: text(card.querySelector("[class*='price']")) };
      image.dispatchEvent(new (document.defaultView as unknown as { Event: typeof Event }).Event("error"));
      assert.equal(card.querySelector("img"), null);
      assert.equal(card.querySelector("[class*='__media']"), null, "no empty media area");
      assert.equal(card.dataset.presentation, "text");
      assert.equal(card.dataset.imageState, "failed");
      assert(card.matches(".product-card--without-image, .haram-product--text-only"));
      assert.deepEqual({ name: text(card.querySelector("h3")), price: text(card.querySelector("[class*='price']")) }, before, "product information kept");
    }
  });
  // The grid cell of a failed card does not stretch to the row height.
  assert.match(read("src/menu/styles/layout.css"), /\.product-grid > \.product-card--without-image \{\s*align-self: start;/);
  assert.match(read("src/menu/haram/haram.css"), /\.haram-product-grid--media > \.haram-product--text-only \{ align-self: start; \}/);
  assert.match(read("src/menu/styles/ipad.css"), /\.sm-grid > \.sm-grid__item--text \{ align-self: start; \}/);
});

test("square photographs keep their real dimensions; missing metadata never guesses a size", async () => {
  await withRenderers((renderers) => {
    const errors: string[] = [];
    const originalError = console.error;
    console.error = (message: string) => { errors.push(message); };
    try {
      renderers.manifest["fixture-square-2099.webp"] = { width: 1080, height: 1080, variants: [400, 560, 800] };
      assign(renderers, { "tart": photo("fixture-square-2099.webp"), "basbousa": photo("fixture-no-metadata-2099.webp") }, () => {
        renderers.publicMenu("maqsed", "en");
        const document = renderers.dom();
        const square = document.querySelector('[data-extra-id="tart"] img')!;
        assert.deepEqual([square.getAttribute("width"), square.getAttribute("height")], ["1080", "1080"]);
        assert.match(square.getAttribute("srcset")!, /fixture-square-2099-400w\.webp 400w.*fixture-square-2099\.webp 1080w$/);
        // A photograph without generated metadata renders as text-only and is reported, never sized 1400x1050.
        const missing = document.querySelector('[data-extra-id="basbousa"]') as HTMLElement;
        assert.equal(missing.querySelector("img"), null);
        assert.equal(missing.dataset.presentation, "text");
        assert.match(errors.join("\n"), /fixture-no-metadata-2099\.webp" \(image key "basbousa"\) has no generated metadata/);
      });
    } finally {
      delete renderers.manifest["fixture-square-2099.webp"];
      console.error = originalError;
    }
  });
});

test("square processing option: real output size, no upscaling, proportional variants, transparency kept", { timeout: 120000 }, async () => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "saweeg-square-"));
  try {
    const sources = path.join(work, "source");
    const output = path.join(work, "output");
    fs.mkdirSync(sources);
    const transparent = { r: 0, g: 0, b: 0, alpha: 0 };
    // Large landscape source with transparency, and a small one that must not be upscaled.
    await sharp({ create: { width: 2000, height: 1500, channels: 4, background: transparent } })
      .composite([{ input: { create: { width: 1200, height: 1200, channels: 4, background: { r: 180, g: 120, b: 60, alpha: 1 } } }, left: 400, top: 150 }])
      .png().toFile(path.join(sources, "large.png"));
    await sharp({ create: { width: 900, height: 600, channels: 4, background: { r: 30, g: 90, b: 60, alpha: 1 } } }).png().toFile(path.join(sources, "small.png"));
    const jobs = [squareProductImage("large.png", "large-square.webp"), squareProductImage("small.png", "small-square.webp")];
    const manifest = await processImageJobs({ jobs, sourceDirectory: sources, outputDirectory: output, activeOutputs: new Set(["large-square.webp", "small-square.webp"]), log: () => {} });
    assert.deepEqual(manifest["large-square.webp"], { width: 1400, height: 1400, variants: [400, 560, 800] });
    assert.deepEqual(manifest["small-square.webp"], { width: 900, height: 900, variants: [400, 560, 800] }, "longer source side, never upscaled");
    for (const [file, entry] of Object.entries(manifest)) {
      const original = await sharp(path.join(output, file)).metadata();
      assert.deepEqual([original.width, original.height], [entry.width, entry.height], file + ": manifest equals the processed file");
      assert.equal(original.hasAlpha, true, file + ": transparency preserved");
      for (const width of entry.variants) {
        const variant = await sharp(path.join(output, "responsive", file.replace(/\.webp$/, `-${width}w.webp`))).metadata();
        assert.deepEqual([variant.width, variant.height, variant.hasAlpha], [width, width, true], `${file} ${width}w square`);
      }
    }
    // Composition: the opaque square of the large source is centred on the transparent canvas, not cropped.
    const { data, info } = await sharp(path.join(output, "large-square.webp")).raw().toBuffer({ resolveWithObject: true });
    const alphaAt = (x: number, y: number) => data[(y * info.width + x) * info.channels + 3];
    assert(alphaAt(10, 10) < 10, "padding stays transparent");
    assert(alphaAt(700, 700) > 245, "photo centred");
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
});
