import type { Locale, SiteCopy } from "../types/site.ts";
import { renderPageHero } from "../components/page-hero.ts";
import { publishedArticles } from "../seo/articles.ts";
import { escapeHtml } from "../seo/html.ts";
import { renderPhoto } from "../seo/components.ts";
import { articleHero, articlePathFor, formatDate } from "./article.ts";

/** Lists published articles only; drafts and the former placeholder cards never render. */
export const renderBlogPage = (copy: SiteCopy, locale: Locale, prefix: string): string => `
  ${renderPageHero(copy.internal.blogEyebrow, copy.internal.blogTitle, copy.internal.blogIntro)}
  <section class="section"><div class="container"><ul class="seo-grid seo-grid--articles">${publishedArticles.map((article) => {
    const text = article.text[locale], path = articlePathFor(prefix, locale, article.slug);
    return `<li class="seo-card"><div class="seo-card__media">${renderPhoto(articleHero(article), locale, { sizes: "(min-width: 700px) 380px, 92vw", eager: true })}</div><h2><a href="${path}">${escapeHtml(text.title)}</a></h2><p>${escapeHtml(text.excerpt)}</p><p class="seo-card__meta"><time datetime="${article.published}">${formatDate(article.published, locale)}</time></p></li>`;
  }).join("")}</ul></div></section>
`;
