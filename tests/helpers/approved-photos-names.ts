// Approved photographs and Arabic names release (2026-12). The ONLY content changes of that release:
// - photographs: image key -> new square photograph (catalog-images.ts), from the Google Sheets product database;
// - Arabic display names (shared ar catalog and Al-Haram ar productNames), copied from column B of the branch tabs;
// - Arabic showQuantity for three shared extras/products whose serving wording moved into or out of the name.
// Historical baselines are compared after applying exactly these changes, so every other field stays pinned.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

type Image = { file: string; fit: string; position: string };
interface Release {
  photographs: Record<string, Image>;
  sharedArabicNames: Record<string, { from: string; to: string }>;
  sharedArabicShowQuantity: Record<string, boolean>;
  haramArabicNames: Record<string, { from: string; to: string }>;
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const approvedPhotosNames: Release = JSON.parse(fs.readFileSync(path.join(root, "tests/fixtures/approved-photos-names-2026-12.json"), "utf8"));

/** The approved image for a key after the release (undefined = unchanged by the release). */
export const approvedPhotoFor = (key: string): Image | undefined => approvedPhotosNames.photographs[key];
/** Arabic name after the release for a shared product/extra id, given its previous name. */
export const approvedSharedArabicName = (id: string, previous: string): string => {
  const change = approvedPhotosNames.sharedArabicNames[id];
  if (!change) return previous;
  if (change.from !== previous) throw new Error(`${id}: unexpected previous Arabic name ${previous}`);
  return change.to;
};
export const approvedHaramArabicName = (id: string, previous: string): string => {
  const change = approvedPhotosNames.haramArabicNames[id];
  if (!change) return previous;
  if (change.from !== previous) throw new Error(`${id}: unexpected previous Al-Haram Arabic name ${previous}`);
  return change.to;
};

type Node = Record<string, any>;
const photo = (key: string | undefined) => (key ? approvedPhotoFor(key) : undefined);
const renameShared = (item: Node, field: string) => { if (typeof item[field] === "string") item[field] = approvedSharedArabicName(item.id, item[field]); };
const applyShowQuantity = (id: string, text: Node) => { if (Object.hasOwn(approvedPhotosNames.sharedArabicShowQuantity, id)) text.showQuantity = approvedPhotosNames.sharedArabicShowQuantity[id]; };

/**
 * Applies exactly the approved photo and Arabic-name changes to a historical localization/catalog snapshot
 * (the shape of tests/helpers/menu-localization-snapshot.ts and the foundation baselines). Everything else
 * in the snapshot is left as recorded, so the comparison still pins prices, order, availability and translations.
 */
export function withApprovedPhotosNames<T>(input: T): T {
  const value = structuredClone(input) as Node;
  for (const item of value.products ?? value.sharedProducts ?? []) {
    renameShared(item, "nameAr");
    const image = photo(item.catalogId ?? item.id);
    if (image && "displayMode" in item) item.displayMode = "image";
  }
  for (const item of value.extras ?? value.sharedExtras ?? []) renameShared(item, "nameAr");
  for (const item of value.haram ?? []) { const image = photo(item.catalogId ?? item.id); if (image) item.image = { ...image }; }
  const arCatalog = value.sharedCatalog?.ar;
  for (const section of ["products", "extras"]) for (const [id, text] of Object.entries<Node>(arCatalog?.[section] ?? {})) {
    text.name = approvedSharedArabicName(id, text.name);
    applyShowQuantity(id, text);
  }
  const haramNames = value.haramLocales?.ar?.productNames;
  if (haramNames) for (const id of Object.keys(haramNames)) haramNames[id] = approvedHaramArabicName(id, haramNames[id]);
  for (const [route, page] of Object.entries<Node>(value.routes ?? {})) {
    const isHaram = route.includes("/haram/");
    const routeNames = page.ui?.productNames;
    if (routeNames && page.locale === "ar") for (const id of Object.keys(routeNames)) routeNames[id] = approvedHaramArabicName(id, routeNames[id]);
    // The page's own alt-text pattern (e.g. "صورة {name}"), taken from an item that already had a photo.
    const sample = (page.products ?? []).find((item: Node) => typeof item.imageAlt === "string" && item.imageAlt.includes(item.name));
    const altTemplate: string | undefined = sample?.imageAlt.replace(sample.name, "{name}");
    for (const item of [...(page.products ?? []), ...(page.extras ?? [])]) {
      const image = photo(item.imageKey);
      if (image && "image" in item) {
        item.image = { ...image };
        if ("textOnly" in item) item.textOnly = false;
        if (item.imageAlt === null && altTemplate) item.imageAlt = altTemplate.replace("{name}", item.name);
      }
      if (page.locale !== "ar") continue;
      const previous = item.name;
      item.name = isHaram ? approvedHaramArabicName(item.id, previous) : approvedSharedArabicName(item.id, previous);
      if (!isHaram) applyShowQuantity(item.id, item);
      if (typeof item.imageAlt === "string") item.imageAlt = item.imageAlt.replace(previous, item.name);
    }
  }
  return value as T;
}

/** Applies the approved photographs to image rows ({ id, key, image }) of the image-catalog baselines. */
export const withApprovedPhotoRows = <R extends { key: string; image: unknown }>(rows: R[]): R[] =>
  rows.map((row) => { const image = photo(row.key); return image ? { ...row, image: { ...image, scale: 1 } } : row; });

type CatalogEntry = { id?: string; name: string | null; price: string | null; image?: string | null };
interface RouteCapture { products: CatalogEntry[]; extras: CatalogEntry[]; extraIds?: string[] }
const recordKeys = (approvedPhotosNames as unknown as { recordImageKeys: Record<"products" | "extras" | "haram", Record<string, string>> }).recordImageKeys;

/**
 * Applies the release to one route of tests/fixtures/menu-repair-catalog-before.json (browser capture shape).
 * Arabic routes get the approved Arabic names; every route gets the approved photographs. Extras rows carry no
 * id in that fixture, so they are paired with the ids captured on the page (same order, checked separately).
 */
export function withApprovedCatalogRoute(route: string, before: RouteCapture, extraIds: string[]): RouteCapture {
  const haram = route.includes("/haram/");
  const arabic = route === "/menu/?branch=maqsed" || route === "/menu/?branch=bustan" || route.endsWith("/ar/");
  const keyFor = (id: string) => haram ? recordKeys.haram[id] : recordKeys.products[id] ?? recordKeys.extras[id];
  const products = before.products.map((row) => {
    const key = keyFor(row.id!);
    if (!key) throw new Error(`${route}: no image key recorded for ${row.id}`);
    const name = !arabic || row.name === null ? row.name : haram ? approvedHaramArabicName(row.id!, row.name) : approvedSharedArabicName(row.id!, row.name);
    return { ...row, name, image: approvedPhotoFor(key)?.file ?? row.image ?? null };
  });
  const extras = before.extras.map((row, index) => ({ ...row, name: arabic && row.name !== null ? approvedSharedArabicName(extraIds[index], row.name) : row.name }));
  return { products, extras };
}
