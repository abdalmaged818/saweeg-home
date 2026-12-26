// Kiosk styles are isolated from the general website (SAW-09): only the canonical colour tokens,
// the shared nuts-addition line, the kiosk's own self-hosted fonts and (through ipad.css) the shared
// product card/dialog styles are imported. The general
// site's scroll-padding, section scroll-margin and page layout rules no longer reach the iPad.
import { decorateWinterCard } from "./data/winter-products.ts";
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
import { createProductCue, createProductDetail, createProductOpenButton, productOpenLabel, type ProductDetailController } from "./scripts/product-detail.ts";
import { comparisonSpeech, createStoreReference, labelBranchPrice, priceComparisonFor } from "./scripts/price-comparison.ts";
import { brandStory, productDialogLabels, storeDomain, storeQr } from "./content/brand-story.ts";
import type { ContentLocale } from "./content/product-copy.ts";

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
 * Kiosk menu header (menu redesign 2026-12): the logo centred, the branch name discreetly at the start and a
 * compact language control at the end; the category bar sits directly below. The logo returns to this branch's
 * language screen; nothing links to other branches, the public site, the store or social channels.
 */
const createKioskHeader = (options: { identity: HTMLElement[]; logoLabel: string; control: HTMLAnchorElement }): HTMLElement => {
  const header = create("header", "sm-header");
  const inner = create("div", "sm-header__inner");
  const identity = create("p", "sm-header__branch");
  identity.append(...options.identity);
  const brand = create("a", "sm-header__brand");
  brand.href = selectorPath;
  brand.setAttribute("aria-label", options.logoLabel);
  addLogo(brand, "sm-logo", "");
  const end = create("div", "sm-header__end");
  end.append(options.control);
  inner.append(identity, brand, end);
  header.append(inner);
  return header;
};

const globeIcon = (): SVGSVGElement => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M12 3a9 9 0 100 18 9 9 0 000-18zM3.5 9h17M3.5 15h17M12 3c2.5 2.6 3.6 5.6 3.6 9s-1.1 6.4-3.6 9c-2.5-2.6-3.6-5.6-3.6-9s1.1-6.4 3.6-9z");
  svg.append(path);
  return svg;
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

/**
 * Welcome (menu redesign 2026-12): no header. One large logo, the greeting, the instruction in Arabic and
 * English, large language cards (ten native labels at Al-Haram) and the branch name, quietly, at the end.
 */
const renderWelcome = (): void => {
  setDocumentLanguage("ar", "rtl");
  document.title = ipadWelcomeDocument(branch).title;
  const copy = ipadWelcome;
  const page = create("div", "sm-welcome");
  const main = create("main", "sm-welcome__main");
  const logo = create("img", "sm-welcome__logo") as HTMLImageElement;
  logo.src = assetUrl(siteConfig.logoPath);
  logo.alt = "سويق · Saweeg";
  logo.width = 160;
  logo.height = 160;
  logo.decoding = "async";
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
  const branchLine = create("p", "sm-welcome__branch");
  branchLine.append(
    labelled("span", "sm-welcome__branch-primary", branchArabicName(), "ar", "rtl"),
    labelled("span", "sm-welcome__branch-secondary", ipadBranchEnglishName(branch), "en", "ltr")
  );
  main.append(logo, title, instruction, instructionEnglish, grid, branchLine);
  page.append(main);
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
interface ItemFormat { locale: ContentLocale; direction: "rtl" | "ltr"; priceLabel: (price: number) => string; imageAlt: (name: string) => string; detail: () => ProductDetailController | undefined; }

/** One stretched control per card opens the shared product dialog (scripts/product-detail.ts). */
const attachOpener = (card: HTMLElement, item: IpadItem, format: ItemFormat): void => {
  const addition = card.querySelector(".menu-addition")?.textContent?.replace(/\s+/g, " ").trim();
  const comparison = priceComparisonFor(item.catalogId, item.price, format.locale, format.priceLabel);
  const priceSpeech = comparison ? comparisonSpeech(comparison, format.direction === "rtl" ? "، " : ", ") : format.priceLabel(item.price);
  const button = createProductOpenButton(
    productOpenLabel(format.direction, [item.name, priceSpeech, addition]),
    productDialogLabels[format.locale].details
  );
  button.addEventListener("click", () => format.detail()?.open({
    catalogId: item.catalogId,
    productId: item.id,
    name: item.name,
    price: item.price,
    priceLabel: format.priceLabel,
    locale: format.locale,
    direction: format.direction,
    branch
  }, button));
  card.classList.add("pe-card");
  decorateWinterCard(card, item.catalogId, format.locale, item.price, format.priceLabel);
  card.append(button);
};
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
  const comparison = priceComparisonFor(item.catalogId, item.price, format.locale, priceLabel);
  if (comparison) {
    labelBranchPrice(price, comparison);
    text.append(createStoreReference(comparison, "sm-store-price"));
  }
  const additionLine = createAdditionLine(item.id, format.locale, format.direction, priceLabel);
  additionLine?.classList.add("pe-addition");
  if (!item.photo) {
    card.append(text, price);
    if (additionLine) card.append(additionLine);
    attachOpener(card, item, format);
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
  body.append(text);
  // Price notch on the photograph (shared styling in src/styles/product-experience.css).
  price.classList.add("pe-price");
  image.addEventListener("error", () => {
    media.remove();
    body.remove();
    price.classList.remove("pe-price");
    card.classList.add("sm-card--text");
    card.dataset.presentation = "text";
    card.dataset.imageState = "failed";
    card.parentElement?.classList.add("sm-grid__item--text");
    card.prepend(text, price);
  }, { once: true });
  media.append(image, createProductCue(), price);
  card.append(media, body);
  if (additionLine) card.append(additionLine);
  attachOpener(card, item, format);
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

/** QR code as inline SVG (no network, no library); decorative for pointer users, labelled for screen readers. */
const createQr = (label: string): HTMLElement => {
  const ns = "http://www.w3.org/2000/svg";
  const holder = create("div", "sm-qr__code");
  holder.setAttribute("role", "img");
  holder.setAttribute("aria-label", label);
  const svg = document.createElementNS(ns, "svg");
  const pad = 4;
  svg.setAttribute("viewBox", `${-pad} ${-pad} ${storeQr.size + pad * 2} ${storeQr.size + pad * 2}`);
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("shape-rendering", "crispEdges");
  const background = document.createElementNS(ns, "rect");
  background.setAttribute("x", String(-pad));
  background.setAttribute("y", String(-pad));
  background.setAttribute("width", String(storeQr.size + pad * 2));
  background.setAttribute("height", String(storeQr.size + pad * 2));
  background.setAttribute("fill", "#ffffff");
  const modules = document.createElementNS(ns, "path");
  modules.setAttribute("d", storeQr.path);
  modules.setAttribute("fill", "#000000");
  svg.append(background, modules);
  holder.append(svg);
  return holder;
};

/**
 * Brand story dialog ("مين سويق؟"): story, the three branches (information only), the online store as a QR
 * code with its domain in plain text. Nothing in it is a link; the kiosk never leaves its own pages.
 */
const createStoryDialog = (locale: ContentLocale, direction: "rtl" | "ltr", detail: ProductDetailController): HTMLDialogElement => {
  const story = brandStory[locale];
  const labels = productDialogLabels[locale];
  const dialog = create("dialog", "pe-dialog pe-dialog--kiosk pe-dialog--story sm-story");
  dialog.lang = locale;
  dialog.dir = direction;
  dialog.dataset.script = scriptFor(locale);
  dialog.dataset.productDialog = "story";
  dialog.setAttribute("aria-labelledby", "sm-story-title");
  const sheet = create("div", "pe-dialog__sheet");
  const close = create("button", "pe-dialog__close");
  close.type = "button";
  close.setAttribute("aria-label", labels.close);
  close.title = labels.close;
  const ns = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(ns, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "M6 6l12 12M18 6L6 18");
  icon.append(path);
  close.append(icon);
  close.addEventListener("click", () => detail.close());
  const scroller = create("div", "pe-dialog__scroll");
  const body = create("div", "pe-dialog__body sm-story__body");
  const logo = create("img", "sm-story__logo") as HTMLImageElement;
  logo.src = assetUrl(siteConfig.logoPath);
  logo.alt = "";
  logo.width = 72;
  logo.height = 72;
  const title = create("h2", "sm-story__title", story.title);
  title.id = "sm-story-title";
  body.append(logo, title, create("p", "sm-story__subtitle", story.subtitle), create("p", "sm-story__text", story.intro));
  const branches = create("section", "sm-story__section");
  branches.append(create("h3", "sm-story__heading", story.branchesTitle), create("p", "sm-story__text", story.branchesLead));
  const list = create("ul", "sm-story__branches");
  for (const entry of story.branches) {
    const item = create("li", "sm-story__branch");
    item.append(create("strong", undefined, entry.name), create("span", undefined, entry.text));
    list.append(item);
  }
  branches.append(list);
  const home = create("section", "sm-story__section");
  home.append(create("h3", "sm-story__heading", story.homeTitle), create("p", "sm-story__text", story.home));
  const qr = create("div", "sm-qr");
  const qrCopy = create("div", "sm-qr__copy");
  const domain = create("p", "sm-qr__domain", storeDomain);
  domain.dir = "ltr";
  domain.lang = "en";
  qrCopy.append(create("p", "sm-qr__instruction", story.qrInstruction), domain);
  qr.append(createQr(story.qrLabel), qrCopy);
  home.append(qr);
  body.append(branches, home);
  scroller.append(body);
  sheet.append(close, scroller);
  dialog.append(sheet);
  return dialog;
};

/** Closing card at the end of every iPad menu; opens the story dialog. */
const createClosingCard = (locale: ContentLocale, direction: "rtl" | "ltr", detail: ProductDetailController): HTMLElement => {
  const story = brandStory[locale];
  const section = create("section", "sm-closing");
  section.setAttribute("aria-labelledby", "sm-closing-title");
  const button = create("button", "sm-closing__card") as HTMLButtonElement;
  button.type = "button";
  button.setAttribute("aria-haspopup", "dialog");
  const copy = create("span", "sm-closing__copy");
  const title = create("span", "sm-closing__title", story.closingTitle);
  title.id = "sm-closing-title";
  copy.append(title, create("span", "sm-closing__text", story.closingText));
  const arrow = create("span", "sm-closing__arrow");
  arrow.setAttribute("aria-hidden", "true");
  arrow.append(arrowIcon());
  button.append(copy, arrow);
  button.addEventListener("click", () => detail.show(createStoryDialog(locale, direction, detail), button));
  section.append(button);
  return section;
};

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
  let navigation: ReturnType<typeof bindSectionNavigation> | undefined;
  // One modal controller for the product dialog and the story: Back, Escape, scroll lock, focus return.
  const detail = createProductDetail({
    variant: "kiosk",
    imageSizes: productImageSizes.ipadDetail,
    onClose: () => navigation?.refresh()
  });
  const contentLocale = locale as ContentLocale;
  const format: ItemFormat = { locale: contentLocale, direction, priceLabel, imageAlt, detail: () => detail };
  const page = create("div", "sm-menu");
  const top = create("div", "sm-top");
  // Arabic and English pages (all branches) show the control in English by design; the other Al-Haram
  // languages keep their localized label. It always returns to this branch's language screen.
  const englishControl = locale === "ar" || locale === "en";
  const changeLanguage = create("a", "sm-lang-control");
  changeLanguage.href = selectorPath;
  const globe = create("span", "sm-lang-control__icon");
  globe.setAttribute("aria-hidden", "true");
  globe.append(globeIcon());
  changeLanguage.append(globe, englishControl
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
  content.append(createClosingCard(contentLocale, direction, detail), create("p", "sm-footnote", vat));
  top.append(header, categoryBar);
  page.append(top, content);
  root.replaceChildren(page);
  window.scrollTo(0, 0);
  void whenStylesheetsApplied().then(() => prioritiseImages(content));

  navigation = bindSectionNavigation({
    bar: categoryNav,
    controls: buttons,
    sections,
    stickyBottom: () => Math.max(0, top.getBoundingClientRect().bottom)
  });
  let timeout = 0;
  // After 180 s without interaction: close any open dialog (removing its history entry first), then
  // return to this branch's language screen.
  const reset = (): void => { void detail.settle().then(() => location.replace(selectorPath)); };
  const resetInactivity = (): void => {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(reset, 180000);
  };
  const onScroll = (): void => resetInactivity();
  const interactionEvents = ["pointerdown", "touchstart", "keydown"] as const;
  for (const event of interactionEvents) window.addEventListener(event, resetInactivity, { passive: true });
  // Capture also catches scrolling inside a dialog (the story or a long description).
  document.addEventListener("scroll", onScroll, { passive: true, capture: true });
  const cleanup = (): void => {
    window.clearTimeout(timeout);
    navigation?.destroy();
    for (const event of interactionEvents) window.removeEventListener(event, resetInactivity);
    document.removeEventListener("scroll", onScroll, { capture: true });
    window.removeEventListener("pagehide", cleanup);
  };
  window.addEventListener("pagehide", cleanup, { once: true });
  resetInactivity();
};

if (pageKind === "welcome" || !localeValue) renderWelcome();
else renderMenu(localeValue);
