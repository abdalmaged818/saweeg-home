import { goCopy } from "../content/go-redesign.ts";
import { siteConfig } from "../config/site.ts";
import { siteVisibility, type SiteVisibility } from "../config/visibility.ts";
import { renderDestinationGates, type DestinationGate } from "../components/destination-gate.ts";
import { renderHaramStoreCard } from "../components/haram-store-card.ts";
import { createPathFor } from "./routes.ts";
import type { Locale, SiteCopy } from "../types/site.ts";

/** Primary homepage destinations, in display order, by stable id. */
export const homeDestinationOrder = ["about", "menu", "branches", "store"] as const;
/** Individual social/contact cards, in display order; URLs come only from siteConfig.links. */
export const homeSocialOrder = ["instagram", "snapchat", "tiktok", "x", "whatsapp"] as const;

export const homeDestinations = (locale: Locale, prefix = "/"): DestinationGate[] => {
  const ui = goCopy[locale];
  const pathFor = createPathFor(prefix);
  const targets = {
    about: { href: pathFor(locale, "about"), icon: "leaf", external: false, analyticsEvent: undefined },
    menu: { href: locale === "en" ? "/menu/en/" : siteConfig.links.menu, icon: "menu", external: false, analyticsEvent: "menu_click" },
    branches: { href: pathFor(locale, "branches"), icon: "pin", external: false, analyticsEvent: undefined },
    store: { href: siteConfig.links.store, icon: "bag", external: true, analyticsEvent: "store_click" }
  } as const;
  return homeDestinationOrder.map((id) => ({ id, ...targets[id], ...ui.destinations[id] }));
};

export const homeSocialDestinations = (locale: Locale): DestinationGate[] => {
  const ui = goCopy[locale];
  return homeSocialOrder.map((id) => ({
    id, href: siteConfig.links[id], icon: id, external: true, analyticsEvent: `${id}_click`, ...ui.social[id]
  }));
};

export const renderHomePage = (
  locale: Locale, _copy: SiteCopy, prefix: string, _about: string, _opportunities: string,
  visibility: SiteVisibility = siteVisibility
): string => {
  const ui = goCopy[locale];
  // Arabic-only announcements stay implemented; each renders only when its visibility flag is on,
  // and the container itself is omitted when both are off (no empty gap).
  const announcements = locale === "ar"
    ? [visibility.homeHaramAnnouncement ? renderHaramStoreCard() : "", visibility.homeSabtiyaAnnouncement ? '<template id="sabtiya-slot"></template>' : ""].join("")
    : "";
  return `<div class="go-home">
    <section class="welcome container" aria-labelledby="welcome-title"><h1 id="welcome-title">${ui.welcome}</h1><p>${ui.welcomeSub}</p></section>
    <nav class="container home-destinations" id="destinations" aria-label="${locale === "ar" ? "الوجهات الرئيسية" : "Main destinations"}">
      ${renderDestinationGates(homeDestinations(locale, prefix), locale, "primary")}
      <section class="destination-group" aria-labelledby="home-social-title"><h2 class="destination-group__title" id="home-social-title">${ui.socialHeading}</h2>
      ${renderDestinationGates(homeSocialDestinations(locale), locale, "social")}</section>
    </nav>
    ${announcements ? `<section class="home-announcements container" aria-label="إعلانات سويق">${announcements}</section>` : ""}
  </div>`;
};
