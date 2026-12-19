import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tokenFile = path.join(projectRoot, "src", "styles", "tokens.css");
const menuTokenFile = path.join(projectRoot, "src", "menu", "styles", "tokens.css");

const styleFiles = (directory) =>
  fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) return styleFiles(absolute);
    return entry.isFile() && entry.name.endsWith(".css") ? [absolute] : [];
  });

test("the canonical Saweeg tokens contain the approved winter digital color system exactly", () => {
  // docs/brand/06_Saweeg_Winter_Digital_Colors.css is the owner-approved winter file (2026-12-19), stored unchanged;
  // it replaces the earlier Saweeg-Digital-Colors.css (2026-12-13) entirely.
  const approved = fs.readFileSync(path.join(projectRoot, "docs", "brand", "06_Saweeg_Winter_Digital_Colors.css"), "utf8");
  const tokens = fs.readFileSync(tokenFile, "utf8");
  const declarations = (source) => [...source.matchAll(/(--sw-[a-z0-9-]+):\s*([^;]+);/gi)].map((match) => [match[1], match[2].trim()]);
  const approvedDeclarations = declarations(approved);
  assert.ok(approvedDeclarations.length === 98);
  // Every approved declaration, in order, is in the token source, value for value; no other --sw-* is declared.
  assert.deepEqual(declarations(tokens), approvedDeclarations);
  for (const [token, value] of [["--sw-brand-talbeenah-beige", "#F5E8D9"], ["--sw-brand-winter-terracotta", "#8C4638"], ["--sw-brand-dark-saweeg-green", "#3F4A3D"], ["--sw-brand-barley-gold", "#DEB37A"]]) {
    assert.match(tokens, new RegExp(`${token}:\\s*${value};`));
  }
  // Component token names carry no color of their own: each refers to an approved --sw-* role.
  for (const token of ["--color-ivory", "--color-olive", "--color-primary-dark", "--color-icon-tile", "--color-bg-soft", "--color-gold", "--color-white", "--color-text",
    "--color-olive-hover", "--color-secondary", "--color-menu-card", "--color-ordering-card", "--color-gold-text", "--color-border", "--color-input-border",
    "--color-on-olive-secondary", "--color-error", "--color-error-surface", "--color-storefront-ink", "--color-storefront-gold-tint", "--color-storefront-button-hover",
    "--color-product-media", "--page-bg", "--surface", "--text", "--border", "--button-primary", "--button-primary-text", "--price"]) {
    assert.match(tokens, new RegExp(`\\n\\s*${token}:\\s*var\\(--sw-(?:color-[a-z0-9-]+|gold-[0-9]+)\\);`), token);
  }
  // The separate Sabtiya campaign palette is unchanged.
  for (const [token, color] of Object.entries({ "--color-sabtiya-green": "#46594f", "--color-sabtiya-gold": "#ba9861", "--color-sabtiya-ivory": "#e9e5db", "--color-sabtiya-ink": "#28352f", "--color-sabtiya-neutral": "#dedacd", "--color-sabtiya-gold-text": "#d3c19f" })) {
    assert.match(tokens, new RegExp(`${token}:\\s*${color};`, "i"));
  }
  // No color value outside the approved file and the Sabtiya palette appears in the token source.
  const allowed = new Set([...approved.matchAll(/#[0-9a-f]{6}\b/gi)].map((match) => match[0].toLowerCase()).concat(["#46594f", "#ba9861", "#e9e5db", "#28352f", "#dedacd", "#d3c19f"]));
  for (const [hex] of tokens.matchAll(/#[0-9a-f]{3,8}\b/gi)) assert.ok(allowed.has(hex.toLowerCase()), `unapproved color ${hex}`);
  assert.match(fs.readFileSync(menuTokenFile, "utf8"), /@import "\.\.\/\.\.\/styles\/tokens\.css"/);
});

test("editable website and menu styles consume the canonical token source", () => {
  const tokenPaths = new Set([tokenFile, menuTokenFile]);
  const editableStyles = [
    ...styleFiles(path.join(projectRoot, "src", "styles")),
    ...styleFiles(path.join(projectRoot, "src", "menu", "styles")),
    ...styleFiles(path.join(projectRoot, "src", "menu", "haram"))
  ].filter((file) => !tokenPaths.has(file));

  for (const file of editableStyles) {
    const source = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(source, /#[0-9a-f]{3,8}\b|rgba?\(/i, path.relative(projectRoot, file));
  }
});

test("homepage cards and interactive states consume the approved semantic tokens", () => {
  const normalizeLines = (source) => source.replace(/\r\n/g, "\n");
  const components = normalizeLines(fs.readFileSync(path.join(projectRoot, "src", "styles", "components.css"), "utf8"));
  const menuComponents = normalizeLines(fs.readFileSync(path.join(projectRoot, "src", "menu", "styles", "components.css"), "utf8"));
  const base = normalizeLines(fs.readFileSync(path.join(projectRoot, "src", "styles", "base.css"), "utf8"));
  const menuBase = normalizeLines(fs.readFileSync(path.join(projectRoot, "src", "menu", "styles", "base.css"), "utf8"));

  for (const expected of [
    ".destination-card--menu {\n  border-color: var(--color-border);\n  background: var(--color-menu-card);",
    ".destination-card--store .button-light {\n  background: var(--button-gold);\n  color: var(--button-gold-text);",
    ".destination-card--delivery {\n  border-color: var(--color-gold-border);\n  background: var(--color-ordering-card);",
    ".button-primary:active {\n  background: var(--button-primary-active);"
  ]) {
    assert.ok(components.includes(expected), `Missing homepage color contract: ${expected}`);
  }

  for (const expected of [
    ".button--primary:active {\n  background: var(--button-primary-active);",
    ".branch-option.is-active {\n  border-color: var(--button-primary);\n  background: var(--button-primary);",
    ".store-card .button--light {\n  background: var(--button-primary);\n  color: var(--button-primary-text);"
  ]) {
    assert.ok(menuComponents.includes(expected), `Missing menu color contract: ${expected}`);
  }

  for (const source of [base, menuBase]) {
    assert.ok(
      source.includes(":focus-visible {\n  outline: 3px solid var(--saweeg-green-seasonal);\n  outline-offset: 3px;\n  box-shadow: var(--focus-ring);"),
      "Missing light-surface keyboard focus contract"
    );
  }
  assert.ok(
    components.includes(".destination-card--store :focus-visible {\n  outline-color: var(--sw-color-focus-ring-on-dark);\n  box-shadow: var(--focus-ring-on-dark);"),
    "Missing dark-surface keyboard focus contract"
  );
});
