import { menuBasePath } from "../config/site";
import { bindReturnNavigation } from "../../components/return-navigation.ts";
import { getMessages } from "../i18n";
import {
  menuFragments,
  renderCategoryNavigation,
  renderExtras,
  renderMenuPage,
  renderMenuSections,
  renderMenuSelectorPage,
  setProductDetailController,
  type MenuPageOptions
} from "../templates/menu-page";
import { bindSharedHeader } from "../../components/header-controller.ts";
import { bindSectionNavigation, stickBelow, type SectionNavigation } from "./section-navigation";
import type { AppState, BranchId, Language } from "../types/menu";
import { attachImageFallbacks } from "./image-fallback";
import { refreshLanguageLinks } from "./language-switcher";
import { createProductDetail } from "./product-detail.ts";
import { productImageSizes } from "./product-image.ts";

const validBranch = (value: string | null): BranchId | null =>
  value === "maqsed" || value === "bustan" ? value : null;

/**
 * Route decision for /menu/ and /menu/en/:
 * - no "branch" parameter (tracking parameters alone included): the branch selector;
 * - a valid public branch: that branch's menu (refresh and deep links keep working);
 * - any other value: the selector with a notice, never an unrelated branch.
 * Stored preferences are not consulted, so they cannot bypass the selector.
 */
export const resolveMenuRoute = (search: string, fixedBranch?: BranchId):
  { kind: "menu"; branch: BranchId } | { kind: "selector"; invalidBranch: boolean } => {
  if (fixedBranch) return { kind: "menu", branch: fixedBranch };
  const params = new URLSearchParams(search);
  if (!params.has("branch")) return { kind: "selector", invalidBranch: false };
  const branch = validBranch(params.get("branch"));
  return branch ? { kind: "menu", branch } : { kind: "selector", invalidBranch: true };
};

const syncUrl = (
  state: AppState,
  mode: "push" | "replace",
  fixedBranch?: BranchId
): void => {
  if (fixedBranch) return;
  const params = new URLSearchParams(window.location.search);
  params.set("branch", state.branch);
  const query = params.toString();
  const nextUrl = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  window.history[mode === "push" ? "pushState" : "replaceState"](
    { ...window.history.state, branch: state.branch,
      ...(mode === "push" ? { saweegPrevious: `${location.pathname}${location.search}${location.hash}` } : {}) },
    "",
    nextUrl
  );
};

/**
 * /menu/?branch=haram and /menu/en/?branch=haram (SAW-13): keep the page language (English goes to
 * /menu/haram/en/, Arabic to the Haram language selector as before), keep other query parameters,
 * and keep a fragment only when it names an Al-Haram menu section, so no broken anchor is created.
 */
export const haramRedirectFor = (current: { search: string; hash: string }, pageLanguage: string): string => {
  const query = new URLSearchParams(current.search);
  query.delete("branch");
  const hash = /^#haram-category-(iceCream|desserts|drinks|powders|boxes)$/.test(current.hash) ? current.hash : "";
  return `${menuBasePath}haram/${pageLanguage === "en" ? "en/" : ""}${query.size ? `?${query}` : ""}${hash}`;
};

export const initializeApp = (options: MenuPageOptions & { fixedBranch?: BranchId } = {}): void => {
  if (!options.fixedBranch && new URLSearchParams(location.search).get("branch") === "haram") {
    location.replace(haramRedirectFor(location, document.documentElement.lang));
    return;
  }
  const root = document.querySelector<HTMLElement>("#app");
  if (!root) {
    throw new Error("Application root is missing.");
  }

  const language: Language = document.documentElement.lang === "en" ? "en" : "ar";
  const route = resolveMenuRoute(location.search, options.fixedBranch);
  if (route.kind === "selector") {
    renderMenuSelectorPage(root, { language, invalidBranch: route.invalidBranch, query: location.search });
    bindSharedHeader(root);
    bindReturnNavigation(root);
    attachImageFallbacks(root);
    return;
  }

  const state: AppState = { language, branch: route.branch };
  let navigation: SectionNavigation | undefined;
  // One dialog for the page. Its history step is handled before the menu's own popstate logic, so
  // closing it with Back never scrolls, re-selects a category or changes the branch.
  const productDetail = createProductDetail({
    variant: "public",
    imageSizes: productImageSizes.publicDetail,
    listenToHistory: false,
    onClose: () => navigation?.refresh()
  });
  setProductDetailController(productDetail);
  const refs = renderMenuPage(root, state, options);
  bindSharedHeader(root);

  const refreshSelectionUi = (): void => {
    const messages = getMessages(state.language);
    root.querySelectorAll<HTMLButtonElement>("[data-branch]").forEach((button) => {
      const active = button.dataset.branch === state.branch;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
      const label = button.textContent?.trim() ?? "";
      button.setAttribute(
        "aria-label",
        active
          ? `${label}${state.language === "ar" ? "، " : ", "}${messages.branchActive}`
          : label
      );
    });

    refreshLanguageLinks(root, state);
  };

  const stickyBottom = stickBelow(refs.categoryNavigation, root.querySelector<HTMLElement>(".site-header"));
  const bindNavigation = (): void => {
    navigation?.destroy();
    const fragments = menuFragments(state, options.products);
    navigation = bindSectionNavigation({
      bar: refs.categoryNavigation,
      controls: [...refs.categoryNavigation.querySelectorAll<HTMLElement>("[data-section-link]")],
      sections: fragments.map((fragment) => root.querySelector<HTMLElement>(`[data-menu-section="${fragment}"]`)!),
      stickyBottom,
      fragments
    });
  };
  const fragmentIndex = (): number => menuFragments(state, options.products).indexOf(decodeURIComponent(location.hash.slice(1)));

  // Rebuilds products only for a branch change; category navigation never calls this (SAW-02).
  const refreshContent = (): void => {
    renderCategoryNavigation(refs.categoryNavigation, state, options.products);
    renderMenuSections(refs.menuSections, state, options.products);
    renderExtras(refs.extrasList, state, options.extras);
    attachImageFallbacks(refs.menuSections);
    refreshSelectionUi();
    bindNavigation();
  };

  window.addEventListener("popstate", () => {
    if (productDetail.handlePopState()) return;
    const next = resolveMenuRoute(window.location.search, options.fixedBranch);
    // History entries without a valid branch belong to the selector: re-route, never guess a branch.
    if (next.kind === "selector") {
      location.reload();
      return;
    }
    if (next.branch !== state.branch) {
      state.branch = next.branch;
      refreshContent();
      return;
    }
    // Same branch: a fragment-only history step scrolls to that section without rebuilding.
    const index = fragmentIndex();
    if (index >= 0) navigation?.select(index);
  });

  syncUrl(state, "replace", options.fixedBranch);
  bindReturnNavigation(root);
  refreshSelectionUi();
  attachImageFallbacks(root);
  bindNavigation();
  // Direct links such as /menu/?branch=maqsed#category-ready keep working.
  const initial = fragmentIndex();
  if (initial >= 0) requestAnimationFrame(() => navigation?.select(initial, false));
};
