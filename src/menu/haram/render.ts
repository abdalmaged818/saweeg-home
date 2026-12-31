import { renderFooter } from "../../components/footer.ts";
import { decorateWinterCard, isWinterProduct } from "../data/winter-products.ts";
import { getCopy } from "../../i18n/index.ts";
import { createPathFor } from "../../pages/routes.ts";
import { returnCopy } from "../../content/go-redesign.ts";
import { renderReturnNavigation } from "../../components/return-navigation.ts";
import { assetUrl, siteConfig } from "../config/site";
import { haramMenuItems } from "./data";
import { haramLocaleContent, getHaramLocale, haramProductName } from "./locales";
import { createAdditionLine } from "../scripts/addition-line.ts";
import { bindSectionNavigation, stickBelow } from "../scripts/section-navigation.ts";
import { haramVatNotice } from "../i18n/vat-notice.ts";
import type { HaramCategoryId, HaramLocale, HaramLocaleContent, HaramMenuItem } from "./types";
import { applyProductImage, productImageSizes, resolveProductPhoto, type ResolvedProductPhoto } from "../scripts/product-image.ts";
import { createProductCue, createProductDetail, createProductOpenButton, productOpenLabel, type ProductDetailController } from "../scripts/product-detail.ts";
import { comparisonSpeech, createStoreReference, labelBranchPrice, priceComparisonFor } from "../scripts/price-comparison.ts";
import { productDialogLabels } from "../content/brand-story.ts";

const selectorPath = "/menu/haram/";
const categoryOrder: HaramCategoryId[] = ["winter", "iceCream", "desserts", "drinks", "powders", "boxes"];

const create = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};

const externalLink = (label: string, href: string, className: string): HTMLAnchorElement => {
  const link = create("a", className, label);
  link.href = href;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
};

const localePath = (locale: HaramLocale): string => `${selectorPath}${locale}/`;

const createSharedHeader = (copy: HaramLocaleContent, isSelector = false): HTMLElement => {
  const wrapper = document.createDocumentFragment();
  const welcome = create("div", "welcome-strip haram-welcome-strip");
  welcome.lang = "ar";
  welcome.dir = "rtl";
  welcome.append(create("p", "welcome-strip__text", copy.welcomeStrip));

  const header = create("header", "site-header haram-site-header");
  header.dataset.siteHeader = "";
  const inner = create("div", "container header-inner");
  const brand = create("a", "brand") as HTMLAnchorElement;
  brand.href = "/";
  brand.setAttribute("aria-label", copy.homeLabel);
  const image = create("img") as HTMLImageElement;
  image.src = assetUrl(siteConfig.logoPath);
  image.alt = copy.logoAlt;
  image.width = 72;
  image.height = 72;
  image.decoding = "async";
  brand.append(image);

  const desktopNav = create("nav", "desktop-nav haram-site-header__nav");
  desktopNav.setAttribute("aria-label", copy.branchName);
  const branchLink = create("a", undefined, copy.branchName);
  branchLink.href = selectorPath;
  branchLink.setAttribute("aria-current", isSelector ? "page" : "false");
  const homeLink = create("a", undefined, returnCopy[copy.locale].nav);
  homeLink.href = copy.locale === "en" ? "/en/" : "/";
  desktopNav.append(homeLink, branchLink);

  const actions = create("div", "header-actions");
  const changeLanguage = create("a", "language-link", isSelector ? copy.chooseLanguage : copy.changeLanguage);
  changeLanguage.href = isSelector ? "#haram-languages" : selectorPath;
  const menuButton = create("button", "menu-button") as HTMLButtonElement;
  menuButton.type = "button";
  menuButton.dataset.menuButton = "";
  menuButton.setAttribute("aria-controls", "haram-mobile-navigation");
  menuButton.dataset.openLabel = copy.chooseLanguage;
  menuButton.dataset.closeLabel = copy.changeLanguage;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", copy.chooseLanguage);
  menuButton.append(create("span"), create("span"), create("span"));
  actions.append(changeLanguage, menuButton);

  const mobileNavigation = create("div", "mobile-navigation") as HTMLDivElement;
  mobileNavigation.dataset.mobileNavigation = "";
  mobileNavigation.id = "haram-mobile-navigation";
  mobileNavigation.hidden = true;
  const mobileInner = create("div", "container mobile-navigation-inner");
  const mobileNav = create("nav");
  mobileNav.setAttribute("aria-label", copy.branchName);
  const mobileBranch = create("a", undefined, copy.branchName);
  mobileBranch.href = selectorPath;
  const mobileLanguage = create("a", undefined, isSelector ? copy.chooseLanguage : copy.changeLanguage);
  mobileLanguage.href = isSelector ? "#haram-languages" : selectorPath;
  mobileNav.append(homeLink.cloneNode(true), mobileBranch, mobileLanguage);
  mobileInner.append(mobileNav);
  mobileNavigation.append(mobileInner);
  inner.append(brand, desktopNav, actions);
  header.append(inner, mobileNavigation);
  wrapper.append(welcome, header);

  const chrome = create("div", "haram-shared-header");
  chrome.append(wrapper);
  return chrome;
};

// The photo/text decision is the central one (resolveProductPhoto on the item's catalogId); there is
// no Al-Haram-specific image flag. A failed load turns the card into its text-only presentation.
const createImageMedia = (
  photo: ResolvedProductPhoto | undefined,
  name: string,
  copy: HaramLocaleContent,
  article: HTMLElement,
  price: HTMLElement,
  body: HTMLElement
): HTMLElement | undefined => {
  if (!photo) return undefined;
  const media = create("div", "haram-product__media");
  const image = create("img", "haram-product__image") as HTMLImageElement;
  image.alt = copy.imageAlt(name);
  applyProductImage(image, photo.image.file, { sizes: productImageSizes.publicHaram });
  image.style.objectFit = photo.image.fit;
  image.style.objectPosition = photo.image.position;
  const removeMedia = (): void => {
    article.classList.add("haram-product--text-only");
    article.dataset.presentation = "text";
    article.dataset.imageState = "failed";
    media.remove();
    price.classList.remove("pe-price");
    // Text card order: name, store reference (if any), branch price.
    (body.querySelector(".price-pair__store") ?? body.querySelector(".haram-product__name"))?.after(price);
  };
  image.addEventListener("error", removeMedia, { once: true });
  // Price notch on the photograph, as on the public and iPad menus.
  price.classList.add("pe-price");
  media.append(image, createProductCue(), price);
  return media;
};

/** Product dialog of an Al-Haram page; created by renderHaramMenu (also used by the iPad Al-Haram menus' own renderer). */
let haramDetail: ProductDetailController | undefined;

export const attachHaramOpener = (
  card: HTMLElement,
  item: HaramMenuItem,
  name: string,
  copy: HaramLocaleContent,
  controller: () => ProductDetailController | undefined
): void => {
  const addition = card.querySelector(".menu-addition")?.textContent?.replace(/\s+/g, " ").trim();
  const comparison = priceComparisonFor(item.catalogId, item.price, copy.locale, copy.priceLabel);
  const priceSpeech = comparison ? comparisonSpeech(comparison, copy.direction === "rtl" ? "، " : ", ") : copy.priceLabel(item.price);
  const button = createProductOpenButton(
    productOpenLabel(copy.direction, [name, priceSpeech, addition]),
    productDialogLabels[copy.locale].details
  );
  button.addEventListener("click", () => controller()?.open({
    catalogId: item.catalogId,
    productId: item.id,
    name,
    price: item.price,
    priceLabel: copy.priceLabel,
    locale: copy.locale,
    direction: copy.direction,
    branch: "haram"
  }, button));
  card.classList.add("pe-card");
  decorateWinterCard(card, item.catalogId, copy.locale, item.price, copy.priceLabel);
  card.append(button);
};

const createProduct = (item: HaramMenuItem, photo: ResolvedProductPhoto | undefined, copy: HaramLocaleContent): HTMLElement => {
  const name = haramProductName(copy, item.id);
  const article = create(
    "article",
    photo ? "haram-product" : "haram-product haram-product--text-only"
  );
  article.dataset.productId = item.id;
  article.dataset.catalogId = item.catalogId;
  article.dataset.presentation = photo ? "photo" : "text";
  const body = create("div", "haram-product__body");
  const price = create("p", "haram-product__price", copy.priceLabel(item.price));
  const comparison = priceComparisonFor(item.catalogId, item.price, copy.locale, copy.priceLabel);
  if (comparison) labelBranchPrice(price, comparison);
  const media = createImageMedia(photo, name, copy, article, price, body);
  body.append(create("h3", "haram-product__name", name));
  if (comparison) body.append(createStoreReference(comparison, "haram-product__store-price"));
  if (!media) body.append(price);
  if (media) article.append(media);
  article.append(body);
  const additionLine = createAdditionLine(item.id, copy.locale, copy.direction, copy.priceLabel);
  if (additionLine) {
    additionLine.classList.add("pe-addition");
    article.append(additionLine);
  }
  attachHaramOpener(article, item, name, copy, () => haramDetail);
  return article;
};

type ResolvedItem = { item: HaramMenuItem; photo: ResolvedProductPhoto | undefined };

const createProductRun = (items: ResolvedItem[], copy: HaramLocaleContent): HTMLElement => {
  // A winter card without a photograph stays in the media grid beside the other winter cards (2026-12-31).
  const hasMedia = Boolean(items[0]?.photo) || (items[0] ? isWinterProduct(items[0].item.catalogId) : false);
  const grid = create(
    "div",
    `haram-product-grid haram-product-grid--${hasMedia ? "media" : "text-only"}`
  );
  items.forEach(({ item, photo }) => grid.append(createProduct(item, photo, copy)));
  return grid;
};

export const createProductRuns = (menuItems: HaramMenuItem[], copy: HaramLocaleContent): HTMLElement[] => {
  const items: ResolvedItem[] = menuItems.map((item) => ({ item, photo: resolveProductPhoto(item.catalogId) }));
  const runs: ResolvedItem[][] = [];
  let currentRun: ResolvedItem[] = [];
  let currentRunHasMedia: boolean | undefined;

  items.forEach((item) => {
    const hasMedia = Boolean(item.photo) || isWinterProduct(item.item.catalogId);
    if (currentRunHasMedia !== undefined && currentRunHasMedia !== hasMedia) {
      runs.push(currentRun);
      currentRun = [];
    }
    currentRun.push(item);
    currentRunHasMedia = hasMedia;
  });

  if (currentRun.length) runs.push(currentRun);
  return runs.map((run) => createProductRun(run, copy));
};

const returnNavigation = (locale: HaramLocale): HTMLElement => {
  const holder = create("div");
  holder.innerHTML = renderReturnNavigation(locale, locale === "en" ? "/en/" : "/");
  return holder.firstElementChild as HTMLElement;
};

const createFooter = (copy: HaramLocaleContent): HTMLElement => {
  if (copy.locale === "ar" || copy.locale === "en") {
    const holder = create("div");
    holder.innerHTML = renderFooter({ locale: copy.locale, page: "home", copy: getCopy(copy.locale), prefix: "/", pathFor: createPathFor("/"), localeSwitchPath: selectorPath });
    return holder.firstElementChild as HTMLElement;
  }
  const footer = create("footer", "haram-footer");
  const inner = create("div", "haram-shell haram-footer__inner");
  const logo = create("img", "haram-footer__logo") as HTMLImageElement;
  logo.src = assetUrl(siteConfig.logoPath);
  logo.alt = copy.logoAlt;
  logo.width = 72;
  logo.height = 48;
  logo.loading = "lazy";
  const nav = create("nav", "haram-footer__links");
  nav.setAttribute("aria-label", copy.footerLinks);
  nav.append(
    externalLink(copy.footerStore, siteConfig.links.onlineStore, "haram-footer__link"),
    externalLink(copy.footerWhatsapp, siteConfig.links.whatsapp, "haram-footer__link"),
    externalLink(copy.footerLinks, siteConfig.links.linktree, "haram-footer__link")
  );
  inner.append(logo, nav, create("p", "haram-footer__copyright", `© ${new Date().getFullYear()} Saweeg`));
  footer.append(inner);
  return footer;
};

const createStoreAndContact = (copy: HaramLocaleContent): HTMLElement => {
  const section = create("section", "haram-support section");
  const shell = create("div", "container destinations-grid haram-support__grid");
  const store = create("article", "destination-card destination-card--store");
  store.append(
    create("p", "eyebrow eyebrow--dark", copy.storeEyebrow),
    create("h2", undefined, copy.storeTitle),
    create("p", undefined, copy.storeBody),
    externalLink(copy.storeButton, siteConfig.links.onlineStore, "button button-light")
  );
  const contact = create("article", "destination-card");
  const actions = create("div", "button-row");
  actions.append(
    externalLink(copy.whatsapp, siteConfig.links.whatsapp, "button button-primary"),
    externalLink(copy.links, siteConfig.links.linktree, "button button-soft")
  );
  contact.append(create("h2", undefined, copy.contactTitle), create("p", undefined, copy.contactBody), actions);
  shell.append(store, contact);
  section.append(shell);
  return section;
};

export const renderHaramSelector = (root: HTMLElement): void => {
  const arabic = haramLocaleContent.ar;
  document.documentElement.lang = "ar";
  document.documentElement.dir = "rtl";
  // The generated page already carries its search title (scripts/generate-pages.ts); keep it.
  if (!document.title) document.title = arabic.selectorTitle;
  const page = create("div", "haram haram--selector");
  const main = create("main", "haram-selector-main");
  const shell = create("div", "container haram-selector-main__inner");
  shell.append(
    create("p", "haram-selector-main__eyebrow", arabic.branchName),
    create("h1", "haram-selector-main__heading", arabic.chooseLanguage),
    create("p", "haram-selector-main__subheading", arabic.chooseLanguageEnglish)
  );
  const grid = create("nav", "haram-language-grid");
  grid.id = "haram-languages";
  grid.setAttribute("aria-label", arabic.chooseLanguage);
  Object.values(haramLocaleContent).forEach((copy) => {
    const card = create("a", "haram-language-card");
    card.href = localePath(copy.locale);
    card.lang = copy.locale;
    card.dir = copy.direction;
    card.append(
      create("span", "haram-language-card__label", copy.nativeLabel),
      create("span", "haram-language-card__arrow", "→")
    );
    grid.append(card);
  });
  shell.append(grid);
  main.append(shell, returnNavigation("ar"));
  page.append(createSharedHeader(arabic, true), main, createFooter(arabic));
  root.replaceChildren(page);
};

export const renderHaramMenu = (root: HTMLElement, locale: HaramLocale): void => {
  const copy = getHaramLocale(locale);
  document.documentElement.lang = locale;
  document.documentElement.dir = copy.direction;
  if (!document.title) document.title = `${copy.menuTitle} | ${copy.branchName} | Saweeg`;
  let nav: ReturnType<typeof bindSectionNavigation> | undefined;
  haramDetail = createProductDetail({
    variant: "public",
    imageSizes: productImageSizes.publicDetail,
    listenToHistory: false,
    onClose: () => nav?.refresh()
  });
  const page = create("div", "haram haram--menu");
  const main = create("main", "haram-main");
  const intro = create("section", "haram-menu-intro");
  const introInner = create("div", "container");
  introInner.append(create("p", "haram-menu-intro__branch", copy.branchName), create("h1", undefined, copy.menuTitle));
  intro.append(introInner);
  main.append(intro);

  const menu = create("div", "container haram-menu");
  // Sticky category bar for all ten languages (SAW-04), using the translated category names.
  const navigation = create("nav", "haram-category-nav");
  navigation.setAttribute("aria-label", copy.menuTitle);
  menu.append(navigation);
  const controls: HTMLElement[] = [];
  const sections: HTMLElement[] = [];
  const fragments: string[] = [];
  categoryOrder.forEach((category) => {
    const items = haramMenuItems.filter((item) => item.category === category);
    const section = create("section", "haram-category");
    const titleId = `haram-category-${category}`;
    const heading = create("h2", "haram-category__heading", copy.categories[category]);
    heading.id = titleId;
    section.setAttribute("aria-labelledby", titleId);
    section.append(heading, ...createProductRuns(items, copy));
    menu.append(section);
    const link = create("a", undefined, copy.categories[category]);
    link.href = `#${titleId}`;
    navigation.append(link);
    controls.push(link);
    sections.push(section);
    fragments.push(titleId);
  });
  menu.append(create("p", "haram-vat-notice", haramVatNotice(locale)));
  const changeBottom = create("a", "text-link haram-menu__change", copy.changeLanguage);
  changeBottom.href = selectorPath;
  menu.append(changeBottom);
  main.append(menu, createStoreAndContact(copy), returnNavigation(locale));
  const header = createSharedHeader(copy);
  page.append(header, main, createFooter(copy));
  root.replaceChildren(page);
  nav = bindSectionNavigation({
    bar: navigation,
    controls,
    sections,
    fragments,
    stickyBottom: stickBelow(navigation, header.querySelector<HTMLElement>(".site-header"))
  });
  const initial = fragments.indexOf(decodeURIComponent(location.hash.slice(1)));
  if (initial >= 0) requestAnimationFrame(() => nav?.select(initial, false));
  window.addEventListener("popstate", () => {
    if (haramDetail?.handlePopState()) return;
    const index = fragments.indexOf(decodeURIComponent(location.hash.slice(1)));
    if (index >= 0) nav?.select(index);
  });
};
