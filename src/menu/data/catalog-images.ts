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
  "talbinah-ice-cream-cup": {"file":"talbinah-ice-cream-cup-2026-12.webp","fit":"contain","position":"center"},
  "chocolate-ice-cream-biscuit": {"file":"chocolate-ice-cream-biscuit-2026-10-refresh.webp","fit":"cover","position":"center"},
  "chocolate-ice-cream-cup": {"file":"chocolate-ice-cream-cup-2026-12.webp","fit":"contain","position":"center"},
  "mixed-ice-cream-biscuit": {"file":"mixed-ice-cream-biscuit-2026-10-refresh.webp","fit":"cover","position":"center"},
  "mixed-ice-cream-cup": {"file":"mixed-ice-cream-cup-2026-12.webp","fit":"contain","position":"center"},
  "cold-talbinah": {"file":"cold-talbinah-2026-12.webp","fit":"contain","position":"center"},
  "hot-talbinah": {"file":"hot-talbinah-2026-12.webp","fit":"contain","position":"center"},
  "talbinah-hot-chocolate": {"file":"talbinah-hot-chocolate-2026-12.webp","fit":"contain","position":"center"},
  // Winter product (2026-12-31): photograph not supplied yet -> intentional text-only card everywhere.
  // To add it: see docs/menu-technical-guide.md section 25 (one entry here + the image pipeline).
  "umm-ali-talbinah": null,
  "hot-talbinah-one-liter": {"file":"hot-talbinah-one-liter-2026-12.webp","fit":"contain","position":"center"},
  "talbinah-matcha": {"file":"talbinah-matcha-2026-12.webp","fit":"contain","position":"center"},
  "lotus-cheesecake": {"file":"lotus-cheesecake-2026-12.webp","fit":"contain","position":"center"},
  "damkah": {"file":"damkah-2026-12.webp","fit":"contain","position":"center"},
  "dates-with-saweeg": {"file":"dates-with-saweeg-2026-12.webp","fit":"contain","position":"center"},
  "talbinah-powder-sachet": {"file":"talbinah-powder-sachet-2026-12.webp","fit":"contain","position":"center"},
  "saweeg-powder-sachet": {"file":"saweeg-powder-sachet-2026-12.webp","fit":"contain","position":"center"},
  "mixed-nuts-sachet": {"file":"mixed-nuts-sachet-2026-12.webp","fit":"contain","position":"center"},
  "al-jabirah-sachet": {"file":"al-jabirah-sachet-2026-12.webp","fit":"contain","position":"center"},
  "safawi-dates-nuts-box": {"file":"safawi-dates-nuts-box-2026-12.webp","fit":"contain","position":"center"},
  "al-jabirah-box": {"file":"al-jabirah-box-2026-12.webp","fit":"contain","position":"center"},
  "gift-box": {"file":"gift-box-2026-12.webp","fit":"contain","position":"center"},
  "saweeg-maamoul-box": {"file":"saweeg-maamoul-box-2026-12.webp","fit":"contain","position":"center"},
  "pecan-basbousa-box": {"file":"pecan-basbousa-box-2026-12.webp","fit":"contain","position":"center"},
  "sachet-box": {"file":"sachet-box-2026-12.webp","fit":"contain","position":"center"},
  "madini-crepe-cheese": {"file":"madini-crepe-cheese-2026-12.webp","fit":"contain","position":"center"},
  "madini-crepe-signature": {"file":"madini-crepe-signature-2026-12.webp","fit":"contain","position":"center"},
  "date-pecan-tart-box": {"file":"date-tart-box-2026-12.webp","fit":"contain","position":"center"},
  "talbinah-sachets": {"file":"al-jabirah-sachet-2026-12.webp","fit":"contain","position":"center"},
  "pecan-basbousa": {"file":"pecan-basbousa-2026-12.webp","fit":"contain","position":"center"},
  "date-tart": {"file":"date-tart-2026-12.webp","fit":"contain","position":"center"},
  "saweeg-maamoul": {"file":"saweeg-maamoul-2026-12.webp","fit":"contain","position":"center"},
  "saudi-coffee": {"file":"saudi-coffee-2026-12.webp","fit":"contain","position":"center"},
  "saudi-coffee-dallah": {"file":"saudi-coffee-dallah-2026-12.webp","fit":"contain","position":"center"},
  "saudi-coffee-dallah-with-sweets": {"file":"saudi-coffee-dallah-with-sweets-2026-12.webp","fit":"contain","position":"center"},
  "tea": {"file":"tea-2026-12.webp","fit":"contain","position":"center"},
  "tea-thermos": {"file":"tea-thermos-2026-12.webp","fit":"contain","position":"center"},
  "bottled-water": {"file":"bottled-water-2026-12.webp","fit":"contain","position":"center"},
  "ajwa-dates-nuts-box": {"file":"ajwa-dates-nuts-box-2026-12.webp","fit":"contain","position":"center"},
  "date-tart-box": {"file":"date-tart-box-2026-12.webp","fit":"contain","position":"center"},
  "mango-ice-cream-cup": {"file":"mango-ice-cream-cup-2026-12.webp","fit":"contain","position":"center"},
  "mango-ice-cream-biscuit": {"file":"mango-ice-cream-biscuit-2026-12.webp","fit":"contain","position":"center"},
  "mixed-mango-ice-cream-cup": {"file":"mixed-mango-ice-cream-cup-2026-12.webp","fit":"contain","position":"center"},
  "mixed-mango-ice-cream-biscuit": {"file":"mixed-mango-ice-cream-biscuit-2026-12.webp","fit":"contain","position":"center"},
  // Al-Haram drinks that were text-only through the removed hasImage=false flag.
  "turkish-coffee-plain": {"file":"turkish-coffee-plain-2026-12.webp","fit":"contain","position":"center"},
  "turkish-coffee-with-milk": {"file":"turkish-coffee-with-milk-2026-12.webp","fit":"contain","position":"center"},
  "coffee-of-the-day-hot": {"file":"coffee-of-the-day-hot-2026-12.webp","fit":"contain","position":"center"},
  "coffee-of-the-day-cold": {"file":"coffee-of-the-day-cold-2026-12.webp","fit":"contain","position":"center"},
  // Al-Maqsed/Bustan drinks and extras (extras.ts). "saudi-coffee-dallah" and
  // "saudi-coffee-dallah-with-sweets" above are their existing keys. Kept apart from the similar
  // Al-Haram records (saudi-coffee, bottled-water, tea, tea-thermos, saweeg-maamoul, date-tart,
  // pecan-basbousa) until the owner confirms they are the same variant. The Al-Bustan coffee of the day
  // now uses the Al-Haram keys coffee-of-the-day-hot/cold directly (owner decision, 2026-12).
  "saudi-coffee-cup": {"file":"saudi-coffee-2026-12.webp","fit":"contain","position":"center"},
  "water": {"file":"bottled-water-2026-12.webp","fit":"contain","position":"center"},
  "maamoul": {"file":"saweeg-maamoul-2026-12.webp","fit":"contain","position":"center"},
  "tart": {"file":"date-tart-2026-12.webp","fit":"contain","position":"center"},
  "basbousa": {"file":"pecan-basbousa-2026-12.webp","fit":"contain","position":"center"},
  "coffee-of-the-day-maqsed": null,
  "coffee-of-the-day-bustan": null, // retired (inactive), see extras.ts
  // The extras id "tea" equals the Al-Haram id "tea"; equal strings are not proof of one product,
  // so the extra gets its own key and cannot silently inherit or overwrite the Al-Haram photograph.
  "tea-extra": {"file":"tea-2026-12.webp","fit":"contain","position":"center"},
  "tea-flask": {"file":"tea-thermos-2026-12.webp","fit":"contain","position":"center"}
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
  "talbinah-ice-cream-biscuit-2026-10.webp": "Biscuit serving removed from all active branches",
  "al-jabirah-box.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "chocolate-ice-cream-cup-2026-10-refresh.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "cold-talbinah-2026-09.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "damkah-2026-09.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "date-pecan-tart-box.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "dates-with-saweeg-2026-09.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "gift-box-2026-09.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "haram-al-jabirah-sachet.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "haram-pecan-basbousa-box.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "hot-talbinah-2026-09.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "hot-talbinah-one-liter.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "maamoul-box-2026-09.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "madini-crepe-cheese.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "madini-crepe-signature.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "mixed-caramelized-nuts-pack.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "mixed-ice-cream-cup-2026-10-refresh.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "safawi-dates-gift-box-2026-09.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "sawiq-powder.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "talbinah-ice-cream-2026-09.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "talbinah-lotus-cheesecake-2026-09.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "talbinah-matcha-2026-10.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "talbinah-powder.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "talbinah-sachet-box-2026-10.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)",
  "talbinah-sachets.webp": "Superseded by the approved 2026-12 square photograph (Google Sheets product database)"
} as const;
