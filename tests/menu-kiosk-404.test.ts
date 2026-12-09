import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import {
  generateIpadPages,
  injectIpadRouteFallback,
  ipadRouteFallbackMarker,
  ipadRouteFallbackScript
} from "../scripts/generate-ipad-pages.ts";

// Executes the exact generated <script> body against a fake location, so syntax and behaviour
// are tested, not only the generator's source text.
const scriptBody = (html: string): string[] =>
  [...html.matchAll(new RegExp(`<script id="${ipadRouteFallbackMarker}">([\\s\\S]*?)</script>`, "g"))].map((match) => match[1]);

export const runFallback = (body: string, pathname: string): { destination: string | null; hidden: boolean } => {
  let destination: string | null = null;
  const style: Record<string, string> = {};
  const context = vm.createContext({
    location: { pathname, replace: (url: string) => { destination = url; } },
    document: { documentElement: { style } }
  });
  new vm.Script(body, { filename: "404-ipad-fallback.js" }).runInContext(context);
  return { destination, hidden: style.visibility === "hidden" };
};

const stale = '<script id="ipad-branch-route-fallback">const ipadRoute=location.pathname.match(/^/menu/ipad/(maqsed|bustan|haram)//);if(ipadRoute)location.replace("/menu/ipad/"+ipadRoute[1]+"/");</script>';
const page404 = `<!doctype html><html><head><title>x</title></head><body><main>404</main>${stale}</body></html>`;

test("generated 404 fallback is valid JavaScript and returns invalid kiosk routes to the same branch", () => {
  const [body] = scriptBody(ipadRouteFallbackScript());
  assert.ok(body);
  assert.doesNotThrow(() => new vm.Script(body));
  for (const [pathname, expected] of [
    ["/menu/ipad/maqsed/fr/", "/menu/ipad/maqsed/"],
    ["/menu/ipad/bustan/xx/", "/menu/ipad/bustan/"],
    ["/menu/ipad/haram/de/", "/menu/ipad/haram/"],
    ["/menu/ipad/haram/en/extra/deep", "/menu/ipad/haram/"],
    ["/menu/ipad/maqsed", "/menu/ipad/maqsed/"],
    ["/menu/ipad/bustan/index.htm", "/menu/ipad/bustan/"]
  ] as const) {
    const result = runFallback(body, pathname);
    assert.equal(result.destination, expected, pathname);
    assert.equal(result.hidden, true, pathname + " hides the general 404 before leaving");
  }
});

test("fallback respects complete path segments, never picks another branch and never loops", () => {
  const [body] = scriptBody(ipadRouteFallbackScript());
  for (const pathname of [
    "/menu/ipad/maqsed/", "/menu/ipad/bustan/", "/menu/ipad/haram/",
    "/menu/ipad/maqsedx/fr/", "/menu/ipad/xmaqsed/", "/menu/ipad/foo/en/", "/menu/ipad/", "/menu/ipad",
    "/menu/ipadx/maqsed/fr/", "/x/menu/ipad/maqsed/fr/", "/menu/haram/de/", "/menu/de/", "/nope", "/", "/en/missing/"
  ]) {
    const result = runFallback(body, pathname);
    assert.equal(result.destination, null, pathname);
    assert.equal(result.hidden, false, pathname + " keeps the normal 404 visible");
  }
});

test("injection replaces a stale broken fallback and is idempotent", () => {
  const once = injectIpadRouteFallback(page404);
  const twice = injectIpadRouteFallback(once);
  assert.equal(once, twice);
  assert.equal(scriptBody(twice).length, 1);
  assert.ok(!twice.includes("ipadRoute"), "old broken fallback must not survive");
  assert.ok(twice.indexOf(ipadRouteFallbackMarker) < twice.indexOf("</head>"), "runs before the general page is painted");
  assert.ok(twice.includes("<main>404</main>"), "unrelated 404 content is preserved");
  assert.throws(() => injectIpadRouteFallback("<html><body></body></html>"));
});

test("running the iPad generator twice produces identical 404 and route files", async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "saweeg-ipad-gen-"));
  fs.writeFileSync(path.join(root, "404.html"), page404);
  await generateIpadPages(root);
  const snapshot = (): Record<string, string> => Object.fromEntries(
    [path.join(root, "404.html"), ...fs.globSync("menu/ipad/**/index.html", { cwd: root }).map((file) => path.join(root, file))]
      .sort().map((file) => [path.relative(root, file), fs.readFileSync(file, "utf8")])
  );
  const first = snapshot();
  await generateIpadPages(root);
  assert.deepEqual(snapshot(), first);
  assert.equal(Object.keys(first).length, 1 + 3 + 14);
  assert.equal(scriptBody(first["404.html"]).length, 1);
  fs.rmSync(root, { recursive: true, force: true });
});
