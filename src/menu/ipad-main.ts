import "../styles/main.css";
import "./styles/ipad.css";
import { categories } from "./data/categories.ts";
import { canonicalImageFor } from "./data/catalog-images.ts";
import { extras } from "./data/extras.ts";
import { products } from "./data/products.ts";
import { sharedItemText, sharedNameFor } from "./i18n/catalog.ts";
import { haramMenuItems } from "./haram/data.ts";
import { getHaramLocale, haramProductName } from "./haram/locales.ts";
import { getIceCreamNutsAddition } from "./i18n/ice-cream-additions.ts";
import { haramCategoryIds, haramLocales, type HaramLocale, type HaramMenuItem } from "./haram/types.ts";
import { assetUrl, siteConfig } from "./config/site.ts";
import type { BranchId, Language } from "./types/menu.ts";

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
const branchArabicName = (): string => branch === "maqsed" ? "فرع المقصد" : branch === "bustan" ? "فرع بستان المستظل" : "فرع الحرم";
const scriptFor = (locale: string): "arabic" | "latin" | "urdu" | "persian" | "bengali" =>
  locale === "ar" ? "arabic" : locale === "ur" ? "urdu" : locale === "fa" ? "persian" : locale === "bn" ? "bengali" : "latin";
const setDocumentLanguage = (locale: string, direction: "rtl" | "ltr"): void => {
  document.documentElement.lang = locale;
  document.documentElement.dir = direction;
  document.documentElement.dataset.script = scriptFor(locale);
};
const addLogo = (parent: HTMLElement, className: string, alt: string): void => {
  const logo = create("img", className) as HTMLImageElement;
  logo.src = assetUrl(siteConfig.logoPath);
  logo.alt = alt;
  logo.width = 96;
  logo.height = 96;
  logo.decoding = "async";
  parent.append(logo);
};

const renderWelcome = (): void => {
  setDocumentLanguage("ar", "rtl");
  document.title = branchArabicName() + " | سويق";
  const page = create("main", "sm-welcome");
  const inner = create("div", "sm-welcome__inner");
  addLogo(inner, "sm-welcome__logo", "سويق · Saweeg");
  const branchLabel = create("p", "sm-welcome__branch");
  const arabic = create("span", "sm-welcome__branch-primary", branchArabicName());
  arabic.lang = "ar";
  const english = create("span", "sm-welcome__branch-secondary", branch === "maqsed" ? "Al Maqsed Branch" : branch === "bustan" ? "Bustan Al Mustazill Branch" : "Al Haram Branch");
  english.lang = "en";
  english.dir = "ltr";
  branchLabel.append(arabic, english);
  const title = create("h1", "sm-welcome__title", "حيّاكم في سويق");
  title.lang = "ar";
  const titleEnglish = create("p", "sm-welcome__title-en", "Welcome to Saweeg");
  titleEnglish.lang = "en";
  titleEnglish.dir = "ltr";
  const instructions = create("p", "sm-welcome__instruction");
  const instructionArabic = create("span", undefined, "اختر لغتك لعرض المينيو");
  instructionArabic.lang = "ar";
  const instructionEnglish = create("span", undefined, "Choose your language to view the menu");
  instructionEnglish.lang = "en";
  instructionEnglish.dir = "ltr";
  instructions.append(instructionArabic, instructionEnglish);
  const grid = create("nav", "sm-lang-grid " + (branch === "haram" ? "sm-lang-grid--many" : "sm-lang-grid--pair"));
  grid.setAttribute("aria-label", "اختيار اللغة / Language");
  const languages = branch === "haram" ? haramLocales.map((locale) => {
    const entry = getHaramLocale(locale);
    return { locale, label: entry.nativeLabel, direction: entry.direction };
  }) : [
    { locale: "ar", label: "العربية", direction: "rtl" as const },
    { locale: "en", label: "English", direction: "ltr" as const }
  ];
  for (const language of languages) {
    const link = create("a", "sm-lang-card", language.label);
    link.href = localePath(language.locale);
    link.lang = language.locale;
    link.dir = language.direction;
    link.dataset.script = scriptFor(language.locale);
    grid.append(link);
  }
  inner.append(branchLabel, create("span", "sm-welcome__divider"), title, titleEnglish, instructions, grid);
  page.append(inner);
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
  const card = create("article", item.image ? "sm-card" : "sm-card sm-card--text");
  card.dataset.productId = item.id;
  card.dataset.catalogId = item.catalogId;
  const text = create("div", "sm-card__text");
  const name = create("h3", "sm-name", item.name);
  text.append(name);
  if (item.quantity) text.append(create("p", "sm-detail", item.quantity));
  if (item.note) text.append(create("p", "sm-detail", item.note));
  const price = create("p", "sm-price", priceLabel(item.price));
  const addition = getIceCreamNutsAddition(item.id, document.documentElement.lang);
  const additionLine = addition ? create("p", "menu-addition") : undefined;
  if (addition && additionLine) {
    additionLine.append(
      create("span", undefined, addition.label),
      create("bdi", "menu-addition__price", addition.price)
    );
  }
  if (!item.image) {
    card.append(text, price);
    if (additionLine) card.append(additionLine);
    return card;
  }
  const media = create("div", "sm-card__media");
  const image = create("img") as HTMLImageElement;
  image.src = assetUrl("assets/products/" + item.image.file);
  image.alt = imageAlt(item.name);
  image.loading = "lazy";
  image.decoding = "async";
  image.style.objectFit = "contain";
  image.style.objectPosition = item.image.position;
  const body = create("div", "sm-card__body");
  body.append(text, price);
  if (additionLine) body.append(additionLine);
  image.addEventListener("error", () => {
    media.remove();
    body.remove();
    card.classList.add("sm-card--text");
    card.append(text, price);
    if (additionLine) card.append(additionLine);
  }, { once: true });
  media.append(image);
  card.append(media, body);
  return card;
};

const renderMenu = (locale: string): void => {
  const harbor = branch === "haram";
  if (harbor && !(haramLocales as readonly string[]).includes(locale)) { location.replace(selectorPath); return; }
  if (!harbor && locale !== "ar" && locale !== "en") { location.replace(selectorPath); return; }
  const sharedLocale = locale as Language;
  const harborCopy = harbor ? getHaramLocale(locale as HaramLocale) : undefined;
  const direction = harborCopy?.direction ?? (sharedLocale === "ar" ? "rtl" : "ltr");
  const name = harborCopy?.branchName ?? branchName(sharedLocale);
  const logoAlt = harborCopy?.logoAlt ?? (sharedLocale === "ar" ? "شعار سويق" : "Saweeg logo");
  const menuCategories: IpadCategory[] = harbor
    ? haramCategoryIds.map((id) => ({
      id,
      name: harborCopy!.categories[id],
      items: haramMenuItems.filter((item) => item.category === id).map((item: HaramMenuItem) => ({
        id: item.id, catalogId: item.catalogId, name: haramProductName(harborCopy!, item.id), price: item.price, image: item.image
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

  setDocumentLanguage(locale, direction);
  const title = harborCopy?.menuTitle ?? (sharedLocale === "ar" ? "قائمة سويق" : "Saweeg Menu");
  document.title = title + " | " + name;
  const priceLabel = harborCopy?.priceLabel ?? ((price: number) => sharedLocale === "ar" ? price + " ر.س" : "SAR " + price);
  const imageAlt = harborCopy?.imageAlt ?? ((itemName: string) => sharedLocale === "ar" ? "صورة " + itemName : itemName + " product photo");
  const vat = harborCopy?.vatNotice ?? (sharedLocale === "ar" ? "جميع الأسعار بالريال السعودي وتشمل ضريبة القيمة المضافة" : "All prices are in Saudi riyals and include VAT");
  const page = create("div", "sm-menu");
  const top = create("div", "sm-top");
  const header = create("header", "sm-header");
  const brand = create("a", "sm-header__brand");
  brand.href = selectorPath;
  brand.setAttribute("aria-label", name);
  addLogo(brand, "sm-logo", "");
  brand.append(create("p", "sm-header__branch", name));
  const changeLanguage = create("a", "sm-lang-control", harborCopy?.changeLanguage ?? (sharedLocale === "ar" ? "تغيير اللغة" : "Change language"));
  changeLanguage.href = selectorPath;
  header.append(brand, changeLanguage);
  const categoryNav = create("nav", "sm-cats");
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
      const row = create("li");
      row.append(renderItem(item, priceLabel, imageAlt));
      grid.append(row);
    }
    section.append(heading, grid);
    content.append(section);
    sections.push(section);
  }
  content.append(create("p", "sm-footnote", vat));
  top.append(header, categoryNav);
  page.append(top, content);
  root.replaceChildren(page);
  window.scrollTo(0, 0);

  const setActive = (index: number): void => {
    buttons.forEach((button, i) => button.setAttribute("aria-current", i === index ? "true" : "false"));
    const active = buttons[index];
    if (!active) return;
    const navBox = categoryNav.getBoundingClientRect();
    const buttonBox = active.getBoundingClientRect();
    if (buttonBox.left < navBox.left || buttonBox.right > navBox.right) {
      categoryNav.scrollBy({ left: buttonBox.left + buttonBox.width / 2 - (navBox.left + navBox.width / 2), behavior: "smooth" });
    }
  };
  let lockActiveUntil = 0;
  buttons.forEach((button, index) => button.addEventListener("click", () => {
    lockActiveUntil = Date.now() + 900;
    const target = sections[index];
    if (target) target.scrollIntoView({ block: "start", behavior: "smooth" });
    setActive(index);
  }));
  let scrollFrame = 0;
  let timeout = 0;
  const reset = (): void => location.replace(selectorPath);
  const resetInactivity = (): void => {
    window.clearTimeout(timeout);
    timeout = window.setTimeout(reset, 180000);
  };
  const onScroll = (): void => {
    resetInactivity();
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      if (Date.now() < lockActiveUntil) return;
      const offset = top.getBoundingClientRect().height + 40;
      let activeIndex = 0;
      sections.forEach((section, index) => { if (section.getBoundingClientRect().top - offset <= 0) activeIndex = index; });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) activeIndex = sections.length - 1;
      setActive(activeIndex);
    });
  };
  const interactionEvents = ["pointerdown", "touchstart", "keydown"] as const;
  for (const event of interactionEvents) window.addEventListener(event, resetInactivity, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  const cleanup = (): void => {
    window.clearTimeout(timeout);
    if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    for (const event of interactionEvents) window.removeEventListener(event, resetInactivity);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pagehide", cleanup);
  };
  window.addEventListener("pagehide", cleanup, { once: true });
  setActive(0);
  resetInactivity();
};

if (pageKind === "welcome" || !localeValue) renderWelcome();
else renderMenu(localeValue);
