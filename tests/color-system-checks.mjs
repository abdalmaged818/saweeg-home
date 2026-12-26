// Winter menu release (2026-12-26): ordinary cards are checked without the winter card, which has its own accent rows.
// Computed-color contract of the approved Saweeg winter color system (docs/brand/06_Saweeg_Winter_Digital_Colors.css).
// Shared by tests/color-system-browser.mjs (built site) and the live verification; runs inside the page.
export const colorChecks = {
  "/": [
    ["body", "background-color", "#F5E8D9"], ["body", "color", "#3F4A3D"],
    [".welcome-strip", "background-color", "#8C4638"], [".welcome-strip", "color", "#F5E8D9"],
    [".site-header", "background-color", "#F5E8D9"], [".site-header", "border-bottom-color", "#DCC4A8"],
    [".desktop-nav a:not([aria-current])", "color", "#4D5A4A"], [".desktop-nav a[aria-current]", "background-color", "#F1DDD5"], [".desktop-nav a[aria-current]", "color", "#5C2E25"],
    [".language-link", "color", "#3F4A3D"], [".language-link", "border-top-color", "#4D5A4A"],
    [".header-store", "background-color", "#8C4638"], [".header-store", "color", "#FBF6F0"],
    [".destination-card .button-primary, .destination-gate__cta, .button-primary", "background-color", "#8C4638"],
    [".destination-card .button-primary, .destination-gate__cta, .button-primary", "color", "#FBF6F0"],
    [".destination-gate", "background-color", "#FBF6F0"], [".icon-chip", "background-color", "#EBD9C4"], [".icon-chip", "color", "#3F4A3D"],
    [".site-footer", "background-color", "#323B30"], [".site-footer", "color", "#F5E8D9"], [".footer-nav h2", "color", "#DEB37A"],
    [".footer-nav a", "color", "#F5E8D9"], [".footer-bottom", "color", "#F5E8D9"]
  ],
  "/menu/?branch=bustan": [
    ["body", "background-color", "#F5E8D9"], [".category-navigation a:not([aria-current='true'])", "background-color", "#FBF6F0"],
    [".category-navigation a:not([aria-current='true'])", "color", "#3F4A3D"], [".category-navigation a:not([aria-current='true'])", "border-top-color", "#DCC4A8"],
    [".category-navigation a[aria-current='true']", "background-color", "#F1DDD5"], [".category-navigation a[aria-current='true']", "color", "#5C2E25"],
    [".category-navigation a[aria-current='true']", "border-top-color", "#8C4638"],
    [".product-card:not(.pe-card--winter)", "background-color", "#FBF6F0"], [".pe-card--winter", "background-color", "#8C4638"], [".pe-card--winter h3", "color", "#F5E8D9"], [".product-card:not(.pe-card--winter) .product-card__name", "color", "#3F4A3D"], [".product-card:not(.pe-card--winter) .product-card__price", "color", "#8C4638"],
    [".menu-addition", "color", "#4D5A4A"], [".menu-addition__price", "color", "#8C4638"]
  ],
  "/menu/haram/ar/": [
    ["body", "background-color", "#F5E8D9"], [".haram-category-nav a[aria-current='true']", "background-color", "#F1DDD5"],
    [".haram-category-nav a[aria-current='true']", "color", "#5C2E25"],
    [".haram-product:not(.pe-card--winter)", "background-color", "#FBF6F0"], [".pe-card--winter", "background-color", "#8C4638"], [".haram-product:not(.pe-card--winter) .haram-product__name", "color", "#3F4A3D"], [".haram-product:not(.pe-card--winter) .haram-product__price", "color", "#8C4638"],
    [".destination-card--store", "background-color", "#3F4A3D"], [".destination-card--store h2", "color", "#F5E8D9"],
    [".site-footer", "background-color", "#323B30"]
  ],
  "/menu/ipad/maqsed/": [["html", "background-color", "#F5E8D9"], [".sm-lang-card", "background-color", "#FBF6F0"], [".sm-welcome__title", "color", "#3F4A3D"]],
  "/menu/ipad/bustan/": [["html", "background-color", "#F5E8D9"], [".sm-lang-card", "background-color", "#FBF6F0"], [".sm-welcome__title", "color", "#3F4A3D"]],
  "/menu/ipad/haram/": [["html", "background-color", "#F5E8D9"], [".sm-lang-card", "background-color", "#FBF6F0"], [".sm-welcome__title", "color", "#3F4A3D"]],
  ...Object.fromEntries(["/menu/ipad/maqsed/ar/", "/menu/ipad/bustan/en/", "/menu/ipad/haram/fr/"].map((route) => [route, [
    ["html", "background-color", "#F5E8D9"], [".sm-header", "background-color", "#F5E8D9"],
    [".sm-chip[aria-current='true']", "background-color", "#F1DDD5"], [".sm-chip[aria-current='true']", "color", "#5C2E25"],
    [".sm-chip:not([aria-current='true'])", "background-color", "#FBF6F0"], [".sm-card:not(.pe-card--winter)", "background-color", "#FBF6F0"], [".pe-card--winter", "background-color", "#8C4638"],
    [".sm-card:not(.pe-card--winter) .sm-name", "color", "#3F4A3D"], [".sm-card:not(.pe-card--winter) .sm-price", "color", "#8C4638"], [".sm-section__title", "color", "#3F4A3D"],
    [".sm-closing__card", "background-color", "#3F4A3D"], [".sm-closing__text", "color", "#F5E8D9"]
  ]]))
};

/** In-page: returns [selector, property, expected, actual] for every mismatch (and for missing elements). */
export const runColorChecks = (checks) => {
  const hex = (value) => {
    const m = value.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
    if (!m) return value;
    const h = "#" + [m[1], m[2], m[3]].map((n) => Math.round(Number(n)).toString(16).padStart(2, "0")).join("").toUpperCase();
    return m[4] !== undefined && Number(m[4]) < 1 ? `${h}/${m[4]}` : h;
  };
  const failures = [];
  for (const [selector, property, expected] of checks) {
    const element = document.querySelector(selector);
    if (!element) { failures.push([selector, property, expected, "missing"]); continue; }
    const actual = hex(getComputedStyle(element).getPropertyValue(property));
    if (actual !== expected) failures.push([selector, property, expected, actual]);
  }
  return failures;
};
