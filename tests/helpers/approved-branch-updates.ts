// Branch menu updates (2026-12-13, owner request). Availability only: no record, name, price, photograph,
// description or id changes. These helpers apply exactly these changes to historical baselines.
//   Al-Bustan: chocolate and mixed chocolate cups hidden; mango and mixed mango cups offered (as at Al-Maqsad).
//   Al-Haram:  both Madini crepes hidden (kept in haramCatalogItems, listed in haramHiddenItemIds).
// The Al-Bustan hot/cold coffee of the day was already live (menu redesign release) and is only verified.

export const approvedSharedBranchChanges = {
  "chocolate-ice-cream-cup": { from: ["bustan"], to: [] },
  "mixed-ice-cream-cup": { from: ["bustan"], to: [] },
  "mango-ice-cream-cup": { from: ["maqsed"], to: ["maqsed", "bustan"] },
  "mixed-mango-ice-cream-cup": { from: ["maqsed"], to: ["maqsed", "bustan"] }
} as const;

export const approvedHaramHidden = ["madini-crepe-cheese", "madini-crepe-signature"] as const;

/** Al-Bustan rows in catalog order: each hidden chocolate cup is followed in the catalog by its mango counterpart. */
const bustanSwap: Record<string, string> = { "chocolate-ice-cream-cup": "mango-ice-cream-cup", "mixed-ice-cream-cup": "mixed-mango-ice-cream-cup" };

/** Whether a branch no longer offers a record because of this update (sheet rows stay as they are). */
export const hiddenByBranchUpdates = (branch: string, file: string, id: string): boolean =>
  (branch === "bustan" && file === "products.ts" && (id === "chocolate-ice-cream-cup" || id === "mixed-ice-cream-cup"))
  || (branch === "haram" && file === "haram/data.ts" && (approvedHaramHidden as readonly string[]).includes(id));

/** Bustan price rows ([kind, id, price]): each chocolate row is replaced, in place, by its mango row (SAR 14). */
export function withApprovedBustanPriceRows(rows: (string | number)[][]): (string | number)[][] {
  return rows.map((row) => {
    const swap = bustanSwap[row[1] as string];
    if (!swap) return row;
    if (row[2] !== 14) throw new Error("unexpected pre-update price for " + row[1]);
    return [row[0], swap, 14];
  });
}

/** Rendered Bustan product rows ({ id, name, price, image }): chocolate rows become the Al-Maqsad mango rows. */
export function withApprovedBustanProductRows<R extends { id: string }>(rows: R[], mango: (id: string) => R): R[] {
  return rows.map((row) => bustanSwap[row.id] ? mango(bustanSwap[row.id]) : row);
}

/** Record branches ({ id, branches }): exactly the approved changes, checked against their previous value. */
export function withApprovedBranchRecords<T extends { id: string; branches?: readonly string[] }>(records: T[]): T[] {
  return records.map((record) => {
    const change = (approvedSharedBranchChanges as Record<string, { from: readonly string[]; to: readonly string[] }>)[record.id];
    if (!change) return record;
    if (JSON.stringify(record.branches) !== JSON.stringify(change.from)) throw new Error("unexpected pre-update branches for " + record.id);
    return { ...record, branches: [...change.to] };
  });
}

type CaptureRow = { id?: string; name: string | null; price: string | null; image?: string | null };
/**
 * Browser catalog captures (tests/helpers/menu-catalog-capture.mjs) after the earlier release helpers:
 * Al-Bustan chocolate cups become the Al-Maqsad mango rows of the same interface and language; the Madini crepes
 * leave every Al-Haram capture.
 */
export function withApprovedBranchCapture<C extends { products: CaptureRow[] }>(route: string, capture: C, maqsedCapture: () => C): C {
  if (route.includes("branch=bustan") || route.startsWith("/menu/ipad/bustan/")) {
    const maqsed = maqsedCapture();
    return { ...capture, products: capture.products.map((row) => {
      const swap = row.id ? bustanSwap[row.id] : undefined;
      return swap ? maqsed.products.find((entry) => entry.id === swap)! : row;
    }) };
  }
  if (route.startsWith("/menu/haram/") || route.startsWith("/menu/ipad/haram/")) {
    return { ...capture, products: capture.products.filter((row) => !(approvedHaramHidden as readonly string[]).includes(row.id ?? "")) };
  }
  return capture;
}
