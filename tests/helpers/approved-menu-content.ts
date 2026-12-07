type Row = Record<string, any>;
const coneIds = new Set(["chocolate-ice-cream-biscuit", "mixed-ice-cream-biscuit"]);
const dallahIds = new Set(["saudi-coffee-dallah", "saudi-coffee-dallah-with-sweets"]);

/** Applies only the approved Bustan cone removals and two dallah additions to historical menu snapshots. */
export function withApprovedMenuContentUpdates<T>(input: T): T {
  const value = structuredClone(input) as any;
  for (const list of [value.products, value.sharedProducts]) {
    for (const item of list ?? []) if (coneIds.has(item.id)) item.branches = ["maqsed"];
  }
  for (const list of [value.extras, value.sharedExtras]) {
    for (const item of list ?? []) if (dallahIds.has(item.id)) item.branches = ["maqsed", "bustan"];
  }
  if (value.prices?.bustan) {
    value.prices.bustan = value.prices.bustan.filter((row: unknown[]) => !(row[0] === "product" && coneIds.has(String(row[1]))));
    const cup = value.prices.bustan.findIndex((row: unknown[]) => row[0] === "extra" && row[1] === "saudi-coffee-cup");
    value.prices.bustan.splice(cup + 1, 0, ["extra", "saudi-coffee-dallah", 21], ["extra", "saudi-coffee-dallah-with-sweets", 39]);
  }
  if (value.routes) {
    for (const route of Object.values(value.routes) as Row[]) {
      if (route.branch === "bustan") route.products = route.products.filter((item: Row) => !coneIds.has(item.id));
      for (const item of route.products ?? []) if (coneIds.has(item.id) && item.availability) item.availability = ["maqsed"];
      for (const item of route.extras ?? []) if (dallahIds.has(item.id)) item.availability = ["maqsed", "bustan"];
    }
    for (const locale of ["ar", "en"]) {
      const prefix = locale === "en" ? "/menu/en/?branch=" : "/menu/?branch=";
      const maqsed = value.routes[prefix + "maqsed"];
      const bustan = value.routes[prefix + "bustan"];
      if (!maqsed || !bustan) continue;
      const additions = maqsed.extras.filter((item: Row) => dallahIds.has(item.id)).map((item: Row) => ({ ...item, availability: ["maqsed", "bustan"] }));
      for (const item of additions) if (!bustan.extras.some((existing: Row) => existing.id === item.id)) {
        const water = bustan.extras.findIndex((existing: Row) => existing.id === "water");
        bustan.extras.splice(water < 0 ? bustan.extras.length : water, 0, item);
      }
    }
  }
  return value as T;
}
