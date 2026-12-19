import { approvedHaramSourceHash, assertProtectedSource } from "./helpers/approved-haram-update.mjs";
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import test from 'node:test';

const read = (file: string): string => fs.readFileSync(file, 'utf8');

test('visual redesign preserves every protected production source and product asset byte', () => {
  const baseline = JSON.parse(read('tests/fixtures/visual-redesign-protected-files.json'));
  assert.equal(baseline.commit, 'cad38858aeb1e9033b1835f5a54b5f71121bc80a');
  assert(Object.keys(baseline.files).length > 100);
  for(const [file, hash] of Object.entries(baseline.files)) {
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'), approvedHaramSourceHash(file, hash), file);
  }
});

test('redesign retains one semantic palette and approved readable contrast pairs', () => {
  // Winter color release (2026-12-19): tokens resolve through var() chains to the approved winter --sw-* values.
  const source = read('src/styles/tokens.css');
  const resolve = (token: string, depth = 0): string => {
    const value=[...source.matchAll(new RegExp('(?:^|\\n)\\s*'+token+':\\s*([^;]+);','g'))].at(-1)?.[1].trim();
    assert(value && depth < 10, token);
    const reference=value.match(/^var\((--[a-z0-9-]+)\)$/);
    return reference ? resolve(reference[1], depth+1) : value;
  };
  const color = (token: string): number[] => {
    const value=resolve(token).match(/^#([0-9a-f]{6})$/i)?.[1];
    assert(value, token);
    return [0,2,4].map(index=>parseInt(value.slice(index,index+2),16)/255);
  };
  const luminance = (rgb: number[]): number => rgb.map(value=>value<=0.04045 ? value/12.92 : ((value+0.055)/1.055)**2.4).reduce((sum,value,index)=>sum+value*[0.2126,0.7152,0.0722][index],0);
  for(const [foreground,background] of [
    ['--text','--page-bg'],['--text','--surface'],['--text-secondary','--surface'],['--text-secondary','--page-bg'],['--text-secondary','--color-bg-soft'],
    ['--text-soft','--page-bg'],['--text-soft','--surface'],['--price','--surface'],['--price','--page-bg'],['--price','--color-bg-soft'],
    ['--sw-color-heading','--sw-color-page-bg'],['--sw-color-heading-secondary','--sw-color-page-bg'],
    ['--color-gold-text','--color-ordering-card'],['--color-gold-text','--page-bg'],['--button-primary-text','--button-primary'],
    ['--button-primary-text','--button-primary-hover'],['--button-primary-text','--button-primary-active'],
    ['--sw-color-btn-secondary-text','--sw-color-page-bg'],['--sw-color-btn-secondary-hover-text','--sw-color-btn-secondary-hover'],
    ['--sw-color-selected-text','--sw-color-selected-bg'],['--sw-color-text-on-dark','--sw-color-footer-bg'],['--sw-color-text-accent-on-dark','--sw-color-footer-bg'],
    ['--sw-color-text-on-dark','--sw-color-header-bg-seasonal'],['--sw-color-mobile-nav-text','--sw-color-mobile-nav-bg'],['--sw-color-mobile-nav-active','--sw-color-mobile-nav-bg'],
    ['--sw-color-link','--sw-color-page-bg'],['--sw-color-link-active','--sw-color-page-bg'],['--button-gold-text','--button-gold'],
    ['--sw-color-success','--sw-color-success-bg'],['--sw-color-warning','--sw-color-warning-bg'],['--sw-color-error','--sw-color-error-bg'],['--sw-color-info','--sw-color-info-bg']
  ]) {
    const values=[luminance(color(foreground)),luminance(color(background))].sort((a,b)=>b-a);
    assert((values[0]+0.05)/(values[1]+0.05)>=4.5,`${foreground} on ${background}`);
  }
});

test('approved media geometry, equal language cards, and intentional text-only rendering stay explicit', () => {
  // Approved photographs release (2026-12): square photo panels for the square approved photographs.
  for(const file of ['src/menu/styles/components.css','src/menu/haram/haram.css']) {
    assert.match(read(file), /aspect-ratio:\s*1\s*\/\s*1/);
    assert.doesNotMatch(read(file), /__media\s*\{[^}]*aspect-ratio:\s*4\s*\/\s*3/);
  }
  assert.match(read("src/styles/haram-store-card.css"), /aspect-ratio:\s*4\s*\/\s*5/);
  const haram=read('src/menu/haram/haram.css');
  assert.match(haram,/grid-auto-rows:\s*var\(--haram-language-card-block-size\)/);
  assert.match(haram,/overflow-wrap:\s*anywhere/);
  // Image-readiness release: text-only is decided by the central image entry (resolveProductPhoto).
  assert.match(read('src/menu/haram/render.ts'),/if \(!photo\) return undefined/);
  assert.match(read('src/menu/templates/menu-page.ts'),/run\.photo \? "product-grid products-grid" : "compact-products-grid"/);
  for(const file of ['src/styles/base.css','src/menu/styles/base.css']) assert.doesNotMatch(read(file),/overflow-x:\s*(hidden|clip)/);
});

test('official chrome is reused without importing prototype systems or alternate data authorities', () => {
  const menu=read('src/menu/templates/menu-page.ts');
  assert.match(menu,/import \{ renderHeader \} from "\.\.\/\.\.\/components\/header.ts"/);
  assert.match(menu,/import \{ renderFooter \} from "\.\.\/\.\.\/components\/footer.ts"/);
  assert.match(read('src/styles/main.css'),/chrome\.css/);
  assert.match(read('src/menu/styles/main.css'),/chrome\.css/);
  for(const file of ['src/components/hero.ts','src/components/about.ts','src/menu/templates/menu-page.ts','src/menu/haram/render.ts']) {
    assert.doesNotMatch(read(file),/data:image|data-review|review-toolbar|PRODUCTS\s*=|const\s+T\s*=/);
  }
});
