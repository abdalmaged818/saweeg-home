# GO SAWEEG SEO audit, phase 01

Audited on 2026-12-30: production (`main` at `0cfb912`) and this repository. Scope: `go.saweegsa.com` only. The Salla store was read, not changed.

## 1. The six preliminary findings, checked

| Finding | Result |
| --- | --- |
| About 44 core menu images, including inactive variants | Confirmed: 44 photographs, 42 on a menu and 2 inactive (chocolate cone, vanilla and chocolate cone). 27 superseded photographs are still published but not referenced. |
| Responsive WebP versions exist | Confirmed: 400, 560 and 800 px for all 44. |
| Blog disabled | Confirmed. `/blog/` returned a `noindex` "not found" page; the renderer behind it only had placeholder cards. |
| Sitemap has no image entries | Confirmed: 31 page URLs, no images. |
| Menu needs a branch before showing products | Confirmed. |
| Initial menu HTML lacks the products | Confirmed: one heading and two sentences. No product image or link was in the HTML of `/menu/` or `/menu/haram/*`. |

## 2. Public URLs before this phase

31 URLs in `sitemap.xml`: 10 Go pages (home, about, branches, contact, participations, each in Arabic and English), 8 event pages, and 13 menu pages (`/menu/`, `/menu/en/`, the Al-Haram selector and its 10 languages). Canonicals and hreflang were valid and reciprocal.

- `/menu/?branch=…` pages point their canonical to `/menu/` or `/menu/en/`. Kept.
- `/menu/ipad/*` (kiosks) and `/global/*` are `noindex`. Kept.
- `/blog/` and `/opportunities/` were `noindex` and out of the sitemap.
- GitHub Pages redirects a directory address without its final slash to the address with it, and serves `404.html` with status 404.

## 3. Problems found

1. No page answered a Talbinah search. The word appeared in taglines only.
2. No product photograph could be found without running JavaScript and choosing a branch.
3. The homepage title described a link page ("everything in one place"), not the brand's subject.
4. The Al-Haram menu titles did not name the menu's brand or place clearly ("منيو | فرع الحرم | Saweeg").
5. The organization had different names and logo addresses on different pages, and its profile links listed only TikTok and X.
6. Branch addresses and hours had no structured data.
7. The contact description promised profile downloads that are hidden.
8. The Al Haram storefront photograph was on no public page.

## 4. Google guidance applied

| Topic | Decision |
| --- | --- |
| [Google Images](https://developers.google.com/search/docs/appearance/google-images) | Real `img` elements with `src`, descriptive alternative text, captions beside related text, `primaryImageOfPage` and `og:image` with a product photograph. |
| [Image sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps) | Only `image:loc`. Google no longer supports caption, title, location or licence tags. |
| FAQ results | Google stopped showing them on 7 May 2026, so the questions are plain visible content without `FAQPage` markup. |
| Product markup | Not used. GO pages do not sell; prices and stock belong to the store. |
| Keywords | One mention per alternative text at most; spelling variants are not listed on pages. |

The guidance pages for Google Images and image sitemaps were read for this phase. The other topics in the brief (canonicals, hreflang, JavaScript, lazy loading, Core Web Vitals, spam policies) follow established guidance and were not re-read page by page.

## 5. Competitors

Reviewed through search results and store pages. No content or image was copied.

| Site | What it does | Opening for Saweeg |
| --- | --- | --- |
| [قطاف الطبيعة](https://qitafaltabiea.com/AXoyEQ) | Several product pages by weight and bundle, strong price and sales-count signals, health claims | Real serving experience; no health claims |
| [السهول الذهبية](https://suholsa.com/) | One 1 kg barley flour product; image alternative text is the store name | Descriptive images |
| بيت الشوفان | Bundles Talbinah with Ajwa dates | Gift boxes from Madinah |
| موضوع, ويب طب, إسلام سؤال وجواب | Definition, hadith and benefits; dominate informational searches | Link out for definition; own "photos", "Madinah" and "serving" |

In the searches run, no result covered Talbinah as something to visit and taste in Madinah. Healthy EQ, تمور بن عوف, أسوار المنورة, عجوة المدينة, النحل الجوال, Altibbi and HungerStation did not appear in the results returned, so they were not analysed. Rankings seen by a Saudi searcher will differ.

## 6. Overlap with the Salla store

- [What is Talbinah](https://saweegsa.com/ar/blog/what-is-talbinah/a-1727922089): owns definition, name and hadith. GO keeps a two-paragraph summary and links to it.
- [How Talbinah became ice cream](https://saweegsa.com/ar/blog/talbina-ice-cream-saweeg/a-100957907): owns the ice cream story. The new GO article covers the whole range, keeps ice cream to one paragraph and links to it.
- Category and product pages: own buying searches.

Full mapping: `keyword-map.csv`.

## 7. Facts checked for the new pages

- Al-Jabirah: 250 g, about 12 cups, 20 g to 250 ml of milk or water, 5 minutes on low heat; ground organic barley, cardamom, cinnamon; contains gluten. Source: the store product page, matching `product-copy.ts`.
- Sahih al-Bukhari 5417, Book of Foods, chapter on Talbinah: [sunnah.com](https://sunnah.com/bukhari:5417).
- Branch names, hours, maps and menus: existing approved site data.
- Item availability: live menu data, read at build time.
