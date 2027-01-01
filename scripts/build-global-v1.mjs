import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {build} from 'vite';
import {parseHTML} from 'linkedom';
import {verifyGenerated} from './global-wave1.mjs';
import {verifyGenerated as verifyWave2} from './global-wave2.mjs';
import {siteConfig} from '../src/config/site.ts';
import {localeDestination,globalContentLocales,compatibilityLocales} from '../src/saweeg-global/destinations.ts';
import {activeLocaleCodes,localeRegistry} from '../src/saweeg-global/locales.ts';
import {publicV1Content} from '../src/saweeg-global/validation.ts';
import {editorialMedia} from '../src/saweeg-global/media.ts';
import {renderGlobalPage,renderLanguageSelector} from '../src/saweeg-global/render.ts';
import {isolateWorldRuns} from '../src/saweeg-global/bidi.ts';

verifyGenerated();
verifyWave2();
const walk=(dir,relative='')=>fs.readdirSync(path.join(dir,relative),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir,path.join(relative,e.name)):[path.join(relative,e.name)]).sort();
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const approvedGoPages=['branches/index.html','en/branches/index.html','contact/index.html','en/contact/index.html'];
const approvedIpadOutputCount=22;
// Menu technical repair: the kiosk's self-hosted WOFF2 fonts are the only new production files.
const approvedKioskFonts=fs.readdirSync('src/menu/assets/fonts').filter(file=>file.endsWith('.woff2'));
// Site consistency release: the public menu now imports the shared header controller, so Vite folds the
// former header-controller-*.js/.css chunk pair into one shared main-*.css chunk (one file fewer).
const approvedSiteConsistencyChunkDelta=-1;
// iPad redesign and image delivery release: the responsive product-image variants listed in the generated
// manifest (src/menu/data/product-image-variants.ts) are the only new production files; each must exist.
const {productImageVariants}=await import('../src/menu/data/product-image-variants.ts');
const approvedResponsiveImages=Object.entries(productImageVariants).flatMap(([file,entry])=>entry.variants.map(width=>'menu/assets/products/responsive/'+file.replace(/\.webp$/,`-${width}w.webp`)));
for(const file of approvedResponsiveImages)assert(fs.existsSync(path.join('dist',file)),'Missing responsive image output: '+file);
// Approved photographs release (2026-12): the new square full-size photographs assigned in catalog-images.ts are
// the only further new production files (the replaced originals stay published; their variants are pruned).
// Umm Ali photograph (2027-01-01): + umm-ali-talbinah-2027-01.webp, the same kind of square photograph.
const {canonicalProductImages}=await import('../src/menu/data/catalog-images.ts');
const approvedSquarePhotographs=[...new Set(Object.values(canonicalProductImages).flatMap(image=>image&&(image.file.endsWith('-2026-12.webp')||image.file==='umm-ali-talbinah-2027-01.webp')?['menu/assets/products/'+image.file]:[]))];
for(const file of approvedSquarePhotographs)assert(fs.existsSync(path.join('dist',file)),'Missing approved photograph output: '+file);
// SEO foundation (2026-12-30): exactly the new public pages, their shared stylesheet and the image sitemap.
const {seoOutputs}=await import('../src/seo/pages.ts');
const approvedSeoFiles=[...seoOutputs.map(entry=>entry.file),'sitemap-images.xml'];
for(const file of approvedSeoFiles)assert(fs.existsSync(path.join('dist',file)),'Missing SEO page output: '+file);
assert.equal(fs.readdirSync('dist/assets').filter(file=>/^talbinah-[\w-]+\.css$/.test(file)).length,1,'One shared SEO stylesheet');
const previous=walk('dist');assert.equal(previous.length,approvedSeoFiles.length+1+183+approvedGoPages.length+approvedIpadOutputCount+approvedKioskFonts.length+approvedSiteConsistencyChunkDelta+approvedResponsiveImages.length+approvedSquarePhotographs.length,'Existing production file set changed beyond approved Go, iPad and kiosk font outputs');
assert.equal(previous.filter(file=>file.endsWith('.woff2')).length,approvedKioskFonts.length,'Only the approved kiosk fonts may be emitted as WOFF2');
for(const page of approvedGoPages)assert(previous.includes(page),page);
const protectedFiles=Object.fromEntries(previous.map(file=>[file,hash(path.join('dist',file))]));
const result=await build({configFile:false,base:'/',publicDir:false,build:{outDir:'dist',emptyOutDir:false,copyPublicDir:false,cssCodeSplit:false,target:'es2022',sourcemap:false,
  rollupOptions:{input:{globalV1:path.resolve('src/saweeg-global/main.ts')},output:{entryFileNames:'global/assets/global-v1-[hash].js',chunkFileNames:'global/assets/[name]-[hash].js',assetFileNames:'global/assets/[name]-[hash][extname]'}}}});
const output=(Array.isArray(result)?result:[result]).flatMap(bundle=>bundle.output);
assert(output.every(file=>file.fileName.startsWith('global/')),'Global assets must stay in their own namespace');
const entry=output.find(file=>file.type==='chunk'&&file.isEntry)?.fileName;
const styles=output.filter(file=>file.type==='asset'&&file.fileName.endsWith('.css')).map(file=>file.fileName);
assert(entry&&styles.length===1,'Missing Global interaction or stylesheet output');
for(const media of Object.values(editorialMedia))if('privateSource' in media){
  const destination=path.join('dist/global/assets/editorial',path.basename(media.source));fs.mkdirSync(path.dirname(destination),{recursive:true});fs.copyFileSync(media.source,destination);
  assert(fs.readFileSync(media.source).equals(fs.readFileSync(destination)),'Editorial image bytes changed');
}
const origin=siteConfig.brand.origin;
assert.equal(origin,'https://go.saweegsa.com');
const href=locale=>`${origin}${locale?localeDestination(locale):'/global/'}`;
const escape=value=>value.replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const fonts='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&family=Noto+Sans:wght@400;500;600;700&display=swap';
const social=`${origin}/assets/social/saweeg-gateway-preview-20260910.png`;
const ogLocales={ar:'ar_SA',en:'en_US',tr:'tr_TR',ur:'ur_PK',fa:'fa_IR',id:'id_ID',bn:'bn_BD',fr:'fr_FR',ms:'ms_MY',ru:'ru_RU'};
for(const routeLocale of [null,...globalContentLocales]){
  const locale=routeLocale??'ar',content=publicV1Content(locale),direction=localeRegistry[locale].directionality;
  const {document,HTMLElement}=parseHTML('<!doctype html><html><body></body></html>');
  globalThis.document=document;globalThis.HTMLElement=HTMLElement;
  const options={locale,selectorHref:'/global/',localeHref:localeDestination,mode:'public',media:media=>'privateSource' in media?`/global/assets/editorial/${path.basename(media.source)}`:media.source};
  const root=routeLocale?renderGlobalPage(options):renderLanguageSelector(options);root.dataset.release='v1';isolateWorldRuns(root,locale);
  assert.equal(root.querySelectorAll('.world-hadith-meaning').length,0);
  const title=`${content[routeLocale?'world.hero.heading':'world.welcome.title']} | Saweeg Global`;
  const description=content[routeLocale?'world.hero.description':'world.welcome.description'];
  const canonical=href(routeLocale),body=root.outerHTML;
  const html=`<!doctype html>
<html lang="${locale}" dir="${direction}">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,follow">
  <title>${escape(title)}</title><meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${canonical}">
  ${activeLocaleCodes.map(code=>`<link rel="alternate" hreflang="${code}" href="${href(code)}">`).join('\n  ')}
  <link rel="alternate" hreflang="x-default" href="${href(null)}">
  <meta property="og:type" content="website"><meta property="og:site_name" content="Saweeg Global">
  <meta property="og:locale" content="${ogLocales[locale]}"><meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}">
  <meta property="og:image" content="${social}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Saweeg">
  <meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}">
  <meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${social}"><meta name="twitter:image:alt" content="Saweeg">
  <link rel="icon" href="/favicon-saweeg-202609.ico" sizes="any">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${escape(fonts)}">${locale==='bn'?'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;500;600;700&display=swap"><style>.swg-world[lang="bn"]{--font-en:"Noto Sans Bengali",sans-serif;font-family:var(--font-en)}.swg-world[lang="bn"] :is(h1,h2,h3){font-family:var(--font-en)}</style>':''}${styles.map(file=>`<link rel="stylesheet" href="/${file}">`).join('')}
  <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebPage',name:title,url:canonical,inLanguage:locale,provider:{'@id':`${origin}/#organization`}}).replace(/</g,'\\u003c')}</script>
</head>
<body>${body}<script type="module" src="/${entry}"></script></body>
</html>
`;
  const destination=path.join('dist/global',routeLocale??'','index.html');fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,html);
}
for(const locale of compatibilityLocales){
  const content=publicV1Content(locale),target=localeDestination(locale),canonical=href(locale);
  const html=`<!doctype html>
<html lang="${locale}" dir="${localeRegistry[locale].directionality}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow"><link rel="canonical" href="${canonical}">
<meta http-equiv="refresh" content="0;url=${target}">
<title>${escape(content['world.brand.homeLabel'])}</title>
</head><body><main><a style="display:inline-flex;align-items:center;min-width:44px;min-height:44px" href="${target}">${escape(content['world.brand.homeLabel'])}</a></main></body></html>
`;
  const destination=path.join('dist/global',locale,'index.html');fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,html);
}
for(const [file,digest]of Object.entries(protectedFiles))assert.equal(hash(path.join('dist',file)),digest,`Existing public output changed: ${file}`);
assert(walk('dist').filter(file=>!previous.includes(file)).every(file=>file.startsWith('global/')));
console.log(`Global Wave 2: 9 content/selector routes and 2 compatibility redirects; 10 authoritative language destinations; original Hadith only; all ${previous.length} Go public files unchanged during the Global build.`);
