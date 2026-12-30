// Writes docs/seo/image-inventory.csv from the live registries (run: pnpm run seo:inventory). Read-only evidence.
import { writeFileSync } from "node:fs";
import sharp from "sharp";
import { retainedLegacyImageOutputs } from "../src/menu/data/catalog-images.ts";
import { productImageVariants } from "../src/menu/data/product-image-variants.ts";
import { aboutPageCopy } from "../src/content/about.ts";
import { publishedParticipations } from "../src/data/participations.ts";
import { siteConfig } from "../src/config/site.ts";
import { experiencePhotos } from "../src/seo/content.ts";
import { isTalbinahPhoto, productPhotos } from "../src/seo/product-images.ts";

const origin = siteConfig.brand.origin;
const header = ["image_id", "file", "product_identity", "category", "product_name_ar", "product_name_en", "branches", "original_width", "original_height", "responsive_variants", "alt_ar", "alt_en", "caption_ar", "caption_en", "landing_page_ar", "landing_page_en", "indexability", "in_image_sitemap", "status", "notes"];
const rows: (string | number)[][] = [];
for (const photo of productPhotos) {
  const page = isTalbinahPhoto(photo) ? "talbinah/gallery/" : "products/";
  rows.push([photo.key, photo.file, [photo.key, ...photo.aliases].join(" | "), photo.section, photo.text.ar.title, photo.text.en.title, photo.branches.join(" | ") || "none", photo.width, photo.height,
    productImageVariants[photo.file].variants.map((width) => `${width}w`).join(" "), photo.text.ar.alt, photo.text.en.alt, photo.text.ar.caption, photo.text.en.caption,
    photo.active ? `${origin}/${page}#${photo.key}` : "", photo.active ? `${origin}/en/${page}#${photo.key}` : "",
    photo.active ? "indexable" : "not referenced", photo.sitemap ? "yes" : "no", photo.active ? "active" : "inactive",
    !photo.active ? "On no branch menu; joins its page and the sitemap automatically if reactivated" : !photo.sitemap ? "Third-party bottled water, not a Saweeg product photograph" : photo.winter ? "Winter item" : ""]);
}
const legacyWithSize = await Promise.all(Object.entries(retainedLegacyImageOutputs).map(async ([file, reason]) => ({ file, reason, meta: await sharp(`public/menu/assets/products/${file}`).metadata() })));
for (const { file, reason, meta } of legacyWithSize) rows.push([file.replace(/\.webp$/, ""), file, "superseded photograph", "superseded", "", "", "none", meta.width!, meta.height!, "", "", "", "", "", "", "", "not referenced", "no", "superseded", reason]);

const experience = new Map(experiencePhotos.map((photo) => [photo.base, photo]));
const editorial = (id: string, base: string, width: number, height: number, altAr: string, altEn: string, page: string, note = "") => {
  const used = experience.get(base);
  rows.push([id, `${base}-1440.webp`, "editorial photograph", "editorial", "", "", "", width, height, "640w 960w 1440w", used?.text.ar.alt ?? altAr, used?.text.en.alt ?? altEn, used?.text.ar.caption ?? "", used?.text.en.caption ?? "", `${origin}/${page}`, `${origin}/en/${page}`, "indexable", used ? "yes" : "no", "active", used ? "Also shown in the Talbinah gallery" : note]);
};
for (const [name, altKey, height, note] of [["storefront", "storefrontAlt", 2560, "Same photograph as bustan-emir-visit-gallery-01"], ["bustan", "bustanAlt", 2560, "Same photograph as bustan-emir-visit-gallery-02"], ["talbinah", "talbinahAlt", 1800, "Same photograph as cultures-festival-2026-gallery-03"]] as const)
  editorial(`about-saweeg-${name}`, `assets/participations/about-saweeg/about-saweeg-${name}`, 1440, height, aboutPageCopy.ar[altKey], aboutPageCopy.en[altKey], "about/", note);
for (const item of publishedParticipations) {
  editorial(`${item.slug}-hero`, item.heroImage, item.heroWidth, item.heroHeight, item.heroAltAr, item.heroAltEn, `news/${item.slug}/`, "Event page image, not a product photograph");
  item.gallery.forEach((image) => editorial(image.src.split("/").at(-1)!, image.src, image.width, image.height, image.altAr, image.altEn, `news/${item.slug}/`, "Event page image, not a product photograph"));
}
const storefront = experiencePhotos[0];
rows.push(["saweeg-haram-storefront", storefront.base, "Al Haram branch storefront", "editorial", "", "", "haram", storefront.width, storefront.height, "", storefront.text.ar.alt, storefront.text.en.alt, storefront.text.ar.caption, storefront.text.en.caption, `${origin}/talbinah/#visit`, `${origin}/en/talbinah/#visit`, "indexable", "yes", "active", "Was on no public page before this phase"]);
rows.push(["saweeg-madinah-hero", "assets/images/saweeg-madinah-hero.png", "brand illustration", "decorative", "", "", "", 1600, 1600, "", "", "", "", "", "", "", "not referenced", "no", "inactive", "Source of the social preview image; on no public page"]);
const quote = (value: string | number): string => /[",\n]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : String(value);
writeFileSync("docs/seo/image-inventory.csv", "\uFEFF" + [header, ...rows].map((row) => row.map(quote).join(",")).join("\n") + "\n");
console.log(`Image inventory: ${rows.length} photographs and illustrations.`);
