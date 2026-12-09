import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist", "menu", "ipad");
const routes = [
 ["maqsed", ["ar", "en"]],
 ["bustan", ["ar", "en"]],
 ["haram", ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"]]
];
let checked = 0;
for (const [branch, locales] of routes) {
 const selector = path.join(dist, branch, "index.html");
 if (!fs.existsSync(selector)) throw new Error("Missing iPad selector: " + branch);
 const selectorHtml = fs.readFileSync(selector, "utf8");
 if (!selectorHtml.includes('data-ipad-branch="' + branch + '"') || !selectorHtml.includes('data-ipad-page="welcome"')) throw new Error("Wrong selector branch binding: " + branch);
 for (const locale of locales) {
  const relative = branch + "/" + locale + "/index.html";
  const file = path.join(dist, relative);
  if (!fs.existsSync(file)) throw new Error("Missing iPad menu route: " + relative);
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes('data-ipad-branch="' + branch + '"') || !html.includes('data-ipad-page="menu"') || !html.includes('data-ipad-locale="' + locale + '"')) throw new Error("Incorrect branch or locale metadata: " + relative);
  if (!html.includes('name="robots" content="noindex,nofollow"')) throw new Error("Missing noindex directive: " + relative);
  if (/<footer\b|global-nav|site-footer|public-footer/i.test(html)) throw new Error("Public navigation/footer leaked into iPad menu: " + relative);
  if (/\b(?:href|src)="https?:\/\//i.test(html)) throw new Error("External destination found in iPad menu: " + relative);
  checked++;
 }
}
// The deployed root 404 must carry exactly one current, executable kiosk fallback (SAW-07).
const notFound = fs.readFileSync(path.join(root, "dist", "404.html"), "utf8");
const fallbacks = [...notFound.matchAll(/<script id="ipad-branch-route-fallback">([\s\S]*?)<\/script>/g)];
if (fallbacks.length !== 1) throw new Error("dist/404.html must contain exactly one iPad route fallback, found " + fallbacks.length);
if (notFound.indexOf("ipad-branch-route-fallback") > notFound.indexOf("</head>")) throw new Error("iPad route fallback must run in <head>.");
const destination = (pathname) => { let target = null; vm.runInNewContext(fallbacks[0][1], { location: { pathname, replace: (url) => { target = url; } }, document: { documentElement: { style: {} } } }); return target; };
for (const [pathname, expected] of [["/menu/ipad/maqsed/fr/", "/menu/ipad/maqsed/"], ["/menu/ipad/bustan/xx/", "/menu/ipad/bustan/"], ["/menu/ipad/haram/de/", "/menu/ipad/haram/"], ["/menu/ipad/haram/", null], ["/menu/ipad/foo/", null], ["/missing/", null]]) {
 if (destination(pathname) !== expected) throw new Error("Built 404 fallback routes " + pathname + " to " + destination(pathname));
}
if (!/<title>الصفحة غير موجودة \| سويق<\/title>/.test(notFound)) throw new Error("Root 404 must use its own title.");
console.log(JSON.stringify({ branchSelectors: routes.length, localizedMenus: checked, notFoundFallback: "passed", result: "passed" }));
