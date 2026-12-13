// Built-site check of the approved color system: computed colors of representative components on the public site,
// public and Al-Haram menus, every iPad welcome screen and iPad menus, plus the product dialog.
// Usage: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tests/color-system-browser.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { colorChecks, runColorChecks } from "./color-system-checks.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const playwright = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((request, response) => {
  let file = path.join(dist, decodeURIComponent(new URL(request.url, "http://localhost").pathname));
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) { response.writeHead(404); response.end(); return; }
  response.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" });
  response.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await playwright.chromium.launch();
let checks = 0;
try {
  for (const [route, list] of Object.entries(colorChecks)) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.route((url) => !url.href.startsWith(origin), (r) => r.abort());
    await page.goto(origin + route, { waitUntil: "load" });
    await page.waitForTimeout(250);
    assert.deepEqual(await page.evaluate(runColorChecks, list), [], route);
    checks += list.length;
    await page.close();
  }
  // Product dialog (public and iPad).
  for (const route of ["/menu/?branch=maqsed", "/menu/ipad/haram/en/"]) {
    const page = await browser.newPage({ viewport: { width: 820, height: 1180 } });
    await page.route((url) => !url.href.startsWith(origin), (r) => r.abort());
    await page.goto(origin + route, { waitUntil: "load" });
    await page.locator('[data-catalog-id="hot-talbinah"] .pe-open').click();
    await page.waitForSelector("dialog[open]");
    assert.deepEqual(await page.evaluate(runColorChecks, [
      [".pe-dialog__sheet", "background-color", "#FFFFFF"], [".pe-dialog__name", "color", "#252D25"], [".pe-dialog__price", "color", "#6B5430"],
      [".pe-dialog__description", "color", "#5E655C"], [".pe-dialog__serving", "background-color", "#EFECE4"], [".pe-dialog__close", "color", "#3D493C"]
    ]), [], route + " dialog");
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector("dialog[open]"), "::backdrop").backgroundColor), "rgba(28, 34, 28, 0.56)");
    checks += 7;
    await page.close();
  }
  console.log(JSON.stringify({ result: "passed", checks }));
} finally {
  await browser.close();
  server.close();
}
