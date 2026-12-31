// Winter menu release (2026-12-26, owner brief). Exactly these catalog changes:
//   - New product talbinah-hot-chocolate (SAR 19; owner-approved before price SAR 25) at Al-Maqsad, Bustan and
//     Al-Haram, in a new first category "winter" (أصناف الشتوية / Winter Specials and eight more translations).
//   - Al-Haram Turkish coffee plain and with milk: selling price SAR 12 -> SAR 10 (no before price).
// Winter release 2 (2026-12-31): umm-ali-talbinah (SAR 27, single price, no photograph yet) in the same section.
// Historical baselines compare against current data after withoutApprovedWinterMenu(), which removes exactly the
// additions and reverts exactly the two prices. The added values themselves are pinned in tests/winter-menu.test.ts.

export const winterProductId = "talbinah-hot-chocolate";
export const ummAliProductId = "umm-ali-talbinah";
export const winterProductIds = [winterProductId, ummAliProductId] as const;
export const winterCategoryId = "winter";
export const approvedTurkishCoffee: Record<string, { from: number; to: number }> = {
  "turkish-coffee-plain": { from: 12, to: 10 },
  "turkish-coffee-with-milk": { from: 12, to: 10 }
};

const isWinterId = (value: unknown): boolean =>
  value === winterCategoryId || winterProductIds.some((id) => value === id || value === `haram-${id}`);

const isWinterEntry = (value: unknown): boolean => {
  if (isWinterId(value)) return true;
  // Rows such as ["winter", nameAr, nameEn] or ["product", id, price].
  if (Array.isArray(value)) return value.slice(0, 2).some(isWinterId);
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return isWinterId(record.id) || winterProductIds.includes(record.catalogId as never) || record.category === winterCategoryId;
  }
  return false;
};

const digitSets = ["0123456789", "٠١٢٣٤٥٦٧٨٩", "۰۱۲۳۴۵۶۷۸۹", "০১২৩৪৫৬৭৮৯"];
/** "10 ر.س" -> "12 ر.س" in whichever digit set the locale uses. */
const revertAmountText = (text: string, from: number, to: number): string => {
  for (const digits of digitSets) {
    const render = (n: number) => String(n).replace(/\d/g, (d) => digits[Number(d)]);
    if (text.includes(render(to))) return text.replace(render(to), render(from));
  }
  return text;
};

const turkishIdOf = (key: string): string | undefined =>
  Object.keys(approvedTurkishCoffee).find((id) => key === id || key === `haram-${id}` || key.endsWith(`:${id}`));

/** Current data minus the approved winter additions, with the Turkish coffee prices reverted to SAR 12. */
export function withoutApprovedWinterMenu<T>(input: T): T {
  const value = structuredClone(input);
  const walk = (node: unknown): void => {
    if (Array.isArray(node)) {
      // Price rows ["product", "turkish-coffee-plain", 10] -> 12.
      const rowTurkish = node.length === 3 && typeof node[1] === "string" ? turkishIdOf(node[1]) : undefined;
      if (rowTurkish && node[2] === approvedTurkishCoffee[rowTurkish].to) node[2] = approvedTurkishCoffee[rowTurkish].from;
      for (let index = node.length - 1; index >= 0; index -= 1) {
        if (isWinterEntry(node[index])) node.splice(index, 1);
        else walk(node[index]);
      }
      return;
    }
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      if (isWinterId(key) || winterProductIds.some((id) => key.endsWith(`:${id}`))) { delete record[key]; continue; }
      const turkish = turkishIdOf(key);
      if (turkish && record[key] === approvedTurkishCoffee[turkish].to) { record[key] = approvedTurkishCoffee[turkish].from; continue; }
      walk(record[key]);
    }
    const turkish = typeof record.id === "string" ? turkishIdOf(record.id) : undefined;
    if (turkish && record.price === approvedTurkishCoffee[turkish].to) {
      const { from, to } = approvedTurkishCoffee[turkish];
      record.price = from;
      for (const field of ["currencyText", "price"] as const) {
        if (typeof record[field] === "string") record[field] = revertAmountText(record[field] as string, from, to);
      }
    } else if (turkish && typeof record.price === "string") {
      const { from, to } = approvedTurkishCoffee[turkish];
      record.price = revertAmountText(record.price as string, from, to);
    }
  };
  walk(value);
  return value;
}

/** An approved historical price table ({ id: price }) brought to the current approved prices. */
export function withApprovedWinterPrices(prices: Record<string, number>, options: { includeProduct?: boolean } = {}): Record<string, number> {
  const result: Record<string, number> = options.includeProduct === false ? {} : { [winterProductId]: 19, [ummAliProductId]: 27 };
  for (const [id, price] of Object.entries(prices)) {
    const change = approvedTurkishCoffee[id];
    if (change) {
      if (price !== change.from) throw new Error(`unexpected pre-winter price for ${id}: ${price}`);
      result[id] = change.to;
    } else result[id] = price;
  }
  return result;
}
