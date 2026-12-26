/**
 * Online-store reference prices for products sold both in the Saweeg online store and in the branches
 * (owner brief, 2026-12-20). This is the ONLY place these amounts are recorded.
 *
 * - The reference amount is the current ONLINE-STORE price of the identical package. It is not a former
 *   branch price and is never labelled "previous price"/"was".
 * - Branch selling prices are NOT here: they stay in data/products.ts and haram/data.ts.
 * - A record is shown only when `packageMatch` is "confirmed" and its storePrice is higher than the branch price.
 * - catalogIds are the stable identities shared by the branch catalogs (see docs/menu-photo-name-reconciliation-2026-12.csv).
 *
 * Package evidence: the owner's product sheet (tab "المتجر الإلكتروني" and the branch tabs) and the published
 * store product pages, checked 2026-12-20. Records marked "unconfirmed" keep the normal single price until the
 * owner confirms the package; set packageMatch to "confirmed" only on that confirmation.
 */
export interface StoreReferencePrice {
  /** Store product page path on saweegsa.com (documentation only; never fetched at runtime). */
  storePage: string;
  /** Branch catalog identities of the same package (Maqsed/Bustan and Al-Haram ids where they differ). */
  catalogIds: readonly string[];
  /** Online-store price in SAR, VAT included. */
  storePrice: number;
  packageMatch: "confirmed" | "unconfirmed";
  evidence: string;
}

export const storeReferencePrices: readonly StoreReferencePrice[] = [
  {
    storePage: "/ar/al-jabirah-talbina/p723606908",
    catalogIds: ["talbinah-powder-sachet"],
    storePrice: 30,
    packageMatch: "confirmed",
    evidence: "Store page and sheet: 250 g pack, about 12 cups; branch sheet rows: 250 g."
  },
  {
    storePage: "/ar/sawiq-powder/p992987208",
    catalogIds: ["saweeg-powder-sachet"],
    storePrice: 30,
    packageMatch: "confirmed",
    evidence: "Store page and sheet: 250 g; branch sheet rows: 250 g."
  },
  {
    storePage: "/ar/talbina-sachet/p1948436059",
    // Maqsed/Bustan record talbinah-sachets and Al-Haram record al-jabirah-sachet are the same sachet
    // (same sheet row name, same Drive photo 197yZnyfrPWBl9xVfgPz9vFSkRhPu1X5x).
    catalogIds: ["talbinah-sachets", "al-jabirah-sachet"],
    storePrice: 7,
    packageMatch: "confirmed",
    evidence: "Store page and sheet: single 20 g sachet; branch sheet rows: 20 g, one serving."
  },
  {
    storePage: "/ar/al-jabirah-talbina-box/p901411145",
    catalogIds: ["al-jabirah-box"],
    storePrice: 79,
    packageMatch: "confirmed",
    evidence: "Store page: 250 g talbinah, 90 g honey, caramelized cashew, caramelized pecan, cinnamon pecan, 2 cups; sheet store and branch rows identical (nuts 45 g each)."
  },
  {
    storePage: "/ar/talbina-sachets-box/p547635671",
    catalogIds: ["sachet-box"],
    storePrice: 74,
    packageMatch: "confirmed",
    evidence: "Store page and sheet: 12 sachets of 20 g; branch sheet rows identical."
  },
  {
    storePage: "/ar/saweeg-gift-box/p865067579",
    catalogIds: ["gift-box"],
    storePrice: 52,
    packageMatch: "confirmed",
    evidence: "Store page and sheet: box of two packs chosen from talbinah or saweeg powder; branch sheet rows identical."
  },
  {
    storePage: "/ar/sawiq-maamoul/p197310814",
    catalogIds: ["saweeg-maamoul-box"],
    storePrice: 89,
    packageMatch: "unconfirmed",
    evidence: "27 pieces in both, but the store page states about 675 g and the sheet about 620 g."
  },
  {
    storePage: "/ar/safawi-sawiq-stuffed-dates/p226093071",
    catalogIds: ["safawi-dates-nuts-box"],
    storePrice: 88,
    packageMatch: "unconfirmed",
    evidence: "25 pieces in both, but the store page states 500 g and the sheet 400 g."
  },
  {
    storePage: "/ar/ajwa-sawiq-dates/p576319268",
    catalogIds: ["ajwa-dates-nuts-box"],
    storePrice: 88,
    packageMatch: "unconfirmed",
    evidence: "25 pieces in both, but the store page states 500 g and the sheet 350 g."
  },
  {
    storePage: "/ar/caramelized-sawiq-nuts/p1045065059",
    catalogIds: ["mixed-nuts-sachet"],
    storePrice: 15,
    packageMatch: "unconfirmed",
    evidence: "The store page states 75 g and the sheet 45 g."
  }
];

/** The online-store reference price to show beside a branch price, or undefined for the normal single price. */
export const storeReferencePrice = (catalogId: string, branchPrice: number): number | undefined => {
  const record = storeReferencePrices.find((entry) => entry.catalogIds.includes(catalogId));
  if (!record || record.packageMatch !== "confirmed") return undefined;
  if (!Number.isFinite(record.storePrice) || record.storePrice <= branchPrice) return undefined;
  return record.storePrice;
};

/**
 * Owner-approved "before" prices (2026-12-26). Unlike the store references above, these are not online-store
 * prices: the owner approved them explicitly for the product named. They share the before/after presentation.
 */
export interface OwnerApprovedBeforePrice {
  catalogIds: readonly string[];
  /** Before price in SAR, VAT included. */
  beforePrice: number;
  approved: string;
  evidence: string;
}

export const ownerApprovedBeforePrices: readonly OwnerApprovedBeforePrice[] = [
  {
    catalogIds: ["talbinah-hot-chocolate"],
    beforePrice: 25,
    approved: "2026-12-26",
    evidence: "Owner brief 2026-12-26: Talbinah Hot Chocolate, selling price SAR 19, owner-approved before price SAR 25 (not a store price)."
  }
];

export type ReferencePriceKind = "online-store" | "owner-approved";

/** The higher reference shown as the "before" amount, with its kind, or undefined for the normal single price. */
export const referencePriceFor = (catalogId: string, branchPrice: number): { amount: number; kind: ReferencePriceKind } | undefined => {
  const store = storeReferencePrice(catalogId, branchPrice);
  if (store !== undefined) return { amount: store, kind: "online-store" };
  const owner = ownerApprovedBeforePrices.find((entry) => entry.catalogIds.includes(catalogId));
  if (!owner || !Number.isFinite(owner.beforePrice) || owner.beforePrice <= branchPrice) return undefined;
  return { amount: owner.beforePrice, kind: "owner-approved" };
};
