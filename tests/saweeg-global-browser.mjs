import goRedesign from "./fixtures/go-redesign-v2-source-transition.json" with {type:"json"};
import bustanHours from "./fixtures/bustan-hours-source-transition.json" with {type:"json"};
import { approvedAssetColorChanges, withApprovedAssetColors } from './helpers/approved-color-system.ts';
import {approvedUmmAliPhotoTransition, approvedUmmAliTransition, approvedSeoFoundationTransition, approvedHaramSourceTransition, approvedMenuDataHashes, approvedMenuRepairTransition, approvedSiteConsistencyTransition, approvedIpadRedesignTransition, approvedImageReadinessTransition, approvedPhotosNamesTransition, approvedMenuRedesignTransition, approvedColorSystemTransition, approvedWinterColorsTransition, approvedStorePricesTransition, approvedWinterMenuTransition, approvedWinterCardTransition, assertProtectedSource, siteConsistencyHash } from "./helpers/approved-haram-update.mjs";
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {createServer} from 'vite';
import {verifyGenerated} from '../scripts/global-wave1.mjs';
const wave1=verifyGenerated();
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href);
const results='test-results/saweeg-global';fs.mkdirSync(results,{recursive:true});
const report={cases:[],productionComparison:null,failures:[]};
const approvedRows=[...fs.readFileSync('tests/fixtures/saweeg-global/arabic-handoff-v1.md','utf8').matchAll(/^\| `(world\.[^`]+)` \| ([^|]+) \|/gm)].map(m=>[m[1],m[2].trim()]);
const approvedArabic=Object.fromEntries(approvedRows);
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const walk=(dir,relative='')=>fs.readdirSync(path.join(dir,relative),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir,path.join(relative,e.name)):[path.join(relative,e.name)]).sort();
async function compareProduction(){
  let baseline=process.env.GLOBAL_BASELINE_DIST;
  if(!baseline){
    const revision='4ad8147df978625388f078ce9edeab36e5d2e021';
    const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'saweeg-global-output-baseline-'));
    const archive=path.join(scratch,'baseline.tar');
    execFileSync('git',['archive','--output',archive,revision]);
    execFileSync('tar',['-xf',archive,'-C',scratch]);
    // A baseline install may change peer-resolution paths. Never share its mutable node_modules.
    fs.cpSync(path.resolve('node_modules'),path.join(scratch,'node_modules'),{recursive:true,verbatimSymlinks:true});
    // Rebuild the immutable pre-Global output with exactly the approved Haram
    // price/action transition and the reviewed Go v2 UI transition. Commercial
    // inputs and existing assets have no visual-transition exceptions.
    const approvedFiles = new Set([...Object.keys(approvedHaramSourceTransition), ...Object.keys(approvedMenuDataHashes).filter(file => file !== 'src/menu/i18n/ice-cream-additions.ts'), ...Object.keys(goRedesign.files), ...Object.keys(bustanHours.files)]);
    // Mirror the renderer inputs required by the approved localized menu additions so the historical build can resolve their imports.
    const mirrored=['scripts/generate-ipad-pages.ts','src/menu/ipad-main.ts','src/menu/styles/ipad.css','src/menu/i18n/ice-cream-additions.ts','src/menu/data/ice-cream-additions.ts'];
    for (const file of mirrored)
      fs.copyFileSync(file,path.join(scratch,file));
    // Menu technical repair: the exact reviewed source transitions (checked below like every approved
    // file) and only the new modules, stylesheet and kiosk fonts those sources import.
    for (const file of Object.keys(approvedMenuRepairTransition)) if (!mirrored.includes(file) && !file.startsWith('.github/')) approvedFiles.add(file);
    // Site consistency release: its exact reviewed source transitions, checked the same way.
    for (const file of Object.keys(approvedSiteConsistencyTransition)) if (!mirrored.includes(file) && !file.startsWith('.github/')) approvedFiles.add(file);
    // iPad redesign and image delivery release: its exact reviewed transitions (modules the repair added as new
    // files, and the mirrored kiosk sources, are copied whole above/below and are not re-checked against a baseline).
    const addedInRepair=['src/menu/scripts/section-navigation.ts','src/menu/ipad-copy.ts'];
    for (const file of Object.keys(approvedIpadRedesignTransition)) if (!mirrored.includes(file) && !addedInRepair.includes(file) && !file.startsWith('.github/')) approvedFiles.add(file);
    // Product image readiness release: its exact reviewed transitions. package.json is not used by this
    // historical build; product-image.ts was added by the iPad release and is copied whole below.
    for (const file of Object.keys(approvedImageReadinessTransition)) if (!mirrored.includes(file) && file !== 'package.json' && file !== 'src/menu/scripts/product-image.ts') approvedFiles.add(file);
    // Approved photographs and Arabic names release: its exact reviewed transitions (new modules of the readiness
    // release and the build verifiers are not inputs of this historical build).
    for (const file of Object.keys(approvedPhotosNamesTransition)) if (!mirrored.includes(file) && !['scripts/generate-menu-image-map.ts','src/menu/data/product-image-variants.ts','scripts/build-global-v1.mjs','scripts/verify-unified-build.mjs'].includes(file)) approvedFiles.add(file);
    // Menu redesign release: its exact reviewed transitions (dependency manifests, workflows and the build
    // verifiers are not inputs of this historical build).
    // Files that are new since the historical baseline (ipad-copy.ts, product-image.ts) are copied whole below.
    for (const file of Object.keys(approvedMenuRedesignTransition)) if (!mirrored.includes(file) && !addedInRepair.includes(file) && !['package.json','pnpm-lock.yaml','scripts/generate-menu-image-map.ts','scripts/verify-unified-build.mjs','src/menu/scripts/product-image.ts'].includes(file) && !file.startsWith('.github/')) approvedFiles.add(file);
    // Files copied whole below (new since the historical baseline) already carry their current colors.
    const copiedWhole=['src/menu/scripts/section-navigation.ts','src/menu/scripts/addition-line.ts','src/menu/i18n/vat-notice.ts','src/menu/ipad-copy.ts','src/styles/menu-addition.css','src/menu/styles/ipad-fonts.css','src/config/visibility.ts','src/components/destination-gate.ts','src/styles/destination-gates.css','src/menu/scripts/product-image.ts','src/menu/content/product-copy.ts','src/menu/content/brand-story.ts','src/menu/scripts/product-detail.ts','src/styles/product-experience.css'];
    // Color system release: its exact reviewed transitions (workflows and verifiers are not build inputs).
    for (const file of Object.keys(approvedColorSystemTransition)) if (!mirrored.includes(file) && !addedInRepair.includes(file) && !approvedAssetColorChanges[file] && !copiedWhole.includes(file) && !['scripts/verify-unified-build.mjs'].includes(file) && !file.startsWith('.github/')) approvedFiles.add(file);
    // Winter color release (2026-12-19): its exact reviewed transitions, with the same exclusions as the color system.
    for (const file of Object.keys(approvedWinterColorsTransition)) if (!mirrored.includes(file) && !addedInRepair.includes(file) && !approvedAssetColorChanges[file] && !copiedWhole.includes(file) && !file.startsWith('.github/')) approvedFiles.add(file);
    // Winter card refinements (2026-12-26): exact reviewed transitions; whole-copied modules excluded.
    for (const file of Object.keys(approvedWinterCardTransition)) if (!mirrored.includes(file) && !addedInRepair.includes(file) && !approvedAssetColorChanges[file] && !copiedWhole.includes(file) && !['scripts/verify-unified-build.mjs','src/menu/data/product-image-variants.ts','src/menu/content/product-copy.ts','src/styles/product-experience.css','src/menu/data/store-reference-prices.ts','src/menu/scripts/price-comparison.ts','src/menu/data/winter-products.ts','src/menu/scripts/riyal-symbol.ts'].includes(file) && !file.startsWith('.github/')) approvedFiles.add(file);
    // Winter menu release (2026-12-26): its exact reviewed transitions, with the same exclusions.
    for (const file of Object.keys(approvedWinterMenuTransition)) if (!mirrored.includes(file) && !addedInRepair.includes(file) && !approvedAssetColorChanges[file] && !copiedWhole.includes(file) && !['scripts/verify-unified-build.mjs','src/menu/data/product-image-variants.ts','src/menu/content/product-copy.ts','src/styles/product-experience.css','src/menu/data/store-reference-prices.ts','src/menu/scripts/price-comparison.ts'].includes(file) && !file.startsWith('.github/')) approvedFiles.add(file); // these are copied whole below
    // Store/branch two-price release (2026-12-20): its exact reviewed transitions, with the same exclusions.
    for (const file of Object.keys(approvedStorePricesTransition)) if (!mirrored.includes(file) && !addedInRepair.includes(file) && !approvedAssetColorChanges[file] && !copiedWhole.includes(file) && file !== 'scripts/verify-unified-build.mjs' && !file.startsWith('.github/')) approvedFiles.add(file);
    // SEO foundation (2026-12-30): its exact reviewed transitions (build scripts, package.json and generated files are
    // not inputs of this historical build); its new modules, pages and stylesheet are copied whole below.
    for (const file of Object.keys(approvedSeoFoundationTransition)) if (!mirrored.includes(file) && !copiedWhole.includes(file) && !['package.json','scripts/build-global-v1.mjs','public/sitemap.xml'].includes(file) && !file.startsWith('menu/haram/')) approvedFiles.add(file);
    // Umm Ali winter product (2026-12-31): its exact reviewed transitions; whole-copied modules (product copy, winter
    // products, product-experience.css, src/seo) excluded. Its menu data files use approvedMenuDataHashes.
    for (const file of Object.keys(approvedUmmAliTransition)) if (!mirrored.includes(file) && !copiedWhole.includes(file) && !['src/menu/data/winter-products.ts'].includes(file) && !file.startsWith('src/seo/') && !file.startsWith('.github/')) approvedFiles.add(file);
    // Umm Ali photograph (2027-01-01): its exact reviewed transitions; whole-copied modules and build verifiers excluded.
    for (const file of Object.keys(approvedUmmAliPhotoTransition)) if (!mirrored.includes(file) && !copiedWhole.includes(file) && !['scripts/verify-unified-build.mjs','scripts/build-global-v1.mjs','src/menu/data/product-image-variants.ts'].includes(file) && !file.startsWith('.github/')) approvedFiles.add(file);
    const seoFiles=[...fs.readdirSync('src/seo').map(file=>'src/seo/'+file),'src/pages/talbinah.ts','src/pages/gallery.ts','src/pages/products.ts','src/pages/article.ts','src/styles/talbinah.css'];
    const responsiveImages=fs.readdirSync('public/menu/assets/products/responsive').map(file=>'public/menu/assets/products/responsive/'+file);
    // Approved photographs release (2026-12): the new square photographs are new files as well.
    // + the Umm Ali photograph (2027-01-01), the same kind of square photograph.
    const approvedSquarePhotographs=fs.readdirSync('public/menu/assets/products').filter(file=>file.endsWith('-2026-12.webp')||file==='umm-ali-talbinah-2027-01.webp').map(file=>'public/menu/assets/products/'+file);
    const fonts=fs.readdirSync('src/menu/assets/fonts').map(file=>'src/menu/assets/fonts/'+file);
    for (const file of ['src/menu/scripts/section-navigation.ts','src/menu/scripts/addition-line.ts','src/menu/i18n/vat-notice.ts','src/menu/ipad-copy.ts','src/styles/menu-addition.css','src/menu/styles/ipad-fonts.css',...fonts,
      // Site consistency release: only the new modules its approved sources import.
      'src/config/visibility.ts','src/components/destination-gate.ts','src/styles/destination-gates.css',
      // iPad redesign and image delivery release: the shared image helper, its generated manifest and the variants.
      'src/menu/scripts/product-image.ts','src/menu/data/product-image-variants.ts',...responsiveImages,...approvedSquarePhotographs,
      // Menu redesign release: the product copy layer, the shared dialog and its stylesheet.
      'src/menu/content/product-copy.ts','src/menu/content/brand-story.ts','src/menu/scripts/product-detail.ts','src/styles/product-experience.css',
      // Store/branch two-price release: the single reference-price source and the shared price helper.
      'src/menu/data/store-reference-prices.ts','src/menu/scripts/price-comparison.ts',
      // Winter menu release: the shared winter-product module.
      'src/menu/data/winter-products.ts',
      // Winter card refinements: the shared Saudi Riyal symbol.
      'src/menu/scripts/riyal-symbol.ts',
      // SEO foundation: only its new files.
      ...seoFiles]) {
      assert(!fs.existsSync(path.join(scratch,file)),file+' must be new in the repair');
      fs.mkdirSync(path.dirname(path.join(scratch,file)),{recursive:true});
      fs.copyFileSync(file,path.join(scratch,file));
    }
    // Color system release: brand SVGs and manifests differ from the baseline by exactly their approved color values.
    for (const file of Object.keys(approvedAssetColorChanges)) {
      assert.equal(fs.readFileSync(file,'utf8'),withApprovedAssetColors(file,fs.readFileSync(path.join(scratch,file),'utf8')),file+': exact approved color change');
      fs.copyFileSync(file,path.join(scratch,file));
    }
    for (const file of approvedFiles) {
      if(file.startsWith("src/saweeg-global/")) continue;
      const destination=path.join(scratch,file), after=fs.readFileSync(file);
      if(fs.existsSync(destination)) {const go=goRedesign.files[file],bustan=bustanHours.files[file],transition=go??bustan;if(go&&bustan&&go.before===null&&go.after===bustan.before&&digest(destination)===go.after&&digest(file)===siteConsistencyHash(file,bustan.after)){}else if(transition?.before===null&&digest(destination)===transition.after&&digest(file)===siteConsistencyHash(file,transition.after)){}else assertProtectedSource(file,fs.readFileSync(destination),after);}
      else {
        const go=goRedesign.files[file],bustan=bustanHours.files[file],transition=go??bustan;
        if(go&&bustan&&go.before===null&&go.after===bustan.before){assert.equal(digest(file),siteConsistencyHash(file,bustan.after),file);}else{assert.equal(transition?.before,null,file);assert.equal(digest(file),siteConsistencyHash(file,transition.after),file);}
        if(!(go&&bustan&&go.before===null&&go.after===bustan.before))assert.equal(digest(file),siteConsistencyHash(file,transition.after),file);
        fs.mkdirSync(path.dirname(destination),{recursive:true});
      }
      fs.writeFileSync(destination,after);
    }
    // Build the historical production bundle without executing its superseded
    // price assertions. The current full build/test suite runs independently.
    for (const script of ['generate-favicons.mjs','generate-social-preview.mjs','generate-pages.ts','generate-ipad-pages.ts'])
      execFileSync(process.execPath,[`scripts/${script}`],{cwd:scratch,stdio:'pipe',maxBuffer:64*1024*1024});
    for (const command of [['tsc','--noEmit'],['vite','build']])
      try { execFileSync('corepack',['pnpm','exec',...command],{cwd:scratch,stdio:'pipe',maxBuffer:64*1024*1024}); } catch (error) { console.error(`Historical baseline ${command.join(' ')} failed in ${scratch}:`); if (error.stdout) process.stderr.write(error.stdout); if (error.stderr) process.stderr.write(error.stderr); throw error; }
    baseline=path.join(scratch,'dist');
  }
  const before=walk(baseline),allAfter=walk('dist'),after=allAfter.filter(file=>!file.startsWith('global/'));assert.deepEqual(after,before,'Existing production emitted-file set changed');
  for(const file of before)assert.equal(digest(path.join('dist',file)),digest(path.join(baseline,file)),`Production bytes changed: ${file}`);
  report.productionComparison={baseline:'4ad8147df978625388f078ce9edeab36e5d2e021',files:before.length,byteIdentical:true,approvedGlobalFiles:allAfter.length-after.length};
}
const server=await createServer({configFile:false,root:process.cwd(),optimizeDeps:{noDiscovery:true,include:[]},server:{host:'127.0.0.1',port:0,hmr:false},plugins:[{
  name:'isolated-global-test-only',configureServer(server){server.middlewares.use(async(req,res,next)=>{
    const url=new URL(req.url,'http://127.0.0.1');
    if(url.pathname==='/_global-preview/'){
      const locale=url.searchParams.get('locale');
      if(locale&&!['ar','en','tr','ur','fa','id'].includes(locale)){res.statusCode=403;res.end();return;}
      res.setHeader('Content-Type','text/html');res.setHeader('Cache-Control','no-store');
      res.end(await server.transformIndexHtml(req.url,fs.readFileSync('tests/fixtures/saweeg-global/preview.html','utf8')));return;
    }
    if(url.pathname.startsWith('/_global-source/')){
      const file=url.pathname.slice('/_global-source/'.length);
      if(!['image3.png','image19.png'].includes(file)){res.statusCode=404;res.end();return;}
      res.setHeader('Content-Type','image/png');fs.createReadStream(`assets-source/saweeg-global/${file}`).pipe(res);return;
    }
    next();
  });}
}]});
await server.listen();const origin=`http://127.0.0.1:${server.httpServer.address().port}`;
const browser=await chromium.launch({headless:true});
async function settle(page){await page.waitForLoadState('networkidle');await page.evaluate(async()=>{
  await document.fonts.ready;for(const image of document.images)image.loading='eager';
  await Promise.all([...document.images].map(image=>image.decode().catch(()=>{})));
  for(let top=0;top<document.documentElement.scrollHeight;top+=innerHeight){scrollTo(0,top);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}
  scrollTo(0,0);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
});}
try{
  await compareProduction();
  for(const width of [320,390,768,1280])for(const view of ['selector','page','unavailable','en','tr','ur','fa','id']){
    const locale=['en','tr','ur','fa','id'].includes(view)?view:'ar';
    const content=locale==='ar'?approvedArabic:wave1.locales[locale].strings;
    const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,locale:'en-US',timezoneId:'Asia/Riyadh',reducedMotion:'reduce'});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
    const url=origin+'/_global-preview/'+(view==='selector'?'':`?view=page&locale=${locale}`+(view==='unavailable'?'&flow=unavailable':''));
    await page.goto(url);await settle(page);
    // Geometry-only mirror of the approved Arabic preview. This does not construct
    // an English or other pending translation package, route, language or fallback.
    assert.equal(await page.locator('.swg-world').getAttribute('lang'),locale);
    assert.equal(await page.locator('.swg-world').getAttribute('dir'),['ar','ur','fa'].includes(locale)?'rtl':'ltr');
    const state=await page.evaluate(()=>({
      overflow:document.documentElement.scrollWidth>innerWidth,
      clipped:[...document.querySelectorAll('.swg-world main *')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&(r.left<-.5||r.right>innerWidth+.5)}).map(el=>el.className),
      images:[...document.images].filter(i=>!i.complete||!i.naturalWidth||i.getBoundingClientRect().width===0).map(i=>i.src),
      h1:document.querySelectorAll('h1').length,
      brand:{label:document.querySelector('.brand').getAttribute('aria-label'),alt:document.querySelector('.brand img').getAttribute('alt'),footerAlt:document.querySelector('.footer-brand img').getAttribute('alt')},
      hadithText:document.querySelector('.world-hadith blockquote')?.textContent??null,
      hadithMeanings:document.querySelectorAll('.world-hadith-meaning').length,
      landmarks:['header','main','footer'].map(s=>document.querySelectorAll(s).length),
      keys:/world\.[a-z]|Prototype only|Translation pending/.test(document.body.textContent),
      products:[...document.querySelectorAll('[data-world-product]')].map(el=>({id:el.dataset.worldProduct,file:new URL(el.querySelector('img').src).pathname.split('/').at(-1),fit:getComputedStyle(el.querySelector('img')).objectFit,position:getComputedStyle(el.querySelector('img')).objectPosition,ratio:el.querySelector('.world-product-media').getBoundingClientRect().width/el.querySelector('.world-product-media').getBoundingClientRect().height})),
      languages:[...document.querySelectorAll('.world-language-card')].map(el=>({lang:el.lang,dir:el.dir,label:el.querySelector('span').textContent,arrow:getComputedStyle(el.querySelector('svg')).transform,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height})),
      small:[...document.querySelectorAll('a,button')].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&(r.width<43.9||r.height<43.9)}).map(el=>el.outerHTML),
      hadith:document.querySelector('blockquote')?{lang:document.querySelector('blockquote').lang,dir:document.querySelector('blockquote').dir,cta:document.querySelector('blockquote').closest('figure').querySelectorAll('a,button').length}:null,
      reduced:[...document.querySelectorAll('.swg-world *')].every(el=>getComputedStyle(el).transitionDuration==='0s')
    }));
    assert.equal(state.overflow,false);assert.deepEqual(state.clipped,[]);assert.deepEqual(state.images,[]);assert.deepEqual(state.small,[]);assert.equal(state.h1,1);assert.deepEqual(state.landmarks,[1,1,1]);assert.equal(state.keys,false);assert.equal(state.reduced,true);assert.deepEqual(errors,[]);
    assert.deepEqual(state.brand,{label:content['world.brand.homeLabel'],alt:'',footerAlt:'Saweeg'});
    assert.equal(await page.getByRole('link',{name:content['world.brand.homeLabel'],exact:true}).count(),1);
    assert.equal(await page.locator('.brand').getAttribute('href'),'/_global-preview/');
    assert.equal(state.hadithMeanings,locale==='ar'?0:1);
    if(locale!=='ar'){
      assert.equal(await page.locator('.world-hadith-meaning').textContent(),content['world.talbinah.hadithTranslation']);
      assert.equal(await page.locator('.world-hadith-meaning').getAttribute('lang'),locale);
      assert.equal(await page.locator('.world-hadith-meaning').getAttribute('dir'),['ur','fa'].includes(locale)?'rtl':'ltr');
      assert.equal(await page.locator('.world-phone').textContent(),content['world.contact.phone']);
      if(['ur','fa'].includes(locale))assert(await page.locator('bdi[dir=ltr]').count()>0);
      for(const [key,selector]of Object.entries({'world.hero.heading':'#world-hero-title','world.about.heading':'#world-about-title','world.store.cta':'.world-store a','world.footer.rights':'.footer-bottom>span'}))assert.equal(await page.locator(selector).textContent(),content[key]);
    }
    if(view!=='selector'){
      assert(Buffer.from(state.hadithText,'utf8').equals(Buffer.from(approvedArabic['world.talbinah.hadithText'],'utf8')));
      assert.equal(await page.locator('.world-hadith blockquote').count(),1);
    }
    if(view==='selector'){
      assert.equal(state.languages.length,10);assert.equal(new Set(state.languages.map(x=>x.height)).size,1);assert(Math.max(...state.languages.map(x=>x.width))-Math.min(...state.languages.map(x=>x.width))<.05);
      for(const l of state.languages){assert.equal(l.dir,['ar','ur','fa'].includes(l.lang)?'rtl':'ltr');assert.equal(l.arrow!=='none',l.dir==='rtl');}
      await page.locator('.world-language-card[lang=ar]').press('Enter');await page.waitForURL('**view=page*');await page.locator('.language-link').press('Enter');await page.waitForURL('**/_global-preview/');
    }else{
      assert.equal(state.products.length,8);assert.equal(new Set(state.products.map(x=>x.id)).size,8);assert(state.products.every(x=>Math.abs(x.ratio-4/3)<.01));assert.deepEqual(state.hadith,{lang:'ar',dir:'rtl',cta:0});
      const catalog=(await import('../src/menu/data/catalog-images.ts')).canonicalProductImages;
      for(const p of state.products){assert.equal(p.file,catalog[p.id].file);assert.equal(p.fit,catalog[p.id].fit);assert.equal(p.position,catalog[p.id].position==='center'?'50% 50%':catalog[p.id].position);}
      if(width<1024){const button=page.locator('[data-menu-button]');await button.click();assert.equal(await button.getAttribute('aria-expanded'),'true');assert(await page.locator('[data-mobile-navigation] a').first().evaluate(el=>document.activeElement===el));await page.keyboard.press('Escape');assert.equal(await button.getAttribute('aria-expanded'),'false');assert(await button.evaluate(el=>document.activeElement===el));await button.click();await page.setViewportSize({width:1280,height:900});await page.waitForFunction(()=>document.querySelector('[data-menu-button]').getAttribute('aria-expanded')==='false');await page.setViewportSize({width,height:900});}
      if(view==='unavailable'){const disclosure=page.locator('[data-world-disclosure]');await disclosure.press('Enter');assert.equal(await disclosure.getAttribute('aria-expanded'),'true');assert.equal(await page.locator('.world-unavailable [hreflang]').count(),2);await disclosure.press('Enter');assert.equal(await disclosure.getAttribute('aria-expanded'),'false');}
    }
    await page.keyboard.press('Tab');assert(await page.evaluate(()=>getComputedStyle(document.activeElement).outlineStyle!=='none'),'visible focus');
    await page.screenshot({path:`${results}/${width}-${view}.png`,fullPage:true});
    await page.reload();await settle(page);assert.equal(await page.locator('h1').count(),1);assert.deepEqual(errors,[]);
    report.cases.push({width,view,status:'pass',state});await context.close();console.log('PASS',width,view);
  }
  for(const code of ['bn','fr','ms','ru']){const response=await fetch(`${origin}/_global-preview/?locale=${code}&view=page`);assert.equal(response.status,403);assert.equal(await response.text(),'');}
}catch(error){report.failures.push(error.stack);console.error(error.stack);process.exitCode=1;}
finally{fs.writeFileSync(`${results}/report.json`,JSON.stringify(report,null,2)+'\n');await browser.close();await server.close();}
console.log(JSON.stringify({cases:report.cases.length,production:report.productionComparison,failures:report.failures.length}));
