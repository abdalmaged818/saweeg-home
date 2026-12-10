export interface CanonicalProductImage {
  file: string;
  fit: "cover" | "contain";
  position: string;
}

// THE central image registry (image release 2026-12). Every product and serving variant of every menu
// (shared products, drinks/extras, Al-Haram items, retained inactive variants) carries an explicit
// `catalogId` that must be one of these keys; TypeScript rejects a missing or unknown key at build time.
//   { file, fit, position } -> an approved photograph, shown wherever the product is available;
//   null                    -> intentionally no photograph: every renderer shows a text-only card.
// Photographs belong to a stable variant key, never to a branch, language, display name or card
// position. Branches supply availability (and, until price consolidation, their own price records).
// Records that may describe the same product but are not confirmed keep separate keys on purpose:
// see "Remaining identity questions" in docs/menu-technical-guide.md and docs/menu-image-map.csv.
export const canonicalProductImages = {
  "talbinah-ice-cream-cup": {"file":"talbinah-ice-cream-2026-09.webp","fit":"cover","position":"center"},
  "chocolate-ice-cream-biscuit": {"file":"chocolate-ice-cream-biscuit-2026-10-refresh.webp","fit":"cover","position":"center"},
  "chocolate-ice-cream-cup": {"file":"chocolate-ice-cream-cup-2026-10-refresh.webp","fit":"cover","position":"center"},
  "mixed-ice-cream-biscuit": {"file":"mixed-ice-cream-biscuit-2026-10-refresh.webp","fit":"cover","position":"center"},
  "mixed-ice-cream-cup": {"file":"mixed-ice-cream-cup-2026-10-refresh.webp","fit":"cover","position":"center"},
  "cold-talbinah": {"file":"cold-talbinah-2026-09.webp","fit":"cover","position":"center"},
  "hot-talbinah": {"file":"hot-talbinah-2026-09.webp","fit":"cover","position":"center"},
  "hot-talbinah-one-liter": {"file":"hot-talbinah-one-liter.webp","fit":"contain","position":"center"},
  "talbinah-matcha": {"file":"talbinah-matcha-2026-10.webp","fit":"cover","position":"center"},
  "lotus-cheesecake": {"file":"talbinah-lotus-cheesecake-2026-09.webp","fit":"cover","position":"center"},
  "damkah": {"file":"damkah-2026-09.webp","fit":"cover","position":"center"},
  "dates-with-saweeg": {"file":"dates-with-saweeg-2026-09.webp","fit":"cover","position":"center"},
  "talbinah-powder-sachet": {"file":"talbinah-powder.webp","fit":"contain","position":"center"},
  "saweeg-powder-sachet": {"file":"sawiq-powder.webp","fit":"contain","position":"center"},
  "mixed-nuts-sachet": {"file":"mixed-caramelized-nuts-pack.webp","fit":"contain","position":"center"},
  "al-jabirah-sachet": {"file":"haram-al-jabirah-sachet.webp","fit":"contain","position":"center"},
  "safawi-dates-nuts-box": {"file":"safawi-dates-gift-box-2026-09.webp","fit":"cover","position":"center"},
  "al-jabirah-box": {"file":"al-jabirah-box.webp","fit":"contain","position":"center"},
  "gift-box": {"file":"gift-box-2026-09.webp","fit":"cover","position":"center"},
  "saweeg-maamoul-box": {"file":"maamoul-box-2026-09.webp","fit":"cover","position":"center"},
  "pecan-basbousa-box": {"file":"haram-pecan-basbousa-box.webp","fit":"contain","position":"center"},
  "sachet-box": {"file":"talbinah-sachet-box-2026-10.webp","fit":"contain","position":"center"},
  "madini-crepe-cheese": {"file":"madini-crepe-cheese.webp","fit":"cover","position":"center"},
  "madini-crepe-signature": {"file":"madini-crepe-signature.webp","fit":"cover","position":"center"},
  "date-pecan-tart-box": {"file":"date-pecan-tart-box.webp","fit":"contain","position":"center"},
  "talbinah-sachets": {"file":"talbinah-sachets.webp","fit":"contain","position":"center"},
  "pecan-basbousa": null,
  "date-tart": null,
  "saweeg-maamoul": null,
  "saudi-coffee": null,
  "saudi-coffee-dallah": null,
  "saudi-coffee-dallah-with-sweets": null,
  "tea": null,
  "tea-thermos": null,
  "bottled-water": null,
  "ajwa-dates-nuts-box": null,
  "date-tart-box": null,
  "mango-ice-cream-cup": null,
  "mango-ice-cream-biscuit": null,
  "mixed-mango-ice-cream-cup": null,
  "mixed-mango-ice-cream-biscuit": null,
  // Al-Haram drinks that were text-only through the removed hasImage=false flag.
  "turkish-coffee-plain": null,
  "turkish-coffee-with-milk": null,
  "coffee-of-the-day-hot": null,
  "coffee-of-the-day-cold": null,
  // Al-Maqsed/Bustan drinks and extras (extras.ts). "saudi-coffee-dallah" and
  // "saudi-coffee-dallah-with-sweets" above are their existing keys. Kept apart from the similar
  // Al-Haram records (saudi-coffee, bottled-water, tea, tea-thermos, saweeg-maamoul, date-tart,
  // pecan-basbousa, coffee-of-the-day-hot/cold) until the owner confirms they are the same variant.
  "saudi-coffee-cup": null,
  "water": null,
  "maamoul": null,
  "tart": null,
  "basbousa": null,
  "coffee-of-the-day-maqsed": null,
  "coffee-of-the-day-bustan": null,
  // The extras id "tea" equals the Al-Haram id "tea"; equal strings are not proof of one product,
  // so the extra gets its own key and cannot silently inherit or overwrite the Al-Haram photograph.
  "tea-extra": null,
  "tea-flask": null
} satisfies Record<string, CanonicalProductImage | null>;

export type ProductImageKey = keyof typeof canonicalProductImages;

/**
 * The single image decision used by every renderer (public, Al-Haram, iPad).
 *   photograph -> the approved entry;  null entry -> undefined (intentional text-only card);
 *   unknown key -> throws (a data error; tsc and tests/product-image-readiness.test.ts catch it first).
 * Runtime load failures are handled separately by each renderer, which turns the card into its
 * text-only presentation.
 */
export const canonicalImageFor = (catalogId: string): CanonicalProductImage | undefined => {
  if (!Object.hasOwn(canonicalProductImages, catalogId)) {
    throw new Error("Unknown product-image key: " + catalogId);
  }
  return canonicalProductImages[catalogId as ProductImageKey] ?? undefined;
};

// Retained historical processor outputs; deliberately not assigned to active variants.
export const retainedLegacyImageOutputs = {
  "talbinah-matcha.webp": "Superseded by the approved 2026-10 Matcha image",
  "talbinah-sachet-box-12-2026-09.webp": "Superseded by the approved 2026-10 sachet box image",
  "talbinah-ice-cream-biscuit-2026-10.webp": "Biscuit serving removed from all active branches"
} as const;
