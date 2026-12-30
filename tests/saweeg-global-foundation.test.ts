import { approvedPhotoFor } from "./helpers/approved-photos-names.ts";
import { approvedHaramSourceHash, assertProtectedSource } from "./helpers/approved-haram-update.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {parse} from "yaml";
import {arabicMaster,requiredContentKeys} from "../src/saweeg-global/content/ar.ts";
import {localeCodes,localeRegistry,languageLabels,v1LocaleCodes,isV1Locale,activeLocaleCodes,isActiveLocale} from "../src/saweeg-global/locales.ts";
import {translationPackages,approvedContent,packageIssues,publicationIssues,publishableLocales,assertPublicActivation} from "../src/saweeg-global/validation.ts";
import {featuredProducts,featuredImage} from "../src/saweeg-global/products.ts";
import {canonicalImageFor} from "../src/menu/data/catalog-images.ts";
import {worldBranches,worldLinks,branchMenu} from "../src/saweeg-global/branches.ts";
import {editorialMedia} from "../src/saweeg-global/media.ts";
import {renderTalbinah} from "../src/saweeg-global/render.ts";
const hash=(data:string|Buffer)=>createHash("sha256").update(data).digest("hex");
const handoff=fs.readFileSync("tests/fixtures/saweeg-global/arabic-handoff-v1.md","utf8");
const handoffRows=[...handoff.matchAll(/^\| `(world\.[^`]+)` \| ([^|]+) \|/gm)].map(m=>[m[1],m[2].trim()]);
const handoffValues=Object.fromEntries(handoffRows);
test("final Arabic handoff has exactly 72 content plus 10 fixed labels and no other keys",()=>{
  const manifest={...arabicMaster,...languageLabels};
  assert.equal(requiredContentKeys.length,72);assert.equal(Object.keys(languageLabels).length,10);
  assert.equal(handoffRows.length,82);assert.equal(new Set(handoffRows.map(([key])=>key)).size,82);
  assert.equal(Object.keys(manifest).length,82);
  assert.deepEqual(Object.keys(manifest),Object.keys(handoffValues));
  assert.deepEqual(manifest,handoffValues);
  const scan=(directory:string):string[]=>fs.readdirSync(directory,{withFileTypes:true}).flatMap(e=>e.isDirectory()?scan(`${directory}/${e.name}`):e.name.endsWith(".ts")?[`${directory}/${e.name}`]:[]);
  for(const file of scan("src/saweeg-global"))for(const match of fs.readFileSync(file,"utf8").matchAll(/["'`](world\.[a-zA-Z][\w.]+)["'`]/g))assert(Object.hasOwn(manifest,match[1]),`Unknown or obsolete localization key ${match[1]} in ${file}`);
});
test("Hadith bytes match the final handoff and the Arabic page renders no duplicate meaning",()=>{
  const original=handoffValues["world.talbinah.hadithText"];
  assert.equal(hash(original),"6ea95945342ce2ad6acb32dfd255b05060b417e19e0246f0b244b5416dda3ad4");
  assert.equal(Buffer.byteLength(original,"utf8"),147);
  for(const key of ["world.talbinah.hadithText","world.talbinah.hadithTranslation"] as const)assert(Buffer.from(arabicMaster[key],"utf8").equals(Buffer.from(original,"utf8")));
  const arabic=renderTalbinah(arabicMaster,m=>m.source,"ar");
  assert.equal(arabic.split(original).length-1,1);assert(!arabic.includes("world-hadith-meaning"));
  assert(arabic.includes(`<blockquote lang="ar" dir="rtl">${original}</blockquote>`));
  // Synthetic component-only sentinel: no translation package or pending locale is activated.
  for(const locale of ["en","ur"] as const){
    const meaning="review-only meaning sentinel";
    const rendered=renderTalbinah(arabicMaster,m=>m.source,locale,meaning);
    assert.equal(rendered.split(original).length-1,1);assert.equal(rendered.split(meaning).length-1,1);
    assert(rendered.includes(`<p class="world-hadith-meaning" lang="${locale}" dir="${localeRegistry[locale].directionality}">${meaning}</p>`));
    assert(!/<(?:a|button)\b/.test(rendered));
  }
});
test("exact ten endonyms and the ten-locale, original-Hadith-only activation manifest",()=>{
  assert.deepEqual(localeCodes,["ar","en","ur","id","bn","tr","fa","fr","ms","ru"]);
  assert.deepEqual(Object.values(languageLabels),["العربية","English","اردو","Bahasa Indonesia","বাংলা","Türkçe","فارسی","Français","Bahasa Melayu","Русский"]);
  for(const code of localeCodes){const m=localeRegistry[code];assert.equal(m.code,code);assert.equal(m.labelKey,`world.languages.${code}.label`);assert.equal(m.directionality,["ar","ur","fa"].includes(code)?"rtl":"ltr");assert.equal(m.futureRoute,`/${code}/`);assert.equal(m.activation,isActiveLocale(code)?"active":"inactive");assert.equal(m.publishable,isActiveLocale(code));assert.equal(m.publicationScope,isV1Locale(code)?"v1-original-hadith-only":isActiveLocale(code)?"wave2-original-hadith-only":"inactive");assert.equal(m.welcomePhrase,null);}
});
test("Arabic master completeness and exact approved snapshot",()=>{
  const snapshot=JSON.parse(fs.readFileSync("tests/fixtures/saweeg-global/approved-ar.json","utf8"));
  assert.deepEqual(arabicMaster,snapshot);assert.deepEqual(requiredContentKeys,Object.keys(snapshot));
  assert.equal(requiredContentKeys.length,new Set(requiredContentKeys).size);
  assert(requiredContentKeys.includes("world.hero.cta"));assert(requiredContentKeys.includes("world.about.heading"));
  assert.equal(arabicMaster["world.hero.cta"],arabicMaster["world.about.heading"]);
  assert.deepEqual(packageIssues("ar",translationPackages.ar),[]);
});
test("V1 activation never grants full religious approval or fallback to pending locales",()=>{
  assert.deepEqual(Object.keys(translationPackages),["ar","en","tr","ur","fa","id","bn","fr","ms","ru"]);assert.deepEqual(v1LocaleCodes,["ar","en","tr","ur","fa","id"]);assert.deepEqual(publishableLocales(),activeLocaleCodes);
  for(const code of localeCodes){if(isActiveLocale(code)){assert.deepEqual(publicationIssues(code),[]);assert.doesNotThrow(()=>assertPublicActivation(code));}else{assert(publicationIssues(code).includes("inactive"));assert.throws(()=>assertPublicActivation(code));}if(code!=="ar"){assert.equal(localeRegistry[code].content,isActiveLocale(code)?"ready-for-owner-review":"pending");for(const key of ["terminology","editorial","religious","direction","typography"] as const)assert.equal(localeRegistry[code][key],"pending");assert.throws(()=>approvedContent(code),/Locale unavailable/);}}
});
test("missing keys, raw keys, unknown keys and each pending review fail closed",()=>{
  const approved=translationPackages.ar!;
  for(const key of requiredContentKeys){const content={...approved.content};delete content[key];assert(packageIssues("ar",{...approved,content}).some(x=>x===`missing:${key}`));}
  assert(packageIssues("ar",{...approved,content:{...approved.content,"world.hero.cta":"world.hero.cta"}}).includes("unresolved:world.hero.cta"));
  assert(packageIssues("ar",{...approved,content:{...approved.content,unknown:"test"}}).includes("unknown:unknown"));
  for(const key of ["content","terminology","editorial","religious","direction","typography"] as const)assert(packageIssues("ar",{...approved,review:{...approved.review,[key]:"pending"}}).includes(`review:${key}`));
  assert(packageIssues("en",{...approved,locale:"en"}).includes("master-fallback"));
});
test("exact eight stable products, canonical mappings and no price authority",()=>{
  assert.deepEqual(featuredProducts.map(p=>p.id),["hot-talbinah","cold-talbinah","talbinah-ice-cream-cup","talbinah-matcha","talbinah-powder-sachet","saweeg-powder-sachet","al-jabirah-box","saweeg-maamoul-box"]);
  assert.equal(new Set(featuredProducts.map(p=>p.id)).size,8);
  const files=[];for(const p of featuredProducts){assert(p.nameKey.endsWith(".name"));assert.deepEqual(featuredImage(p.id),canonicalImageFor(p.id));assert.deepEqual(Object.keys(p),["id","nameKey"]);files.push(featuredImage(p.id).file);assert(fs.existsSync(`public/menu/assets/products/${featuredImage(p.id).file}`));}
  assert.equal(new Set(files).size,8);assert.equal(featuredImage("talbinah-matcha").fit,approvedPhotoFor("talbinah-matcha")?.fit??"cover");
});
test("branch destinations, exact hours, and menu availability come from branch authority",()=>{
  assert.equal(worldLinks.phone,"tel:+966570052424");assert.equal(worldLinks.whatsapp,"https://wa.me/966570052424");assert.equal(worldLinks.store,"https://saweegsa.com/ar");
  assert.equal(worldLinks.instagram,"https://www.instagram.com/saweeglobal/");assert.equal(worldLinks.tiktok,"https://www.tiktok.com/@saweeglobal");
  assert.deepEqual(worldBranches.map(b=>b.id),["maqsed","bustan","haram"]);
  assert.deepEqual(worldBranches.map(b=>b.map),["https://maps.app.goo.gl/TrhRQ4bykuBKf6bo7?g_st=ipc","https://maps.app.goo.gl/D7PPQc497DZeLxWh8?g_st=ic","https://maps.app.goo.gl/uWZ6hTCzjYqkamvL9"]);
  assert.deepEqual(worldBranches.map(b=>arabicMaster[`world.branches.${b.id}.hours`]),["٤:٣٠ مساءً–١٢ ليلًا. الخميس والجمعة حتى ٢ صباحًا.","٦ صباحًا–١٢ ظهرًا، ثم ٤:٣٠ مساءً–١١:٣٠ مساءً.","نستقبلكم على مدار الساعة."]);
  for(const b of worldBranches)for(const code of localeCodes){const url=branchMenu(b,code);assert.equal(Boolean(url),b.id==="haram"||code==="ar"||code==="en");if(b.id==="haram")assert.equal(url,`https://go.saweegsa.com/menu/haram/${code}/`);}
});
test("editorial originals remain preserved and approved V1 copies keep identical image bytes",()=>{
  for(const m of Object.values(editorialMedia))assert(fs.existsSync("privateSource" in m?m.source:`public${m.source}`));
  const originals=JSON.parse(fs.readFileSync("tests/fixtures/saweeg-global/source-hashes.json","utf8"));
  for(const [file,digest] of Object.entries(originals))assert.equal(hash(fs.readFileSync(file)),digest,file);
});
test("all baseline production source, assets, menus, prices and routes stay byte-identical",()=>{
  const baseline=JSON.parse(fs.readFileSync("tests/fixtures/saweeg-global/production-source-hashes.json","utf8"));
  assert.equal(baseline.commit,"2afc684df303c0bc5aadf97631f338ec10bd9189");
  assert(Object.keys(baseline.files).length>200);
  // Preserve the Phase 1 digest and also verify the exact new file below.
  // Undo only the article import and bilingual input expansion for this comparison.
  const phaseOneVite = fs.readFileSync("vite.config.ts", "utf8")
    .replace("import { publishedArticles } from \"./src/seo/articles.ts\";\n", "")
    .replace("        ...Object.fromEntries(publishedArticles.flatMap(({ slug }) => [\n          [`article-ar-${slug}`, resolve(projectRoot, \"blog\", slug, \"index.html\")],\n          [`article-en-${slug}`, resolve(projectRoot, \"en/blog\", slug, \"index.html\")]\n        ])),", "        talbinahExperienceAr: resolve(projectRoot, \"blog/talbinah-experience/index.html\"),\n        talbinahExperienceEn: resolve(projectRoot, \"en/blog/talbinah-experience/index.html\"),");
  assert.equal(hash(phaseOneVite), "ea364526165f64359f5a920dc1eaaac8ce714ade5e08d776acd7883853df41d9");
  const approvedOverrides=[{path:".github/workflows/deploy.yml",originalHash:"6b3e185ac285a2a30d63e33261fb62c2cf982d75c41e5d63a8814ceb964cc0e3",approvedHash:"4f1f4904e8958ab8b088810c775c24cee66297b4825d2c7a676b77e24b5800cf",reason:"The three CI jobs must fetch sufficient Git history so the approved Phase 1 comparison can run in GitHub Actions."},{path:"vite.config.ts",originalHash:"c720bbac71a4ee41a6330fcf1f2785bf4fd247313ada783f9ebe177fe983b8fb",approvedHash:"dbbace3a9ba4eef47888e42497ad69a77e7681907362b923a389a7dd4fcd0f11",reason:"Preserve all Phase 1 inputs and derive Arabic and English article entries from published records."}] as const;
  assert.deepEqual(approvedOverrides.map(entry=>entry.path),[".github/workflows/deploy.yml","vite.config.ts"]);
  assert.equal(new Set(approvedOverrides.map(entry=>entry.path)).size,2);
  for(const entry of approvedOverrides){assert(!/[?*\[\]{}]/.test(entry.path));assert.equal(baseline.files[entry.path],entry.originalHash);assert.equal(hash(fs.readFileSync(entry.path)),entry.approvedHash);assert(entry.reason.trim());}
  for(const [file,digest] of Object.entries(baseline.files)){
    assert(fs.existsSync(file),file);
    const approved=approvedOverrides.find(entry=>entry.path===file);
    assert.equal(hash(fs.readFileSync(file)),approved?approved.approvedHash:approvedHaramSourceHash(file,digest),file);
  }
  const readAt=(revision:string,file:string)=>parse(execFileSync("git",["show",`${revision}:${file}`],{encoding:"utf8"}));
  const currentDeploy=parse(fs.readFileSync(".github/workflows/deploy.yml","utf8"));
  const currentBrowser=parse(fs.readFileSync(".github/workflows/sabtiya-browser.yml","utf8"));
  let checkoutCount=0;
  for(const workflow of [currentDeploy,currentBrowser])for(const job of Object.values(workflow.jobs) as {steps:{uses?:string;with?:Record<string,unknown>;run?:string}[]}[]){
    const buildIndex=job.steps.findIndex(step=>step.run==="pnpm run build");assert(buildIndex>=0);
    const checkoutIndex=job.steps.findIndex(step=>step.uses==="actions/checkout@v7");assert(checkoutIndex>=0&&checkoutIndex<buildIndex);
    const checkout=job.steps[checkoutIndex];assert.deepEqual(checkout.with,{"fetch-depth":0});delete checkout.with;checkoutCount++;
  }
  assert.equal(checkoutCount,3);
  // Comparing complete parsed workflows protects triggers, permissions, build, upload,
  // deploy, tests, failure propagation and artifacts. Only checkout depth may differ.
  assert.deepEqual(currentDeploy,readAt("4ad8147df978625388f078ce9edeab36e5d2e021",".github/workflows/deploy.yml"));
  const previousBrowser=readAt("8a34ce635d413003f99219a526fa04296809c22f",".github/workflows/sabtiya-browser.yml");
  const previousGlobal=previousBrowser.jobs.browser.steps.find((step:{name?:string})=>step.name==="Isolated Saweeg Global foundation and byte-identical production output");
  assert.equal(previousGlobal.run,"git fetch origin 4ad8147df978625388f078ce9edeab36e5d2e021 --depth=1\nnode tests/saweeg-global-browser.mjs\n");
  previousGlobal.run="node tests/saweeg-global-browser.mjs";
  // Menu technical repair: exactly two added steps (browser regression and its evidence upload); every other step is unchanged.
  const repairSteps=currentBrowser.jobs.browser.steps as {name?:string;run?:string;with?:Record<string,unknown>}[];
  const repairRun=repairSteps.findIndex(step=>step.name==="Menu technical repair browser regression (kiosk 404, navigation, fonts, cards, additions, VAT)");
  assert(repairRun>=0);assert.equal(repairSteps[repairRun].run,"node tests/menu-repair-browser.mjs");
  assert.equal(repairSteps[repairRun+1].name,"Save menu repair screenshots and report");assert.equal(repairSteps[repairRun+1].with?.path,"test-results/menu-repair");
  repairSteps.splice(repairRun,2);
  // Site consistency release: exactly two more added steps (its browser checks and evidence upload).
  const siteRun=repairSteps.findIndex(step=>step.name==="Site consistency browser checks (homepage cards, menu selector, headers, footer, store label)");
  assert(siteRun>=0);assert.equal(repairSteps[siteRun].run,"node tests/site-consistency-browser.mjs");
  assert.equal(repairSteps[siteRun+1].name,"Save site consistency screenshots and report");assert.equal(repairSteps[siteRun+1].with?.path,"test-results/site-consistency");
  repairSteps.splice(siteRun,2);
  // iPad redesign and image delivery release: exactly three more added steps (Chromium, WebKit, evidence upload).
  const kioskRun=repairSteps.findIndex(step=>step.name==="iPad kiosk redesign and image delivery browser checks (Chromium)");
  assert(kioskRun>=0);assert.equal(repairSteps[kioskRun].run,"node tests/ipad-kiosk-browser.mjs");
  assert.equal(repairSteps[kioskRun+1].name,"iPad kiosk browser checks (WebKit engine, not a physical iPad)");assert.match(repairSteps[kioskRun+1].run??"",/install --with-deps webkit\nnode tests\/ipad-kiosk-browser\.mjs/);
  assert.equal(repairSteps[kioskRun+2].name,"Save iPad kiosk screenshots and report");assert.equal(repairSteps[kioskRun+2].with?.path,"test-results/ipad-kiosk");
  repairSteps.splice(kioskRun,3);
  // Menu redesign release: exactly three more added steps (Chromium, WebKit engine, evidence upload).
  const redesignRun=repairSteps.findIndex(step=>step.name==="Menu redesign browser checks (cards, product dialog, story, kiosk reset; Chromium)");
  assert(redesignRun>=0);assert.equal(repairSteps[redesignRun].run,"node tests/product-experience-browser.mjs");
  assert.equal(repairSteps[redesignRun+1].name,"Menu redesign browser checks (WebKit engine, not a physical iPad)");assert.equal(repairSteps[redesignRun+1].run,"node tests/product-experience-browser.mjs");
  assert.equal(repairSteps[redesignRun+2].name,"Save menu redesign screenshots and report");assert.equal(repairSteps[redesignRun+2].with?.path,"test-results/product-experience");
  // Color system release: exactly one added step, directly after the menu redesign evidence upload.
  const colorRun=repairSteps.findIndex(step=>step.name==="Saweeg digital color system (computed colors, Chromium)");
  assert.equal(colorRun,redesignRun+3);assert.equal(repairSteps[colorRun].run,"node tests/color-system-browser.mjs");
  // Store/branch price release: exactly one added step, directly after the color system step.
  assert.equal(repairSteps[colorRun+1].name,"Store and branch two-price presentation (every menu route, phone and portrait iPad, Chromium)");
  assert.equal(repairSteps[colorRun+1].run,"node tests/store-price-comparison-browser.mjs");
  repairSteps.splice(colorRun,2);
  repairSteps.splice(redesignRun,3);
  assert.equal(currentBrowser.jobs.browser["runs-on"],"ubuntu-24.04");currentBrowser.jobs.browser["runs-on"]="ubuntu-latest";assert.deepEqual(currentBrowser,previousBrowser);
});
test("Global V1 emits no private preview, raw keys, review metadata or unapproved religious meaning",()=>{
  const walk=(dir:string):string[]=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(`${dir}/${e.name}`):[`${dir}/${e.name}`]);
  for(const file of walk("dist")){
    assert(!/world-preview|_global-source|content-source|wave1.generated/.test(file));
    if(/\.(html|js|css|xml|json)$/.test(file)){
      const text=fs.readFileSync(file,"utf8");assert(!/world\.hero|_global-preview|ready-for-owner-review|religious_review_status/.test(text),file);
      if(!file.startsWith("dist/global/"))assert(!/سويق للعالم|saweeglobal/.test(text),file);
      else for(const [locale,pack]of Object.entries(translationPackages))if(locale!=="ar")assert(!text.includes(pack!.content["world.talbinah.hadithTranslation"]),file);
    }
  }
});
