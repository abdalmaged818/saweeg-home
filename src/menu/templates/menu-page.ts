import { renderReturnNavigation } from "../../components/return-navigation.ts";
import { goCopy } from "../../content/go-redesign.ts";
import { getCopy } from "../../i18n/index.ts";
import { renderHeader } from "../../components/header.ts";
import { renderFooter } from "../../components/footer.ts";
import { createPathFor } from "../../pages/routes.ts";
import { sharedNameFor, sharedItemText } from "../i18n/catalog.ts";
import { assetUrl, menuBasePath, siteConfig } from "../config/site";
import { branches } from "../data/branches";
import { categories } from "../data/categories";
import { canonicalImageFor } from "../data/catalog-images";
import { extras } from "../data/extras";
import { products as defaultProducts } from "../data/products";
import { getMessages } from "../i18n";
import { createAdditionLine } from "../scripts/addition-line.ts";
import { sharedVatNotice } from "../i18n/vat-notice.ts";
import type {
  AppState,
  Branch,
  CompactProduct,
  Extra,
  ImageProduct,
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
  mobileMenu: HTMLElement;
  mobileMenuButton: HTMLButtonElement;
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
  product: ImageProduct | CompactProduct,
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

const createBrand = (
  language: Language,
  branch: AppState["branch"]
): HTMLAnchorElement => {
  const brand = createElement("a", "brand");
  brand.href = brandHref(language, branch);
  brand.setAttribute(
    "aria-label",
    getCopy(language).nav.home
  );
  brand.dataset.brandLink = "";

  const mark = createElement("span", "brand__mark");
  const fallback = createElement(
    "span",
    "brand__fallback",
    siteConfig.brandName[language]
  );
  const image = createElement("img", "brand__image");
  image.src = assetUrl(siteConfig.logoPath);
  image.alt = getMessages(language).logoAlt;
  image.width = 80;
  image.height = 40;
  image.decoding = "async";
  image.dataset.fallbackKind = "logo";

  mark.append(fallback, image);
  brand.append(mark);
  return brand;
};

const createHeader = (state: AppState): HTMLElement => {
  const copy = getCopy(state.language);
  const holder = createElement("div");
  holder.innerHTML = renderHeader({
    locale: state.language, page: "home", copy, prefix: "/",
    pathFor: createPathFor("/"),
    localeSwitchPath: appHref(state.language === "ar" ? "en" : "ar", state.branch)
  });
  const header = holder.firstElementChild as HTMLElement;
  header.querySelector(".header-inner")?.classList.add("header-shell");
  header.querySelector(".brand")?.replaceWith(createBrand(state.language, state.branch));
  header.querySelector(".mobile-navigation")?.remove();
  header.querySelector('[aria-current="page"]')?.removeAttribute("aria-current");
  const button = header.querySelector<HTMLButtonElement>("[data-menu-button]")!;
  button.dataset.mobileMenuButton = "";
  button.setAttribute("aria-controls", "mobile-menu");
  button.setAttribute("aria-label", getMessages(state.language).mobileMenuOpen);
  const language = header.querySelector<HTMLAnchorElement>(".language-link")!;
  language.dataset.languageLink = "";
  language.textContent = getMessages(state.language).desktopLanguage;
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

const createMobileMenu = (state: AppState): HTMLElement => {
  const messages = getMessages(state.language);
  const menu = createElement("div", "mobile-menu container");
  menu.id = "mobile-menu";
  menu.hidden = true;
  menu.dataset.mobileMenu = "";

  const card = createElement("nav", "mobile-menu__card");
  card.setAttribute("aria-label", messages.navLabel);
  const storeLink = createExternalMenuLink(
    messages.store,
    siteConfig.links.onlineStore
  );
  const maqsedLink = createExternalMenuLink(
    messages.maqsedLocation,
    siteConfig.links.maqsedMap
  );
  const bustanLink = createExternalMenuLink(
    messages.bustanLocation,
    siteConfig.links.bustanMap
  );
  const whatsappLink = createExternalMenuLink(
    messages.contactWhatsapp,
    siteConfig.links.whatsapp
  );
  const linktreeLink = createExternalMenuLink(
    messages.saweegLinks,
    siteConfig.links.linktree
  );
  const languageLink = createElement(
    "a",
    "mobile-menu__link",
    messages.language
  );
  languageLink.href = appHref(
    state.language === "ar" ? "en" : "ar",
    state.branch
  );
  languageLink.dataset.languageLink = "";
  const copy = getCopy(state.language), paths = createPathFor("/");
  const internal = [
    [copy.nav.home, paths(state.language, "home")],
    [goCopy[state.language].menu, appHref(state.language, state.branch)],
    [goCopy[state.language].branches, paths(state.language, "branches")],
    [copy.nav.about, paths(state.language, "about")],
    [copy.nav.news, paths(state.language, "news")],
    [copy.nav.contact, paths(state.language, "contact")]
  ].map(([label, href]) => { const link = createElement("a", "mobile-menu__link", label); link.href = href; return link; });
  card.append(
    ...internal,
    storeLink,
    maqsedLink,
    bustanLink,
    whatsappLink,
    linktreeLink,
    languageLink
  );
  menu.append(card);
  return menu;
};

const createHero = (
  state: AppState,
  hero?: MenuPageOptions["hero"],
  hasBranchSelection = true
): HTMLElement => {
  const messages = getMessages(state.language);
  const section = createElement("section", "hero");
  const inner = createElement("div", "hero__inner container");
  const content = createElement("div", "hero__content");
  content.append(
    createElement("p", "eyebrow", hero?.eyebrow ?? messages.heroEyebrow),
    createElement("h1", "hero__title", hero?.title ?? messages.heroTitle),
    createElement("p", "hero__body", hero?.body ?? messages.heroBody)
  );
  inner.append(content);
  section.append(inner);
  return section;
};

const createBackNavigation = (state: AppState): HTMLElement => {
  const holder = createElement("div");
  holder.innerHTML = renderReturnNavigation(state.language, state.language === "en" ? "/en/" : "/");
  return holder.firstElementChild as HTMLElement;
};

const createBranchButton = (
  branch: Branch,
  state: AppState
): HTMLButtonElement => {
  const messages = getMessages(state.language);
  const name = state.language === "ar" ? (branch.id === "maqsed" ? "فرع المقصد" : "فرع البستان") : localName(branch, state.language);
  const button = createElement(
    "button",
    "branch-option",
    name
  ) as HTMLButtonElement;
  button.type = "button";
  button.dataset.branch = branch.id;
  button.setAttribute("aria-pressed", String(state.branch === branch.id));
  if (state.branch === branch.id) {
    button.classList.add("is-active");
    button.setAttribute(
      "aria-label",
      `${name}${messages.activeSeparator}${messages.branchActive}`
    );
  }
  return button;
};

const createBranchSection = (state: AppState): HTMLElement => {
  const messages = getMessages(state.language);
  const section = createElement("section", "branch-section section");
  section.id = "branch-picker";
  const inner = createElement("div", "container branch-section__inner");
  const controls = createElement("div", "branch-controls");
  const selector = createElement("div", "branch-selector");
  selector.setAttribute("role", "group");
  selector.setAttribute("aria-label", messages.branchSelectorLabel);
  branches.forEach((branch) => selector.append(createBranchButton(branch, state)));

  const haram = createElement("a", "branch-option", state.language === "ar" ? "فرع الحرم" : "Al Haram Branch");
  haram.href = menuBasePath + "haram/";
  selector.append(haram);
  controls.append(selector);
  inner.append(controls);
  section.append(inner);
  return section;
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
  const list = createElement("div", "extras-card");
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
    createElement("p", "eyebrow eyebrow--light", messages.storeEyebrow),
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

const createFooter = (state: AppState): HTMLElement => {
  const messages = getMessages(state.language);
  const holder = createElement("div");
  holder.innerHTML = renderFooter({
    locale: state.language, page: "home", copy: getCopy(state.language), prefix: "/",
    pathFor: createPathFor("/"),
    localeSwitchPath: appHref(state.language === "ar" ? "en" : "ar", state.branch)
  });
  const footer = holder.firstElementChild as HTMLElement;
  footer.querySelector<HTMLImageElement>(".footer-brand img")!.alt = messages.logoAlt;
  const legacy = createElement("nav", "menu-footer-context-links");
  legacy.setAttribute("aria-label", messages.footerNavLabel);
  for (const [label, href] of [
    [messages.store, siteConfig.links.onlineStore],
    [messages.contactWhatsapp, siteConfig.links.whatsapp],
    [messages.saweegLinks, siteConfig.links.linktree]
  ]) legacy.append(createExternalMenuLink(label, href));
  footer.querySelector(".footer-nav")!.append(legacy);
  footer.querySelector<HTMLAnchorElement>(".footer-language")!.dataset.languageLink = "";
  footer.querySelector(".footer-bottom span")!.textContent =
    `© ${new Date().getFullYear()} ${siteConfig.copyrightName[state.language]}. ${messages.copyright}`;
  return footer;
};

const createProductCard = (
  product: ImageProduct,
  language: Language
): HTMLElement => {
  const messages = getMessages(language);
  const canonicalImage = canonicalImageFor(product.catalogId ?? product.id);
  const imageFile = canonicalImage?.file;
  const article = createElement(
    "article",
    imageFile ? "product-card" : "product-card product-card--without-image"
  );
  article.dataset.productId = product.id;
  article.dataset.displayMode = product.displayMode;
  const name = localName(product, language);
  if (imageFile) {
    const media = createElement("div", "product-card__media");
    const decorative = createElement("span", "product-card__fallback");
    decorative.setAttribute("aria-hidden", "true");
    const image = createElement("img", "product-card__image");
    image.src = assetUrl(`assets/products/${imageFile}`);
    image.alt = messages.productImageAlt(name);
    image.width = 1400;
    image.height = 1050;
    image.loading = "lazy";
    image.decoding = "async";
    image.dataset.fallbackKind = "product";
    image.style.objectFit = canonicalImage!.fit;
    image.style.objectPosition = canonicalImage!.position;
    image.style.transformOrigin = canonicalImage!.position;
    image.style.setProperty("--image-scale", String(1));
    media.append(decorative, image);
    article.append(media);
  }

  const content = createElement("div", "product-card__content");
  const copy = createElement("div", "product-card__copy");
  const title = createElement("h3", "product-card__name", name);
  copy.append(title);
  appendProductDetails(copy, product, language, "product-card");
  const price = createElement(
    "p",
    "product-card__price",
    messages.priceLabel(product.price)
  );
  content.append(copy, price);
  const additionLine = createAdditionLine(product.id, language, language === "ar" ? "rtl" : "ltr", messages.priceLabel);
  if (additionLine) content.append(additionLine);
  article.append(content);
  return article;
};

const createCompactProductCard = (
  product: CompactProduct,
  language: Language
): HTMLElement => {
  const messages = getMessages(language);
  const article = createElement("article", "compact-product-card");
  article.dataset.productId = product.id;
  article.dataset.displayMode = product.displayMode;
  const copy = createElement("div", "compact-product-card__copy");
  const title = createElement(
    "h3",
    "compact-product-card__name",
    localName(product, language)
  );
  copy.append(title);
  appendProductDetails(copy, product, language, "compact-product-card");
  const price = createElement(
    "p",
    "compact-product-card__price",
    messages.priceLabel(product.price)
  );
  article.append(copy, price);
  const additionLine = createAdditionLine(product.id, language, language === "ar" ? "rtl" : "ltr", messages.priceLabel);
  if (additionLine) article.append(additionLine);
  return article;
};

const createExtraRow = (extra: Extra, language: Language): HTMLElement => {
  const messages = getMessages(language);
  const row = createElement("div", "extra-row");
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
  return row;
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

/** Groups consecutive products of the same display mode, keeping the approved catalog order (SAW-12). */
const productRuns = (items: Product[]): Product[][] => {
  const runs: Product[][] = [];
  for (const product of items) {
    const last = runs[runs.length - 1];
    if (last && last[0].displayMode === product.displayMode) last.push(product);
    else runs.push([product]);
  }
  return runs;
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
    for (const run of productRuns(categoryProducts)) {
      if (run[0].displayMode === "image") {
        const imageGrid = createElement("div", "product-grid products-grid");
        (run as ImageProduct[]).forEach((product) => imageGrid.append(createProductCard(product, state.language)));
        section.append(imageGrid);
      } else {
        const compactGrid = createElement("div", "compact-products-grid");
        (run as CompactProduct[]).forEach((product) => compactGrid.append(createCompactProductCard(product, state.language)));
        section.append(compactGrid);
      }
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
  const fragment = document.createDocumentFragment();
  extraData
    .filter((extra) => extra.branches.includes(state.branch))
    .forEach((extra) => fragment.append(createExtraRow(extra, state.language)));
  container.replaceChildren(fragment);
};

export const renderMenuPage = (
  root: HTMLElement,
  state: AppState,
  options: MenuPageOptions = {}
): MenuPageRefs => {
  const messages = getMessages(state.language);
  const skipLink = createElement("a", "skip-link", messages.skipToContent);
  skipLink.href = "#main-content";
  const header = createHeader(state);
  const mobileMenu = createMobileMenu(state);
  header.append(mobileMenu);
  const welcome = createElement("div", "welcome-strip");
  welcome.lang = "ar";
  welcome.dir = "rtl";
  // Existing fixed Arabic site welcome, also used by the production Haram chrome.
  welcome.append(createElement("p", "welcome-strip__text", "سلام من لدن أرض السلام"));
  const main = createElement("main");
  main.id = "main-content";
  const menuSection = createMenuSection(state);
  const extrasSection = createExtrasSection(state);
  // The sticky bar's containing block spans every product section and drinks/extras (SAW-03).
  const browse = createElement("div", "menu-browse");
  const categoryNavigation = createElement("nav", "container category-navigation");
  categoryNavigation.dataset.categoryNavigation = "";
  browse.append(categoryNavigation, menuSection, extrasSection);
  main.append(
    createHero(state, options.hero, options.showBranchSection !== false),
    ...(options.showBranchSection === false ? [] : [createBranchSection(state)]),
    browse,
    createStoreSection(state),
    createContactSection(state),
    createBackNavigation(state)
  );
  const page = createElement("div", "site");
  page.append(skipLink, welcome, header, main, createFooter(state));
  root.replaceChildren(page);

  const menuSections =
    root.querySelector<HTMLElement>("[data-menu-sections]");
  const extrasList = root.querySelector<HTMLElement>("[data-extras-list]");
  const mobileMenuButton =
    root.querySelector<HTMLButtonElement>("[data-mobile-menu-button]");

  if (
    !menuSections ||
    !extrasList ||
    !mobileMenuButton
  ) {
    throw new Error("Menu page could not be initialized.");
  }

  renderCategoryNavigation(categoryNavigation, state, options.products);
  renderMenuSections(menuSections, state, options.products);
  renderExtras(extrasList, state, options.extras);

  return {
    root,
    categoryNavigation,
    menuSections,
    extrasList,
    mobileMenu,
    mobileMenuButton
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
