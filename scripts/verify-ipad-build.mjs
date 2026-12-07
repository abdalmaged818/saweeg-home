import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
console.log(JSON.stringify({ branchSelectors: routes.length, localizedMenus: checked, result: "passed" }));
