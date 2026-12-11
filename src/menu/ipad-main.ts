// Kiosk styles are isolated from the general website (SAW-09): only the canonical colour tokens,
// the shared nuts-addition line and the kiosk's own self-hosted fonts are imported. The general
// site's scroll-padding, section scroll-margin and page layout rules no longer reach the iPad.
import "../styles/tokens.css";
import "../styles/menu-addition.css";
import "./styles/ipad-fonts.css";
import "./styles/ipad.css";
import { categories } from "./data/categories.ts";
import { extras } from "./data/extras.ts";
import { products } from "./data/products.ts";
import { sharedItemText, sharedNameFor } from "./i18n/catalog.ts";
import { haramMenuItems } from "./haram/data.ts";
import { getHaramLocale, haramProductName } from "./haram/locales.ts";
import { createAdditionLine } from "./scripts/addition-line.ts";
import { applyProductImage, productImageSizes, resolveProductPhoto, type ResolvedProductPhoto } from "./scripts/product-image.ts";
import { bindSectionNavigation } from "./scripts/section-navigation.ts";
import { haramVatNotice, sharedVatNotice } from "./i18n/vat-notice.ts";
import { haramCategoryIds, haramLocales, type HaramLocale, type HaramMenuItem } from "./haram/types.ts";
import { assetUrl, siteConfig } from "./config/site.ts";
import type { BranchId, Language } from "./types/menu.ts";
import { ipadBranchArabicName, ipadBranchEnglishName, ipadMenuDocument, ipadScriptFor, ipadWelcome, ipadWelcomeDocument } from "./ipad-copy.ts";

const branch = document.body.dataset.ipadBranch as BranchId | undefined;
const pageKind = document.body.dataset.ipadPage;
const localeValue = document.body.dataset.ipadLocale;
const root = document.querySelector<HTMLElement>("#app");
if (!root || !branch || !["maqsed", "bustan", "haram"].includes(branch)) throw new Error("The iPad menu requires a fixed branch route.");
const selectorPath = "/menu/ipad/" + branch + "/";
const localePath = (locale: string): string => selectorPath + locale + "/";
const create = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};
const branchName = (language: Language): string => branch === "maqsed"
  ? (language === "ar" ? "فرع المقصد" : "Al Maqsed Branch")
  : (language === "ar" ? "فرع بستان المستظل" : "Bustan Al Mustazill Branch");
const branchArabicName = (): string => ipadBranchArabicName(branch);
const scriptFor = ipadScriptFor;
const setDocumentLanguage = (locale: string, direction: "rtl" | "ltr"): void => {
  document.documentElement.lang = locale;
  document.documentElement.dir = direction;
  document.documentElement.dataset.script = scriptFor(locale);
};
const addLogo = (parent: HTMLElement, className: string, alt: string): void => {
  const logo = create("img", className) as HTMLImageElement;
  logo.src = assetUrl(siteConfig.logoPath);
  logo.alt = alt;
  logo.width = 48;
  logo.height = 48;
  logo.decoding = "async";
  parent.append(logo);
};
const labelled = (tag: "span" | "p" | "h1", className: string, text: string, locale: string, direction: "rtl" | "ltr"): HTMLElement => {
  const element = create(tag, className, text);
  element.lang = locale;
  element.dir = direction;
  element.dataset.script = scriptFor(locale);
  return element;
};

/**
 * Kiosk header (2026-12 redesign): the Go Saweeg header's surface, height, logo scale and control style,
 * without any public navigation. The logo returns to this branch's language screen; nothing links to other
 * branches, the public site, the store or social channels.
 */
const createKioskHeader = (options: { identity: HTMLElement[]; logoLabel?: string; control?: HTMLAnchorElement }): HTMLElement => {
  const header = create("header", "sm-header");
  const inner = create("div", "sm-header__inner");
  const brand = create(options.logoLabel ? "a" : "div", "sm-header__brand");
  if (brand instanceof HTMLAnchorElement) {
    brand.href = selectorPath;
    brand.setAttribute("aria-label", options.logoLabel!);
  }
  addLogo(brand, "sm-logo", options.logoLabel ? "" : "سويق · Saweeg");
  const identity = create("p", "sm-header__branch");
  identity.append(...options.identity);
  brand.append(identity);
  inner.append(brand);
  if (options.control) inner.append(options.control);
  header.append(inner);
  return header;
};

const arrowIcon = (): SVGSVGElement => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M9 6l6 6-6 6");
  svg.append(path);
  return svg;
};

const renderWelcome = (): void => {
  setDocumentLanguage("ar", "rtl");
  document.title = ipadWelcomeDocument(branch).title;
  const copy = ipadWelcome;
  const page = create("div", "sm-welcome");
  const header = createKioskHeader({
    identity: [
      labelled("span", "sm-header__branch-primary", branchArabicName(), "ar", "rtl"),
      labelled("span", "sm-header__branch-secondary", ipadBranchEnglishName(branch), "en", "ltr")
    ]
  });
  const main = create("main", "sm-welcome__main");
  const title = labelled("h1", "sm-welcome__title", copy.greeting, "ar", "rtl");
  const instruction = labelled("p", "sm-welcome__instruction", copy.instruction, "ar", "rtl");
  const instructionEnglish = labelled("p", "sm-welcome__instruction-en", copy.instructionEnglish, "en", "ltr");
  const grid = create("nav", "sm-lang-grid " + (branch === "haram" ? "sm-lang-grid--many" : "sm-lang-grid--pair"));
  grid.setAttribute("aria-label", copy.navigationLabel);
  const list = create("ul", "sm-lang-list");
  const languages = branch === "haram" ? haramLocales.map((locale) => {
    const entry = getHaramLocale(locale);
    return { locale, label: entry.nativeLabel, direction: entry.direction };
  }) : [
    { locale: "ar", label: "العربية", direction: "rtl" as const },
    { locale: "en", label: "English", direction: "ltr" as const }
  ];
  for (const language of languages) {
    // The whole card is one link; the label carries the language so each script gets its own font.
    const item = create("li");
    const link = create("a", "sm-lang-card");
    link.href = localePath(language.locale);
    link.hreflang = language.locale;
    link.dataset.locale = language.locale;
    const arrow = create("span", "sm-lang-card__arrow");
    arrow.setAttribute("aria-hidden", "true");
    arrow.append(arrowIcon());
    link.append(labelled("span", "sm-lang-card__label", language.label, language.locale, language.direction), arrow);
    item.append(link);
    list.append(item);
  }
  grid.append(list);
  main.append(title, instruction, instructionEnglish, grid);
  page.append(header, main);
  root.replaceChildren(page);
};

interface IpadItem {
  id: string;
  catalogId: string;
  name: string;
  price: number;
  /** The central image decision (resolveProductPhoto); undefined = text-only card. */
  photo?: ResolvedProductPhoto;
  quantity?: string;
  note?: string;
}
interface IpadCategory { id: string; name: string; items: IpadItem[]; }
interface ItemFormat { locale: string; direction: "rtl" | "ltr"; priceLabel: (price: number) => string; imageAlt: (name: string) => string; }
const renderItem = (item: IpadItem, format: ItemFormat): HTMLElement => {
  const { priceLabel, imageAlt } = format;
  const card = create("article", item.photo ? "sm-card" : "sm-card sm-card--text");
  card.dataset.productId = item.id;
  card.dataset.catalogId = item.catalogId;
  card.dataset.presentation = item.photo ? "photo" : "text";
  const text = create("div", "sm-card__text");
  const name = create("h3", "sm-name", item.name);
  text.append(name);
  if (item.quantity) text.append(create("p", "sm-detail", item.quantity));
  if (item.note) text.append(create("p", "sm-detail", item.note));
  const price = create("p", "sm-price", priceLabel(item.price));
  const additionLine = createAdditionLine(item.id, format.locale, format.direction, priceLabel);
  if (!item.photo) {
    card.append(text, price);
    if (additionLine) card.append(additionLine);
    return card;
  }
  const media = create("div", "sm-card__media");
  const image = create("img") as HTMLImageElement;
  // Delivery attributes (srcset, sizes, priority) are applied after layout in prioritiseImages().
  image.dataset.pendingImage = item.photo.image.file;
  image.alt = imageAlt(item.name);
  // Intrinsic size of the approved file from the generated metadata (square or 4:3 alike).
  image.width = item.photo.source.width;
  image.height = item.photo.source.height;
  image.style.objectFit = "contain";
  image.style.objectPosition = item.photo.image.position;
  const body = create("div", "sm-card__body");
  body.append(text, price);
  if (additionLine) body.append(additionLine);
  image.addEventListener("error", () => {
    media.remove();
    body.remove();
    card.classList.add("sm-card--text");
    card.dataset.presentation = "text";
    card.dataset.imageState = "failed";
    card.parentElement?.classList.add("sm-grid__item--text");
    card.append(text, price);
    if (additionLine) card.append(additionLine);
  }, { once: true });
  media.append(image);
  card.append(media, body);
  return card;
};

/**
 * Images on the first screen load eagerly (the first one with high priority, it is the LCP candidate);
 * everything below loads lazily. Positions are measured once after layout, before any image request,
 * because each media box reserves its square space (aspect-ratio 1 / 1). Category clicks never call this again.
 */
// Priority is decided before the web fonts swap in; the swap can move content by a few dozen pixels,
// so photos within this margin below the fold also count as first screen.
export const firstScreenMargin = 160;
const prioritiseImages = (scope: HTMLElement): void => {
  // Measure every media box first, then apply attributes: applying one image must not change the layout
  // that the next decision reads.
  const pending = [...scope.querySelectorAll<HTMLImageElement>("img[data-pending-image]")].map((image) => {
    const box = (image.parentElement ?? image).getBoundingClientRect();
    return { image, visible: box.top < window.innerHeight + firstScreenMargin && box.bottom > 0 };
  });
  let first = true;
  for (const { image, visible } of pending) {
    applyProductImage(image, image.dataset.pendingImage!, {
      sizes: productImageSizes.ipad,
      loading: visible ? "eager" : "lazy",
      fetchPriority: visible && first ? "high" : visible ? "auto" : "low"
    });
    if (visible) first = false;
    delete image.dataset.pendingImage;
  }
};

/**
 * Resolves once every stylesheet linked by the page has applied. Without the kiosk stylesheet the photo boxes
 * have no square size yet, so positions measured earlier would be wrong (seen in WebKit, where a module
 * script may run before a pending stylesheet has applied).
 */
const whenStylesheetsApplied = (): Promise<void> => Promise.all(
  [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')]
    .filter((link) => !link.sheet)
    .map((link) => new Promise<void>((resolve) => {
      link.addEventListener("load", () => resolve(), { once: true });
      link.addEventListener("error", () => resolve(), { once: true });
    }))
).then(() => undefined);

const renderMenu = (locale: string): void => {
  const harbor = branch === "haram";
  if (harbor && !(haramLocales as readonly string[]).includes(locale)) { location.replace(selectorPath); return; }
  if (!harbor && locale !== "ar" && locale !== "en") { location.replace(selectorPath); return; }
  const sharedLocale = locale as Language;
  const harborCopy = harbor ? getHaramLocale(locale as HaramLocale) : undefined;
  const direction = harborCopy?.direction ?? (sharedLocale === "ar" ? "rtl" : "ltr");
  const name = harborCopy?.branchName ?? branchName(sharedLocale);
  const menuCategories: IpadCategory[] = harbor
    ? haramCategoryIds.map((id) => ({
      id,
      name: harborCopy!.categories[id],
      items: haramMenuItems.filter((item) => item.category === id).map((item: HaramMenuItem) => ({
        id: item.id, catalogId: item.catalogId, name: haramProductName(harborCopy!, item.id), price: item.price, photo: resolveProductPhoto(item.catalogId)
      }))
    }))
    : [
      ...categories.filter((category) => category.id !== "drinks").map((category) => ({
        id: category.id,
        name: sharedNameFor(category.id, sharedLocale),
        items: products.filter((product) => product.category === category.id && product.branches.includes(branch)).map((product) => {
          const text = sharedItemText(product.id, sharedLocale);
          return {
            id: product.id,
            catalogId: product.catalogId,
            name: sharedNameFor(product.id, sharedLocale),
            price: product.price,
            photo: resolveProductPhoto(product.catalogId),
            quantity: text.showQuantity ? text.quantity ?? undefined : undefined,
            note: text.note ?? undefined
          };
        })
      })),
      {
        id: "drinks",
        name: sharedNameFor("drinks", sharedLocale),
        items: extras.filter((item) => item.branches.includes(branch)).map((item) => ({
          id: item.id,
          catalogId: item.catalogId,
          name: sharedNameFor(item.id, sharedLocale),
          price: item.price,
          photo: resolveProductPhoto(item.catalogId),
          quantity: sharedItemText(item.id, sharedLocale).quantity ?? undefined
        }))
      }
    ].filter((category) => category.items.length > 0);

  setDocumentLanguage(locale, direction);
  const title = harborCopy?.menuTitle ?? (sharedLocale === "ar" ? "قائمة سويق" : "Saweeg Menu");
  document.title = ipadMenuDocument(branch, locale).title;
  const priceLabel = harborCopy?.priceLabel ?? ((price: number) => sharedLocale === "ar" ? price + " ر.س" : "SAR " + price);
  const imageAlt = harborCopy?.imageAlt ?? ((itemName: string) => sharedLocale === "ar" ? "صورة " + itemName : itemName + " product photo");
  const vat = harbor ? haramVatNotice(locale as HaramLocale) : sharedVatNotice[sharedLocale];
  const format: ItemFormat = { locale, direction, priceLabel, imageAlt };
  const page = create("div", "sm-menu");
  const top = create("div", "sm-top");
  // Arabic and English pages (all branches) show the control in English by design; the other Al-Haram
  // languages keep their localized label. It always returns to this branch's language screen.
  const englishControl = locale === "ar" || locale === "en";
  const changeLanguage = create("a", "sm-lang-control");
  changeLanguage.href = selectorPath;
  changeLanguage.append(englishControl
    ? labelled("span", "sm-lang-control__label", "Change language", "en", "ltr")
    : labelled("span", "sm-lang-control__label", harborCopy!.changeLanguage, locale, direction));
  const header = createKioskHeader({
    identity: [labelled("span", "sm-header__branch-primary", name, locale, direction)],
    logoLabel: locale === "ar" ? "سويق — اختيار اللغة" : locale === "en" ? "Saweeg — Choose language" : harborCopy!.logoAlt + " — " + harborCopy!.changeLanguage,
    control: changeLanguage
  });
  const categoryBar = create("div", "sm-cats");
  const categoryNav = create("nav", "sm-cats__inner");
  categoryBar.append(categoryNav);
  categoryNav.setAttribute("aria-label", harborCopy?.menuTitle ?? (sharedLocale === "ar" ? "أقسام القائمة" : "Menu categories"));
  const content = create("main", "sm-content");
  content.append(create("h1", "sm-visually-hidden", title + " — " + name));
  const buttons: HTMLButtonElement[] = [];
  const sections: HTMLElement[] = [];
  for (const category of menuCategories) {
    const id = "sm-category-" + category.id;
    const button = create("button", "sm-chip", category.name) as HTMLButtonElement;
    button.type = "button";
    button.dataset.target = id;
    categoryNav.append(button);
    buttons.push(button);
    const section = create("section", "sm-section");
    section.id = id;
    section.setAttribute("aria-labelledby", id + "-title");
    const heading = create("h2", "sm-section__title", category.name);
    heading.id = id + "-title";
    const grid = create("ul", "sm-grid");
    for (const item of category.items) {
      // Approved catalog order is kept; text-only cards size to their content (SAW-05).
      const row = create("li", item.photo ? "sm-grid__item" : "sm-grid__item sm-grid__item--text");
      row.append(renderItem(item, format));
      grid.append(row);
    }
    section.append(heading, grid);
    content.append(section);
    sections.push(section);
  }
  content.append(create("p", "sm-footnote", vat));
  top.append(header, categoryBar);
  page.append(top, content);
  root.replaceChildren(page);
  window.scrollTo(0, 0);
  void whenStylesheetsApplied().then(() => prioritiseImages(content));

  const navigation = bindSectionNavigation({
    bar: categoryNav,
    controls: buttons,
    sections,
    stickyBottom: () => Math.max(0, top.getBoundingClientRect().bottom)
  });
  let timeout = 0;
  const reset = (): void => location.replace(selectorPath);
  const resetInactivity = (): void => {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(reset, 180000);
  };
  const onScroll = (): void => resetInactivity();
  const interactionEvents = ["pointerdown", "touchstart", "keydown"] as const;
  for (const event of interactionEvents) window.addEventListener(event, resetInactivity, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  const cleanup = (): void => {
    window.clearTimeout(timeout);
    navigation.destroy();
    for (const event of interactionEvents) window.removeEventListener(event, resetInactivity);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pagehide", cleanup);
  };
  window.addEventListener("pagehide", cleanup, { once: true });
  resetInactivity();
};

if (pageKind === "welcome" || !localeValue) renderWelcome();
else renderMenu(localeValue);
