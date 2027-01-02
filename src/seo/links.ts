import type { Locale } from "../types/site.ts";
import type { ProductImageKey } from "../menu/data/catalog-images.ts";

/** Salla product and category destinations verified in both languages on 2027-01-02. */
export const storeLinks = {
  category: { ar: "https://saweegsa.com/ar/التلبينة-النبوية/c103389004", en: "https://saweegsa.com/en/التلبينة-النبوية/c103389004" },
  jabirah: { ar: "https://saweegsa.com/ar/al-jabirah-talbina/p723606908", en: "https://saweegsa.com/en/al-jabirah-talbina/p723606908" },
  sachet: { ar: "https://saweegsa.com/ar/talbina-sachet/p1948436059", en: "https://saweegsa.com/en/talbina-sachet/p1948436059" },
  sachetBox: { ar: "https://saweegsa.com/ar/talbina-sachets-box/p547635671", en: "https://saweegsa.com/en/talbina-sachets-box/p547635671" },
  jabirahBox: { ar: "https://saweegsa.com/ar/al-jabirah-talbina-box/p901411145", en: "https://saweegsa.com/en/al-jabirah-talbina-box/p901411145" },
  guide: { ar: "https://saweegsa.com/ar/blog/what-is-talbinah/a-1727922089", en: "https://saweegsa.com/en/blog/what-is-talbinah/a-1727922089" },
  iceCreamStory: { ar: "https://saweegsa.com/ar/blog/talbina-ice-cream-saweeg/a-100957907", en: "https://saweegsa.com/ar/blog/talbina-ice-cream-saweeg/a-100957907" }
} as const satisfies Record<string, Record<Locale, string>>;

/** Photographs whose card goes to a verified store page; every other card goes to a branch menu. */
export const storeLinkByImage: Partial<Record<ProductImageKey, keyof typeof storeLinks>> = {
  "talbinah-powder-sachet": "jabirah",
  "al-jabirah-sachet": "sachet",
  "sachet-box": "sachetBox",
  "al-jabirah-box": "jabirahBox"
};

/** Sahih al-Bukhari 5417, Book of Foods, chapter on Talbinah (checked 2026-12-30). */
export const hadithReference = "https://sunnah.com/bukhari:5417";
