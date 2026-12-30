// SEO pages in a real browser: phone, tablet and desktop, Arabic and English, with and without JavaScript.
// Usage: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tests/seo-browser.mjs   (after `pnpm run build`)
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? "playwright");
const dist = path.resolve("dist"), out = "test-results/seo";
fs.mkdirSync(out, { recursive: true });
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((request, response) => {
  let file = path.join(dist, decodeURIComponent(new URL(request.url, "http://localhost").pathname));
  if (file.startsWith(dist) && fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!file.startsWith(dist) || !fs.existsSync(file)) { response.writeHead(404); response.end(); return; }
  response.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" }); response.end(fs.readFileSync(file));
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const routes = ["/talbinah/", "/talbinah/gallery/", "/products/", "/blog/talbinah-experience/"];
const results = [];
try {
  for (const [name, width, height] of [["phone", 390, 844], ["small-phone", 320, 640], ["tablet", 820, 1180], ["desktop", 1440, 900]])
    for (const route of routes) for (const prefix of ["", "/en"]) for (const javaScriptEnabled of name === "phone" ? [true, false] : [true]) {
      const context = await browser.newContext({ viewport: { width, height }, javaScriptEnabled, reducedMotion: "reduce" });
      await context.route((url) => !url.href.startsWith(origin), (route_) => route_.abort());
      const page = await context.newPage(), errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("response", (response) => { if (response.url().startsWith(origin) && response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
      const label = `${prefix}${route} ${name}${javaScriptEnabled ? "" : " (no JavaScript)"}`;
      await page.goto(origin + prefix + route, { waitUntil: "load" });
      assert.equal(await page.locator("h1").count(), 1, label);
      assert(await page.locator("h1").isVisible(), label);
      assert.equal(await page.locator("html").getAttribute("dir"), prefix ? "ltr" : "rtl", label);
      const images = page.locator("main img");
      for (let index = 0; index < await images.count(); index += 1) {
        await images.nth(index).scrollIntoViewIfNeeded();
        assert(await images.nth(index).isVisible(), `${label}: image ${index} is hidden`);
        // Loading is checked with an element screenshot-free wait: a decoded image has a real box and no 404 above.
        if (javaScriptEnabled) await page.waitForFunction((position) => { const image = document.querySelectorAll("main img")[position]; return image.complete && image.naturalWidth > 0; }, index);
      }
      if (javaScriptEnabled) {
        const state = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - innerWidth,
          small: [...document.querySelectorAll("main a")].filter((link) => { const box = link.getBoundingClientRect(); return box.height < 40; }).map((link) => link.textContent.trim()),
          firstEager: [...document.querySelectorAll("main img")].find((image) => image.loading !== "lazy") !== undefined,
          levels: [...document.querySelectorAll("main :is(h1,h2,h3)")].map((heading) => Number(heading.tagName[1]))
        }));
        assert(state.overflow <= 0, `${label}: horizontal overflow ${state.overflow}`);
        assert.deepEqual(state.small, [], `${label}: touch targets`);
        assert(state.firstEager, `${label}: above-the-fold image must not be lazy`);
        state.levels.forEach((level, index) => assert(index === 0 ? level === 1 : level - state.levels[index - 1] <= 1, `${label}: heading order`));
        if (name === "phone" || name === "desktop") await page.screenshot({ path: `${out}/${(prefix + route).replaceAll("/", "_")}${name}.png`, fullPage: true });
      }
      assert.deepEqual(errors, [], label);
      results.push(label); await context.close();
    }
} finally { await browser.close(); server.close(); }
fs.writeFileSync(`${out}/report.json`, JSON.stringify(results, null, 2));
console.log(JSON.stringify({ result: "passed", cases: results.length }));
