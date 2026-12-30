import type { Locale } from "../types/site.ts";
import { createPathFor } from "./routes.ts";
import { talbinahCrumbs } from "./talbinah.ts";
import { experiencePhotos, galleryCopy, seoUi } from "../seo/content.ts";
import { photosIn, talbinahSections } from "../seo/product-images.ts";
import { renderBreadcrumbs, renderExperienceCard, renderLink, renderProductGrid, type Crumb } from "../seo/components.ts";

export const galleryCrumbs = (locale: Locale): Crumb[] => [...talbinahCrumbs(locale), { name: seoUi[locale].gallery, page: "gallery" }];

export const renderGalleryPage = (locale: Locale, prefix: string): string => {
  const copy = galleryCopy[locale], pathFor = createPathFor(prefix);
  const sections = talbinahSections.filter((section) => photosIn(section).length > 0);
  return `<div class="talbinah-page"><div class="container">${renderBreadcrumbs(galleryCrumbs(locale), locale, prefix)}
      <header class="section-heading seo-page-heading"><span class="eyebrow">${copy.eyebrow}</span><h1 id="page-title">${copy.h1}</h1><p>${copy.intro}</p>${renderLink(pathFor(locale, "talbinah"), copy.landingLink, locale)}</header>
      <nav class="seo-jump" aria-label="${copy.jump}">${sections.map((section) => `<a href="#${section}">${copy.sections[section].title}</a>`).join("")}<a href="#madinah">${copy.experience.title}</a></nav>
      ${sections.map((section, index) => `<section class="section gallery-section" id="${section}" aria-labelledby="${section}-title"><div class="section-heading"><h2 id="${section}-title">${copy.sections[section].title}</h2><p>${copy.sections[section].text}</p></div>${renderProductGrid(photosIn(section), locale, "caption", index === 0 ? 2 : 0)}</section>`).join("")}
      <section class="section" id="madinah" aria-labelledby="madinah-title"><div class="section-heading"><h2 id="madinah-title">${copy.experience.title}</h2><p>${copy.experience.text}</p></div><ul class="seo-grid seo-grid--portrait">${experiencePhotos.map((photo) => renderExperienceCard(photo, locale, prefix)).join("")}</ul></section>
      <section class="section seo-next" aria-labelledby="more-title"><h2 id="more-title">${copy.moreTitle}</h2><p>${copy.more}</p>${renderLink(pathFor(locale, "products"), copy.catalogLink, locale)}</section>
    </div></div>`;
};
