# GO SAWEEG SEO, phase 01: results

Released on 2026-12-30 in [PR #75](https://github.com/abdalmaged818/saweeg-home/pull/75), merge `1949065`.

## Status

**Completed and verified in production (2026-12-30)**
- The deployed revision equals the merge commit.
- All 39 sitemap pages: status 200, correct canonical, one main heading, no accidental `noindex`.
- 41 internal addresses and 68 images on the live site load. A missing address returns 404. `/talbinah` redirects to `/talbinah/`.
- Menus checked live: Al-Maqsed, and Al-Haram in Arabic (34 product photographs).
- Google Rich Results Test: `/talbinah/` 8 valid items (breadcrumb, image, 3 branches, 3 organizations), `/blog/talbinah-experience/` 2 valid items (article, breadcrumb). On `/talbinah/` the image, branch and organization items also carry non-critical notices. These are normally optional fields; the individual notices were not opened, and nothing was invented to fill them.

**Accepted by Google, waiting for crawling and indexing**
- `sitemap.xml` resubmitted and read: 39 pages. `sitemap-images.xml` submitted and read: 8 pages.
- Indexing requested and accepted: `/talbinah/`, `/en/talbinah/`, `/talbinah/gallery/`. Accepted is not indexed.

**Blocked for now**
- Indexing requests for `/en/talbinah/gallery/`, both `/products/` pages and both article pages: Google's daily request quota was reached. They are in both sitemaps, so Google can still find them.
- INP and real-user Core Web Vitals: need visitor data after release.

## New pages

| Arabic | English | Purpose |
| --- | --- | --- |
| `/talbinah/` | `/en/talbinah/` | Main Talbinah page |
| `/talbinah/gallery/` | `/en/talbinah/gallery/` | 16 Talbinah photographs and 4 Madinah photographs |
| `/products/` | `/en/products/` | The other 26 active products |
| `/blog/talbinah-experience/` | `/en/blog/talbinah-experience/` | First article |

`/blog/` and `/en/blog/` now list published articles. They stay `noindex` and out of the sitemap until two articles exist, because a list of one article adds nothing (`minimumForIndex` in `src/seo/articles.ts`).

## Changed pages

- Homepage: new title and description, and a Talbinah section below the existing cards.
- Branches: new title and description, structured data for the three branches, one link to Talbinah.
- Contact: corrected description. About: one link to Talbinah.
- Menus: links in the initial HTML; clearer titles on the Al-Haram selector, Arabic and English menus.
- Every Go page: `max-image-preview:large`, one organization identity, and a Talbinah link in the footer. The links from PR #74 are unchanged.

## Images

| | Count |
| --- | --- |
| Photographs and illustrations reviewed | 94 |
| Menu photographs | 44 |
| Active menu photographs, described in both languages and placed on a page | 42 |
| Unique photographs in `sitemap-images.xml` | 45 (41 products, 4 Madinah) |
| Not in it: superseded by newer photographs | 27 |
| Not in it: inactive products | 2 |
| Not in it: third-party water bottle | 1 |
| Not in it: event, about-page and decorative images | 19 |

Logos, icons and patterns are not counted. No image was renamed, edited or replaced.

**Adding a product image:** add it to `catalog-images.ts` as before, then describe it in `src/seo/product-images.ts`. TypeScript refuses the build until it is described. If the product is on a menu, its page section and the image sitemap include it automatically. If it leaves every menu, both drop it.

## Checks

- `pnpm run build` now also runs `tests/seo-foundation.test.ts` and `scripts/verify-seo-build.mjs`: canonicals, duplicate titles and descriptions, hreflang return links, broken links and anchors, image files, alternative text, dimensions, structured data references, noindex, sitemap integrity and crawlable reachability.
- `tests/seo-browser.mjs` (new workflow `seo-browser.yml`): four screen sizes, both languages, and phones without JavaScript.

## Laboratory performance

Playwright Chromium, 390 px phone, 1.6 Mbps, 150 ms latency, CPU slowed four times, median of three, local server, web fonts blocked. These compare before and after; they are not field data and will differ from PageSpeed Insights. INP needs real users and was not measured.

| Page | LCP before | LCP after | CLS before | CLS after |
| --- | --- | --- | --- | --- |
| `/` | 668 ms | 640 ms | 0.000 | 0.000 |
| `/about/` | 672 ms | 680 ms | 0.000 | 0.000 |
| `/branches/` | 640 ms | 668 ms | 0.000 | 0.000 |
| `/menu/` | 704 ms | 608 ms | 0.025 | 0.025 |
| `/menu/haram/ar/` | 604 ms | 704 ms | 0.000 | 0.000 |
| `/talbinah/` | new | 800 ms | new | 0.000 |
| `/talbinah/gallery/` | new | 796 ms | new | 0.000 |
| `/products/` | new | 756 ms | new | 0.000 |
| `/blog/talbinah-experience/` | new | 732 ms | new | 0.000 |

Differences of about 100 ms are within run-to-run noise.

## Search Console baseline, before release

Property `saweegsa.com`, filtered to pages containing `go.saweegsa.com`, 29 September to 28 December 2026. Store pages are excluded. Google leaves some rows out of filtered tables, so countries and queries do not add up to the totals.

| | Clicks | Impressions | CTR | Average position |
| --- | --- | --- | --- | --- |
| Web search | 131 | 8.12 thousand | 1.6% | 7.5 |
| Image search | 0 | 18 | 0% | 27.6 |
| Web, Saudi Arabia (table row) | 35 | 4,480 | 0.8% | 8.7 |

Other countries with clicks in the table: United Kingdom 2, Malaysia 1, France 1, Canada 1.

| Top queries | Clicks | Impressions | Position |
| --- | --- | --- | --- |
| سويق | 16 | 3,115 | 7.7 |
| prophetic talbina madinah | 6 | 97 | 1.5 |
| prophetic talbina | 4 | 60 | 2.5 |
| سويق المدينة | 2 | 258 | 7.1 |
| متجر سويق | 2 | 68 | 5.7 |

| Top pages | Clicks | Impressions | Position |
| --- | --- | --- | --- |
| `/` | 86 | 5,733 | 7.3 |
| `/menu/` | 16 | 603 | 8.0 |
| `/branches/` | 11 | 1,036 | 8.7 |
| `/menu/?branch=maqsed` | 5 | 147 | 5.4 |
| `/en/` | 4 | 240 | 4.4 |

No Arabic Talbinah query is among the ten top queries. English Talbina queries already rank well with few impressions; watch that `/en/talbinah/` takes them over from the homepage without losing position.

## Approved snapshot and protection updates

- `tests/helpers/approved-haram-update.mjs`: `approvedSeoFoundationTransition` lists the exact before and after hash of each changed protected file. No wildcard.
- `tests/fixtures/foundation-phase3-menu-seo.json`: the organization node on all menus, and title, description and schema name on the Al-Haram selector, Arabic and English pages. Nothing else differs.
- Output counts in `build-global-v1.mjs` and `saweeg-global-v1.test.ts`: 8 pages, the image sitemap and one stylesheet.
- `src/menu/haram/render.ts`: keeps the page's own title instead of replacing it at run time.

## Colours

The brief lists `#515E50`, `#3D493C`, `#CEB585` and `#E9E5DB`. The live site uses the winter palette approved on 2026-12-19. The new pages use the same colour roles as the rest of the site, so they follow any seasonal change.

## Questions for the owner

1. The date tart box photograph shows 15 pieces; its description says 14.
2. Al-Jabirah, the sachet and the sachet box showed "sold out" text in the page content while their metadata said "in stock".
3. The hot Talbinah menu name is "تلبينة حارة"; search pages use "التلبينة النبوية الساخنة". Menu names were not changed.

## Editorial backlog (phase 02, not published)

| # | Title | Search intent | Overlap with Salla |
| --- | --- | --- | --- |
| 1 | الفرق بين السويق والتلبينة النبوية | Comparison | Low |
| 2 | كيف تختار التلبينة المناسبة لك؟ | Choosing a product | Medium: the store guide compares packs |
| 3 | التلبينة النبوية في المدينة المنورة | Local visit | Low; must not repeat `/talbinah/` |
| 4 | طرق تقديم التلبينة الباردة | Serving ideas | Medium: ice cream article |
| 5 | تجربة التلبينة بالقرب من المسجد النبوي | Local, visitors | Low |
| 6 | الشعير في الموروث الغذائي | Background | Low |
| 7 | أفكار ضيافة باستخدام التلبينة | Hosting | Medium: hospitality section of the guide |
| 8 | كيف تُحضّر التلبينة دون تكتلات؟ | How-to | Medium: preparation section of the guide |
| 9 | التلبينة النبوية بين البيت والضيافة | Culture | High: same heading in the guide; merge with 7 |
| 10 | دليل منتجات سويق للتلبينة النبوية | Range overview | High: store category and `/talbinah/`; reconsider |

Start with 1, 5 and 8.
