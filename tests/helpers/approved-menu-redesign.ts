// Menu redesign release (2026-12). The ONLY catalog change of that release is the owner-approved Al-Bustan
// coffee-of-the-day split (decision B): the single extra "coffee-of-the-day-bustan" (قهوة اليوم, SAR 10) is
// retired (kept, inactive, for legacy references) and replaced at the same position by two extras that use the
// established image/copy keys of the Al-Haram hot and cold coffee of the day, at the production price SAR 10.
// Prices, names, order and availability of every other record stay pinned by the historical baselines; these
// helpers apply exactly this change to them and nothing else.

export const retiredBustanCoffee = "coffee-of-the-day-bustan";

export const approvedBustanCoffee = [
  { id: "coffee-of-the-day-hot", catalogId: "coffee-of-the-day-hot", price: 10, branches: ["bustan"], nameAr: "قهوة اليوم - حارة", nameEn: "Hot Coffee of the Day" },
  { id: "coffee-of-the-day-cold", catalogId: "coffee-of-the-day-cold", price: 10, branches: ["bustan"], nameAr: "قهوة اليوم - باردة", nameEn: "Iced Coffee of the Day" }
] as const;

type Node = Record<string, any>;
const genericNames = { ar: "قهوة اليوم", en: "Coffee of the Day" } as const;

/**
 * Extras records ({ id, branches, price, nameAr, nameEn, ... }): the retired record loses its branch and the two
 * new records follow it, shaped like the records around them (only fields the baseline records carry).
 */
export function withApprovedCoffeeRecords<T extends Node>(records: T[]): T[] {
  const result: T[] = [];
  for (const record of records) {
    if (record.id !== retiredBustanCoffee) { result.push(record); continue; }
    if (JSON.stringify(record.branches) !== JSON.stringify(["bustan"]) || record.price !== 10) throw new Error("unexpected pre-release coffee-of-the-day-bustan record");
    result.push({ ...record, branches: [] });
    for (const added of approvedBustanCoffee) {
      const shaped = Object.fromEntries(Object.keys(record).map((key) => [key, key in added ? (added as Node)[key] : record[key]]));
      result.push(shaped as T);
    }
  }
  return result;
}

/** Bustan price rows ([kind, id, price]): the retired row is replaced, in place, by the two new rows. */
export function withApprovedCoffeePriceRows(rows: (string | number)[][]): (string | number)[][] {
  return rows.flatMap((row) => row[1] === retiredBustanCoffee
    ? (row[2] !== 10 ? (() => { throw new Error("unexpected pre-release coffee price"); })() : approvedBustanCoffee.map((added) => [row[0], added.id, added.price]))
    : [row]);
}

/** Rendered Bustan extras rows ({ name, price }) of a captured route: the generic row becomes the two new rows. */
export function withApprovedCoffeeRows<R extends { name: string | null; price: string | null }>(rows: R[], language: "ar" | "en"): R[] {
  let replaced = 0;
  const result = rows.flatMap((row) => {
    if (row.name !== genericNames[language]) return [row];
    replaced++;
    return approvedBustanCoffee.map((added) => ({ ...row, name: language === "ar" ? added.nameAr : added.nameEn }));
  });
  if (replaced > 1) throw new Error("more than one generic coffee-of-the-day row");
  return result;
}

/**
 * Localization / catalog snapshots (tests/helpers/menu-localization-snapshot.ts and the foundation baselines):
 * records, shared catalogs and rendered route entries get exactly the coffee split.
 */
export function withApprovedMenuRedesign<T>(input: T): T {
  const value = structuredClone(input) as Node;
  for (const key of ["extras", "sharedExtras"]) if (Array.isArray(value[key])) value[key] = withApprovedCoffeeRecords(value[key]);
  for (const locale of ["ar", "en"] as const) {
    const extras = value.sharedCatalog?.[locale]?.extras;
    if (!extras || !Object.hasOwn(extras, retiredBustanCoffee)) continue;
    const entries = Object.entries<Node>(extras);
    const rebuilt: [string, Node][] = [];
    for (const [id, text] of entries) {
      rebuilt.push([id, text]);
      if (id === retiredBustanCoffee) for (const added of approvedBustanCoffee) rebuilt.push([added.id, { ...text, name: locale === "ar" ? added.nameAr : added.nameEn }]);
    }
    value.sharedCatalog[locale].extras = Object.fromEntries(rebuilt);
  }
  for (const page of Object.values<Node>(value.routes ?? {})) {
    for (const key of ["extras", "products"]) {
      if (!Array.isArray(page[key])) continue;
      page[key] = page[key].flatMap((entry: Node) => {
        if (entry?.id !== retiredBustanCoffee) return [entry];
        const arabic = page.locale === "ar" || entry.name === genericNames.ar;
        return approvedBustanCoffee.map((added) => ({ ...entry, id: added.id, name: arabic ? added.nameAr : added.nameEn }));
      });
    }
  }
  return value as T;
}

type CaptureRow = { id?: string; name: string | null; price: string | null; image?: string | null };
const isBustanRoute = (route: string) => route.includes("branch=bustan") || route.startsWith("/menu/ipad/bustan/");
const routeLanguage = (route: string): "ar" | "en" => route.includes("/en/") ? "en" : "ar";

/** Browser catalog captures (tests/helpers/menu-catalog-capture.mjs): extras rows before the other release helpers. */
export function withApprovedCoffeeCaptureExtras<C extends { products: CaptureRow[]; extras: CaptureRow[] }>(route: string, capture: C): C {
  if (!isBustanRoute(route)) return capture;
  return { ...capture, extras: withApprovedCoffeeRows(capture.extras as { name: string | null; price: string | null }[], routeLanguage(route)) };
}

/** Browser catalog captures: product rows (the iPad lists extras as cards with ids) after the other release helpers. */
export function withApprovedCoffeeCaptureProducts<C extends { products: CaptureRow[] }>(route: string, capture: C): C {
  if (!isBustanRoute(route)) return capture;
  const language = routeLanguage(route);
  return { ...capture, products: capture.products.flatMap((row) => row.id !== retiredBustanCoffee ? [row]
    : approvedBustanCoffee.map((added) => ({ ...row, id: added.id, name: language === "ar" ? added.nameAr : added.nameEn, image: `${added.id}-2026-12.webp` }))) };
}
