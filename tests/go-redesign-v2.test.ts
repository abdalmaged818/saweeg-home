import { approvedAssetColorChanges, withApprovedAssetColors } from "./helpers/approved-color-system.ts";
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { parseHTML } from "linkedom";
import { getCopy } from "../src/i18n/index.ts";
import { renderHomePage } from "../src/pages/home.ts";
import { renderBranches } from "../src/components/branches.ts";
import { renderContactPage } from "../src/pages/contact.ts";
import { renderHeader } from "../src/components/header.ts";
import { renderFooter } from "../src/components/footer.ts";
import { createPathFor } from "../src/pages/routes.ts";
import { renderReturnNavigation, safeInternalPrevious } from "../src/components/return-navigation.ts";
import { goCopy, returnCopy } from "../src/content/go-redesign.ts";
import "./bustan-hours.test.ts";
import {approvedMenuDataHashes,approvedSiteConsistencyTransition,siteConsistencyHash,sourceDigest, approvedImageReadinessTransition, approvedPhotosNamesTransition, approvedWinterMenuTransition, approvedWinterCardTransition, approvedSeoFoundationTransition, approvedUmmAliTransition, approvedUmmAliPhotoTransition } from "./helpers/approved-haram-update.mjs";

const baseline = "dc961fd9810857c0f544b40698f179a90fe21a61";
const gitFile=promisify(execFile);
console.log("Go v2 verification module loaded");
const read = (file: string) => fs.readFileSync(file, "utf8");
const assertAdditiveSitemap = (before: string, after: string): void => {
  // SEO foundation (2026-12-30): the new indexable pages.
  const additions=["branches/","en/branches/","contact/","en/contact/","talbinah/","en/talbinah/","talbinah/gallery/","en/talbinah/gallery/","products/","en/products/","blog/talbinah-experience/","en/blog/talbinah-experience/","blog/","en/blog/","blog/sawiq-vs-talbinah/","en/blog/sawiq-vs-talbinah/"].map(path=>"https://go.saweegsa.com/"+path);
  let original=after;
  for(const href of additions){
    const line="  <url><loc>"+href+"</loc></url>\n";
    assert.equal(original.split(line).length,2,href);
    original=original.replace(line,"");
  }
  assert.equal(original,before,"Every previous sitemap byte must remain unchanged");
};

const assertBaselineSocialPreview = async (file: string, source: Buffer, generated: Buffer): Promise<void> => {
  // The established build regenerates this PNG using runner fonts. Protect both
  // the committed source bytes and the deployed result, comparing equivalent
  // baseline/current builds rather than a stored PNG against a generated PNG.
  const committed=await gitFile("git",["show","HEAD:"+file],{encoding:"buffer",maxBuffer:64*1024*1024});
  assert.equal(Buffer.compare(committed.stdout,source),0,file+": committed original");
  const scratch=await fs.promises.mkdtemp(path.join(os.tmpdir(),"saweeg-go-social-baseline-"));
  await fs.promises.symlink(path.resolve("node_modules"),path.join(scratch,"node_modules"),process.platform==="win32"?"junction":"dir");
  for(const input of ["scripts/generate-social-preview.mjs","public/assets/images/saweeg-madinah-hero.png","public/assets/brand/logo-saweeg.svg"]){
    const original=await gitFile("git",["show",baseline+":"+input],{encoding:"buffer",maxBuffer:64*1024*1024});
    // Color system release (2026-12-13): the logo input differs by exactly its approved color value.
    const previous={stdout:approvedAssetColorChanges[input]?Buffer.from(withApprovedAssetColors(input,original.stdout.toString("utf8"))):original.stdout};
    assert.equal(Buffer.compare(await fs.promises.readFile(input),previous.stdout),0,input+": baseline input");
    const destination=path.join(scratch,input);
    await fs.promises.mkdir(path.dirname(destination),{recursive:true});
    await fs.promises.writeFile(destination,previous.stdout);
  }
  await gitFile(process.execPath,[path.join(scratch,"scripts/generate-social-preview.mjs")],{cwd:scratch,timeout:90000});
  const equivalent=await fs.promises.readFile(path.join(scratch,file));
  assert.equal(Buffer.compare(generated,equivalent),0,file+": production output versus untouched baseline build");
  console.log("Social preview original and equivalent baseline build both verified");
};

test("v2 preserves all commercial data, localization, image assets, campaigns and article content against production", {timeout:180000}, async () => {
  const files = execFileSync("git", ["-c", "core.quotePath=false", "ls-tree", "-r", "--name-only", baseline,
    "src/menu/data", "src/menu/i18n", "src/menu/haram/data.ts", "src/menu/haram/locales.ts",
    "src/config/site.ts", "src/menu/config/site.ts", "src/content/about.ts", "src/content/participations.ts",
    "src/data/participations.ts", "src/pages/about.ts", "src/pages/participation.ts", "src/analytics.ts",
    "content-source", "public", "assets-source"], {encoding:"utf8"}).trim().split("\n");
  assert(files.length > 100);
  console.log("Verifying every baseline source and asset:",files.length);
  for (const [index,file] of files.entries()) {
    const {stdout:before}=await gitFile("git", ["show", baseline + ":" + file], {encoding:"buffer",maxBuffer:64*1024*1024});
    // Keep runner IPC and file I/O responsive while comparing every original byte.
    const after=await fs.promises.readFile(file);
    if(file==="public/sitemap.xml") assertAdditiveSitemap(before.toString("utf8"),after.toString("utf8"));
    else if(file==="public/assets/social/saweeg-gateway-preview-20260910.png") await assertBaselineSocialPreview(file,before,after);
    else if(approvedMenuDataHashes[file]) assert.equal(sourceDigest(after),approvedMenuDataHashes[file],file+": exact approved menu data");
    // Site consistency release: centralized social links in src/config/site.ts (exact reviewed hash).
    else if((approvedSiteConsistencyTransition as Record<string,unknown>)[file]) assert.equal(sourceDigest(after),siteConsistencyHash(file,sourceDigest(before)),file+": exact approved site consistency change");
    // Image readiness release: exact reviewed transition (chained after the earlier releases).
    else if((approvedImageReadinessTransition as Record<string,unknown>)[file]) assert.equal(sourceDigest(after),siteConsistencyHash(file,sourceDigest(before)),file+": exact approved image readiness change");
    // Approved photographs and Arabic names release: exact reviewed transition (chained after the earlier releases).
    else if((approvedPhotosNamesTransition as Record<string,unknown>)[file]) assert.equal(sourceDigest(after),siteConsistencyHash(file,sourceDigest(before)),file+": exact approved photographs and names change");
    // Color system release (2026-12-13): editable brand SVG and manifest files differ by exactly their approved color values.
    else if(approvedAssetColorChanges[file]) assert.equal(after.toString("utf8"),withApprovedAssetColors(file,before.toString("utf8")),file+": exact approved color change");
    // Winter menu release (2026-12-26): exact reviewed transition (chained after the earlier releases).
    else if((approvedWinterMenuTransition as Record<string,unknown>)[file]) assert.equal(sourceDigest(after),siteConsistencyHash(file,sourceDigest(before)),file+": exact approved winter menu change");
    else if((approvedWinterCardTransition as Record<string,unknown>)[file]) assert.equal(sourceDigest(after),siteConsistencyHash(file,sourceDigest(before)),file+": exact approved winter card change");
    // SEO foundation (2026-12-30): exact reviewed transition (chained after the earlier releases).
    else if((approvedSeoFoundationTransition as Record<string,unknown>)[file]) assert.equal(sourceDigest(after),siteConsistencyHash(file,sourceDigest(before)),file+": exact approved SEO foundation change");
    // Umm Ali winter product (2026-12-31): exact reviewed transition (chained after the SEO foundation).
    else if((approvedUmmAliTransition as Record<string,unknown>)[file]) assert.equal(sourceDigest(after),siteConsistencyHash(file,sourceDigest(before)),file+": exact approved Umm Ali change");
    // Umm Ali photograph (2027-01-01): exact reviewed transition, chained after the Umm Ali release.
    else if((approvedUmmAliPhotoTransition as Record<string,unknown>)[file]) assert.equal(sourceDigest(after),siteConsistencyHash(file,sourceDigest(before)),file+": exact approved Umm Ali photograph change");
    // Compare the complete buffers byte-for-byte, but report only the filename
    // and comparison result instead of constructing a multi-megabyte image diff.
    else assert.equal(Buffer.compare(after,before),0,file);
    if((index+1)%25===0)console.log("Verified baseline files:",index+1,"/",files.length);
  }
  const previous = execFileSync("git", ["show", baseline + ":src/components/sabtiya.ts"], {encoding:"utf8"});
  // Site consistency release adds only the visibility import and the early return of the initializer.
  const sabtiya=read("src/components/sabtiya.ts")
    .replace('import { siteVisibility, type SiteVisibility } from "../config/visibility.ts";\n',"")
    .replace('export const initializeSabtiya = (visibility: SiteVisibility = siteVisibility): void => {\n  // Hidden through src/config/visibility.ts: never insert the card, on any date.\n  if (!visibility.homeSabtiyaAnnouncement) return;\n','export const initializeSabtiya = (): void => {\n');
  assert.equal(sabtiya.replace("sabtiya-section announcement-card","sabtiya-section container"), previous);
});

test("visual source transitions cannot exempt commercial data, translations or image assets", () => {
  const transition=JSON.parse(read("tests/fixtures/go-redesign-v2-source-transition.json"));
  for(const file of Object.keys(transition.files))assert(!/^(?:src\/menu\/(?:data|i18n)\/|src\/menu\/haram\/(?:data|locales)\.ts|assets-source\/|content-source\/|public\/(?!sitemap\.xml$))/.test(file),file+": commercial/content asset exception is forbidden");
  assertAdditiveSitemap(execFileSync("git",["show",baseline+":public/sitemap.xml"],{encoding:"utf8"}),read("public/sitemap.xml"));
});

test("home has four named destinations, five social cards, compact welcome and hidden announcements", () => {
  // Site consistency release: About was added first; destinations use stable ids, not array positions.
  for (const locale of ["ar", "en"] as const) {
    const copy = getCopy(locale);
    const {document} = parseHTML(renderHomePage(locale, copy, "/", "/about/", "/opportunities/"));
    assert.equal(document.querySelector("h1")!.textContent, goCopy[locale].welcome);
    const primary = [...document.querySelectorAll(".destination-gates--primary .destination-gate")];
    assert.deepEqual(primary.map(a=>a.getAttribute("data-destination")), ["about","menu","branches","store"]);
    assert.deepEqual(primary.map(a=>a.getAttribute("href")),
      [locale === "en" ? "/en/about/" : "/about/", locale === "en" ? "/menu/en/" : "/menu/", locale === "en" ? "/en/branches/" : "/branches/", "https://saweegsa.com/ar"]);
    assert.deepEqual(primary.map(a=>a.querySelector("strong")!.textContent), ["about","menu","branches","store"].map(id=>goCopy[locale].destinations[id as "about"].title));
    const social = [...document.querySelectorAll(".destination-gates--social .destination-gate")];
    assert.deepEqual(social.map(a=>a.getAttribute("href")), ["https://www.instagram.com/saweeg.sa/","https://www.snapchat.com/add/saweeg.sa","https://www.tiktok.com/@saweeg.sa","https://x.com/saweegsa","https://wa.me/966570052424"]);
    for (const card of [...primary, ...social]) {
      assert.equal(card.querySelectorAll("a,button").length, 0, "no nested interactive element");
      assert(card.querySelector(".icon-chip svg") && card.querySelector(".destination-gate__cta"));
    }
    assert.equal(document.querySelectorAll(".home-announcements,.announcement-card,#sabtiya-slot").length, 0);
    assert.equal(document.querySelectorAll(".story-section,.quick-links,.participations-home,.delivery-actions").length,0);
  }
});

test("header has exactly one home item per navigation and footer retains all downloads and its two approved lines", () => {
  for (const locale of ["ar", "en"] as const) {
    const options = {locale, page:"about" as const, copy:getCopy(locale),prefix:"/",pathFor:createPathFor("/")};
    const {document:header} = parseHTML(renderHeader(options));
    for (const selector of [".desktop-nav", ".mobile-navigation-inner"]) {
      assert.equal([...header.querySelectorAll(selector + " a")].filter(a=>a.textContent===getCopy(locale).nav.home).length,1);
    }
    // The store label is a named field, so adding the About card cannot change it.
    assert.equal(header.querySelector(".header-store")!.textContent,goCopy[locale].storeLabel);
    assert.equal(goCopy[locale].storeLabel,goCopy[locale].destinations.store.title);
    const {document:footer} = parseHTML(renderFooter(options));
    assert.equal(footer.querySelector(".footer-tagline")!.textContent,goCopy[locale].footerMain);
    assert.equal(footer.querySelector(".footer-subtitle")!.textContent,goCopy[locale].footerSub);
    // Site consistency release: downloads and the footer language switch are hidden by default, not deleted.
    assert.equal(footer.querySelectorAll("a[download],.footer-downloads,.footer-language").length,0);
    assert(footer.querySelector(".footer-bottom--centered span"));
    const {document:restored} = parseHTML(renderFooter({...options,visibility:{profileDownloads:true,footerLanguageSwitch:true}}));
    assert.equal(restored.querySelectorAll("a[download]").length,2);
    assert.equal(restored.querySelectorAll(".footer-language").length,1);
    assert.equal(footer.querySelectorAll(".footer-social a").length,4);
    assert.equal(footer.querySelector(".footer-order a")!.textContent!.replace("↗",""),goCopy[locale].storeLabel);
  }
});

test("branch hours and actual contact/download destinations are explicit without fabricated business information", () => {
  const {document} = parseHTML(renderBranches(getCopy("ar"),"ar",true));
  for (const value of ["من هنا بدأت حكاية سويق","٤:٣٠ عصرًا – ١٢ منتصف الليل","٤:٣٠ عصرًا – ٢ صباحًا",
    "من السبت إلى الخميس، من ٦ صباحًا إلى ١٢ ظهرًا.","يوميًا، من ٤:٣٠ عصرًا إلى ١١:٣٠ مساءً.","نستقبلكم على مدار الساعة"]) assert(document.toString().includes(value));
  assert.equal(document.querySelector(".always-time strong")!.textContent,"24");
  const {document:contact} = parseHTML(renderContactPage("ar",getCopy("ar")));
  // Site consistency release: the downloads panel is hidden (the PDFs stay published).
  assert.equal(contact.querySelectorAll(".contact-rows a").length,6);
  assert.equal(contact.querySelectorAll("a[download],#downloads").length,0);
  for (const pdf of ["public/assets/documents/saweeg-official-profile-2026.pdf","public/assets/documents/saweeg-hotels-hospitality-profile-2026.pdf"]) assert(fs.statSync(pdf).size > 1000000, pdf);
  assert.equal(contact.querySelector('a[href="https://wa.me/966570052424"]')?.getAttribute("rel"),"noopener noreferrer");
});

test("return navigation is localized, keeps direct-entry fallback, and rejects external and self referers", () => {
  assert.equal(safeInternalPrevious("https://other.example/", "https://go.saweegsa.com","/about/"),null);
  assert.equal(safeInternalPrevious("https://go.saweegsa.com/about/", "https://go.saweegsa.com","/about/"),null);
  assert.equal(safeInternalPrevious("not a url", "https://go.saweegsa.com","/about/"),null);
  assert.equal(safeInternalPrevious("https://go.saweegsa.com/menu/?branch=bustan#extras", "https://go.saweegsa.com","/about/"),"/menu/?branch=bustan#extras");
  for (const locale of Object.keys(returnCopy) as (keyof typeof returnCopy)[]) {
    const {document} = parseHTML(renderReturnNavigation(locale,"/"));
    assert.equal(document.querySelectorAll("a").length,2);
    assert.equal(document.querySelector("[data-previous-page]")!.getAttribute("href"),"/");
    assert.equal(document.querySelector("[data-previous-page]")!.textContent,returnCopy[locale].previous);
  }
  const app=read("src/menu/scripts/app.ts");
  assert(!app.includes("getStoredBranch"));
  // Site consistency release: an entry without a valid branch shows the selector; never a default branch.
  assert.match(app,/export const resolveMenuRoute/);
  assert(!/\?\? "maqsed"/.test(app));
  assert.match(app,/saweegPrevious/);
  assert.match(app,/get\("branch"\) === "haram"/);
});

test("approved semantic palette, independent text selectors and all existing product media remain explicit", () => {
  const tokens=read("src/styles/tokens.css");
  // Winter color release (2026-12-19): the approved winter system (docs/brand/06_Saweeg_Winter_Digital_Colors.css).
  for (const color of ["#f5e8d9","#8c4638","#3f4a3d","#deb37a","#fbf6f0","#7a5726"]) assert(tokens.toLowerCase().includes(color));
  // Site consistency release: the card rules moved unchanged into the shared destination-gates.css.
  const pages=read("src/styles/destination-gates.css");
  assert.match(pages,/\.destination-gate \.icon-chip\{[^}]*background:var\(--sw-color-section-bg\);color:var\(--sw-color-icon\)/);
  // Approved photographs release (2026-12): square photo panels for the square approved photographs.
  for(const file of ["src/menu/styles/components.css","src/menu/haram/haram.css"]) assert.match(read(file),/aspect-ratio:\s*1\s*\/\s*1/);
  assert.match(read("src/styles/sabtiya.css"),/background:var\(--color-primary-dark\)/);
  assert.match(read("src/styles/sabtiya.css"),/box-shadow:var\(--focus-ring-on-dark\)/);
  const menu=read("src/menu/templates/menu-page.ts");
  assert.match(menu,/href: `\$\{menuBasePath\}haram\/`/);
  assert(!menu.includes('createElement("h2", "section-title", messages.branchSectionTitle)'));
  assert(!menu.includes("messages.branchSectionBody"));
  assert(!read("src/styles/participations.css").includes("border-inline-start: 4px"));
});
