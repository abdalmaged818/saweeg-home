// Computed-color contract of the approved Saweeg digital color system (docs/brand/Saweeg-Digital-Colors.css).
// Shared by tests/color-system-browser.mjs (built site) and the live verification; runs inside the page.
export const colorChecks = {
  "/": [
    ["body", "background-color", "#F6F4EE"], ["body", "color", "#252D25"],
    [".welcome-strip", "background-color", "#3D493C"], [".welcome-strip", "color", "#E9E5DB"],
    [".site-header", "background-color", "#F6F4EE"], [".site-header", "border-bottom-color", "#DDD7C9"],
    [".desktop-nav a:not([aria-current])", "color", "#465345"], [".language-link", "color", "#3D493C"], [".language-link", "border-top-color", "#C9C1AE"],
    [".header-store", "background-color", "#3D493C"], [".header-store", "color", "#FFFFFF"],
    [".destination-card .button-primary, .destination-gate__cta, .button-primary", "background-color", "#3D493C"],
    [".icon-chip", "background-color", "#EFF1EC"], [".icon-chip", "color", "#3D493C"],
    [".site-footer", "background-color", "#3D493C"], [".site-footer", "color", "#E9E5DB"], [".footer-nav h2", "color", "#CEB585"],
    [".footer-nav a", "color", "#F6F4EE"], [".footer-bottom", "color", "#B9BDB2"]
  ],
  "/menu/?branch=bustan": [
    ["body", "background-color", "#F6F4EE"], [".category-navigation a:not([aria-current='true'])", "background-color", "#FFFFFF"],
    [".category-navigation a:not([aria-current='true'])", "color", "#3D493C"], [".category-navigation a:not([aria-current='true'])", "border-top-color", "#DDD7C9"],
    [".category-navigation a[aria-current='true']", "background-color", "#3D493C"], [".category-navigation a[aria-current='true']", "color", "#FFFFFF"],
    [".product-card", "background-color", "#FFFFFF"], [".product-card__name", "color", "#252D25"], [".product-card__price", "color", "#6B5430"],
    [".menu-addition", "color", "#465345"], [".menu-addition__price", "color", "#6B5430"]
  ],
  "/menu/haram/ar/": [
    ["body", "background-color", "#F6F4EE"], [".haram-category-nav a[aria-current='true']", "background-color", "#3D493C"],
    [".haram-product", "background-color", "#FFFFFF"], [".haram-product__name", "color", "#252D25"], [".haram-product__price", "color", "#6B5430"],
    [".site-footer", "background-color", "#3D493C"]
  ],
  "/menu/ipad/maqsed/": [["html", "background-color", "#F6F4EE"], [".sm-lang-card", "background-color", "#FFFFFF"], [".sm-welcome__title", "color", "#3D493C"]],
  "/menu/ipad/bustan/": [["html", "background-color", "#F6F4EE"], [".sm-lang-card", "background-color", "#FFFFFF"], [".sm-welcome__title", "color", "#3D493C"]],
  "/menu/ipad/haram/": [["html", "background-color", "#F6F4EE"], [".sm-lang-card", "background-color", "#FFFFFF"], [".sm-welcome__title", "color", "#3D493C"]],
  ...Object.fromEntries(["/menu/ipad/maqsed/ar/", "/menu/ipad/bustan/en/", "/menu/ipad/haram/fr/"].map((route) => [route, [
    ["html", "background-color", "#F6F4EE"], [".sm-header", "background-color", "#F6F4EE"],
    [".sm-chip[aria-current='true']", "background-color", "#3D493C"], [".sm-chip[aria-current='true']", "color", "#FFFFFF"],
    [".sm-chip:not([aria-current='true'])", "background-color", "#FFFFFF"], [".sm-card", "background-color", "#FFFFFF"],
    [".sm-name", "color", "#252D25"], [".sm-price", "color", "#6B5430"], [".sm-section__title", "color", "#3D493C"],
    [".sm-closing__card", "background-color", "#3D493C"]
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
