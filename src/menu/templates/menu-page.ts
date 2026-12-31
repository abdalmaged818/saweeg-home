import { renderReturnNavigation } from "../../components/return-navigation.ts";
import { decorateWinterCard, isWinterProduct } from "../data/winter-products.ts";
import { goCopy } from "../../content/go-redesign.ts";
import { getCopy } from "../../i18n/index.ts";
import { renderHeader } from "../../components/header.ts";
import { renderFooter } from "../../components/footer.ts";
import { renderDestinationGates, type DestinationGate } from "../../components/destination-gate.ts";
import { createPathFor } from "../../pages/routes.ts";
import { sharedNameFor, sharedItemText } from "../i18n/catalog.ts";
import { assetUrl, menuBasePath, siteConfig } from "../config/site";
import { categories } from "../data/categories";
import { applyProductImage, productImageSizes, resolveProductPhoto, type ResolvedProductPhoto } from "../scripts/product-image.ts";
import { extras } from "../data/extras";
import { products as defaultProducts } from "../data/products";
import { getMessages } from "../i18n";
import { createAdditionLine } from "../scripts/addition-line.ts";
import { createProductCue, createProductOpenButton, productOpenLabel, type ProductDetailController } from "../scripts/product-detail.ts";
import { comparisonSpeech, createStoreReference, labelBranchPrice, priceComparisonFor } from "../scripts/price-comparison.ts";
import { productDialogLabels } from "../content/brand-story.ts";
import { sharedVatNotice } from "../i18n/vat-notice.ts";
import type {
  AppState,
  Branch,
  Extra,
  Language,
  Product
} from "../types/menu";

export interface MenuPageOptions {
  products?: Product[];
  extras?: Extra[];
  showBranchSection?: boolean;
  showBranchLocations?: boolean;
  hero?: {
    eyebrow: string;
    title: string;
    body: string;
    ctaLabel?: string;
  };
}

export interface MenuPageRefs {
  root: HTMLElement;
  categoryNavigation: HTMLElement;
  menuSections: HTMLElement;
  extrasList: HTMLElement;
}

/** The public menu entry (/menu/, /menu/en/) without a valid branch shows the branch selector. */
export interface MenuSelectorOptions {
  language: Language;
  /** A branch value was supplied but is not a public branch: say so instead of guessing one. */
  invalidBranch: boolean;
  /** Query string without "branch" (e.g. tracking parameters), kept on the branch links. */
  query: string;
}

const createElement = <K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
};

const localName = (item: { id: string }, language: Language): string => sharedNameFor(item.id, language);
const localQuantity = (item: { id: string }, language: Language): string | undefined => sharedItemText(item.id, language).quantity ?? undefined;
const localNote = (item: { id: string }, language: Language): string | undefined => sharedItemText(item.id, language).note ?? undefined;
const hasSeparateQuantity = (item: { id: string }, language: Language): boolean => sharedItemText(item.id, language).showQuantity;

const appendProductDetails = (
  container: HTMLElement,
  product: { id: string },
  language: Language,
  classPrefix: "product-card" | "compact-product-card"
): void => {
  const quantity = localQuantity(product, language);
  const note = localNote(product, language);
  if (quantity && hasSeparateQuantity(product, language)) {
    container.append(createElement("p", `${classPrefix}__quantity`, quantity));
  }
  if (note) {
    container.append(createElement("p", `${classPrefix}__note`, note));
  }
};

const appHref = (
  language: Language,
  branch: AppState["branch"]
): string => {
  if (branch === "haram") {
    return `${menuBasePath}haram/${language === "en" ? "en/" : ""}`;
  }
  const languagePath = language === "en" ? "en/" : "";
  const query = new URLSearchParams(
    typeof window === "undefined" ? undefined : window.location.search
  );
  query.set("branch", branch);
  const hash = typeof window === "undefined" ? "" : window.location.hash;
  return `${menuBasePath}${languagePath}?${query.toString()}${hash}`;
};

const brandHref = (language: Language, _branch: AppState["branch"]): string => language === "en" ? "/en/" : "/";

/** The branch selector for a language, keeping non-branch parameters such as tracking codes. */
export const selectorHref = (language: Language, query = ""): string => {
  const params = new URLSearchParams(query);
  params.delete("branch");
  const rest = params.toString();
  return `${menuBasePath}${language === "en" ? "en/" : ""}${rest ? `?${rest}` : ""}`;
};

/**
 * Canonical site header (src/components/header.ts), used as rendered: same greeting strip, brand,
 * container, language control and mobile navigation as the rest of Go Saweeg (bound by
 * bindSharedHeader). Only the menu entry is marked current and the language link keeps the
 * selected branch or the selector state.
 */
const createHeader = (language: Language, localeSwitchPath: string): HTMLElement => {
  const copy = getCopy(language);
  const holder = createElement("div");
  holder.innerHTML = renderHeader({
    locale: language, page: "home", activeId: "menu", copy, prefix: "/",
    pathFor: createPathFor("/"), localeSwitchPath
  });
  const header = holder.firstElementChild as HTMLElement;
  header.querySelector<HTMLAnchorElement>(".language-link")!.dataset.languageLink = "";
  return header;
};

const createExternalMenuLink = (
  label: string,
  href: string
): HTMLAnchorElement => {
  const link = createElement("a", "mobile-menu__link", label);
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
};

const createHero = (
  state: AppState,
  hero?: MenuPageOptions["hero"]
): HTMLElement => {
  const messages = getMessages(state.language);
  const section = createElement("section", "hero");
  const inner = createElement("div", "hero__inner container");
  const content = createElement("div", "hero__content");
  content.append(
    createElement("p", "eyebrow", hero?.eyebrow ?? messages.heroTitle),
    createElement("h1", "hero__title", hero?.title ?? localName({ id: state.branch }, state.language))
  );
  // A selected branch never repeats the three-card selector; one small link returns to it.
  const change = createElement("a", "branch-change-link", goCopy[state.language].menuSelector.changeBranch);
  change.href = selectorHref(state.language, typeof window === "undefined" ? "" : window.location.search);
  change.dataset.changeBranch = "";
  content.append(change);
  inner.append(content);
  section.append(inner);
  return section;
};

/** Branch-selection page body (SAW journey: choose a branch, then browse its menu). */
export const createBranchSelector = (options: MenuSelectorOptions): HTMLElement => {
  const ui = goCopy[options.language].menuSelector;
  const section = createElement("section", "branch-selector-page container");
  section.setAttribute("aria-labelledby", "branch-selector-title");
  const heading = createElement("div", "branch-selector-page__heading");
  heading.append(createElement("h1", undefined, ui.title), createElement("p", undefined, ui.text));
  if (options.invalidBranch) {
    const notice = createElement("p", "branch-selector-page__notice", ui.invalid);
    notice.setAttribute("role", "status");
    heading.append(notice);
  }
  heading.querySelector("h1")!.id = "branch-selector-title";
  const prefix = options.language === "en" ? "en/" : "";
  const params = new URLSearchParams(options.query);
  params.delete("branch");
  const withBranch = (branch: "maqsed" | "bustan"): string => {
    const query = new URLSearchParams(params);
    query.set("branch", branch);
    return `${menuBasePath}${prefix}?${query.toString()}`;
  };
  const gates: DestinationGate[] = [
    { id: "maqsed", href: withBranch("maqsed"), icon: "menu", ...ui.branches.maqsed },
    { id: "bustan", href: withBranch("bustan"), icon: "menu", ...ui.branches.bustan },
    // The Al-Haram card opens its language selector; /menu/en/?branch=haram stays a direct English alias.
    { id: "haram", href: `${menuBasePath}haram/`, icon: "pin", ...ui.branches.haram }
  ];
  const list = createElement("nav", "branch-selector-page__cards");
  list.setAttribute("aria-label", ui.label);
  list.innerHTML = renderDestinationGates(gates, options.language, "branches");
  section.append(heading, list);
  return section;
};

const createBackNavigation = (state: AppState): HTMLElement => {
  const holder = createElement("div");
  holder.innerHTML = renderReturnNavigation(state.language, state.language === "en" ? "/en/" : "/");
  return holder.firstElementChild as HTMLElement;
};

const createSectionHeading = (title: string, id: string): HTMLElement => {
  const heading = createElement("div", "menu-category__heading");
  const label = createElement("h2", "menu-category__title", title);
  label.id = id;
  heading.append(label);
  return heading;
};

const createMenuSection = (state: AppState): HTMLElement => {
  const messages = getMessages(state.language);
  const section = createElement("section", "menu-section");
  section.id = "menu-products";
  section.setAttribute("aria-label", messages.menuSectionTitle);
  const inner = createElement("div", "container menu-sections");
  inner.dataset.menuSections = "";
  section.append(inner);
  return section;
};

const createExtrasSection = (state: AppState): HTMLElement => {
  const messages = getMessages(state.language);
  const section = createElement("section", "menu-category menu-category--extras");
  section.id = "extras";
  section.dataset.menuSection = "extras";
  section.setAttribute("aria-labelledby", "extras-title");
  const inner = createElement("div", "container");
  // Holds one or more runs: .extras-card (text rows) and, once an extra has a photograph, a photo grid.
  const list = createElement("div", "extras-runs");
  list.dataset.extrasList = "";
  // Shown once per menu page, after the last section, without changing any price (SAW-12).
  const vat = createElement("p", "menu-vat-notice", sharedVatNotice[state.language]);
  inner.append(createSectionHeading(messages.extrasTitle, "extras-title"), list, vat);
  section.append(inner);
  return section;
};

const createStoreSection = (state: AppState): HTMLElement => {
  const messages = getMessages(state.language);
  const section = createElement("section", "store-section section");
  const inner = createElement("div", "store-card container");
  const copy = createElement("div", "store-card__copy");
  copy.append(
    // Dark brand text on the light store card (previously the light-on-dark variant).
    createElement("p", "eyebrow store-card__eyebrow", messages.storeEyebrow),
    createElement("h2", "store-card__title", messages.storeTitle),
    createElement("p", "store-card__body", messages.storeBody)
  );
  const button = createElement(
    "a",
    "button button--light",
    messages.storeButton
  );
  button.href = siteConfig.links.onlineStore;
  button.target = "_blank";
  button.rel = "noopener noreferrer";
  inner.append(copy, button);
  section.append(inner);
  return section;
};

const createContactSection = (state: AppState): HTMLElement => {
  const messages = getMessages(state.language);
  const section = createElement("section", "contact-section section");
  const card = createElement("div", "contact-card container");
  const copy = createElement("div", "contact-card__copy");
  copy.append(
    createElement("h2", "section-title", messages.contactTitle),
    createElement("p", "section-copy", messages.contactBody)
  );
  const actions = createElement("div", "contact-card__actions");
  const links = [
    {
      label: messages.contactWhatsappButton,
      href: siteConfig.links.whatsapp,
      className: "button button--primary"
    },
    {
      label: messages.contactLinktreeButton,
      href: siteConfig.links.linktree,
      className: "button button--text"
    }
  ];
  links.forEach(({ label, href, className }) => {
    const link = createElement("a", className, label);
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    actions.append(link);
  });
  card.append(copy, actions);
  section.append(card);
  return section;
};

const createFooter = (language: Language, localeSwitchPath: string): HTMLElement => {
  const messages = getMessages(language);
  const holder = createElement("div");
  holder.innerHTML = renderFooter({
    locale: language, page: "home", copy: getCopy(language), prefix: "/",
    pathFor: createPathFor("/"), localeSwitchPath
  });
  const footer = holder.firstElementChild as HTMLElement;
  footer.querySelector<HTMLImageElement>(".footer-brand img")!.alt = messages.logoAlt;
  const language_ = footer.querySelector<HTMLAnchorElement>(".footer-language");
  if (language_) language_.dataset.languageLink = "";
  footer.querySelector(".footer-bottom span")!.textContent =
    `© ${new Date().getFullYear()} ${siteConfig.copyrightName[language]}. ${messages.copyright}`;
  return footer;
};

/** Opens the shared product dialog; set by app.ts once the page is rendered. */
let detailController: ProductDetailController | undefined;
export const setProductDetailController = (controller: ProductDetailController): void => { detailController = controller; };

/**
 * Makes a whole card (photo or text) open the product dialog through one stretched button; the visible
 * card content is unchanged and stays readable as before.
 */
const attachOpener = (card: HTMLElement, entry: CardEntry, language: Language, branch: AppState["branch"]): void => {
  const messages = getMessages(language);
  const name = localName(entry.item, language);
  const direction = language === "ar" ? "rtl" : "ltr";
  const addition = card.querySelector(".menu-addition")?.textContent?.replace(/\s+/g, " ").trim();
  const comparison = priceComparisonFor(entry.item.catalogId, entry.item.price, language, messages.priceLabel);
  const priceSpeech = comparison ? comparisonSpeech(comparison, direction === "rtl" ? "، " : ", ") : messages.priceLabel(entry.item.price);
  const button = createProductOpenButton(
    productOpenLabel(direction, [name, priceSpeech, addition]),
    productDialogLabels[language].details
  );
  button.addEventListener("click", () => detailController?.open({
    catalogId: entry.item.catalogId,
    productId: entry.item.id,
    name,
    price: entry.item.price,
    priceLabel: messages.priceLabel,
    locale: language,
    direction,
    branch
  }, button));
  card.classList.add("pe-card");
  decorateWinterCard(card, entry.item.catalogId, language, entry.item.price, messages.priceLabel);
  card.append(button);
};

/** A card's entry: a product (data-product-id) or a drink/extra (data-extra-id). */
type CardEntry = { kind: "product"; item: Product } | { kind: "extra"; item: Extra };

const identify = (element: HTMLElement, entry: CardEntry): void => {
  if (entry.kind === "product") element.dataset.productId = entry.item.id;
  else element.dataset.extraId = entry.item.id;
  element.dataset.catalogId = entry.item.catalogId;
};

/**
 * Photograph card. Used for every product or drink/extra whose central image entry
 * (catalog-images.ts, resolved by resolveProductPhoto) is an approved photograph. If the file fails to
 * load, the card drops its media area and becomes a text-only card in place; the grid cell stops
 * stretching (see .product-card--without-image in layout.css).
 */
const createPhotoCard = (entry: CardEntry, photo: ResolvedProductPhoto, language: Language, branch: AppState["branch"]): HTMLElement => {
  const messages = getMessages(language);
  const article = createElement("article", "product-card");
  identify(article, entry);
  article.dataset.presentation = "photo";
  const name = localName(entry.item, language);
  const media = createElement("div", "product-card__media");
  const decorative = createElement("span", "product-card__fallback");
  decorative.setAttribute("aria-hidden", "true");
  const image = createElement("img", "product-card__image");
  image.alt = messages.productImageAlt(name);
  applyProductImage(image, photo.image.file, { sizes: productImageSizes.publicMenu });
  // image-fallback.ts reveals the photo once loaded (opacity transition).
  image.dataset.fallbackKind = "product";
  image.style.objectFit = photo.image.fit;
  image.style.objectPosition = photo.image.position;
  image.style.transformOrigin = photo.image.position;
  image.style.setProperty("--image-scale", String(1));
  const price = createElement("p", "product-card__price pe-price", messages.priceLabel(entry.item.price));
  const comparison = priceComparisonFor(entry.item.catalogId, entry.item.price, language, messages.priceLabel);
  if (comparison) labelBranchPrice(price, comparison);
  image.addEventListener("error", () => {
    media.remove();
    article.classList.add("product-card--without-image");
    article.dataset.presentation = "text";
    article.dataset.imageState = "failed";
    // The price leaves the photograph with it and stays in the text card.
    price.classList.remove("pe-price");
    copy.after(price);
  }, { once: true });
  // Price notch: the price sits in a cut-out at the bottom inline-end corner of the square photograph.
  media.append(decorative, image, createProductCue(), price);
  article.append(media);

  const content = createElement("div", "product-card__content");
  const copy = createElement("div", "product-card__copy");
  copy.append(createElement("h3", "product-card__name", name));
  appendProductDetails(copy, entry.item, language, "product-card");
  const storeReference = comparison ? createStoreReference(comparison, "product-card__store-price") : undefined;
  if (storeReference) copy.append(storeReference);
  content.append(copy);
  article.append(content);
  const additionLine = createAdditionLine(entry.item.id, language, language === "ar" ? "rtl" : "ltr", messages.priceLabel);
  if (additionLine) {
    additionLine.classList.add("pe-addition");
    article.append(additionLine);
  }
  attachOpener(article, entry, language, branch);
  return article;
};

/** Text-only product card (central image entry null). Unchanged markup of the former compact card. */
const createTextProductCard = (product: Product, language: Language, branch: AppState["branch"]): HTMLElement => {
  const messages = getMessages(language);
  const article = createElement("article", "compact-product-card");
  identify(article, { kind: "product", item: product });
  article.dataset.presentation = "text";
  const copy = createElement("div", "compact-product-card__copy");
  copy.append(createElement("h3", "compact-product-card__name", localName(product, language)));
  appendProductDetails(copy, product, language, "compact-product-card");
  const price = createElement("p", "compact-product-card__price", messages.priceLabel(product.price));
  const comparison = priceComparisonFor(product.catalogId, product.price, language, messages.priceLabel);
  if (comparison) {
    labelBranchPrice(price, comparison);
    copy.append(createStoreReference(comparison, "compact-product-card__store-price"));
  }
  article.append(copy, price);
  const additionLine = createAdditionLine(product.id, language, language === "ar" ? "rtl" : "ltr", messages.priceLabel);
  if (additionLine) article.append(additionLine);
  attachOpener(article, { kind: "product", item: product }, language, branch);
  return article;
};

/** Text-only drink/extra row (central image entry null). Unchanged markup. */
const createExtraRow = (extra: Extra, language: Language, branch: AppState["branch"]): HTMLElement => {
  const messages = getMessages(language);
  const row = createElement("div", "extra-row");
  identify(row, { kind: "extra", item: extra });
  row.dataset.presentation = "text";
  const copy = createElement("div", "extra-row__copy");
  copy.append(createElement("h3", "extra-row__name", localName(extra, language)));
  const quantity = localQuantity(extra, language);
  if (quantity && hasSeparateQuantity(extra, language)) {
    copy.append(createElement("p", "extra-row__quantity", quantity));
  }
  row.append(
    copy,
    createElement("span", "extra-row__price", messages.priceLabel(extra.price))
  );
  attachOpener(row, { kind: "extra", item: extra }, language, branch);
  return row;
};

/**
 * Splits items into consecutive runs of the same presentation, keeping the approved order (SAW-12).
 * The presentation comes only from the central image decision, never from a per-product flag.
 */
const presentationRuns = <T extends { catalogId: string }>(items: T[]): { photo: boolean; items: { item: T; photo?: ResolvedProductPhoto }[] }[] => {
  const runs: { photo: boolean; items: { item: T; photo?: ResolvedProductPhoto }[] }[] = [];
  for (const item of items) {
    const photo = resolveProductPhoto(item.catalogId);
    // A winter card without a photograph (text-only state) stays in the photo grid beside the other winter cards,
    // so both share the same two-column span and boundaries (2026-12-31).
    const photoGrid = Boolean(photo) || isWinterProduct(item.catalogId);
    const last = runs[runs.length - 1];
    if (last && last.photo === photoGrid) last.items.push({ item, photo });
    else runs.push({ photo: photoGrid, items: [{ item, photo }] });
  }
  return runs;
};

const availableCategories = (state: AppState, productData: Product[]) =>
  categories.filter((category) => category.id !== "drinks" &&
    productData.some((product) => product.category === category.id && product.branches.includes(state.branch)));

/** Fragment ids of the category bar, in order; the last one is the drinks/extras section. */
export const menuFragments = (state: AppState, productData: Product[] = defaultProducts): string[] =>
  [...availableCategories(state, productData).map((category) => `category-${category.id}`), "extras"];

/**
 * Category bar (SAW-02, SAW-03). Rendered on its own so that same-menu navigation never rebuilds
 * products or images; it is replaced only when the branch changes.
 */
export const renderCategoryNavigation = (
  navigation: HTMLElement,
  state: AppState,
  productData: Product[] = defaultProducts
): void => {
  const messages = getMessages(state.language);
  navigation.setAttribute("aria-label", messages.menuSectionTitle);
  const labels = [...availableCategories(state, productData).map((category) => localName(category, state.language)), messages.extrasTitle];
  const links = menuFragments(state, productData).map((fragment, index) => {
    const link = createElement("a", undefined, labels[index]);
    link.href = `#${fragment}`;
    link.dataset.sectionLink = fragment;
    link.setAttribute("aria-current", String(index === 0));
    return link;
  });
  navigation.replaceChildren(...links);
};

export const renderMenuSections = (
  container: HTMLElement,
  state: AppState,
  productData: Product[] = defaultProducts
): void => {
  const fragment = document.createDocumentFragment();
  for (const category of availableCategories(state, productData)) {
    const categoryProducts = productData.filter(
      (product) => product.branches.includes(state.branch) && product.category === category.id
    );
    const section = createElement("section", "menu-category");
    const titleId = `category-${category.id}`;
    section.setAttribute("aria-labelledby", titleId);
    section.dataset.menuSection = titleId;
    section.append(createSectionHeading(localName(category, state.language), titleId));
    for (const run of presentationRuns(categoryProducts)) {
      const grid = createElement("div", run.photo ? "product-grid products-grid" : "compact-products-grid");
      run.items.forEach(({ item, photo }) => grid.append(photo
        ? createPhotoCard({ kind: "product", item }, photo, state.language, state.branch)
        : createTextProductCard(item, state.language, state.branch)));
      section.append(grid);
    }
    fragment.append(section);
  }
  container.replaceChildren(fragment);
};

export const renderExtras = (
  container: HTMLElement,
  state: AppState,
  extraData: Extra[] = extras
): void => {
  // Text-only extras keep the familiar list card; an extra with a central photograph becomes a photo
  // card in a product grid at its own position in the list.
  const fragment = document.createDocumentFragment();
  for (const run of presentationRuns(extraData.filter((extra) => extra.branches.includes(state.branch)))) {
    const holder = createElement("div", run.photo ? "product-grid products-grid extras-photo-grid" : "extras-card");
    run.items.forEach(({ item, photo }) => holder.append(photo
      ? createPhotoCard({ kind: "extra", item }, photo, state.language, state.branch)
      : createExtraRow(item, state.language, state.branch)));
    fragment.append(holder);
  }
  container.replaceChildren(fragment);
};

const createPageShell = (
  root: HTMLElement,
  language: Language,
  localeSwitchPath: string,
  body: HTMLElement[]
): void => {
  const messages = getMessages(language);
  const skipLink = createElement("a", "skip-link", messages.skipToContent);
  skipLink.href = "#main-content";
  const welcome = createElement("div", "welcome-strip");
  welcome.lang = "ar";
  welcome.dir = "rtl";
  // Existing fixed Arabic site welcome, also used by the production Haram chrome.
  welcome.append(createElement("p", "welcome-strip__text", "سلام من لدن أرض السلام"));
  const main = createElement("main");
  main.id = "main-content";
  main.append(...body);
  const page = createElement("div", "site");
  page.append(skipLink, welcome, createHeader(language, localeSwitchPath), main, createFooter(language, localeSwitchPath));
  root.replaceChildren(page);
};

export const renderMenuSelectorPage = (root: HTMLElement, options: MenuSelectorOptions): void => {
  const state = { language: options.language, branch: "maqsed" as const };
  createPageShell(root, options.language, selectorHref(options.language === "ar" ? "en" : "ar", options.query), [
    createBranchSelector(options),
    createStoreSection(state),
    createContactSection(state),
    createBackNavigation(state)
  ]);
};

export const renderMenuPage = (
  root: HTMLElement,
  state: AppState,
  options: MenuPageOptions = {}
): MenuPageRefs => {
  const menuSection = createMenuSection(state);
  const extrasSection = createExtrasSection(state);
  // The sticky bar's containing block spans every product section and drinks/extras (SAW-03).
  const browse = createElement("div", "menu-browse");
  const categoryNavigation = createElement("nav", "container category-navigation");
  categoryNavigation.dataset.categoryNavigation = "";
  browse.append(categoryNavigation, menuSection, extrasSection);
  createPageShell(root, state.language, appHref(state.language === "ar" ? "en" : "ar", state.branch), [
    createHero(state, options.hero),
    browse,
    createStoreSection(state),
    createContactSection(state),
    createBackNavigation(state)
  ]);

  const menuSections =
    root.querySelector<HTMLElement>("[data-menu-sections]");
  const extrasList = root.querySelector<HTMLElement>("[data-extras-list]");

  if (!menuSections || !extrasList) {
    throw new Error("Menu page could not be initialized.");
  }

  renderCategoryNavigation(categoryNavigation, state, options.products);
  renderMenuSections(menuSections, state, options.products);
  renderExtras(extrasList, state, options.extras);

  return {
    root,
    categoryNavigation,
    menuSections,
    extrasList
  };
};

export const updateMenuLinks = (root: HTMLElement, state: AppState): void => {
  root.querySelectorAll<HTMLAnchorElement>("[data-language-link]").forEach((link) => {
    link.href = appHref(
      state.language === "ar" ? "en" : "ar",
      state.branch
    );
  });
  root.querySelectorAll<HTMLAnchorElement>("[data-brand-link]").forEach((link) => {
    link.href = brandHref(state.language, state.branch);
  });
};
