import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

const branches = ["maqsed", "bustan", "haram"] as const;
const commonLocales = ["ar", "en"] as const;
const haramLocales = ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"] as const;
const esc = (value: string): string => value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[char] ?? char);
const names = { maqsed: "فرع المقصد", bustan: "فرع بستان المستظل", haram: "فرع الحرم" } as const;
const page = (branch: typeof branches[number], locale?: string): string => {
 const isSelector = !locale;
 const title = isSelector ? names[branch] + " | سويق" : (branch === "haram" ? "قائمة الحرم | سويق" : "قائمة سويق | " + names[branch]);
 return '<!doctype html>\n<html lang="' + (locale ?? "ar") + '" dir="rtl">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">\n<meta name="robots" content="noindex,nofollow">\n<meta name="theme-color" content="#f7f5ef">\n<title>' + esc(title) + '</title>\n</head>\n<body data-ipad-branch="' + branch + '" data-ipad-page="' + (isSelector ? "welcome" : "menu") + '"' + (locale ? ' data-ipad-locale="' + locale + '"' : "") + '>\n<div id="app"><main><h1>' + esc(title) + '</h1></main></div>\n<script type="module" src="/src/menu/ipad-main.ts"></script>\n</body>\n</html>\n';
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
 const marker = "ipad-branch-route-fallback";
 if (!current.includes(marker)) {
  const fallback = '<script id="' + marker + '">(()=>{const p=location.pathname.split("/");const b=p[3];if(p[1]==="menu"&&p[2]==="ipad"&&["maqsed","bustan","haram"].includes(b)&&location.pathname!=="/menu/ipad/"+b+"/")location.replace("/menu/ipad/"+b+"/");})();</script>';
  await writeFile(notFoundPath, current.replace("</body>", fallback + "</body>"), "utf8");
 }
 console.log("Generated 3 iPad branch selectors and 14 localized menus.");
};

const projectRoot = resolve(dirname(new URL(import.meta.url).pathname), "..");
await generateIpadPages(projectRoot);
