import { menuBasePath } from "../config/site";
import { bindReturnNavigation } from "../../components/return-navigation.ts";
import { getMessages } from "../i18n";
import {
  menuFragments,
  renderCategoryNavigation,
  renderExtras,
  renderMenuPage,
  renderMenuSections,
  type MenuPageOptions
} from "../templates/menu-page";
import { bindSectionNavigation, stickBelow, type SectionNavigation } from "./section-navigation";
import type { AppState, BranchId, Language } from "../types/menu";
import { bindBranchSwitcher } from "./branch-switcher";
import { attachImageFallbacks } from "./image-fallback";
import { refreshLanguageLinks } from "./language-switcher";
import { bindMobileMenu } from "./mobile-menu";

const storageKey = "saweeg:selected-branch";

const validBranch = (value: string | null): BranchId | null =>
  value === "maqsed" || value === "bustan" ? value : null;

const storeBranch = (branch: BranchId): void => {
  try {
    localStorage.setItem(storageKey, branch);
  } catch {
    // URL state remains authoritative when storage is unavailable.
  }
};

const getInitialState = (fixedBranch?: BranchId): AppState => {
  const params = new URLSearchParams(window.location.search);
  const language: Language =
    document.documentElement.lang === "en" ? "en" : "ar";

  return {
    language,
    branch: fixedBranch ?? validBranch(params.get("branch")) ?? "maqsed"
  };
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

  const state = getInitialState(options.fixedBranch);
  const refs = renderMenuPage(root, state, options);
  bindMobileMenu(refs.mobileMenuButton, refs.mobileMenu, state.language);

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
  let navigation: SectionNavigation | undefined;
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

  const changeBranch = (branch: BranchId): void => {
    if (state.branch === branch) {
      return;
    }
    state.branch = branch;
    storeBranch(branch);
    syncUrl(state, "push", options.fixedBranch);
    refreshContent();
  };

  if (!options.fixedBranch) {
    bindBranchSwitcher(root, changeBranch);
  }

  window.addEventListener("popstate", () => {
    const branch = options.fixedBranch ?? validBranch(new URLSearchParams(window.location.search).get("branch")) ?? "maqsed";
    if (branch !== state.branch) {
      state.branch = branch;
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
