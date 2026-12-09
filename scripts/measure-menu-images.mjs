// Measures menu product-image delivery on a built site (dist/ by default).
// Usage: PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node scripts/measure-menu-images.mjs [distDir] [out.json]
// The local server mimics GitHub Pages caching (Cache-Control: max-age=600 + ETag) so cold and warm
// loads are comparable before and after a change. Every page uses the same viewport, DPR and scroll.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : "playwright");
const dist = path.resolve(process.argv[2] ?? "dist");
const outFile = process.argv[3] ?? "test-results/menu-images/measurements.json";
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".ico": "image/x-icon", ".json": "application/json" };

const server = http.createServer((request, response) => {
  let pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
  if (pathname.endsWith("/")) pathname += "index.html";
  let file = path.join(dist, pathname);
  if (!file.startsWith(dist) || !fs.existsSync(file)) file = path.join(dist, "404.html");
  const body = fs.readFileSync(file);
  const etag = '"' + crypto.createHash("sha1").update(body).digest("hex") + '"';
  const headers = { "Content-Type": types[path.extname(file)] ?? "application/octet-stream", "Cache-Control": "max-age=600", ETag: etag };
  if (request.headers["if-none-match"] === etag) { response.writeHead(304, headers); response.end(); return; }
  response.writeHead(file.endsWith("404.html") && !pathname.endsWith("404.html") ? 404 : 200, headers);
  response.end(body);
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

export const pages = [
  { id: "public-maqsed-ar-phone", path: "/menu/?branch=maqsed", viewport: [390, 844], dpr: 3 },
  { id: "public-maqsed-ar-ipad-air", path: "/menu/?branch=maqsed", viewport: [820, 1180], dpr: 2 },
  { id: "public-haram-ar-phone", path: "/menu/haram/ar/", viewport: [390, 844], dpr: 3 },
  { id: "ipad-maqsed-ar-mini", path: "/menu/ipad/maqsed/ar/", viewport: [744, 1133], dpr: 2 },
  { id: "ipad-maqsed-ar-air", path: "/menu/ipad/maqsed/ar/", viewport: [820, 1180], dpr: 2 },
  { id: "ipad-maqsed-ar-pro13", path: "/menu/ipad/maqsed/ar/", viewport: [1024, 1366], dpr: 2 },
  { id: "ipad-bustan-en-air", path: "/menu/ipad/bustan/en/", viewport: [820, 1180], dpr: 2 },
  { id: "ipad-haram-ur-air", path: "/menu/ipad/haram/ur/", viewport: [820, 1180], dpr: 2 }
];

const browser = await chromium.launch();
const results = [];
const settle = page => page.evaluate(async () => {
  await document.fonts.ready;
  for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
    scrollTo(0, y);
    await new Promise(r => setTimeout(r, 120));
  }
  scrollTo(0, 0);
});

for (const spec of pages) {
  const context = await browser.newContext({ viewport: { width: spec.viewport[0], height: spec.viewport[1] }, deviceScaleFactor: spec.dpr, hasTouch: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  let phase = "cold";
  const traffic = { cold: new Map(), warm: new Map() };
  const meta = new Map();
  cdp.on("Network.responseReceived", event => meta.set(event.requestId, { url: event.response.url, type: event.type, cached: event.response.fromDiskCache || event.response.fromPrefetchCache, status: event.response.status }));
  cdp.on("Network.requestServedFromCache", event => { const entry = meta.get(event.requestId) ?? {}; entry.memory = true; meta.set(event.requestId, entry); });
  cdp.on("Network.loadingFinished", event => {
    const entry = meta.get(event.requestId);
    if (!entry || entry.type !== "Image" || !entry.url.includes("/assets/products/")) return;
    traffic[phase].set(event.requestId, { file: new URL(entry.url).pathname.split("/").pop(), bytes: event.encodedDataLength, status: entry.status, cached: Boolean(entry.cached || entry.memory) });
  });
  await page.addInitScript(() => {
    window.__lcp = null;
    new PerformanceObserver(list => { const last = list.getEntries().at(-1); window.__lcp = { time: last.startTime, size: last.size, element: last.element?.tagName, url: last.url?.split("/").pop() ?? "" }; }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  await page.goto(origin + spec.path, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const firstScreen = [...traffic.cold.values()];
  const initial = await page.evaluate(() => ({
    lcp: window.__lcp,
    images: [...document.querySelectorAll("img")].filter(img => img.currentSrc.includes("/assets/products/")).map(img => {
      const rect = img.getBoundingClientRect();
      return { file: img.currentSrc.split("/").pop(), natural: [img.naturalWidth, img.naturalHeight], rendered: [Math.round(rect.width), Math.round(rect.height)], loading: img.loading, fetchPriority: img.fetchPriority, sizes: img.sizes || null, firstScreen: rect.top < innerHeight && rect.bottom > 0 };
    })
  }));
  await settle(page);
  await page.waitForTimeout(600);
  const cold = [...traffic.cold.values()];
  const all = await page.evaluate(() => [...document.querySelectorAll("img")].filter(img => img.currentSrc.includes("/assets/products/")).map(img => {
    const rect = img.getBoundingClientRect();
    return { file: img.currentSrc.split("/").pop(), natural: [img.naturalWidth, img.naturalHeight], rendered: [Math.round(rect.width), Math.round(rect.height)], complete: img.complete && img.naturalWidth > 0 };
  }));
  phase = "warm";
  await page.reload({ waitUntil: "networkidle" });
  await settle(page);
  await page.waitForTimeout(600);
  const warm = [...traffic.warm.values()];
  const sum = list => list.reduce((total, item) => total + item.bytes, 0);
  results.push({
    ...spec,
    lcp: initial.lcp,
    firstScreenImages: initial.images.filter(image => image.firstScreen),
    coldFirstScreen: { requests: firstScreen.length, bytes: sum(firstScreen) },
    coldFullScroll: { requests: cold.length, bytes: sum(cold), files: cold.map(item => item.file) },
    warmFullScroll: { requests: warm.length, bytes: sum(warm), networkRequests: warm.filter(item => !item.cached).length },
    rendered: all
  });
  console.log(spec.id, "cold first screen", sum(firstScreen), "cold full", sum(cold), "warm", sum(warm), "LCP", initial.lcp?.element, Math.round(initial.lcp?.time ?? 0));
  await context.close();
}
await browser.close();
server.close();
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify({ dist, measuredAt: new Date().toISOString(), pages: results }, null, 2));
console.log("wrote", outFile);
