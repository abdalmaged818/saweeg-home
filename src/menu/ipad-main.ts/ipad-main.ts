import "../styles/main.css";
import "./styles/ipad.css";
import { branches } from "./data/branches.ts";
import { categories } from "./data/categories.ts";
import { canonicalImageFor } from "./data/catalog-images.ts";
import { extras } from "./data/extras.ts";
import { products } from "./data/products.ts";
import { sharedItemText, sharedNameFor } from "./i18n/catalog.ts";
import { haramMenuItems } from "./haram/data.ts";
import { haramLocaleContent, getHaramLocale, haramProductName } from "./haram/locales.ts";
import { haramCategoryIds, haramLocales, type HaramLocale, type HaramMenuItem } from "./haram/types.ts";
import { assetUrl, siteConfig } from "./config/site.ts";
import type { BranchId, Language } from "./types/menu.ts";

const branch = document.body.dataset.ipadBranch as BranchId | undefined;
const pageKind = document.body.dataset.ipadPage;
const localeValue = document.body.dataset.ipadLocale;
const root = document.querySelector<HTMLElement>("#app");
const branchIds = ["maqsed", "bustan", "haram"] as const;

if (!root || !branch || !branchIds.includes(branch)) throw new Error("The iPad menu requires a fixed, supported branch route.");

const selectorPath = "/menu/ipad/" + branch + "/";
const localePath = (locale: string): string => selectorPath + locale + "/";
const create = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};

const sharedBranchName = (language: Language): string => {
  if (language === "ar") return branch === "maqsed" ? "فرع المقصد" : "فرع بستان المستظل";
  const item = branches.find((entry) => entry.id === branch);
  return language === "en" ? (item?.nameEn ?? "Saweeg") : (item?.nameAr ?? "سويق");
};

const addLogo = (parent: HTMLElement, alt: string): void => {
  const logo = create("img", "ipad-logo") as HTMLImageElement;
  logo.src = assetUrl(siteConfig.logoPath);
  logo.alt = alt;
  logo.width = 96;
  logo.height = 52;
  logo.decoding = "async";
  parent.append(logo);
};

const renderWelcome = (): void => {
  const harbor = branch === "haram";
  document.documentElement.lang = "ar";
  document.documentElement.dir = "rtl";
  const arabicBranch = branch === "maqsed" ? "فرع المقصد" : branch === "bustan" ? "فرع بستان المستظل" : "فرع الحرم";
  document.title = arabicBranch + " | سويق";
  const page = create("main", "ipad-welcome");
  const card = create("section", "ipad-welcome__panel");
  card.setAttribute("aria-labelledby", "ipad-welcome-title");
  addLogo(card, "شعار سويق");
  card.append(
    create("p", "ipad-eyebrow", arabicBranch),
    create("h1", "ipad-welcome__title", "حيّاكم في سويق"),
    create("p", "ipad-welcome__subtitle", "اختر لغتك لعرض المينيو")
  );
  const languages = create("nav", harbor ? "ipad-language-grid ipad-language-grid--haram" : "ipad-language-grid");
  languages.setAttribute("aria-label", "اختر لغتك");
  if (harbor) {
    for (const entry of Object.values(haramLocaleContent)) {
      const link = create("a", "ipad-language-card", entry.nativeLabel);
      link.href = localePath(entry.locale);
      link.lang = entry.locale;
      link.dir = entry.direction;
      languages.append(link);
    }
  } else {
    for (const entry of [
      { locale: "ar", label: "العربية", direction: "rtl" },
      { locale: "en", label: "English", direction: "ltr" }
    ]) {
      const link = create("a", "ipad-language-card", entry.label);
      link.href = localePath(entry.locale);
      link.lang = entry.locale;
      link.dir = entry.direction;
      languages.append(link);
    }
  }
  card.append(languages);
  page.append(card);
  root.replaceChildren(page);
};

interface IpadItem {
  id: string;
  catalogId: string;
  name: string;
  price: number;
  image?: { file: string; fit: "cover" | "contain"; position: string };
  quantity?: string;
  note?: string;
}
interface IpadCategory { id: string; name: string; items: IpadItem[]; }

const renderItem = (item: IpadItem, priceLabel: (price: number) => string, imageAlt: (name: string) => string): HTMLElement => {
  const card = create("article", item.image ? "ipad-product" : "ipad-product ipad-product--text-only");
  card.dataset.productId = item.id;
  card.dataset.catalogId = item.catalogId;
  if (item.image) {
    const media = create("div", "ipad-product__media");
    const image = create("img", "ipad-product__image") as HTMLImageElement;
    image.src = assetUrl("assets/products/" + item.image.file);
    image.alt = imageAlt(item.name);
    image.loading = "lazy";
    image.decoding = "async";
    image.width = 1400;
    image.height = 1050;
    image.style.objectFit = item.image.fit;
    image.style.objectPosition = item.image.position;
    image.addEventListener("error", () => {
      card.classList.add("ipad-product--text-only");
      media.remove();
    }, { once: true });
    media.append(image);
    card.append(media);
  }
  const body = create("div", "ipad-product__body");
  body.append(create("h3", "ipad-product__name", item.name));
  if (item.quantity) body.append(create("p", "ipad-product__detail", item.quantity));
  if (item.note) body.append(create("p", "ipad-product__detail", item.note));
  body.append(create("p", "ipad-product__price", priceLabel(item.price)));
  card.append(body);
  return card;
};

const renderMenu = (locale: string): void => {
  const harbor = branch === "haram";
  if (harbor && !(haramLocales as readonly string[]).includes(locale)) { window.location.replace(selectorPath); return; }
  if (!harbor && locale !== "ar" && locale !== "en") { window.location.replace(selectorPath); return; }
  const sharedLocale = locale as Language;
  const harborCopy = harbor ? getHaramLocale(locale as HaramLocale) : undefined;
  const direction = harborCopy?.direction ?? (sharedLocale === "ar" ? "rtl" : "ltr");
  const branchName = harborCopy?.branchName ?? sharedBranchName(sharedLocale);
  const logoAlt = harborCopy?.logoAlt ?? (sharedLocale === "ar" ? "شعار سويق" : "Saweeg logo");
  const categoriesForMenu: IpadCategory[] = harbor
    ? haramCategoryIds.map((id) => ({
        id,
        name: harborCopy!.categories[id],
        items: haramMenuItems.filter((item) => item.category === id).map((item: HaramMenuItem) => ({
          id: item.id,
          catalogId: item.catalogId,
          name: haramProductName(harborCopy!, item.id),
          price: item.price,
          image: item.image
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
              catalogId: product.catalogId ?? product.id,
              name: sharedNameFor(product.id, sharedLocale),
              price: product.price,
              image: canonicalImageFor(product.catalogId ?? product.id),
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
            catalogId: item.id,
            name: sharedNameFor(item.id, sharedLocale),
            price: item.price,
            quantity: sharedItemText(item.id, sharedLocale).quantity ?? undefined
          }))
        }
      ].filter((category) => category.items.length > 0);

  document.documentElement.lang = locale;
  document.documentElement.dir = direction;
  const menuTitle = harborCopy?.menuTitle ?? (sharedLocale === "ar" ? "قائمة سويق" : "Saweeg Menu");
  document.title = menuTitle + " | " + branchName;
  const priceLabel = harborCopy?.priceLabel ?? ((price: number) => sharedLocale === "ar" ? price + " ر.س" : "SAR " + price);
  const imageAlt = harborCopy?.imageAlt ?? ((name: string) => sharedLocale === "ar" ? "صورة " + name : name + " product photo");
  const page = create("div", "ipad-menu");
  const header = create("header", "ipad-header");
  const brand = create("div", "ipad-header__brand");
  addLogo(brand, logoAlt);
  brand.append(create("p", "ipad-header__branch", branchName));
  const changeLanguage = create("a", "ipad-language-control", harborCopy?.changeLanguage ?? (sharedLocale === "ar" ? "تغيير اللغة" : "Change language"));
  changeLanguage.href = selectorPath;
  header.append(brand, changeLanguage);
  const main = create("main", "ipad-main");
  const intro = create("section", "ipad-menu-intro");
  intro.append(create("h1", "ipad-menu-intro__title", menuTitle));
  main.append(header, intro);

  const categoryNav = create("nav", "ipad-category-nav");
  categoryNav.setAttribute("aria-label", harborCopy?.menuTitle ?? (sharedLocale === "ar" ? "أقسام القائمة" : "Menu categories"));
  for (const category of categoriesForMenu) {
    const link = create("a", "ipad-category-nav__link", category.name);
    link.href = "#ipad-category-" + category.id;
    categoryNav.append(link);
  }
  main.append(categoryNav);
  const content = create("div", "ipad-categories");
  for (const category of categoriesForMenu) {
    const section = create("section", "ipad-category");
    section.id = "ipad-category-" + category.id;
    section.setAttribute("aria-labelledby", section.id + "-title");
    const heading = create("h2", "ipad-category__title", category.name);
    heading.id = section.id + "-title";
    const grid = create("div", "ipad-product-grid");
    for (const item of category.items) grid.append(renderItem(item, priceLabel, imageAlt));
    section.append(heading, grid);
    content.append(section);
  }
  main.append(content);
  const vatText = harborCopy?.vatNotice ?? (sharedLocale === "ar" ? "جميع الأسعار بالريال السعودي وتشمل ضريبة القيمة المضافة" : "All prices are in Saudi riyals and include VAT");
  main.append(create("p", "ipad-vat-notice", vatText));
  page.append(main);
  root.replaceChildren(page);

  const resetToWelcome = (): void => window.location.replace(selectorPath);
  let timeout = window.setTimeout(resetToWelcome, 180_000);
  const resetTimer = (): void => {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(resetToWelcome, 180_000);
  };
  for (const eventName of ["pointerdown", "touchstart", "keydown"] as const) window.addEventListener(eventName, resetTimer, { passive: true });
  window.addEventListener("scroll", resetTimer, { passive: true, capture: true });
};

if (pageKind === "welcome" || !localeValue) renderWelcome();
else renderMenu(localeValue);

