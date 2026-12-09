import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { ipadMenuDocument, ipadWelcomeDocument } from "../src/menu/ipad-copy.ts";

const branches = ["maqsed", "bustan", "haram"] as const;
const commonLocales = ["ar", "en"] as const;
const haramLocales = ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"] as const;
const esc = (value: string): string => value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[char] ?? char);
/** Server-sent HTML already carries the final language, direction, script and localized title (SAW-15). */
const page = (branch: typeof branches[number], locale?: string): string => {
 const isSelector = !locale;
 const meta = isSelector ? ipadWelcomeDocument(branch) : ipadMenuDocument(branch, locale);
 return '<!doctype html>\n<html lang="' + meta.lang + '" dir="' + meta.direction + '" data-script="' + meta.script + '">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">\n<meta name="robots" content="noindex,nofollow">\n<meta name="theme-color" content="#f7f5ef">\n<title>' + esc(meta.title) + '</title>\n</head>\n<body data-ipad-branch="' + branch + '" data-ipad-page="' + (isSelector ? "welcome" : "menu") + '"' + (locale ? ' data-ipad-locale="' + locale + '"' : "") + '>\n<div id="app"><main><h1>' + esc(meta.title) + '</h1></main></div>\n<script type="module" src="/src/menu/ipad-main.ts"></script>\n</body>\n</html>\n';
};

export const ipadRouteFallbackMarker = "ipad-branch-route-fallback";

/**
 * Kiosk isolation for GitHub Pages' single root 404.html.
 * An unknown path below a recognised iPad branch (/menu/ipad/{branch}/...) returns to that
 * branch's language selector before the general 404 page is painted. The branch must be a
 * complete path segment from the explicit allowlist, so /menu/ipad/maqsedx/ and
 * /menu/ipad/foo/ keep the normal 404 and never select another branch. The selector itself
 * is never redirected to itself, so no redirect loop is possible.
 */
export const ipadRouteFallbackScript = (): string =>
 '<script id="' + ipadRouteFallbackMarker + '">(()=>{const p=location.pathname.split("/");const b=p[3];' +
 'if(p[1]==="menu"&&p[2]==="ipad"&&' + JSON.stringify(branches) + '.includes(b)&&location.pathname!=="/menu/ipad/"+b+"/")' +
 '{document.documentElement.style.visibility="hidden";location.replace("/menu/ipad/"+b+"/");}})();</script>';

const staleFallback = new RegExp('<script id="' + ipadRouteFallbackMarker + '">[\\s\\S]*?</script>', "g");

/** Replaces any previous (possibly broken) fallback and inserts exactly one current copy in <head>. */
export const injectIpadRouteFallback = (html: string): string => {
 const clean = html.replace(staleFallback, "");
 if (!clean.includes("</head>")) throw new Error("404.html has no </head> for the iPad route fallback.");
 return clean.replace("</head>", ipadRouteFallbackScript() + "</head>");
};

export const generateIpadPages = async (projectRoot: string): Promise<void> => {
 for (const branch of branches) {
  const route = resolve(projectRoot, "menu", "ipad", branch);
  await mkdir(route, { recursive: true });
  await writeFile(resolve(route, "index.html"), page(branch), "utf8");
  const locales: readonly string[] = branch === "haram" ? haramLocales : commonLocales;
  for (const locale of locales) {
   const localeRoute = resolve(route, locale);
   await mkdir(localeRoute, { recursive: true });
   await writeFile(resolve(localeRoute, "index.html"), page(branch, locale), "utf8");
  }
 }
 const notFoundPath = resolve(projectRoot, "404.html");
 const current = await readFile(notFoundPath, "utf8");
 await writeFile(notFoundPath, injectIpadRouteFallback(current), "utf8");
 console.log("Generated 3 iPad branch selectors and 14 localized menus.");
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
 await generateIpadPages(projectRoot);
}
