import type { HaramItemId, HaramMenuItem } from "./types.ts";

// The fourth argument is the explicit image reference (a key of canonicalProductImages). Whether the
// card shows a photograph is decided only by that registry entry; there is no per-item image flag.
const item = (
  id: HaramMenuItem["id"],
  category: HaramMenuItem["category"],
  price: number,
  catalogId: HaramMenuItem["catalogId"]
): HaramMenuItem => ({ id, category, price, catalogId });

// The single Al Haram price and availability source for every Al-Haram locale (public and iPad).
// Prices of products shared with Al-Maqsad/Bustan are still also recorded in data/products.ts;
// price consolidation is separate work (see docs/menu-technical-guide.md).
// haramCatalogItems keeps EVERY Al-Haram record (id, price, image key; names, descriptions and photos stay in
// their own files). What Al-Haram shows is haramMenuItems: the catalog minus haramHiddenItemIds below.
export const haramCatalogItems: HaramMenuItem[] = [
  item("talbinah-hot-chocolate", "winter", 19, "talbinah-hot-chocolate"),
  item("umm-ali-talbinah", "winter", 27, "umm-ali-talbinah"),
  item("talbinah-ice-cream-cup", "iceCream", 14, "talbinah-ice-cream-cup"),
  item("chocolate-ice-cream-cup", "iceCream", 14, "chocolate-ice-cream-cup"),
  item("mixed-ice-cream-cup", "iceCream", 14, "mixed-ice-cream-cup"),
  item("lotus-cheesecake", "desserts", 19, "lotus-cheesecake"),
  item("damkah", "desserts", 19, "damkah"),
  item("dates-with-saweeg", "desserts", 19, "dates-with-saweeg"),
  item("pecan-basbousa", "desserts", 11, "pecan-basbousa"),
  item("date-tart", "desserts", 11, "date-tart"),
  item("saweeg-maamoul", "desserts", 21, "saweeg-maamoul"),
  item("cold-talbinah", "drinks", 15, "cold-talbinah"),
  item("hot-talbinah", "drinks", 15, "hot-talbinah"),
  item("hot-talbinah-one-liter", "drinks", 49, "hot-talbinah-one-liter"),
  item("saudi-coffee", "drinks", 6, "saudi-coffee"),
  // Selling-price correction 12 -> 10 (owner brief, 2026-12-26); no before price is shown.
  item("turkish-coffee-plain", "drinks", 10, "turkish-coffee-plain"),
  item("turkish-coffee-with-milk", "drinks", 10, "turkish-coffee-with-milk"),
  item("coffee-of-the-day-hot", "drinks", 10, "coffee-of-the-day-hot"),
  item("coffee-of-the-day-cold", "drinks", 10, "coffee-of-the-day-cold"),
  item("madini-crepe-cheese", "desserts", 9, "madini-crepe-cheese"),
  item("madini-crepe-signature", "desserts", 9, "madini-crepe-signature"),
  item("tea", "drinks", 5, "tea"),
  item("tea-thermos", "drinks", 25, "tea-thermos"),
  item("talbinah-matcha", "drinks", 22, "talbinah-matcha"),
  item("bottled-water", "drinks", 1, "bottled-water"),
  item("talbinah-powder-sachet", "powders", 25, "talbinah-powder-sachet"),
  item("saweeg-powder-sachet", "powders", 25, "saweeg-powder-sachet"),
  item("mixed-nuts-sachet", "powders", 12, "mixed-nuts-sachet"),
  item("al-jabirah-sachet", "powders", 6, "al-jabirah-sachet"),
  item("safawi-dates-nuts-box", "boxes", 78, "safawi-dates-nuts-box"),
  item("ajwa-dates-nuts-box", "boxes", 85, "ajwa-dates-nuts-box"),
  item("al-jabirah-box", "boxes", 68, "al-jabirah-box"),
  item("gift-box", "boxes", 42, "gift-box"),
  item("saweeg-maamoul-box", "boxes", 78, "saweeg-maamoul-box"),
  item("pecan-basbousa-box", "boxes", 51, "pecan-basbousa-box"),
  item("sachet-box", "boxes", 68, "sachet-box"),
  item("date-tart-box", "boxes", 51, "date-tart-box")
];

/**
 * Records kept in the catalog but not offered at Al-Haram (public and iPad, every language). To offer one
 * again, remove its id here; nothing else needs restoring.
 *   madini-crepe-cheese, madini-crepe-signature: hidden at Al-Haram (owner request, 2026-12-13).
 */
export const haramHiddenItemIds: readonly HaramItemId[] = ["madini-crepe-cheese", "madini-crepe-signature"];

/** What Al-Haram shows: every renderer (public and iPad) reads this list. */
export const haramMenuItems: HaramMenuItem[] = haramCatalogItems.filter((entry) => !haramHiddenItemIds.includes(entry.id));
