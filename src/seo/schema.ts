import { siteConfig } from "../config/site.ts";
import { goCopy } from "../content/go-redesign.ts";
import { canonicalFor } from "../pages/routes.ts";
import type { BranchId, Locale } from "../types/site.ts";
import { branchMapUrl, branchMenuPath, branchOrder } from "./components.ts";
import type { ProductPhoto } from "./product-images.ts";

const origin = siteConfig.brand.origin;
export const organizationId = `${origin}/#organization`;
export const websiteId = `${origin}/#website`;
export type SchemaNode = Record<string, unknown>;
export const absolute = (path: string): string => path.startsWith("https://") ? path : origin + path;

/** One organization identity for every Go page, in both languages. */
export const organizationNode = (): SchemaNode => ({
  "@type": "Organization",
  "@id": organizationId,
  name: "سويق",
  alternateName: ["SAWEEG", "Saweeg"],
  url: `${origin}/`,
  logo: `${origin}/assets/brand/logo-saweeg.svg`,
  sameAs: [siteConfig.links.store, siteConfig.links.instagram, siteConfig.links.snapchat, siteConfig.links.tiktok, siteConfig.links.x]
});

export const websiteNode = (locale: Locale): SchemaNode => ({
  "@type": "WebSite",
  "@id": websiteId,
  url: `${origin}/`,
  name: "سويق | SAWEEG",
  alternateName: ["SAWEEG", "Saweeg", "سويق"],
  inLanguage: locale,
  publisher: { "@id": organizationId }
});

/** Photograph credited to the brand; no licence or photographer is claimed. */
export const imageNode = (path: string, width: number, height: number, name: string, caption: string, locale: Locale): SchemaNode => ({
  "@type": "ImageObject", contentUrl: absolute(path), url: absolute(path), width, height, name, caption, inLanguage: locale, creditText: "SAWEEG"
});
export const photoNode = (photo: ProductPhoto, locale: Locale): SchemaNode =>
  imageNode(photo.path, photo.width, photo.height, photo.text[locale].title, photo.text[locale].caption, locale);

export const menuItemNode = (photo: ProductPhoto, locale: Locale): SchemaNode => ({
  "@type": "MenuItem", name: photo.text[locale].title, description: photo.description[locale], image: absolute(photo.path)
});
export const itemListNode = (id: string, items: SchemaNode[]): SchemaNode => ({
  "@type": "ItemList", "@id": id, numberOfItems: items.length,
  itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, item }))
});

const allDays = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const hours = (dayOfWeek: string[], opens: string, closes: string): SchemaNode => ({ "@type": "OpeningHoursSpecification", dayOfWeek, opens, closes });
/** Same hours as the visible schedules in content/go-redesign.ts and content/bustan-hours.ts (tests/seo-foundation.test.ts). */
export const branchHours: Record<BranchId, SchemaNode[]> = {
  haram: [hours(allDays, "00:00", "23:59")],
  maqsed: [hours(allDays.slice(0, 5), "16:30", "00:00"), hours(["Thursday", "Friday"], "16:30", "02:00")],
  bustan: [hours(allDays.slice(0, 6), "06:00", "12:00"), hours(allDays, "16:30", "23:30")]
};
export const branchNodes = (locale: Locale): SchemaNode[] => branchOrder.map((branch) => ({
  "@type": "FoodEstablishment",
  "@id": `${canonicalFor("ar", "branches")}#branch-${branch}`,
  name: `${locale === "ar" ? "سويق" : "Saweeg"} – ${goCopy[locale].branchNames[branch]}`,
  url: `${canonicalFor(locale, "branches")}#branch-${branch}`,
  parentOrganization: { "@id": organizationId },
  address: { "@type": "PostalAddress", streetAddress: goCopy[locale].branchLocations[branch], addressLocality: locale === "ar" ? "المدينة المنورة" : "Madinah", addressCountry: "SA" },
  hasMap: branchMapUrl(branch),
  hasMenu: absolute(branchMenuPath(branch, locale)),
  openingHoursSpecification: branchHours[branch],
  ...(branch === "haram" ? { image: absolute("/assets/images/saweeg-haram-storefront-2026-10.webp") } : {})
}));
