import { productCopyFor, type ContentLocale } from "../content/product-copy.ts";
import { productDialogLabels } from "../content/brand-story.ts";
import { createAdditionLine } from "./addition-line.ts";
import { createStoreReference, labelBranchPrice, priceComparisonFor } from "./price-comparison.ts";
import { applyProductImage, resolveProductPhoto } from "./product-image.ts";
import type { BranchId } from "../types/menu";

/**
 * Product details dialog shared by every menu (public Al-Maqsad/Bustan, public Al-Haram, all iPad menus).
 *
 * - Cards stay in the page; each gets one stretched button (createProductOpenButton) that opens this
 *   dialog. Nothing is ordered or selected: the dialog only shows the product.
 * - Content: larger photograph (same catalogId / resolveProductPhoto as the card), name, price from the
 *   page's own formatter, serving (hidden when the name already says it), the full localized
 *   description from content/product-copy.ts, and for eligible ice cream the optional nuts addition.
 * - A native modal <dialog>: the rest of the page is inert, focus stays inside, Escape closes it.
 *   Back closes it too (one same-URL history entry, removed again on every other way of closing).
 * - The page's scroll position, branch, language and category are never changed; focus returns to the
 *   card that opened it. Page scrolling is locked while it is open (also in WebKit).
 */


export interface ProductDetailEntry {
  /** Stable variant key: photo (catalog-images.ts) and copy (product-copy.ts). */
  catalogId: string;
  /** Record id, used only for the ice-cream addition rule (data/ice-cream-additions.ts). */
  productId: string;
  name: string;
  price: number;
  priceLabel: (price: number) => string;
  locale: ContentLocale;
  direction: "rtl" | "ltr";
  branch: BranchId;
}

export interface ProductDetailOptions {
  /** "kiosk" adds the iPad sheet styling; "public" is the website. */
  variant: "public" | "kiosk";
  /** `sizes` for the dialog photograph. */
  imageSizes: string;
  /**
   * When false the host page calls handlePopState() first in its own popstate listener (the public
   * menu, whose listener otherwise reacts to history steps). Default true: the dialog listens itself.
   */
  listenToHistory?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

export interface ProductDetailController {
  open: (entry: ProductDetailEntry, trigger: HTMLElement) => void;
  /**
   * Shows another dialog (the iPad story) with the same modal behaviour: scroll lock, inert page, focus
   * return, Escape and Back. Its close controls call close().
   */
  show: (element: HTMLDialogElement, trigger: HTMLElement) => void;
  close: () => void;
  /** Closes any open dialog and resolves once its history entry is gone (used before the kiosk reset). */
  settle: () => Promise<void>;
  isOpen: () => boolean;
  /** Returns true when the history step belonged to the dialog (the host must then ignore it). */
  handlePopState: () => boolean;
}

const historyFlag = "saweegProductDialog";

const create = <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};

const svg = (paths: string): SVGSVGElement => {
  const ns = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(ns, "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", paths);
  icon.append(path);
  return icon;
};

const normalise = (text: string): string => text.toLocaleLowerCase().replace(/[\s ]+/g, " ").trim();

/** The serving line is left out when the name already contains the same words (e.g. "… - كوب" / "كوب"). */
export const servingRepeatsName = (name: string, serving: string): boolean => normalise(name).includes(normalise(serving));

const flaggedState = (): boolean => Boolean((history.state as Record<string, unknown> | null)?.[historyFlag]);
const withoutFlag = (): Record<string, unknown> | null => {
  const state = history.state as Record<string, unknown> | null;
  if (!state || typeof state !== "object") return state;
  const { [historyFlag]: _removed, ...rest } = state;
  return rest;
};

/**
 * The stretched, accessible open control placed inside a card. Its accessible name repeats what the
 * card shows (name, price and, for eligible ice cream, the addition) so the card is announced once.
 */
export const createProductOpenButton = (label: string, cueLabel: string): HTMLButtonElement => {
  const button = create("button", "pe-open");
  button.type = "button";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-label", label);
  button.title = cueLabel;
  return button;
};

/** Small decorative "more" cue on the photograph (the button carries the accessible name). */
export const createProductCue = (): HTMLElement => {
  const cue = create("span", "pe-cue");
  cue.setAttribute("aria-hidden", "true");
  cue.append(svg("M12 5v14M5 12h14"));
  return cue;
};

export const createProductDetail = (options: ProductDetailOptions): ProductDetailController => {
  let dialog: HTMLDialogElement | undefined;
  let trigger: HTMLElement | undefined;
  let savedScroll = 0;
  let expectingPop = false;
  let settled: (() => void) | undefined;

  // A reload or Forward onto a dialog history entry never reopens anything: drop the stale flag.
  if (flaggedState()) history.replaceState(withoutFlag(), "", location.href);

  // The dialog's history step must never move the page: with automatic scroll restoration a browser may
  // re-apply an older position or scroll to the URL fragment when the step is undone.
  let previousRestoration: ScrollRestoration | undefined;
  const holdRestoration = (): void => {
    if (previousRestoration === undefined) previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
  };
  const releaseRestoration = (): void => {
    if (previousRestoration !== undefined) history.scrollRestoration = previousRestoration;
    previousRestoration = undefined;
  };
  const restoreScroll = (): void => {
    if (Math.abs(window.scrollY - savedScroll) > 0.5) window.scrollTo({ top: savedScroll, behavior: "instant" });
  };
  /**
   * After the dialog's history step is undone, some engines still scroll to the URL fragment (smoothly, if the
   * page asks for smooth scrolling). Scrolling is made instant for the step and the saved position is
   * re-applied for two frames, then everything returns to the page's own settings.
   */
  const pinScrollAfterHistoryStep = (): void => {
    const root = document.documentElement;
    restoreScroll();
    requestAnimationFrame(() => {
      restoreScroll();
      requestAnimationFrame(() => {
        restoreScroll();
        root.classList.remove("pe-history-step");
        releaseRestoration();
      });
    });
  };

  const lockScroll = (): void => {
    savedScroll = window.scrollY;
    const root = document.documentElement;
    const gutter = window.innerWidth - root.clientWidth;
    root.classList.add("pe-scroll-locked");
    if (gutter > 0) document.body.style.paddingInlineEnd = `${gutter}px`;
  };

  const unlockScroll = (): void => {
    document.documentElement.classList.remove("pe-scroll-locked");
    document.body.style.removeProperty("padding-inline-end");
    restoreScroll();
  };

  const finish = (fromHistory: boolean): void => {
    if (!dialog) return;
    const closing = dialog;
    dialog = undefined;
    // Removed while open instead of close(): close() would let the browser restore focus to the card
    // itself, without preventScroll, which can scroll the page (smoothly) after the dialog has gone.
    closing.remove();
    unlockScroll();
    trigger?.focus({ preventScroll: true });
    trigger = undefined;
    if (!fromHistory && flaggedState()) {
      document.documentElement.classList.add("pe-history-step");
      expectingPop = true;
      history.back();
    } else if (fromHistory) {
      pinScrollAfterHistoryStep();
    } else {
      releaseRestoration();
    }
    options.onClose?.();
  };

  const build = (entry: ProductDetailEntry): HTMLDialogElement => {
    const labels = productDialogLabels[entry.locale];
    const copy = productCopyFor(entry.catalogId, entry.locale, entry.branch);
    const element = create("dialog", `pe-dialog pe-dialog--${options.variant}`);
    element.lang = entry.locale;
    element.dir = entry.direction;
    const titleId = `pe-dialog-title-${entry.productId}`;
    element.setAttribute("aria-labelledby", titleId);
    element.dataset.productDialog = entry.catalogId;

    const sheet = create("div", "pe-dialog__sheet");
    const close = create("button", "pe-dialog__close");
    close.type = "button";
    close.setAttribute("aria-label", labels.close);
    close.title = labels.close;
    close.append(svg("M6 6l12 12M18 6L6 18"));
    close.addEventListener("click", () => finish(false));

    const scroller = create("div", "pe-dialog__scroll");
    const photo = resolveProductPhoto(entry.catalogId);
    if (photo) {
      const media = create("div", "pe-dialog__media");
      const image = create("img", "pe-dialog__image");
      image.alt = "";
      // Loaded only now, when the visitor asked for it; the card photo is usually already cached.
      applyProductImage(image, photo.image.file, { sizes: options.imageSizes, loading: "eager", fetchPriority: "high" });
      image.style.objectFit = photo.image.fit;
      image.style.objectPosition = photo.image.position;
      image.addEventListener("error", () => {
        media.remove();
        element.classList.add("pe-dialog--text");
      }, { once: true });
      media.append(image);
      scroller.append(media);
    } else {
      element.classList.add("pe-dialog--text");
    }

    const body = create("div", "pe-dialog__body");
    const title = create("h2", "pe-dialog__name", entry.name);
    title.id = titleId;
    const price = create("p", "pe-dialog__price", entry.priceLabel(entry.price));
    body.append(title, price);
    // Same comparison as the card: labelled branch price, then the quieter online-store reference.
    const comparison = priceComparisonFor(entry.catalogId, entry.price, entry.locale, entry.priceLabel);
    if (comparison) {
      labelBranchPrice(price, comparison);
      price.after(createStoreReference(comparison, "pe-dialog__store-price"));
    }
    if (copy.serving && !servingRepeatsName(entry.name, copy.serving)) {
      const serving = create("p", "pe-dialog__serving");
      const label = create("span", "pe-visually-hidden", `${labels.serving}: `);
      serving.append(label, copy.serving);
      body.append(serving);
    }
    if (copy.description) body.append(create("p", "pe-dialog__description", copy.description));
    const addition = createAdditionLine(entry.productId, entry.locale, entry.direction, entry.priceLabel);
    if (addition) {
      const block = create("div", "pe-dialog__addition");
      block.append(addition, create("p", "pe-dialog__addition-note", labels.additionOptional));
      body.append(block);
    }
    scroller.append(body);
    sheet.append(close, scroller);
    element.append(sheet);

    return element;
  };

  const wire = (element: HTMLDialogElement): void => {
    element.addEventListener("cancel", (event) => {
      event.preventDefault();
      finish(false);
    });
    // A press on the dimmed area outside the sheet closes it (not a press that starts inside).
    let downOutside = false;
    element.addEventListener("pointerdown", (event) => { downOutside = event.target === element; });
    element.addEventListener("click", (event) => {
      if (downOutside && event.target === element) finish(false);
      downOutside = false;
    });
    // Keep Tab inside the dialog even where a browser lets focus reach its own controls.
    element.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = [...element.querySelectorAll<HTMLElement>("button, [href], [tabindex]:not([tabindex='-1'])")];
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
  };

  const show = (element: HTMLDialogElement, from: HTMLElement): void => {
    if (dialog) finish(true);
    trigger = from;
    lockScroll();
    dialog = element;
    wire(element);
    document.body.append(element);
    element.showModal();
    element.querySelector<HTMLElement>(".pe-dialog__close")?.focus({ preventScroll: true });
    holdRestoration();
    if (!flaggedState()) history.pushState({ ...(history.state ?? {}), [historyFlag]: element.dataset.productDialog ?? "dialog" }, "", location.href);
    options.onOpen?.();
  };

  const open = (entry: ProductDetailEntry, from: HTMLElement): void => show(build(entry), from);

  const settle = (): Promise<void> => new Promise<void>((resolve) => {
    if (!dialog && !flaggedState()) { resolve(); return; }
    const timer = window.setTimeout(() => { settled = undefined; resolve(); }, 400);
    settled = () => { window.clearTimeout(timer); settled = undefined; resolve(); };
    if (dialog) finish(false);
    else { holdRestoration(); document.documentElement.classList.add("pe-history-step"); savedScroll = window.scrollY; expectingPop = true; history.back(); }
  });

  const handlePopState = (): boolean => {
    if (expectingPop) {
      expectingPop = false;
      pinScrollAfterHistoryStep();
      settled?.();
      return true;
    }
    if (dialog) {
      document.documentElement.classList.add("pe-history-step");
      finish(true);
      return true;
    }
    if (flaggedState()) {
      history.replaceState(withoutFlag(), "", location.href);
      return true;
    }
    return false;
  };

  if (options.listenToHistory !== false) window.addEventListener("popstate", () => { handlePopState(); });

  return {
    open,
    show,
    settle,
    close: () => finish(false),
    isOpen: () => Boolean(dialog),
    handlePopState
  };
};

/** Accessible name for a card's open control: what the card shows, in reading order. */
export const productOpenLabel = (direction: "rtl" | "ltr", parts: (string | undefined)[]): string =>
  parts.filter(Boolean).join(direction === "rtl" ? "، " : ", ");
