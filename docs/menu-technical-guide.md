# الدليل التقني للمنيو

يشرح هذا الدليل كيف بُنيت صفحات منيو سويق، وأين يُعدَّل كل جزء. يغطي المنيو العام لفرعي المقصد وبستان المستظل، والمنيو العام لفرع الحرم، ومنيو الآيباد في الفروع الثلاثة. آخر تحديث: إصدار إعادة تصميم الآيباد وتسليم الصور (ديسمبر 2026، القسم 11). تقارير الإصدارات في `docs/menu-repair-report.md`، وملخص التسليم لأي محادثة ذكاء اصطناعي لاحقة في `docs/AI_HANDOFF.md`.

## 1. التقنيات المستخدمة

- **البناء:** Vite 7 وTypeScript 5.8، مع Node.js 24.19 وpnpm 11.19 (`.node-version` و`package.json`).
- **الواجهة:** TypeScript بلا إطار عمل. كل صفحة HTML ثابتة فيها عنصر `#app` وسكربت مدخل واحد يبني المحتوى في المتصفح.
- **النشر:** GitHub Pages من الفرع `main` فقط، عبر `.github/workflows/deploy.yml`. النطاق `go.saweegsa.com` محفوظ في `public/CNAME`.
- **الاختبارات:** اختبارات Node (`node --test`) تعمل داخل `pnpm run build`، واختبارات متصفح Playwright تعمل في GitHub Actions.

## 2. الربط بين المسارات والمصدر

| المسار | ملف HTML (مُولَّد أو ثابت) | المدخل | العارض |
| --- | --- | --- | --- |
| `/menu/` و`/menu/en/` بلا فرع | `menu/index.html` و`menu/en/index.html` | `src/menu/main.ts` | صفحة اختيار الفرع: `renderMenuSelectorPage` في `src/menu/templates/menu-page.ts` |
| `/menu/?branch=maqsed\|bustan` | `menu/index.html` | `src/menu/main.ts` | `src/menu/templates/menu-page.ts` و`src/menu/scripts/app.ts` |
| `/menu/en/?branch=…` | `menu/en/index.html` | `src/menu/main.ts` | نفسه، واللغة من `<html lang>` |
| `/menu/haram/` | `menu/haram/index.html` (من `scripts/generate-pages.ts`) | `src/menu/haram-main.ts` | `renderHaramSelector` في `src/menu/haram/render.ts` |
| `/menu/haram/{ar,en,ur,id,bn,tr,fa,fr,ms,ru}/` | `menu/haram/{locale}/index.html` (مُولَّد) | `src/menu/haram-main.ts` | `renderHaramMenu` في `src/menu/haram/render.ts` |
| `/menu/ipad/{maqsed,bustan,haram}/` | مُولَّد من `scripts/generate-ipad-pages.ts` | `src/menu/ipad-main.ts` | `renderWelcome` |
| `/menu/ipad/{branch}/{locale}/` | مُولَّد من `scripts/generate-ipad-pages.ts` | `src/menu/ipad-main.ts` | `renderMenu` |
| أي مسار غير موجود | `404.html` في الجذر (من `scripts/generate-pages.ts`، ويضيف إليه `scripts/generate-ipad-pages.ts` سكربت الكشك) | `src/main.ts` | صفحة 404 العامة |

ملاحظة: GitHub Pages لا يستخدم إلا `404.html` في الجذر. أما `menu/404.html` و`menu/haram/404.html` فهما مخرجات بناء قديمة، ولا تُستعمل في الإنتاج.

## 3. توليد الصفحات

يشغّل `pnpm run build` الخطوات بالترتيب:

1. `generate-favicons.mjs` ثم `generate-social-preview.mjs`.
2. `generate-pages.ts`: صفحات البوابة، ومنيو الحرم بلغاته العشر، و`sitemap.xml`، و`404.html` في الجذر. عنوان صفحة 404 هو «الصفحة غير موجودة | سويق».
3. `generate-ipad-pages.ts`: صفحات الترحيب الثلاث وقوائم الآيباد الأربع عشرة.
   - تحمل كل صفحة منذ البداية `lang` و`dir` و`data-script` والعنوان المترجم، من `src/menu/ipad-copy.ts`.
   - يضع المولّد سكربت `ipad-branch-route-fallback` في `<head>` داخل `404.html`، عبر الدالة `injectIpadRouteFallback`. هذه الدالة تحذف أي نسخة سابقة أولاً، لذلك يبقى الناتج متطابقاً مهما تكرر التوليد.
4. `tsc --noEmit` ثم `vite build`، ثم `build-global-v1.mjs`.
5. التحقق:
   - `verify-unified-build.mjs`: يشغّل كل اختبارات Node ويفحص المسارات والملفات.
   - `verify-ipad-build.mjs`: يفحص مسارات الآيباد، ويتأكد أن في `dist/404.html` سكربت كشك واحداً قابلاً للتنفيذ.

ملفات `menu/ipad/**` و`404.html` ناتجة عن التوليد. لا تُعدَّل يدوياً.

## 4. العارضات والوحدات المشتركة

### المنيو العام (المقصد والبستان)

`src/menu/templates/menu-page.ts`:

- `renderMenuPage`: يبني الصفحة كاملة. داخل الغلاف `div.menu-browse` يضع شريط الأقسام `nav.category-navigation[data-category-navigation]` ثم أقسام المنتجات ثم قسم المشروبات `#extras`، فيبقى الشريط ظاهراً حتى نهاية المشروبات.
- `renderCategoryNavigation`: يبني روابط الأقسام. يُستدعى عند تحميل الصفحة وعند تغيير الفرع فقط.
- `renderMenuSections`: يعرض المنتجات بترتيب الكتالوج. المنتجات المتتالية من النوع نفسه تُجمع في شبكة واحدة: صور (`product-grid`) أو بطاقات مدمجة (`compact-products-grid`).
- `renderExtras`: يعرض قائمة المشروبات والإضافات.
- `menuFragments`: يعطي معرّفات الأقسام بالترتيب (`category-*` ثم `extras`).

`src/menu/scripts/app.ts`:

- `initializeApp`: يربط الصفحة بحالة الفرع واللغة.
  - تغيير الفرع وحده يعيد بناء المنتجات ويضيف سجلاً في التاريخ.
  - النقر على قسم لا يعيد البناء، ولا يضيف سجلاً.
  - عند الرجوع في التاريخ، تُعاد قراءة الفرع، ويُعاد البناء إذا تغيّر فقط.
- `haramRedirectFor`: يحوّل `?branch=haram` إلى `/menu/haram/en/` إذا كانت الصفحة إنجليزية، وإلى `/menu/haram/` إذا كانت عربية. يحتفظ ببقية المعاملات، ولا يحتفظ إلا بمقاطع `#` الخاصة بأقسام الحرم.

### منيو الحرم العام

في `src/menu/haram/render.ts`، يضيف `renderHaramMenu` شريط أقسام لاصقاً `nav.haram-category-nav` بأسماء الأقسام المترجمة، ويضيف إشعار الضريبة `p.haram-vat-notice` مرة واحدة. بيانات الحرم مستقلة في `src/menu/haram/data.ts`، ونصوصه في `src/menu/haram/locales.ts`.

### منيو الآيباد

`src/menu/ipad-main.ts` يقرأ الفرع والصفحة واللغة من `data-ipad-*` على `<body>`، وفيه:

- `createKioskHeader`: ترويسة الكشك. لها سطح الترويسة العامة نفسه، وارتفاع 64 بكسل، وشعار 48 بكسل، وزر بإطار. لا تحتوي أي رابط عام.
- `renderWelcome`: شاشة اختيار اللغة. فيها الترويسة، ثم «حيّاكم في سويق»، ثم سطر الإرشاد بالعربية وتحته بالإنجليزية، ثم بطاقات اللغات (`a.sm-lang-card`، كل بطاقة رابط واحد).
- `renderMenu`: يبني المنيو بترتيب الكتالوج. البطاقة بلا صورة تحمل الصنف `sm-grid__item--text`، فتأخذ ارتفاع محتواها.
- `prioritiseImages`: يقيس مواقع الصور مرة واحدة بعد التخطيط. صور الشاشة الأولى، ومعها هامش `firstScreenMargin` قدره 160 بكسل تحت حافة الشاشة، تُحمَّل فوراً، وأولاها بأولوية عالية، والباقي كسول.
- عودة تلقائية إلى ترحيب الفرع نفسه بعد 180 ثانية بلا تفاعل.

التفاصيل في القسم 11.

### الوحدات المشتركة

`src/menu/scripts/section-navigation.ts`:

- `bindSectionNavigation`: يتتبع القسم الظاهر، وينقل الصفحة إلى القسم عند النقر. يعتمد خطاً مرجعياً واحداً هو الحافة السفلى للواجهة اللاصقة، ويقيسه من التخطيط الفعلي.
  - بعد النقر يبقى القسم مختاراً حتى أول تفاعل يدوي، بلا مؤقت ثابت.
  - يحترم تفضيل تقليل الحركة، ويعيد القياس عند تغيير الحجم أو التدوير أو تحميل الخطوط.
- `pickActiveSection`: قاعدة الاختيار، دالة مستقلة مختبرة.
- `stickBelow`: يضبط موضع الشريط تحت الترويسة اللاصقة.

`src/menu/scripts/addition-line.ts`:

- `createAdditionLine`: سطر «إضافة مكسرات» في العارضات الثلاثة. السعر فيه عزل bidi باتجاه الصفحة، والمبلغ مع الإشارة في عزل من اليسار إلى اليمين.

`src/menu/i18n/ice-cream-additions.ts`:

- `getIceCreamNutsAddition`: يعطي نص الإضافة. المبلغ دائماً 2 ر.س من `src/menu/data/ice-cream-additions.ts`، ويُنسَّق بمنسّق السعر الأساسي للغة نفسها.

`src/menu/i18n/vat-notice.ts`:

- `sharedVatNotice` و`haramVatNotice`: النصوص المعتمدة لإشعار الضريبة.

`src/menu/ipad-copy.ts`:

- اللغة والاتجاه والعنوان لكل مسار آيباد. يستخدمه المولّد والعارض معاً.

## 5. البيانات والترجمات والصور

| ما تريد تعديله | الملف |
| --- | --- |
| منتجات وأسعار وتوفر المقصد والبستان | `src/menu/data/products.ts` (حقل `branches` للتوفر، و`catalogId` مرجع الصورة الإلزامي). نوع البطاقة لم يعد حقلاً: يُشتق من الصورة (القسم 17) |
| المشروبات والإضافات للمقصد والبستان | `src/menu/data/extras.ts` (ولكل صنف `catalogId` إلزامي) |
| ترتيب الأقسام | `src/menu/data/categories.ts` |
| أسماء ونصوص المنتجات (ar/en) | `src/menu/i18n/catalog.ts` و`src/menu/i18n/ids.ts` |
| منتجات وأسعار الحرم | `src/menu/haram/data.ts`، وقائمة المعرّفات في `src/menu/haram/types.ts` |
| ترجمات الحرم العشر، ومنسق السعر، وإشعار الضريبة | `src/menu/haram/locales.ts` |
| أهلية إضافة المكسرات وسعرها | `src/menu/data/ice-cream-additions.ts` |
| تسميات الإضافة | `src/menu/i18n/ice-cream-additions.ts` |
| ربط المنتج بالصورة | `src/menu/data/catalog-images.ts`: السجل المركزي الوحيد. كل منتج ومشروب وصنف حرم يحمل `catalogId` صريحاً يشير إلى مفتاح فيه: ملف معتمد، أو `null` لمنتج بلا صورة (القسم 17) |
| قرار الصورة في كل العارضات | `resolveProductPhoto` في `src/menu/scripts/product-image.ts` |
| فحص اتساق الصور وقت البناء | `scripts/verify-product-images.ts` (`pnpm images:verify:menu`، ويعمل ضمن `pnpm run build`) |
| خريطة الصور للمالك (مشتقة، للقراءة فقط) | `docs/menu-image-map.csv`، يولّدها `pnpm images:map:menu` |
| ملفات الصور المنشورة | `public/menu/assets/products/` (الأصل المعتمد) و`public/menu/assets/products/responsive/` (نسخ 400 و560 و800 بكسل، مولّدة) |
| بيانات النسخ المتجاوبة | `src/menu/data/product-image-variants.ts` (مولّد، لا يُعدَّل يدوياً) |
| تحويل الصورة إلى `src` و`srcset` و`sizes` | `src/menu/scripts/product-image.ts` (`applyProductImage` و`productImageSizes`) |
| الصور الأصلية ومعالجتها | `assets-source/menu/product-images/` و`pnpm run images:optimize:menu` |

## 6. التنسيق والخطوط

- **الألوان:** من `src/styles/tokens.css` فقط.
- **المنيو العام:** `src/menu/styles/main.css` (tokens، base، layout، components، responsive، chrome، menu-addition).
- **منيو الحرم:** `src/styles/main.css` ثم `src/menu/haram/haram.css`.
- **الآيباد:** معزول عن تنسيق الموقع العام. يستورد `src/styles/tokens.css` و`src/styles/menu-addition.css` و`src/menu/styles/ipad-fonts.css` و`src/menu/styles/ipad.css` فقط. `ipad.css` يحاكي الترويسة (`src/styles/chrome.css`) والبطاقات (`src/styles/destination-gates.css`) بالرموز نفسها، ولا يستوردهما.
- **خطوط الآيباد:** مستضافة على النطاق نفسه في `src/menu/assets/fonts/`. ترخيصها SIL OFL 1.1، ونصوص الترخيص في `LICENSES.md` في المجلد نفسه.
  - العائلات: IBM Plex Sans Arabic، وInter، وNoto Nastaliq Urdu، وVazirmatn، وNoto Sans Bengali.
  - الأوزان والنطاقات المعرّفة هي المستخدمة فقط، والمتصفح لا ينزّل إلا ملفات اللغة المعروضة.
  - اختيار الخط لكل لغة عبر `[data-script]` على `<html>`.
- **المنيو العام ومنيو الحرم:** تستمر في تحميل Google Fonts كما كانت.

## 7. الاختبارات

| الأمر أو الملف | ما يغطيه |
| --- | --- |
| `pnpm run build` | توليد، وفحص الأنواع، وبناء، وكل اختبارات Node، وفحص المسارات، وفحص 404 الكشك في الناتج |
| `tests/menu-kiosk-404.test.ts` | تنفيذ سكربت 404 الناتج فعلياً، والحدود، والتكرار، وعدم الدوران |
| `tests/menu-navigation.test.ts` | قاعدة اختيار القسم، وتنسيق الإضافة، وبيانات صفحات الآيباد، والضريبة، وتحويل الحرم |
| `tests/menu-repair-preservation.test.ts` | مطابقة المنتجات والأسعار والصور والإضافات لما قبل الإصلاح، وترتيب الكتالوج |
| `tests/menu-repair-browser.mjs` | متصفح Chromium على 28 مساراً وعدة مقاسات: الكتالوج، وتحويل 404، والتنقل والتتبع، والخطوط، والبطاقات، والإضافة، والضريبة، والعودة، والخمول |
| `tests/ipad-kiosk-browser.mjs` | الكشك: شاشات الترحيب الثلاث في 3 مقاسات، والقوائم الأربع عشرة، وزر «Change language»، والخطوط من الشبكة، والصور المتجاوبة، والمقاسات الضيقة، والرجوع للفرع نفسه، والخمول. يعمل في Chromium وWebKit (`KIOSK_BROWSER=webkit`) |
| `tests/product-image-delivery.test.ts` | النسخ المتجاوبة: الوجود، والأبعاد، والشفافية، وعدم التكبير، والمساعد المشترك |
| `scripts/measure-menu-images.mjs` | قياس بايتات الصور (تحميل بارد ودافئ) وLCP قبل التغيير وبعده |
| `tests/helpers/approved-haram-update.mjs` | حماية البايتات: كل ملف مصدر محمي له بصمة معتمدة، وأي تغيير مقصود يُسجَّل بصمته قبل وبعد صراحةً |

لتشغيل اختبار المتصفح محلياً:

```bash
pnpm run build
npm install --prefix /tmp/pw --no-package-lock playwright@1.56.1
node /tmp/pw/node_modules/playwright/cli.js install chromium
PLAYWRIGHT_MODULE=/tmp/pw/node_modules/playwright/index.mjs node tests/menu-repair-browser.mjs
```

تُحفظ الصور والتقرير في `test-results/menu-repair/`.

## 8. النشر

1. ادفع إلى فرع عمل، ثم افتح Pull Request إلى `main`. يشغّل GitHub Actions البناء الكامل واختبارات المتصفح، ولا ينشر شيئاً.
2. بعد نجاح الفحوص، ادمج الطلب. الدفع إلى `main` يبني الموقع وينشره على GitHub Pages.
3. افحص المسارات الحية في القسم 4 من `docs/menu-repair-report.md`.

**الرجوع عن إصدار:** افتح Pull Request يعكس Merge commit بالأمر `git revert -m 1 <merge>`، ثم ادمجه بعد نجاح البناء. لا تستخدم force-push. التفاصيل في `docs/UNIFIED_DEPLOYMENT_AND_ROLLBACK_AR.md`.

## 9. دليل الصيانة

انتقلت إجراءات الصيانة إلى القسم 16. فيه الإجراءات الإحدى عشرة كاملة، مع أوامرها وطريقة تحديث البصمات المعتمدة.

## 10. بنية الموقع بعد إصدار توحيد الواجهة (ديسمبر 2026)

### بطاقات الصفحة الرئيسية

- **العارض المشترك:** `src/components/destination-gate.ts` (`renderDestinationGate` و`renderDestinationGates`). البطاقة كلها رابط واحد، بلا روابط أو أزرار متداخلة، وتحمل معرّفاً ثابتاً في `data-destination`.
- **التنسيق:** `src/styles/destination-gates.css`. نُقل من `go-pages.css` كما هو، ويستورده الموقع (`src/styles/main.css`) والمنيو العام (`src/menu/styles/main.css`)، فتبقى بطاقات الرئيسية وبطاقات اختيار الفرع متطابقة في الحواف والظل والأيقونة والخط والزر.
- **الترتيب:** `src/pages/home.ts`:
  - `homeDestinationOrder = ["about", "menu", "branches", "store"]`.
  - `homeSocialOrder = ["instagram", "snapchat", "tiktok", "x", "whatsapp"]`.
- **النصوص:** في `src/content/go-redesign.ts` حسب المعرّف لا حسب الموضع: `destinations.about|menu|branches|store`، و`social.*`، و`socialHeading`، و`menuSelector.*`. حُذفت المصفوفة الموضعية `gates`، وكانت الترويسة والتذييل يقرآن منها `gates[2].title`. يقرآن الآن الحقل المسمّى `storeLabel`، وهو يساوي `destinations.store.title`.

### روابط التواصل

كلها في `siteConfig.links` داخل `src/config/site.ts`:

| المنصة | الرابط |
| --- | --- |
| Instagram | `https://www.instagram.com/saweeg.sa/` |
| Snapchat | `https://www.snapchat.com/add/saweeg.sa` |
| TikTok | `https://www.tiktok.com/@saweeg.sa` |
| X | `https://x.com/saweegsa`، وهو حساب مختلف عمداً |
| WhatsApp | `https://wa.me/966570052424` |

يتأكد الاختبار `tests/site-consistency.test.ts` أن روابط Instagram وSnapchat وTikTok لا تتكرر في أي ملف آخر.

### إعدادات الإظهار وطريقة الاسترجاع

الملف المركزي هو `src/config/visibility.ts`. القيمة `false` تخفي الميزة دون حذفها، فلا يُنتج العارض أي عنصر، ولا تبقى حاوية فارغة أو رابط مخفي يمكن الوصول إليه بلوحة المفاتيح.

| الإعداد | ما يخفيه | ما يبقى محفوظاً |
| --- | --- | --- |
| `homeHaramAnnouncement` | بطاقة «فرع الحرم الجديد» في الرئيسية العربية | `src/components/haram-store-card.ts`، والصورة، والتنسيق. الحرم يبقى في الفروع والمنيو والخرائط |
| `homeSabtiyaAnnouncement` | بطاقة سبتية سويق ومكانها. `initializeSabtiya` يتوقف فوراً، فلا يُدرج البطاقة في أي سبت قادم | `src/components/sabtiya.ts`، و`sabtiya.css`، والمحتوى والجدولة |
| `profileDownloads` | قسم «تحميل الملفات التعريفية» في التذييل وفي صفحة التواصل، وتعود الشبكة بلا عمود أو صف فارغ | ملفات PDF في `public/assets/documents/` وروابطها، وتفحص البناءُ وجودَها |
| `footerLanguageSwitch` | زر اللغة في التذييل، ويتوسط سطرُ الحقوق | زر اللغة في الترويسة يعمل كما هو |

**للاسترجاع:**
1. غيّر القيمة إلى `true` في `src/config/visibility.ts`.
2. شغّل `pnpm run build`. تختبر الفحوص الوضعين: `verify-unified-build.mjs`، و`tests/haram-store-card.test.ts`، و`tests/sabtiya.test.ts`، و`tests/go-redesign-v2.test.ts`.

صفحات Saweeg Global تمرر لـ `renderFooter` الإعداد `visibility:{profileDownloads:true,footerLanguageSwitch:true}`، لأن غلافها يزيل هذين العنصرين أو يستبدلهما بنفسه.

### اختيار الفرع ومسارات المنيو

يقرر المسار `resolveMenuRoute` في `src/menu/scripts/app.ts`:

| الرابط | ما يظهر |
| --- | --- |
| `/menu/` و`/menu/en/`، ولو بمعاملات تتبع فقط | صفحة «اختر فرعك» بثلاث بطاقات، بلا منتجات وبلا شريط أقسام |
| `?branch=maqsed` أو `?branch=bustan` | منيو الفرع، ويعمل عند التحديث وBack/Forward ومع روابط الأقسام `#category-*` |
| قيمة غير صالحة مثل `?branch=foo` | صفحة الاختيار مع تنبيه «الفرع المطلوب غير متاح»، ولا يُختار فرع آخر |
| `?branch=haram` | تحويل كما كان: `/menu/en/?branch=haram` يذهب إلى `/menu/haram/en/`، والعربية إلى `/menu/haram/` |
| بطاقة الحرم في صفحة الاختيار | `/menu/haram/`، أي صفحة اختيار لغة الحرم |

- **التفضيل المخزّن** (`localStorage`) لم يعد يُقرأ، فلا يتخطى صفحة الاختيار.
- **صفحة الفرع** تعرض في أعلاها اسم الفرع ورابطاً صغيراً «تغيير الفرع» (`data-change-branch`) يعود إلى صفحة الاختيار مع معاملات التتبع.
- **زر اللغة في الترويسة** يحتفظ بالفرع، أو بصفحة الاختيار.
- **منيو الآيباد** تحت `/menu/ipad/` لم يتغير.

### الترويسة المشتركة في المنيو العام

صار المنيو العام يستخدم `renderHeader` من `src/components/header.ts` كما هو، مع الخيار الجديد `activeId: "menu"` لتمييز رابط المنيو، ويربطه `bindSharedHeader`، وهو نفس ما تستخدمه الرئيسية والحرم. حُذف ما كان خاصاً بالمنيو:

- في `menu-page.ts`: `createBrand`، و`createMobileMenu`، وصنف `.header-shell`، وأزرار الفروع.
- في CSS المنيو: قواعد `.site-header`، و`.header-shell`، و`.brand`، و`.language-link`، و`.mobile-menu`، والتذييل.

**ثلاثة تعديلات في `src/styles/chrome.css`، وتنطبق على كل الصفحات:**
- `margin:0` لنص شريط الترحيب، لأن هامش الفقرة الافتراضي كان يفصل الشريط عن الترويسة في المنيو.
- خط الترويسة والتذييل من رموز الموقع، في الصفحات العربية والإنجليزية فقط، حتى لا يتأثر خط كل لغة في الحرم.
- التذييل المضغوط (التفاصيل أدناه).

**الشريط الأفقي للأقسام:** يجلس تحت الترويسة الجديدة عبر `stickBelow`. القسم المختار صار بخلفية `--color-olive` ونص `--color-white` وحدّ زيتي، مثل الحرم (`src/menu/styles/layout.css`).

### التذييل المضغوط

في `src/styles/chrome.css`:
- حشوات وفراغات أصغر.
- روابط «روابط سويق» و«اطلب سويق» تلتف في صفوف بدل رابط واحد في كل سطر، وكل رابط ما زال بارتفاع 44 بكسل.
- ثلاثة أعمدة على الشاشات الواسعة عند إخفاء التحميلات (`site-footer--no-downloads`).
- سطر الحقوق في الوسط (`footer-bottom--centered`).

لا يوجد تصغير بـ scale ولا قص ولا ارتفاع ثابت. تذييل الحرم المترجم (`.haram-footer`) كان مضغوطاً أصلاً، فلم يتغير.

### بطاقة المتجر في المنيو

صار عنوانها الصغير «متجر سويق» / «Saweeg Store» يستخدم `eyebrow store-card__eyebrow`، بلون `--color-primary-dark` على الخلفية الفاتحة. الصنف `eyebrow--light` باقٍ للخلفيات الداكنة.

## 11. إصدار إعادة تصميم الآيباد وتسليم الصور (ديسمبر 2026)

### الترويسة والعزل

منيو الآيباد يشبه الموقع العام في الشكل، ويبقى شاشة مخصصة لفرع واحد:

- **الشكل:** الترويسة بيضاء، بارتفاع 64 بكسل، مع خط سفلي وظل خفيف. الشعار 48 بكسل، والزر بإطار وحواف 10 بكسل. هذه قيم `.site-header` و`.language-link` نفسها.
- **المحتوى:** الشعار، واسم الفرع، وزر اللغة في صفحات المنيو فقط.
- **غير موجود عمداً:** روابط الفروع الأخرى، والصفحة الرئيسية، والمتجر، والتواصل، وقائمة الجوال، والتذييل العام.
- **الشعار:** يعود إلى شاشة اختيار اللغة في الفرع نفسه.

```ts
// src/menu/ipad-main.ts
const createKioskHeader = (options: { identity: HTMLElement[]; logoLabel?: string; control?: HTMLAnchorElement }): HTMLElement => {
  const header = create("header", "sm-header");
  const inner = create("div", "sm-header__inner");
  const brand = create(options.logoLabel ? "a" : "div", "sm-header__brand");
  if (brand instanceof HTMLAnchorElement) { brand.href = selectorPath; brand.setAttribute("aria-label", options.logoLabel!); }
  // ...
};
```

### شاشات الترحيب

الترتيب: الترويسة، ثم «حيّاكم في سويق»، ثم «اختر لغتك لعرض المنيو»، ثم السطر الإنجليزي «Choose your language to view the menu»، ثم بطاقات اللغات.

- **أُزيل:** الخط الزخرفي، والعنوان الإنجليزي الكبير، والشعار الكبير المكرر.
- **اسم الفرع:** في الترويسة بالعربية والإنجليزية.
- **البطاقات:** كل بطاقة رابط واحد (`a.sm-lang-card`). لها شكل بطاقات الصفحة الرئيسية: سطح أبيض، وإطار رفيع، وحواف 18 بكسل، وظل `--shadow-card`، وسهم داخلي غير قابل للنقر وحده.
- **عدد البطاقات:** بطاقتان في المقصد والبستان، وعشر في الحرم بعمودين. العشر تتسع لشاشة iPad Air وiPad Pro 13 دون تمرير. في iPad mini قد تحتاج تمريراً بسيطاً.
- **تسمية كل لغة:** تحمل `lang` و`dir` و`data-script` الخاصة بها، فيُستخدم الخط الصحيح لكل كتابة.

النصوص في `ipadWelcome` داخل `src/menu/ipad-copy.ts`.

### زر تغيير اللغة

في صفحات المنيو العربية والإنجليزية، في الفروع الثلاثة، يظهر الزر بالإنجليزية «Change language». هذا مقصود. النص داخل `span` يحمل `lang="en" dir="ltr"`، فيُقرأ صحيحاً في الصفحات العربية.

في لغات الحرم الثماني الأخرى يبقى النص المترجم من `changeLanguage` في `src/menu/haram/locales.ts`.

الزر رابط إلى شاشة اختيار اللغة في الفرع نفسه، وليس مفتاح تبديل بين العربية والإنجليزية.

### البطاقات والأعمدة

- **الأعمدة:** عمودان تحت 600 بكسل، وثلاثة من 600 بكسل (iPad mini وAir)، وأربعة من 940 بكسل (iPad Pro 13). أقصى عرض للمحتوى 1100 بكسل.
- **بطاقة الصورة:** إطار 4:3 بلون `--color-product-media`، ثم الاسم، ثم السعر بالأخضر الداكن، ثم سطر إضافة المكسرات عند وجوده.
- **ارتفاع البطاقة:** يتبع المحتوى، بلا ارتفاع ثابت، فلا تُقص الأسماء الطويلة بالأردية أو البنغالية.
- **البطاقة النصية:** بلا إطار صورة، وبارتفاع محتواها.
- **فشل تحميل الصورة:** تتحول البطاقة إلى نصية، ويبقى الاسم والسعر والإضافة.
- **القسم المختار:** خلفية `--color-olive` ونص أبيض.
- **آخر المنيو:** بعد آخر قسم فراغ قدره 25% من ارتفاع الشاشة. يسمح للأقسام الأخيرة القصيرة أن تُتتبَّع أثناء التمرير.

### قاعدة اختيار القسم

غيّر هذا الإصدار سطراً واحداً في `pickActiveSection` (`src/menu/scripts/section-navigation.ts`).

**المشكلة:** الأقسام الأخيرة التي لا تصل إلى خط الترويسة تتقاسم آخر مسافة التمرير. كانت هذه المسافة تبدأ قبل موضع هبوط القسم السابق بمقدار نطاق التفعيل. لذلك كان تمرير 5 بكسل بعد النقر على القسم قبل الأخير ينقل الاختيار إلى القسم الأخير.

**الإصلاح:** تبدأ المسافة الآن من موضع هبوط القسم السابق الفعلي:

```ts
const landing = firstUnreachable > 0 ? Math.min(at[firstUnreachable - 1] + band, maxScroll) : 0;
const start = Math.max(landing, maxScroll - visible / 2, 0);
```

يغطي الحالة اختبار جديد في `tests/menu-navigation.test.ts`. والنسخة المستقلة من القاعدة في `tests/menu-repair-browser.mjs` حُدّثت معها.

### تسليم الصور

| الجزء | الملف | الدور |
| --- | --- | --- |
| المعالج | `scripts/process-menu-product-images.mjs` | يبقي الملف المعتمد بعرض 1400 بكسل (أو 1080 للآيس كريم) كما هو بايتاً ببايت. ويولّد لكل صورة نشطة 3 نسخ بعرض 400 و560 و800 بكسل، بالقص والإطار والخلفية والشفافية نفسها. ومنذ إصدار جاهزية الصور: نوع مهمة مربعة صريح `squareProductImage`، وأبعاد البيانات تُقرأ من الملف الناتج نفسه (القسم 17). |
| النسخ المولدة | `public/menu/assets/products/responsive/*-{400,560,800}w.webp` | 78 ملفاً (26 صورة × 3 نسخ). الصور القديمة المحتفظ بها لا تُولَّد لها نسخ. |
| البيانات | `src/menu/data/product-image-variants.ts` | يولّدها المعالج. فيها العرض والارتفاع والنسخ لكل ملف. |
| المساعد المشترك | `src/menu/scripts/product-image.ts` | `productImageSource` و`applyProductImage` و`productImageSizes` |
| العارضات | `menu-page.ts` و`haram/render.ts` و`ipad-main.ts` | كلها تسأل `resolveProductPhoto(catalogId)` هل للمنتج صورة، ثم تستدعي `applyProductImage`. لا يبني أي منها مسار صورة يدوياً، ولا يملك أي منها علامة صورة خاصة به. |

**لماذا هذه العروض:** قيست البطاقات قبل التغيير:

- الآيباد: 232–252 بكسل CSS، أي 464–504 بكسل فعلي بكثافة 2×.
- الجوال العام: 171 بكسل، أي 513 بكسل بكثافة 3×.
- سطح المكتب: نحو 277 بكسل.

العرض 560 يغطي معظم هذه الحالات دون تكبير. والعرض 800 احتياطي للبطاقات الأعرض. والأصل يبقى أكبر الخيارات في `srcset`.

```ts
// src/menu/scripts/product-image.ts (بعد إصدار جاهزية الصور: يعيد false إذا لم توجد بيانات مولّدة للملف)
export const applyProductImage = (image: HTMLImageElement, file: string, options: ProductImageOptions): boolean => {
  const source = productImageSource(file);
  if (!source) return false;                  // لا أبعاد مخمّنة
  image.loading = options.loading ?? "lazy";
  image.decoding = "async";
  if (options.fetchPriority) image.fetchPriority = options.fetchPriority;
  image.width = source.width;
  image.height = source.height;
  image.dataset.productImage = file;          // هوية الصورة المعتمدة
  if (source.srcset) { image.sizes = options.sizes; image.srcset = source.srcset; }
  image.src = source.src;
  return true;
};
```

**الأولوية:**

- في الآيباد يقيس `prioritiseImages` مواقع الصور بعد التخطيط. صور الشاشة الأولى `eager`، وأولاها `fetchpriority="high"` لأنها عنصر LCP، والباقي `lazy`.
  - القرار يُتخذ قبل تحميل الخطوط. تبديل الخط قد يرفع المحتوى بضع عشرات من البكسلات، لذلك تُعدّ الصور ضمن 160 بكسل تحت حافة الشاشة من الشاشة الأولى (`firstScreenMargin`).
  - كشف WebKit في CI هذه الحالة في `/menu/ipad/haram/ar/`.
- في المنيو العام ومنيو الحرم تبقى الصور `lazy`، لأن عنصر LCP فيهما نص وليس صورة.

**التخزين المؤقت:** أسماء النسخ جديدة، والملفات الأصلية لم تتغير. لذلك لا يحتاج الزائر إلى مسح ذاكرة المتصفح، ولا تُستخدم معاملات query لكسر الذاكرة.

**هوية الصورة:** تُقرأ من `data-product-image`، لا من `src`. تعتمد عليها اختبارات حفظ الكتالوج في `tests/helpers/menu-catalog-capture.mjs` و`tests/menu-repair-preservation.test.ts`.

## 12. خريطة المنصة وملكيتها

| العنصر | الحالة | التفاصيل |
| --- | --- | --- |
| المستودع | مؤكَّد | `https://github.com/abdalmaged818/saweeg-home`، والفرع المنشور `main`، والحساب `abdalmaged818`. |
| GitHub Actions | مؤكَّد | `deploy.yml`: Pull Request يبني فقط، والدفع إلى `main` يبني وينشر. `sabtiya-browser.yml` و`global-v1-browser.yml`: اختبارات المتصفح على كل Pull Request. |
| GitHub Pages | مؤكَّد | البيئة `github-pages`، ورابطها في سجل النشر `https://go.saweegsa.com/`. ينشر `dist/` كاملاً. |
| النطاق | مؤكَّد جزئياً | `go.saweegsa.com` في `public/CNAME`. مزوّد DNS ومسجّل النطاق `saweegsa.com` وصاحب حسابهما **غير مؤكَّدين**، فلا وصول إليهما من المستودع. |
| المتجر | مؤكَّد كرابط فقط | `https://saweegsa.com/ar` متجر سلة مستقل. لا يديره هذا المستودع، ولا يغيّره. |
| المنيو القديم | موثَّق | `menu.saweegsa.com` من المستودع `saweeg-menu`، صفحة تحويل إلى المنيو الموحد (`docs/LEGACY_MENU_TRANSITION_AR.md`). حالته الحالية لم تُفحص في هذا الإصدار. |
| Google Fonts | مؤكَّد | تستخدمه الصفحات العامة ومنيو الحرم العام. خطوط الآيباد مستضافة محلياً. |
| التحليلات | مؤكَّد أنها متوقفة | `src/analytics.ts` يدعم GA4، لكن `siteConfig.analytics.ga4MeasurementId` فارغ، فلا يُحمَّل أي سكربت تتبع. |
| روابط خارجية | مؤكَّد | خرائط Google، وKeeta، وHungerStation، وWhatsApp، وحسابات التواصل الخمسة في `src/config/site.ts`. |
| ما لم يُتحقق منه | غير مؤكَّد | إعدادات Pages (HTTPS والمصدر)، فواجهتها غير متاحة لجلسة العمل. والاشتراكات والمدفوعات. |

لا تُحفظ في المستودع أي كلمة مرور أو رمز وصول أو بيانات استرجاع، ولا يجب أن تُضاف.

## 13. خريطة المسارات الكاملة

المسارات العامة يولّدها `scripts/generate-pages.ts` من `src/pages/*.ts`، ويبنيها المدخل `src/main.ts`:

- `/` و`/en/`: الرئيسية.
- `/about/` و`/branches/` و`/contact/` و`/blog/` و`/news/` و`/news/{slug}/` و`/opportunities/`، ولكل منها نسخة `/en/`.
- `/global/{locale}/`: منفصلة، يبنيها `scripts/build-global-v1.mjs`.

مسارات المنيو في القسم 2 من هذا الدليل.

**كيف تُحدَّد اللغة والفرع:**

- **المنيو العام:** اللغة من `<html lang>`، والفرع من `?branch=` عبر `resolveMenuRoute` في `src/menu/scripts/app.ts`. بلا فرع تظهر صفحة الاختيار.
- **الحرم:** اللغة من المسار `/menu/haram/{locale}/`.
- **الآيباد:** الفرع واللغة من `data-ipad-branch` و`data-ipad-locale` اللذين يكتبهما `scripts/generate-ipad-pages.ts` في كل صفحة.
  - رابط آيباد بلغة غير معروفة يعود إلى شاشة ترحيب الفرع نفسه. يتولى ذلك `injectIpadRouteFallback` داخل `404.html`.

## 14. خريطة مصادر الحقيقة

| الموضوع | الملف |
| --- | --- |
| منتجات المقصد والبستان، والمعرّفات الثابتة، والأسعار، والتوفر، والترتيب | `src/menu/data/products.ts` (`id`، `catalogId` الإلزامي، `price`، `branches`، ترتيب المصفوفة) |
| المشروبات والإضافات | `src/menu/data/extras.ts` |
| ترتيب الأقسام | `src/menu/data/categories.ts` |
| أسماء المقصد والبستان (ar/en)، والكمية | `src/menu/i18n/catalog.ts` و`src/menu/i18n/ids.ts` |
| منتجات الحرم وأسعاره وترتيبه | `src/menu/haram/data.ts` و`src/menu/haram/types.ts` (`haramCategoryIds`، `haramLocales`) |
| ترجمات الحرم العشر | `src/menu/haram/locales.ts` |
| أشكال التقديم (كوب، بسكوت، 1 لتر…) | معرّفات منفصلة في `products.ts` و`haram/data.ts`، ولكل شكل `catalogId` خاص به |
| ربط المنتج بالصورة | `src/menu/data/catalog-images.ts`: `catalogId` ← ملف. القيمة `null` تعني منتجاً نصياً معتمداً. كل سجل في `products.ts` و`extras.ts` و`haram/data.ts` يحمل `catalogId` صريحاً، والمفتاح المجهول خطأ بناء |
| الصور الأصلية | `assets-source/menu/product-images/` |
| الصور المنشورة ونسخها | `public/menu/assets/products/` و`responsive/` (مولّدة) |
| الألوان والخطوط المشتركة | `src/styles/tokens.css`، وخطوط الآيباد في `src/menu/styles/ipad-fonts.css` |
| ترويسة الموقع العام وتذييله | `src/components/header.ts` و`src/components/footer.ts` و`src/styles/chrome.css` |
| ترويسة الآيباد وشاشة الترحيب وبطاقاته | `src/menu/ipad-main.ts` و`src/menu/ipad-copy.ts` و`src/menu/styles/ipad.css` |
| شريط الأقسام وتتبعها | `src/menu/scripts/section-navigation.ts` |
| إضافة المكسرات (2 ر.س) | `src/menu/data/ice-cream-additions.ts` و`src/menu/i18n/ice-cream-additions.ts` و`src/menu/scripts/addition-line.ts` |
| إشعار الضريبة | `src/menu/i18n/vat-notice.ts` (المقصد والبستان) و`haramVatNotice` (الحرم) |
| إظهار عناصر الرئيسية | `src/config/visibility.ts` |
| صفحة 404 | `scripts/generate-pages.ts` (`404.html`)، وسكربت الكشك من `injectIpadRouteFallback` في `scripts/generate-ipad-pages.ts` |
| العودة بعد الخمول (180 ثانية) | `renderMenu` في `src/menu/ipad-main.ts` |

**الفرق بين البيانات المشتركة وبيانات الحرم:**

- المقصد والبستان يتشاركان `products.ts` و`extras.ts`، ويختلفان في `branches` فقط.
- الحرم له قائمة أصناف ولغات مستقلة في `haram/data.ts` و`haram/locales.ts`.
- **السعر والاسم ليسا مركزيين بعد:** المنتجات الـ21 المؤكد اشتراكها بين المسارين مكتوب سعرها في `products.ts` وفي `haram/data.ts`، واسمها في `i18n/catalog.ts` وفي `haram/locales.ts`. تغيير سعر منتج مشترك يحتاج تعديل الملفين (القسم 16، البند 1). توحيد السعر والنص عمل منفصل لم يُنفَّذ.
- **الصورة مركزية:** كل سجل في المسارين يشير بـ`catalogId` إلى مفتاح واحد في `catalog-images.ts`، وكل العارضات تقرأ القرار نفسه (القسم 17). السجلات المتشابهة غير المؤكدة لها مفاتيح منفصلة عمداً.

## 15. مسار البناء والتشغيل

```text
بيانات src/menu/data + i18n + haram
  → scripts/generate-pages.ts و scripts/generate-ipad-pages.ts   (صفحات HTML ثابتة فيها #app و data-*)
  → scripts/verify-product-images.ts                            (كل catalogId معروف، وكل صورة مسندة لها ملف ومهمة وبيانات مطابقة)
  → tsc --noEmit ثم vite build                                   (حزم JS/CSS إلى dist/)
  → scripts/build-global-v1.mjs                                  (صفحات Global، وعدّ ملفات الإنتاج المعتمدة)
  → scripts/verify-unified-build.mjs و scripts/verify-ipad-build.mjs  (كل اختبارات Node وفحص المسارات)
  → GitHub Actions: اختبارات المتصفح على Pull Request
  → دمج في main → deploy.yml يرفع dist/ إلى GitHub Pages
في المتصفح: المدخل (main.ts / haram-main.ts / ipad-main.ts) يقرأ data-* ويبني الصفحة من البيانات.
```

ملفات `menu/ipad/**` و`menu/haram/**/index.html` و`404.html` و`product-image-variants.ts` ونسخ الصور كلها مولدة. أي تعديل يدوي عليها يُمحى في البناء التالي، أو تكشفه الفحوص. عدّل المصدر ثم أعد التوليد.

## 16. إجراءات الصيانة العملية

كل تغيير يمر بفرع عمل، ثم Pull Request، ثم الفحوص، ثم الدمج.

1. **تغيير سعر:**
   - عدّل `price` في `products.ts` أو `extras.ts` أو `haram/data.ts`.
   - **منتج مشترك بين المسارين** (مثل التلبينة الباردة): السعر مكتوب مرتين، في `products.ts` وفي `haram/data.ts`. عدّل الملفين، فلا يوجد بعد اختبار يكشف نسيان أحدهما. جدول الربط في `docs/menu-image-map.csv` (عمود `product_ids`) يبيّن السجلين.
   - هذه الملفات محمية في `approvedMenuDataHashes` داخل `tests/helpers/approved-haram-update.mjs`. حدّث بصمة الملف وحده في الطلب نفسه.
   - حدّث كذلك جدول الأسعار المعتمد في الاختبار الذي يفشل.
2. **إضافة منتج أو إخفاؤه في فرع واحد:**
   - عدّل `branches` في المنتج.
   - المنتج الجديد في المقصد والبستان يحتاج: `id` و`catalogId` ثابتين، واسمين في `i18n/catalog.ts`، وقيمة في `catalog-images.ts` (ملف أو `null`).
   - صنف جديد في الحرم يحتاج أربعة مواضع: `haramItemIds` في `haram/types.ts`، وسطراً في `haramMenuItems` في `haram/data.ts` بمعامله الرابع `catalogId`، والأسماء العشرة في `haram/locales.ts`، ومفتاحاً في `catalog-images.ts`.
   - آيس كريم جديد يقبل إضافة المكسرات: أضف معرّفه إلى `productIds` في `src/menu/data/ice-cream-additions.ts`.
   - بعدها شغّل `pnpm images:map:menu` ليتحدث `docs/menu-image-map.csv`.
3. **استبدال صورة منتج أو إضافة صورة لمنتج نصي:** اتبع تسلسل الاستيراد في القسم 17. باختصار:
   - أصل جديد باسم مؤرخ في `assets-source/menu/product-images/`.
   - مهمة في `imageJobs`.
   - الملف في مفتاح المنتج داخل `catalog-images.ts`، **قبل** تشغيل المعالج.
   - `pnpm images:optimize:menu`. الاسم الجديد يتجاوز ذاكرة المتصفح تلقائياً.
4. **توليد النسخ المتجاوبة والتحقق منها:**
   - `pnpm images:optimize:menu` يكتب الأصل والنسخ و`product-image-variants.ts`.
   - `node scripts/process-menu-product-images.mjs --verify` يتأكد أن الملفات مطابقة دون كتابة.
   - `tests/product-image-delivery.test.ts` يفحص الأبعاد والشفافية والوجود.
5. **تحديث صورة واحدة في كل مكان:**
   - الصورة مربوطة بـ`catalogId`. تغيير قيمة المفتاح الواحد في `catalog-images.ts` يحدّثها في كل منيو يتوفر فيه المنتج: العام، والحرم، والآيباد، وكل اللغات.
   - منذ إصدار جاهزية الصور يشمل هذا المنتجات المختصرة والمشروبات والإضافات وأصناف الحرم التي كانت `hasImage=false`. قبله لم يكن صحيحاً لهذه الحالات.
   - السجلات المتشابهة غير المؤكدة (القسم 17) لها مفاتيح منفصلة: صورتها لا تنتقل إلى السجل الآخر حتى يقرر المالك.
   - لا تربط الصور حسب الفرع أو اللغة، ولا تضع نسخاً من الصورة لكل فرع أو لغة.
6. **تنسيق البطاقات:**
   - العام: `.product-card` في `src/menu/styles/components.css`.
   - الحرم: `src/menu/haram/haram.css`.
   - الآيباد: `.sm-card` في `ipad.css`.
   - إذا تغيّرت أعمدة شبكة، فحدّث `productImageSizes` في `product-image.ts` بالقيم نفسها.
7. **تنسيق الترويسة:**
   - العامة: `src/styles/chrome.css`.
   - الآيباد: `.sm-header` في `ipad.css`.
   - لا تستورد `chrome.css` في الآيباد.
8. **نص اختيار اللغة:** `ipadWelcome` في `src/menu/ipad-copy.ts`، وأسماء لغات الحرم `nativeLabel` في `haram/locales.ts`.
9. **إضافة لغة للحرم:**
   - أضف الرمز إلى `haramLocales` وترجمة كاملة في `locales.ts`.
   - إذا كانت الكتابة جديدة: ملف خط في `ipad-fonts.css` وقيمة في `ipadScriptFor`.
   - أضف مسارات الصفحات في `vite.config.ts`.
   - حدّث قوائم اللغات في الاختبارات.
10. **إعادة إظهار عنصر مخفي في الرئيسية:** حوّل المفتاح إلى `true` في `src/config/visibility.ts` (القسم 10).
11. **الاختبار والنشر والرجوع:**
    - شغّل `pnpm run build` محلياً.
    - اختبارات المتصفح: القسم 7، و`tests/ipad-kiosk-browser.mjs`.
    - افتح Pull Request، وانتظر الفحوص، ثم ادمج، وراقب تشغيل `Build and deploy Saweeg gateway`.
    - للرجوع: `git revert -m 1 <merge-sha>` في طلب جديد. لا تستخدم force-push.

**تحديث البصمات المعتمدة بنطاق ضيق:**

- كل إصدار له قائمة صريحة `[بصمة قبل، بصمة بعد]` لكل ملف تغيّر:
  - `approvedMenuRepairTransition`
  - `approvedSiteConsistencyTransition`
  - `approvedIpadRedesignTransition`
  - `approvedImageReadinessTransition`
- ملفات البيانات لها بصمة واحدة في `approvedMenuDataHashes`.
- عند تغيير مقصود:
  - أضف قائمة جديدة للإصدار، أو حدّث بصمة الملف المعني فقط.
  - اذكر السبب في تقرير الإصدار.
- لا تضف استثناءات عامة، ولا تتخطَّ الاختبار، ولا تحذف ملفاً من الحماية.

## 17. جاهزية الصور لكل المنتجات (ديسمبر 2026)

**الهدف:** تُسند الصورة مرة واحدة فتظهر في كل منيو يتوفر فيه المنتج. وتُترك فارغة فيظهر في كل منيو بطاقة نصية سليمة. لا يحتاج أي تعديل لكل فرع أو لكل لغة.

**ما لم يتغير:** لم تُضف أي صورة جديدة في هذا الإصدار. الأسماء والأسعار والتوفر والترتيب والكميات وإضافة المكسرات وإشعار الضريبة والصور الحالية كلها كما هي. مقارنة الكتالوج المرسوم في 28 مساراً (940 بطاقة) قبل الإصدار وبعده متطابقة تماماً.

### أين تُعرَّف مراجع الصور

| السجل | الملف | المرجع |
| --- | --- | --- |
| منتجات المقصد والبستان، ومنها أشكال التقديم والأصناف غير النشطة المحتفظ بها | `src/menu/data/products.ts` | `catalogId` إلزامي في كل سجل |
| المشروبات والإضافات | `src/menu/data/extras.ts` | `catalogId` إلزامي (جديد) |
| أصناف الحرم | `src/menu/haram/data.ts` | المعامل الرابع في `item(id, category, price, catalogId)` |
| القيمة | `src/menu/data/catalog-images.ts` | `canonicalProductImages[catalogId]`: ملف معتمد أو `null` |

- نوع `catalogId` هو `ProductImageKey`، فـ`tsc` يرفض المرجع الناقص أو المفتاح غير الموجود قبل البناء.
- المفاتيح مشتقة من معرّفات المنتجات الثابتة، لا من الأسماء أو الفروع أو رموز اللغات أو مواضع البطاقات أو أسماء الملفات.
- حُذفت الآليات القديمة التي كانت تقرر الصورة خارج السجل: `displayMode` في المنتجات، و`hasImage` وحقل `image` المحسوب مسبقاً في الحرم.

### ثلاث حالات مختلفة

| الحالة | المعنى | ما يحدث |
| --- | --- | --- |
| القيمة `null` | منتج بلا صورة عمداً | بطاقة نصية في كل منيو، بلا إطار صورة وبلا رسالة |
| مفتاح مجهول أو مرجع ناقص | خطأ بيانات | يفشل `tsc` و`scripts/verify-product-images.ts` مع اسم المنتج والمفتاح. وفي التشغيل يرمي `canonicalImageFor` خطأ |
| صورة مسندة لا تُحمَّل في المتصفح | خطأ تشغيل | تتحول البطاقة في مكانها إلى بطاقة نصية: يُحذف إطار الصورة، ويبقى الاسم والسعر والكمية والإضافة، ولا تتمدد خلية الشبكة |

حالة رابعة يمنعها البناء: صورة مسندة بلا بيانات مولّدة. يفشل `verify-product-images.ts` ويذكر الملف والمفتاح والمنتجات. ولو وصلت إلى المتصفح، يعرض `resolveProductPhoto` بطاقة نصية ويسجل خطأ في وحدة التحكم، ولا يخمّن أبعاداً.

### مسار القرار

```ts
// src/menu/scripts/product-image.ts — القرار الوحيد لكل العارضات
export const resolveProductPhoto = (catalogId: string): ResolvedProductPhoto | undefined => {
  const image = canonicalImageFor(catalogId);      // null → undefined، المفتاح المجهول يرمي خطأ
  if (!image) return undefined;                    // بطاقة نصية
  const source = productImageSource(image.file);   // أبعاد حقيقية من product-image-variants.ts
  if (!source) { /* console.error مرة واحدة */ return undefined; }
  return { image, source };
};
```

| العارض | كيف يستخدم القرار |
| --- | --- |
| `templates/menu-page.ts` | `presentationRuns` يقسم المنتجات والمشروبات إلى مجموعات متتالية حسب وجود الصورة، مع حفظ الترتيب. الصورة → `createPhotoCard` داخل `.product-grid`. بلا صورة → البطاقة المختصرة نفسها السابقة، أو صف المشروبات في `.extras-card` |
| `haram/render.ts` | `createProductRuns` يحل الصورة لكل صنف ثم يقسم المجموعات |
| `ipad-main.ts` | `photo: resolveProductPhoto(…catalogId)` لأصناف الحرم والمنتجات المشتركة والمشروبات. الأبعاد من البيانات، لا 1400×1050 |

### كيف تكتسب المنتجات المختصرة والمشروبات صورة

- **المنتج المختصر** (مثل كوب آيس كريم المانجا): ضع ملفاً في مفتاحه. يصبح بطاقة صورة في المنيو العام والآيباد تلقائياً، ويبقى في مكانه في الترتيب مع إضافة المكسرات.
- **المشروب أو الإضافة:** ضع ملفاً في مفتاحه. في المنيو العام يظهر بطاقةَ صورة في موضعه بين صفوف قائمة المشروبات. في الآيباد يظهر بطاقةَ صورة في قسم المشروبات.
- **صنف حرم كان `hasImage=false`:** ضع ملفاً في مفتاحه (مثل `turkish-coffee-plain`). يظهر في لغات الحرم العشر العامة والآيباد.

### إزالة صورة دون إزالة المنتج

اجعل قيمة المفتاح `null` في `catalog-images.ts`، ثم شغّل `pnpm images:optimize:menu`. المعالج لا يولّد نسخاً لملف غير مسند، ويحذف مدخله من البيانات. إذا أبقيت مهمته في `imageJobs` لإعادته لاحقاً، فسجّل ملفه في `retainedLegacyImageOutputs` مع السبب، لأن الاختبار يطلب أن يكون كل ناتج مسنداً أو محتفظاً به صراحة. وإلا فاحذف المهمة. إذا نسيت إعادة التوليد، يتوقف البناء لأن البيانات تذكر ملفاً لم يعد مسنداً. يبقى المنتج وسعره وتوفره كما هي.

### استيراد صورة جديدة (والصورة المربعة)

التسلسل الصحيح. الترتيب مهم لأن المعالج يقرأ الإسنادات من `catalog-images.ts` ليقرر أي الملفات تحتاج نسخاً متجاوبة:

1. **حدّد المنتج ومفتاح الصورة** من `docs/menu-image-map.csv` (العمود `image_key`). صورة واحدة لكل مفتاح، لا لكل فرع أو لغة. إذا كان للصف سؤال هوية مفتوح، فاحصل على قرار المالك أولاً.
2. **ضع الأصل** في `assets-source/menu/product-images/`. اسم الوارد المقترح: `<image_key>__<وصف-عربي-اختياري>.png`، مثل `water__ماء.png`.
3. **أضف مهمة معالجة** في `imageJobs` في `scripts/process-menu-product-images.mjs`. اسم الناتج: المفتاح وتاريخ، مثل `"water-2027-01.webp"`:
   - **صورة مربعة:** `squareProductImage("water__ماء.png", "water-2027-01.webp")`. تحفظ الصورة كاملة على لوحة مربعة بخلفية شفافة. الضلع = الأصغر بين 1400 والضلع الأطول للأصل، فلا تكبير أبداً. للقص المربع بدل الحفظ الكامل: `{ fit: "cover" }`.
   - صورة 4:3 بالأسلوب الرسمي: `officialProductImage(...)`.
4. **أسند الملف** إلى المفتاح في `catalog-images.ts`: `"water": {"file":"water-2027-01.webp","fit":"contain","position":"center"}`.
5. **ولّد:** `pnpm images:optimize:menu`. يكتب الأصل المعالج، ونسخ 400 و560 و800 الأصغر من عرض الأصل، و`product-image-variants.ts` بالأبعاد الفعلية للملف الناتج. لا تعدّل البيانات المولدة يدوياً.
6. **تحقق:**
   - `node scripts/process-menu-product-images.mjs --verify`.
   - `pnpm images:verify:menu`.
   - `pnpm images:map:menu` لتحديث خريطة الصور.
7. **ابنِ واختبر وانشر:**
   - `pnpm run build`.
   - اختبارات المتصفح.
   - Pull Request، ثم الدمج، ثم مراقبة النشر.

**ملاحظات:**

- إن نسيت الخطوة 3، يتوقف المعالج والبناء برسالة تذكر المفتاح والملف.
- إن نسيت الخطوة 5، يتوقف البناء: الملف بلا بيانات، أو بيانات لملف لم يعد مسنداً.
- الإطار في البطاقات 4:3. الصورة المربعة تُعرض كاملة داخله بـ`fit: "contain"`. البيانات والنسخ مربعة، فلا تُعامل كصورة أفقية.

### الهوية: ما هو مؤكد وما ليس مؤكداً

- **مؤكد:** 21 منتجاً مشتركاً بين المقصد/البستان والحرم تشير إلى المفتاح نفسه، مثل `chocolate-ice-cream-cup` في البستان والحرم. شكل التقديم المختلف له مفتاح منفصل: البسكوت `chocolate-ice-cream-biscuit`.
- **غير مؤكد:** مفاتيح منفصلة حتى يقرر المالك. التفاصيل في عمود `identity_question` في `docs/menu-image-map.csv`:
  - `saudi-coffee-cup` / `saudi-coffee`
  - `water` / `bottled-water`
  - `tea-extra` / `tea`
  - `tea-flask` / `tea-thermos`
  - `maamoul` / `saweeg-maamoul`
  - `tart` / `date-tart`
  - `basbousa` / `pecan-basbousa`
  - `date-pecan-tart-box` / `date-tart-box`
  - `coffee-of-the-day-bustan` / `coffee-of-the-day-hot` و`-cold`
  - `coffee-of-the-day-maqsed`: سجل بلا فرع.
- **لماذا `tea-extra`:** معرّف الإضافة `tea` يساوي معرّف الحرم `tea`. التطابق النصي ليس دليلاً على أنهما منتج واحد، فأُعطيت الإضافة مفتاحاً خاصاً حتى لا ترث صورة الحرم أو تكتب عليها.
- **إذا قرر المالك أنهما منتج واحد:** يُغيَّر `catalogId` لأحد السجلين إلى مفتاح الآخر، ويُحذف المفتاح الزائد. يبقى المعرّف القديم للمنتج كما هو.

### ما يوحّده هذا الإصدار وما لا يوحّده

| الجانب | الحالة |
| --- | --- |
| هوية الصورة وقرار صورة/نص | **مركزي** لكل المنتجات والمشروبات وأصناف الحرم في كل العارضات |
| بيانات الأبعاد والنسخ المتجاوبة | مولّدة من الملف الناتج، ومفحوصة وقت البناء |
| السعر | **غير مركزي**: مكرر للمنتجات المشتركة في `products.ts` و`haram/data.ts` |
| الأسماء والكميات | **غير مركزية**: `i18n/catalog.ts` و`haram/locales.ts`، و12 منتجاً مشتركاً أسماؤها مختلفة بين المسارين |
| الأوصاف | لا يوجد حقل وصف بعد |

هذا الإصدار لا يكمل بنية المنتج الموحّد كاملة. توحيد السعر والنص عمل منفصل.

**الاختبارات:**

- `tests/product-image-readiness.test.ts`:
  - المراجع والمفاتيح، والفصل بين المتشابهات، ومنع تجاوز القرار المركزي.
  - إسناد صور مؤقتة في الذاكرة إلى منتج مشترك ومنتج مختصر ومشروب وصنف حرم، ثم إزالة صورة. يتحقق من وصول الصورة إلى كل منيو ولغة مؤهلة، ومن ثبات كل ما سواها.
  - فشل التحميل.
  - الصورة المربعة، والبيانات الناقصة.
  - المعالجة المربعة على ملفات مؤقتة.
  - تزامن خريطة الصور.
- `scripts/verify-product-images.ts`: يعمل في كل بناء.

## 18. الصور المعتمدة والأسماء العربية من قاعدة البيانات (ديسمبر 2026)

**المرجع:** جدول Google Sheets «قاعدة بيانات منتجات سويق» (`1ExxId6n9w2S2OvqpNHmFjJZmiEkVrpek7ixuhAWLLfY`)، وفيه تبويب لكل فرع: الحرم والمقصد والبستان.

- **العمود B:** الاسم العربي المعتمد.
- **العمود D:** شكل التقديم، ويساعد في تحديد المنتج بدقة.
- **العمود I:** رابط صورة المنتج في Drive. أما العمود M فهو البطاقة الغذائية، وليس صورة منتج.
- **تبويب المتجر الإلكتروني:** منصة مستقلة (سلة)، ولا يُستخدم للمنيو.

**الربط:** `docs/menu-photo-name-reconciliation-2026-12.csv` يسجّل لكل صف: التبويب ورقم الصف، والاسم وشكل التقديم، والسجل في الكود ومفتاح الصورة، وملف Drive، والملف السابق والحالي، وحالة الربط. وهو مرجع للمراجعة فقط ولا يقرأه الكود. يتحقق `tests/approved-photos-names.test.ts` أن كل صف مربوط يظهر في المنيو باسمه وصورته.

### ما تغيّر

- **الصور:** 41 صورة مربعة جديدة بمقاس 1024×1024 بكسل، تُعالج مرة واحدة لكل ملف Drive.
  - أُسندت إلى 50 مفتاحاً في `catalog-images.ts`.
  - السجلات المتشابهة غير المؤكدة لها مفاتيح منفصلة، مثل `water` و`bottled-water`. وكل زوج منها يشير الآن إلى الصورة نفسها، لأن صفوف الجدول تربطهما بملف Drive واحد. لم يُدمج أي سجل.
  - الأصول الأصلية محفوظة في `assets-source/menu/product-images/<المفتاح>-2026-12.png`.
- **الأسماء العربية:** 28 اسماً مشتركاً بين المقصد والبستان في `i18n/catalog.ts` (الكتالوج العربي)، و10 أسماء للحرم في `haram/locales.ts` (`ar.productNames`). باقي اللغات لم تتغير.
- **إظهار الكمية:** تغيّر في ثلاثة أصناف لأن كلمة التقديم انتقلت إلى الاسم أو خرجت منه:
  - «ثلاجة شاهي» لم تعد تكرر «ثلاجة».
  - «ظرف الجابرة» لم يعد يكرر «ظرف واحد».
  - «قهوة سعودية» تُظهر الآن «كوب» في سطر مستقل.
- **إطار الصورة:** صار مربعاً (`aspect-ratio: 1 / 1`) في `components.css` و`haram/haram.css` و`ipad.css`. الصورة تملأ الإطار كاملة بـ`fit: "contain"`، بلا قص ولا تمطيط. البطاقة نفسها ليست مربعة: الاسم والسعر والإضافة تحت الصورة.
- **المعالج:** مهمة `squareProductImage` لكل صورة، بلا تكبير، ونسخ 400 و560 و800 بكسل. وصار المعالج يحذف النسخ المتجاوبة لكل صورة لم تعد مسندة، ويفشل `--verify` إذا بقيت منها نسخة. الملف الأصلي للصورة المستبدلة يبقى منشوراً، ومسجلاً في `retainedLegacyImageOutputs`.

**أولوية تحميل صور الآيباد:** تُحسب بعد تطبيق أوراق الأنماط (`whenStylesheetsApplied`)، وتُقاس كل المواضع قبل ضبط أي صورة.

### ما لم يتغير

- الأسعار.
- التوفر.
- الترتيب.
- المعرّفات.
- الأسماء غير العربية.
- إضافة المكسرات.
- إشعار الضريبة.

مقارنة 940 بطاقة في 28 مساراً قبل الإصدار وبعده تثبت ذلك.

### صفوف تنتظر قرار المالك (لم يُنشر لها شيء)

- **المقصد، الصف 3، «ايس كريم تلبينة - بسكوت»:** لا يوجد له سجل منتج. صورته نُزّلت وفُحصت، ومحفوظة في `assets-source/menu/product-images/talbinah-ice-cream-biscuit-2026-12.png`، لكنها غير مسندة لأي منتج.
- **البستان، الصفان 30 و31، «قهوة اليوم - حارة/باردة»:** حُسم في إصدار إعادة التصميم (القسم 19). صار للبستان سجلان، حار وبارد، والسجل الواحد القديم متقاعد.

### ملاحظات للمالك (لم تُغيَّر عمداً)

- **الأسعار:** 20 سعراً في تبويب الحرم تختلف عن المنيو. التفاصيل في عمود `note` في ملف الربط.
- **الأسماء غير العربية:** اسم `al-jabirah-box` (البوكس الذي فيه بودرة وعسل ومكسرات وكوبان) في الإنجليزية واللغات الأخرى هو «Al Jabirah Sachet Box» وما يقابله. بينما الجدول يسمّيه «AL Jabirah Box»، ويخصص «AL Jabirah Sachet Box» لبوكس الأظرف الـ12 (`sachet-box` و`talbinah-sachet-box`). تصحيح الأسماء غير العربية خارج نطاق هذا الإصدار.

### كيف يستبدل المالك صورة لاحقاً (مرة واحدة لكل المنيوهات)

1. حدّد مفتاح الصورة من `docs/menu-image-map.csv`.
2. ضع الأصل المربع في `assets-source/menu/product-images/<المفتاح>-YYYY-MM.png`.
3. أضف `squareProductImage("<المفتاح>-YYYY-MM.png", "<المفتاح>-YYYY-MM.webp")` في `imageJobs`.
4. غيّر قيمة المفتاح في `catalog-images.ts`، ثم شغّل `pnpm images:optimize:menu`.
5. ثم `pnpm run build`، وPull Request، والدمج.

تتحدث الصورة في كل فرع يتوفر فيه المنتج، في المنيو العام والآيباد وكل اللغات، دون تعديل أي صفحة. وإذا كان للمفتاح «توأم» في سجل متشابه (عمود `identity_question`)، فالأفضل إسناد الملف نفسه للتوأم أيضاً حتى تتطابق الفروع.

## 19. إعادة تصميم المنيو: البطاقات ونافذة المنتج والأوصاف (ديسمبر 2026)

استُخدم النموذج المعتمد (`saweeg-menu-prototype-v2.zip`) مرجعاً بصرياً وتفاعلياً فقط. لم يُرفع أي ملف منه إلى المستودع، ولم يصبح `data.js` مصدراً للبيانات. لا يوجد في الإنتاج شريط مراجعة، ولا لقطات، ولا إطارات أجهزة، ولا `?app=1`، ولا مسارات `#`. ولم يُنسخ منه تعديل `window.open` العام ولا `noindex` العام.

### المكونات

| المكون | الملف | يستخدمه |
|---|---|---|
| طبقة الأوصاف والأحجام | `src/menu/content/product-copy.ts` | كل العارضات، عبر `productCopyFor(catalogId, locale, branch)` |
| قصة سويق، بطاقة الختام، عناوين النافذة، رمز QR | `src/menu/content/brand-story.ts` | نافذة المنتج والآيباد |
| نافذة المنتج وزر الفتح وأيقونة الإشارة | `src/menu/scripts/product-detail.ts` | `templates/menu-page.ts` و`haram/render.ts` و`ipad-main.ts` |
| أنماط البطاقة والنافذة المشتركة | `src/styles/product-experience.css` | يستوردها `src/menu/styles/main.css` و`haram/haram.css` و`styles/ipad.css` عبر `@import` (الآيباد لا يستورد أنماط الموقع العام) |
| ترحيب الآيباد، ترويسته، بطاقة الختام، نافذة القصة، إعادة الضبط | `src/menu/ipad-main.ts` و`src/menu/styles/ipad.css` | الآيباد فقط |

### البطاقة

- **الصورة:** مربعة، والاسم تحتها.
- **السعر:** في «حزّ» عند الزاوية السفلية لنهاية السطر في الصورة (`.pe-price`)، بلون سطح البطاقة، مع زاويتين مقعرتين.
- **إشارة الفتح:** دائرة صغيرة عليها «+» أعلى نهاية السطر (`.pe-cue`)، للزينة فقط.
- **إضافة المكسرات:** شريط متصل بأسفل البطاقة (`.pe-addition`)، في الآيس كريم المؤهل فقط.
- **زر الفتح:** زر شفاف واحد يغطي البطاقة (`.pe-open`). اسمه المقروء هو الاسم والسعر والإضافة كما تظهر.
- **ما بقي كما هو:** فئات البطاقات الحالية (`product-card` و`haram-product` و`sm-card`)، و`data-product-id` و`data-catalog-id`.
- **ما ليس فيها:** نجوم، أو زخارف، أو علامات مائية، أو سلة، أو طلب.
- **فشل تحميل الصورة:** تُحذف منطقة الصورة، ويعود السعر إلى نص البطاقة، فتصبح بطاقة نصية نظيفة.

### نافذة المنتج

- **المحتوى:**
  - صورة أكبر من المفتاح نفسه عبر `resolveProductPhoto`. تُحمَّل عند الفتح فقط، وإن فشل تحميلها صارت النافذة نصية.
  - الاسم.
  - السعر بمنسّق اللغة نفسه.
  - الحجم، إلا إذا كان الاسم يحتويه أصلاً (`servingRepeatsName`).
  - الوصف الكامل بلغة الصفحة.
  - كتلة إضافة المكسرات للآيس كريم المؤهل: «+2 ر.س» بالمنسق المحلي، ومعها نص «إضافة اختيارية بسعر إضافي». لا اختيار فيها ولا طلب.
- **التخطيط:** ملء الشاشة على الجوال. ومن عرض 700px فما فوق (آيباد عمودي وما أكبر) ورقة في الوسط، عرضها `min(680px, 100%, 66vh)`.
- **الوصول:**
  - `<dialog>` أصلي يُفتح بـ`showModal()`، فتصبح الصفحة خلفه خاملة (inert).
  - التركيز يبدأ على زر إغلاق مترجم، ويبقى داخل النافذة.
  - Escape يغلق النافذة، وكذلك النقر على الخلفية المعتمة.
- **زر الرجوع:**
  - الفتح يضيف خطوة تاريخ واحدة بالرابط نفسه، وفيها العلامة `saweegProductDialog`.
  - زر الرجوع يغلق النافذة. وأي إغلاق آخر يزيل تلك الخطوة بـ`history.back()`.
  - أثناء ذلك يُضبط `scrollRestoration` على `manual`، ويُعاد موضع التمرير المحفوظ لإطارين. السبب أن بعض المتصفحات تمرّر إلى الجزء `#…` من الرابط عند الرجوع.
  - إعادة تحميل صفحة على خطوة النافذة لا تفتح شيئاً، وتُزال العلامة.
- **التمرير:**
  - `overflow: hidden` على `html` و`body`، فيبقى `scrollY` كما هو، مع تعويض عرض شريط التمرير.
  - النص الطويل يتمرر داخل النافذة (`overscroll-behavior: contain`).
  - بعد الإغلاق يعود التمرير إلى الموضع نفسه بالضبط، والتركيز إلى بطاقته.
- **التنقل بين الأقسام:** `section-navigation.ts` لا يتغير بالفتح. بعد الإغلاق يُستدعى `navigation.refresh()`، والقسم المختار والجزء `#` من الرابط يبقيان كما هما.
- **الحركة:** دخول الورقة يتحرك فقط إذا لم يطلب الزائر تقليل الحركة. لم تُستخدم View Transitions، عمداً.
- **الصفحة:** الفرع واللغة والقسم لا تتغير.

### الآيباد

- **الترحيب:**
  - بلا ترويسة. شعار واحد كبير.
  - «حيّاكم في سويق».
  - «اختر لغتك لعرض المينيو» و«Choose your language to view the menu».
  - بطاقات لغات كبيرة: عشر بطاقات بأسمائها الأصلية في الحرم.
  - اسم الفرع بهدوء في الأسفل.
- **ترويسة المنيو:** شبكة `1fr auto 1fr`.
  - اسم الفرع خافت في البداية.
  - الشعار في الوسط، ويعيد إلى شاشة اللغات.
  - زر لغة بشكل حبة مع أيقونة كرة أرضية في النهاية: «Change language» في العربية والإنجليزية، والنص المحلي في بقية اللغات.
  - الأقسام تحتها.
- **بطاقة الختام «مين سويق؟»:** بعد آخر قسم وقبل إشعار الضريبة، والإشعار يظهر مرة واحدة. تفتح نافذة القصة.
- **نافذة القصة:**
  - النص والفروع الثلاثة، للمعلومة فقط.
  - رمز QR لـ`https://saweegsa.com/` مرسوم SVG داخل الصفحة (`storeQr`)، بلا مكتبة ولا شبكة. ليس رابطاً.
  - النطاق نص عادي.
  - لا روابط فيها.
- **إعادة الضبط بعد 180 ثانية:**
  - النقر واللمس والمفاتيح والتمرير تُحسب نشاطاً، ومنها التمرير داخل النوافذ (`capture`).
  - عند انتهاء المهلة: `detail.settle()` يغلق أي نافذة ويزيل خطوتها من التاريخ، ثم `location.replace()` إلى ترحيب الفرع نفسه.
- **العزل:** الآيباد لا يستورد `chrome.css` ولا أنماط الموقع العامة. الشيء المشترك الوحيد الجديد هو `product-experience.css`.

### قهوة اليوم في البستان (قرار المالك B)

| المعرّف | المفتاح | السعر | الفروع | الحالة |
|---|---|---|---|---|
| `coffee-of-the-day-hot` | `coffee-of-the-day-hot` | 10 | البستان | جديد: «قهوة اليوم - حارة» / «Hot Coffee of the Day» |
| `coffee-of-the-day-cold` | `coffee-of-the-day-cold` | 10 | البستان | جديد: «قهوة اليوم - باردة» / «Iced Coffee of the Day» |
| `coffee-of-the-day-bustan` | `coffee-of-the-day-bustan` (null) | 10 | لا شيء | متقاعد، ويبقى ليظل المعرّف القديم صالحاً |
| `coffee-of-the-day-maqsed` | null | 6 | لا شيء | غير مفعّل، ولم يُعَد تفعيله |

- المفتاحان الحار والبارد هما مفتاحا الحرم نفسيهما، فالصورة والوصف مشتركان. السعر يبقى في سجل كل فرع.
- مكان السجلين الجديدين في القائمة هو مكان السجل القديم.
- `retiredCopyKeys` في `product-copy.ts` يسجل أن السجل القديم استُبدل بهما.

### كيف تُحدَّث الأسماء والأوصاف والصور والأسعار

- **الاسم:** كما كان. `i18n/catalog.ts` للمقصد والبستان (ar/en)، و`haram/locales.ts` للحرم (10 لغات).
- **الوصف والحجم:** `content/product-copy.ts`. التفاصيل في `docs/menu-redesign-content-2026-12.md`.
- **الصورة:** `data/catalog-images.ts` كما في القسم 18.
- **السعر:** `data/products.ts` و`data/extras.ts` و`haram/data.ts`. لا يقرأ هذا الإصدار أي سعر من جدول البيانات.

### الاختبارات

- **`tests/product-experience.test.ts`:**
  - تغطية الأوصاف لكل صنف نشط في كل لغة يُعرض بها.
  - المطابقة الحرفية للعمودين F وD.
  - عدم الرجوع إلى لغة أخرى.
  - تقسيم القهوة.
  - الأسعار مقابل أسعار الإنتاج.
  - القصة في 10 لغات.
  - فك رمز QR بمكتبة `jsqr` (اعتمادية تطوير).
- **`tests/product-experience-browser.mjs`:**
  - النافذة على 390 و768×1024 و820×1180 و1024×1366.
  - المحتوى، والتركيز، وEscape، وزر الإغلاق، وزر الرجوع، والتمرير، وموضع الحز.
  - التنقل بين الأقسام، وفشل الصور، وتقسيم القهوة على الويب والآيباد.
  - الترحيب، والترويسة، والقصة، وإعادة الضبط، وتقليل الحركة، وإعادة التحميل.
  - في CI يعمل بـChromium، ثم بمحرك WebKit (محرك فقط، وليس جهاز آيباد حقيقياً).
- **الحماية:** `approvedMenuRedesignTransition` في `tests/helpers/approved-haram-update.mjs`.
  - تجزئات دقيقة قبل الإصدار وبعده، بلا استثناءات عامة.
  - التغيير الوحيد في الكتالوج تطبّقه `tests/helpers/approved-menu-redesign.ts` على الخطوط الأساسية التاريخية.

### الاسترجاع

- تراجع عن دمج طلب السحب (`git revert -m 1 <merge>`)، ثم ادفع إلى `main`. ينشر `deploy.yml` النسخة السابقة.
- لا حاجة لتعديل البيانات يدوياً: تقسيم القهوة والأوصاف كلها في الكود نفسه.

## 20. تحديثات توفر الفروع (13 ديسمبر 2026)

هذه التحديثات غيّرت التوفر فقط. لم يُحذف أي سجل أو اسم أو وصف أو صورة أو معرّف.

| التحديث | أين يُضبط | كيف يُعاد |
|---|---|---|
| البستان: قهوة اليوم حارة وباردة (10 ر.س) | `src/menu/data/extras.ts`، وكانت منشورة من الإصدار السابق | لا يلزم شيء |
| البستان: إخفاء آيس كريم الشوكولاتة والمكس بالشوكولاتة (كوب) | `src/menu/data/products.ts`: `branches: []` للسجلين `chocolate-ice-cream-cup` و`mixed-ice-cream-cup` | أعد `"bustan"` إلى `branches` |
| البستان: إضافة كوب المانجا وكوب المكس بالمانجا (14 ر.س) | `src/menu/data/products.ts`: `branches: ["maqsed", "bustan"]` لسجلات المقصد نفسها | احذف `"bustan"` |
| الحرم: إخفاء «كريب مديني - جبن» و«كريب مديني - سقنتشر» | `src/menu/haram/data.ts`: المعرّفان في `haramHiddenItemIds` | احذف المعرّف من القائمة |

### تفاصيل

- **كتالوج الحرم:** في `src/menu/haram/data.ts` قائمتان:
  - `haramCatalogItems` فيها كل سجلات الحرم الـ35، وهي ما تقرؤه أدوات التحقق من الصور وخريطة الصور.
  - `haramMenuItems` هي الكتالوج ناقصاً `haramHiddenItemIds`، ويقرؤها عارضا الحرم على الويب والآيباد بلغاته العشر.
- **قسم الحلويات في الحرم:** بقي فيه 6 أصناف، فلم يفرغ أي قسم.
- **آيس كريم البستان:** صار أكواباً فقط (تلبينة، مانجا، مكس مانجا) بسعر 14 ر.س، ومع كل كوب إضافة المكسرات +2 ر.س. أكواب المانجا هي سجلات المقصد نفسها، بصورها وأسمائها وأوصافها وأحجامها، دون أي نسخة مكررة.
- **فروع لم تتغير:**
  - الشوكولاتة ما زالت في الحرم.
  - البسكويت ما زال في المقصد وحده.
  - الكريب ما زال في البستان.
- **الاختبارات:**
  - `tests/branch-menu-updates.test.ts`.
  - القسم 11 في `tests/product-experience-browser.mjs`: يتحقق من القوائم المعروضة فعلاً على الويب والآيباد، وفي لغات الحرم العشر.
  - `tests/helpers/approved-branch-updates.ts` يطبّق هذه التغييرات بالضبط على الخطوط الأساسية التاريخية.
  - `approvedBranchUpdatesTransition` في `tests/helpers/approved-haram-update.mjs` فيه التجزئات الدقيقة.

## 21. نظام الألوان الرقمي لسويق (13 ديسمبر 2026)

### المصدر

الملف المعتمد محفوظ كما هو في `docs/brand/Saweeg-Digital-Colors.css`، وهو نمط «Talbinah Light».

- **قيم الألوان:** كل تعريفات `--sw-*` فيه منقولة بلا تغيير إلى `src/styles/tokens.css`، وهي المصدر الوحيد لقيم الألوان في الموقع والمنيوهات والآيباد.
- **نمط «Madinah Night»:** منقول أيضاً، لكنه غير مفعّل؛ لا شيء يضع `data-sw-theme="night"`.

### كيف يتصل النظام بالمكونات

- **أسماء المكونات القديمة باقية:** مثل `--color-olive` و`--surface` و`--price`، حتى لا تتغير قواعد المكونات. لكنها لم تعد تحمل قيمة لون خاصة بها، فكل اسم منها يشير إلى دور `--sw-*` المعتمد (مثلاً `--surface: var(--sw-card-bg)` و`--price: var(--sw-price)`).
- **مكونات تقرأ الأدوار مباشرة:**
  - الترويسة.
  - شريط الترحيب.
  - التذييل (الويب، والحرم، والمنيو).
  - أزرار الفئات (الويب، والحرم، والآيباد).
  - الأسعار وإضافة المكسرات.
  - نافذة المنتج.
  - أزرار التصفح.
- **الظلال:** بقيت إزاحاتها وتمويهها ونسب شفافيتها كما هي، وتغيّر لون أساسها فقط إلى `--sw-green-900`. خلفية النافذة صارت `--sw-overlay`.
- **ملفات SVG والملفات التعريفية:** تغيّرت قيم الألوان فقط في الشعار، والأيقونات المفضلة (favicon)، والنقش، والنجمة، و`site.webmanifest`، و`theme-color`. لم يتغير أي مسار أو بُعد. القائمة الدقيقة في `tests/helpers/approved-color-system.ts`.

### ما بقي خارج النظام عمداً

- **لوحة حملة السبتية:** `--color-sabtiya-*` هوية حملة منفصلة معتمدة سابقاً، ولا يستخدمها أي ملف حالياً.
- **رمز QR في قصة الآيباد:** أسود على أبيض لأسباب وظيفية تخص القراءة بالكاميرا.
- **الصور الفوتوغرافية:** لم تتغير.
- **صورة المشاركة الاجتماعية:** تتولد عند البناء من الشعار، فتلتقط لونه الجديد تلقائياً.

### الاختبارات

| الاختبار | ما يتحقق منه |
|---|---|
| `tests/brand-color-tokens.test.mjs` | الرموز تطابق الملف المعتمد تعريفاً بتعريف، ولا قيمة لون خارجها |
| `tests/visual-redesign.test.ts` | أزواج التباين المعتمدة لا تقل عن 4.5:1 |
| `tests/color-system-browser.mjs` (في CI) | الألوان المحسوبة فعلاً لمكونات ممثلة في الموقع والمنيوهات والآيباد ونافذة المنتج |

لم يتغير أي تخطيط: قارنت 224 مساراً وقياساً قبل التغيير وبعده، فتطابقت أبعاد كل عنصر وخطوطه.

## 22. نظام ألوان الشتاء لسويق (19 ديسمبر 2026)

### المصدر

الملف المعتمد محفوظ كما هو في `docs/brand/06_Saweeg_Winter_Digital_Colors.css`، وقد حلّ محل ملف «Talbinah Light» السابق كلياً (حُذف `docs/brand/Saweeg-Digital-Colors.css`، ولا لوحة بديلة).

- **قيم الألوان:** كتلة `:root` من الملف منقولة حرفياً إلى أول `src/styles/tokens.css` (98 تعريفاً). هي المصدر الوحيد لقيم الألوان في الموقع ومنيو الفروع ومنيو الحرم والآيباد.
- **الألوان الأصلية الأربعة:** بيج التلبينة `#F5E8D9`، فخّار الشتوية `#8C4638`، أخضر سويق الداكن `#3F4A3D`، ذهبي الشعير `#DEB37A`.
- **الآيباد:** يستورد ملف الرموز نفسه فقط (عبر `src/menu/styles/tokens.css`)، دون أي قاعدة تخطيط أو تنقل من الموقع العام.

### الربط الدلالي

| الدور في المشروع | رمز الشتاء |
|---|---|
| خلفية الصفحة، الترويسة، رأس الآيباد | `--sw-color-page-bg` / `--sw-color-header-bg` (بيج 100) |
| البطاقات، بطاقات المنتجات، النافذة، الحقول | `--sw-color-card-bg` / `--sw-color-modal-bg` (بيج 50) |
| الأقسام الثانوية، خلفية صور المنتجات | `--sw-color-section-bg` / `--sw-color-product-media-bg` (بيج 200) |
| الحدود والفواصل / الحدود القوية | `--sw-color-border` (بيج 300) / `--sw-color-border-strong` (أخضر 600) |
| العناوين والنص الأساسي / الداعم / الخافت | أخضر 700 / أخضر 600 / أخضر 500 |
| الزر الأساسي (عادي، تمرير، ضغط) | فخّار / فخّار 700 / فخّار 800 بنص بيج 50 |
| الزر الثانوي | حد ونص أخضر 700، ويمتلئ عند التمرير بأخضر 700 بنص بيج 100 |
| الحالة المختارة (فئات المنيو والآيباد والحرم، الرابط الحالي في الترويسة) | خلفية فخّار 100، حد فخّار، نص فخّار 800 |
| الأسعار وسعر الإضافة | `--sw-color-price` (فخّار) |
| الأقسام الداكنة (بطاقة المتجر، بطاقة الختام في الآيباد، قسم السبتية) | أخضر 700 بنص بيج 100 |
| التذييل | أخضر 800، نص بيج 100، عناوين وروابط التمرير ذهبي 400 |
| قائمة الجوال | أخضر 700، نص بيج 100، الرابط الحالي ذهبي 400 |
| شريط الترحيب | `--sw-color-header-bg-seasonal` (فخّار) بنص بيج 100 |
| حلقة التركيز | فخّار على الفاتح، ذهبي 400 على الداكن |
| الشارات (المتجر، أيقونات التواصل) | ذهبي 400 بنص أخضر 800 أو 700 |
| النص الذهبي على الفاتح | ذهبي 700 فقط |
| خلفية النافذة | `--sw-color-modal-overlay` |
| حالات الخطأ | `--sw-color-error` / `--sw-color-error-bg` |

- **أسماء المكونات القديمة باقية** (`--color-*`، `--surface`، `--price`...)، وكلها تشير إلى رموز `--sw-color-*` أو درجات الملف، دون أي قيمة لون خاصة.
- **رمز جديد واحد:** `--text-on-section-soft` يشير إلى النص الداعم، ويستعمل للنص الثانوي الموضوع على خلفية بيج 200، لأن النص الخافت (أخضر 500) يقيس هناك 4.38:1 فقط.
- **الظلال:** إزاحاتها وتمويهها ونسبها كما هي، وأساس لونها أخضر 900.

### تصحيحات لون ظهرت بالقياس

- عنوان بطاقة المتجر في منيو الحرم كان أخضر على أخضر قبل هذا الإصدار (تباين 1:1). صار بيج 100 مثل بقية النصوص على الداكن.
- زر المنيو الثانوي كان نصه عند التمرير سيبقى أخضر فوق التعبئة الخضراء الجديدة، فوُصل بنص التمرير المعتمد (بيج 100). وخيار الفرع غير المختار صار يستخدم خلفية تمرير فاتحة (بيج 200) بدل التعبئة الداكنة.

### ما بقي دون تغيير عمداً

- الشعار الرسمي والأيقونات المفضلة والنقش والنجمة (ملفات SVG) والصور الفوتوغرافية وصورة المشاركة الاجتماعية.
- رمز QR في قصة الآيباد: أسود على أبيض لضمان القراءة.
- لوحة حملة السبتية `--color-sabtiya-*`.
- تغيّر فقط `theme-color` و`site.webmanifest` إلى بيج 100 (والمنيو إلى أخضر 700)، والتغيير الدقيق موثق في `tests/helpers/approved-color-system.ts`.

### الاختبارات

| الاختبار | ما يتحقق منه |
|---|---|
| `tests/brand-color-tokens.test.mjs` | الرموز تطابق ملف الشتاء تعريفاً بتعريف (98)، ولا قيمة لون خارجها |
| `tests/visual-redesign.test.ts` | 36 زوج تباين (نص، أزرار بحالاتها، اختيار، تذييل، جوال، روابط، حالات وظيفية) لا يقل أي منها عن 4.5:1 |
| `tests/color-system-browser.mjs` (في CI) | 100 لون محسوب فعلاً في الموقع والمنيوهات والآيباد ونافذة المنتج |
| `approvedWinterColorsTransition` | الحماية: كل ملف تغيّر في هذا الإصدار بتجزئته قبل وبعد |

قياسات الإصدار: 224 مساراً وقياساً بلا أي فرق في أبعاد العناصر أو خطوطها؛ 8181 نصاً مرسوماً بلا تباين أقل من الحد على خلفيته الفعلية؛ 501 عنصراً تفاعلياً في حالة التمرير بلا تباين أقل من 4.5:1.

## 23. السعر قبل والسعر بعد: سعر المتجر وسعر الفرع (20 ديسمبر 2026)

### ما يُعرض

لكل منتج يُباع في المتجر الإلكتروني والفروع بالعبوة نفسها، تعرض المنيوهات سعرين:

- **سعر البيع («السعر بعد»):** هو سعر البيع الفعلي في الفرع، بمعالجة السعر المعتمدة نفسها (المساحة المقتطعة من الصورة، أو سطر السعر في البطاقة النصية، أو سعر النافذة). يُضاف إليه فقط عنوان صغير. لا يُشطب أبداً.
- **السعر المرجعي («السعر قبل»):** هو سعر المتجر الإلكتروني للعبوة نفسها، في سطر أهدأ وأصغر في نص البطاقة وفي النافذة. رقمه وعملته بالأخضر الداكن #3F4A3D (`--sw-color-text-body`)، ويعبره خط واحد بني #8C4638 (`--sw-brand-winter-terracotta`)، صلب وسماكته 2px. العنوان لا يُشطب.
- **العناوين:** في الإصدار الأول كانت «سعر المتجر / سعر الفرع». غيّرها المالك في 20 ديسمبر 2026 إلى «السعر قبل / السعر بعد». لا شارة خصم ولا نسبة.

| اللغة | السعر المرجعي | سعر البيع |
|---|---|---|
| العربية | السعر قبل | السعر بعد |
| الإنجليزية | Before | After |
| الأردية | پہلے | بعد |
| الإندونيسية | Sebelum | Sesudah |
| البنغالية | আগে | পরে |
| التركية | Önce | Sonra |
| الفارسية | قبل | بعد |
| الفرنسية | Avant | Après |
| الملايوية | Sebelum | Selepas |
| الروسية | До | После |

العناوين لغير العربية والإنجليزية ترجمات أعددناها نحن، وتدخل في المراجعة المتخصصة للترجمات المؤجلة.

### المصدر الوحيد

- **`src/menu/data/store-reference-prices.ts`:** فيه سعر المتجر لكل منتج، مربوطاً بمعرّفات الكتالوج الثابتة (`catalogId`)، مع حالة تطابق العبوة ودليلها. لا يُذكر سعر المتجر في أي ملف لغة أو قالب أو صفحة مولّدة، ولا يُجلب من سلة أو من الجدول وقت العرض.
- **سعر الفرع:** يبقى في `data/products.ts` و`haram/data.ts` دون تغيير.
- **`src/menu/scripts/price-comparison.ts`:** المساعد المشترك الذي تستعمله بطاقات المنيو العام، والحرم، والآيباد، ونافذة المنتج. يكتب المبلغين بدالة `priceLabel` الخاصة بكل لغة، فتبقى العملة وتنسيق الأرقام كما هي.

**شروط العرض** (كلها معاً، وإلا يبقى السعر الواحد):

1. تطابق العبوة مؤكد (`packageMatch: "confirmed"`).
2. سعر المتجر رقم صالح.
3. سعر المتجر أعلى من سعر الفرع.

### المنتجات

| المنتج | المتجر | الفرع | الفروع | الحالة |
|---|---|---|---|---|
| ظرف بودرة تلبينة (الجابرة) 250 جم | 30 | 25 | المقصد، البستان، الحرم | معروض |
| ظرف بودرة سويق 250 جم | 30 | 25 | الثلاثة | معروض |
| ظرف الجابرة 20 جم (`talbinah-sachets` و`al-jabirah-sachet`) | 7 | 6 | الثلاثة | معروض |
| بوكس الجابرة | 79 | 68 | الثلاثة | معروض |
| بوكس أظرف الجابرة، 12 ظرف | 74 | 68 | الثلاثة | معروض |
| بوكس الإهداء، عبوتان | 52 | 42 | الثلاثة | معروض |
| بوكس معمول سويق، 27 حبة | 89 | 78 | الثلاثة | محجوب: المتجر 675 جم، الجدول 620 جم |
| بوكس تمر صفاوي محشي، 25 حبة | 88 | 78 | الثلاثة | محجوب: المتجر 500 جم، الجدول 400 جم |
| بوكس تمر عجوة محشي، 25 حبة | 88 | 85 | الحرم فقط | محجوب: المتجر 500 جم، الجدول 350 جم |
| ظرف مكسرات مكس | 15 | 12 | الثلاثة | محجوب: المتجر 75 جم، الجدول 45 جم |

- **مصادر التحقق** (20 ديسمبر 2026): تبويب «المتجر الإلكتروني» وتبويبات الفروع في جدول المنتجات، وصفحات المنتجات المنشورة في المتجر (للقراءة فقط).
- **إظهار منتج محجوب:** بعد أن يؤكد المالك العبوة، تُغيَّر حالة سجله إلى `"confirmed"` فقط. لا تُغيَّر الأوزان ولا الأوصاف لصنع تطابق.

### الاختبارات

| الاختبار | ما يتحقق منه |
|---|---|
| `tests/store-reference-prices.test.ts` | الأرقام تطابق الجدول المعتمد؛ أسعار البيع لم تتغير؛ العجوة في الحرم فقط؛ لا مقارنة لغير المنتجات الستة المؤكدة؛ العناوين؛ مصدر واحد بلا جلب وقت العرض |
| `tests/store-price-comparison-browser.mjs` (في CI) | كل مسارات المنيو (المقصد والبستان بلغتين، والحرم بعشر لغات، والآيباد كله) على الجوال والآيباد العمودي، مع النافذة والبطاقات النصية عند فشل الصورة |
| `approvedStorePricesTransition` و`approvedPriceLabelsTransition` | الحماية: كل ملف تغيّر في الإصدارين بتجزئته قبل وبعد |

## 24. أصناف الشتوية: هوت شوكلت تلبينة، وسعر القهوة التركية في الحرم (26 ديسمبر 2026)

### الصنف الجديد

| | |
|---|---|
| المعرّف الثابت | `talbinah-hot-chocolate` (لم يكن له سجل سابق) |
| الفروع | المقصد والبستان (`data/products.ts`) والحرم (`haram/data.ts`) |
| السعر | السعر بعد 19 ر.س، والسعر قبل 25 ر.س (معتمد من المالك لهذا الصنف) |
| الحجم | 10 أونز، دون تحويل إلى وحدة أخرى |
| إضافة المكسرات | لا تُضاف |
| الصورة | صورة المالك محفوظة في `assets-source/menu/product-images/talbinah-hot-chocolate-2026-12.png`، ومعالجة بالمسار المعتمد: مربعة 1024، ومعها نسخ 400 و560 و800، ومسجلة في `catalog-images.ts` |
| الاسم والوصف | العربية والإنجليزية في `i18n/catalog.ts`، واللغات العشر في `haram/locales.ts`، والوصف والحجم مركزيان في `content/product-copy.ts`، بالنصوص المعتمدة حرفياً |

**السعر قبل المعتمد من المالك:** مسجل في `ownerApprovedBeforePrices` داخل `data/store-reference-prices.ts`. هذه القائمة منفصلة عن أسعار المتجر الإلكتروني:

- `referencePriceFor` تعيد مبلغ السعر المرجعي ونوعه: `online-store` أو `owner-approved`.
- يُعرض السعر المرجعي بالشكل نفسه (السعر قبل والسعر بعد)، وفي الصفحة المبنية تحمل علامته `data-reference-kind` نوع المصدر.
- مقارنات المتجر الست لم تتغير.

### قسم أصناف الشتوية

- **موضع القسم:** قسم جديد `winter` هو أول قسم في كل منيو، وأول رابط في شريط الفئات المثبّت، ويعمل معه تتبع القسم النشط كالمعتاد.
- **مواضع التعديل:** `data/categories.ts` وترتيب `haramCategoryIds` و`categoryOrder` في `haram/render.ts`.
- **عدد مرات الظهور:** يظهر الصنف مرة واحدة في كل منيو، ولا يتكرر في قسم المشروبات.

| اللغة | اسم القسم |
|---|---|
| العربية | أصناف الشتوية |
| الإنجليزية | Winter Specials |
| الأردية | سردیوں کی خاص پیشکشیں |
| الإندونيسية | Menu Spesial Musim Dingin |
| البنغالية | শীতের বিশেষ পদ |
| التركية | Kışa Özel |
| الفارسية | ویژه‌های زمستان |
| الفرنسية | Spécialités d’hiver |
| الملايوية | Menu Istimewa Musim Sejuk |
| الروسية | Зимние предложения |

### بطاقة الشتاء (بالتعديلات التي اعتمدها المالك في 26 ديسمبر 2026)

- **مصدر الشكل:** `data/winter-products.ts` (قائمة واحدة، و`decorateWinterCard`) يضيف `pe-card--winter`، والتنسيق في `styles/product-experience.css`.
- **العرض:** البطاقة تمتد على عمودين، والصورة المربعة بجانب المحتوى. على الجوال تملأ عرض الشبكة، وعلى الآيباد العمودي ثلثيه، وعلى سطح المكتب نصفه.
- **الألوان:** الخلفية بني الشتوية #8C4638، وكل النصوص بالبيج الكريمي #F5E8D9.
- **إطار الصورة:** الصورة داخل مربعها بهامش بني متساوٍ وزوايا مستديرة، وحولها خط رفيع بذهبي الشعير وظل خفيف. الصورة الأصلية ونسبها لم تتغير، وزر «+» يبقى فوق الصورة.
- **المحتوى، متوسطاً عمودياً:**
  - الاسم بخط كبير وعريض.
  - سعر البيع 19 كبيراً وعريضاً، وهو أقوى عنصر بعد الصورة.
  - السعر قبل 25 أصغر، يعبره خط مستقيم بذهبي الشعير.
- **رمز الريال:**
  - SVG داخل الصفحة (`scripts/riyal-symbol.ts`)، يأخذ لون النص، ويُرسم يسار الرقم مع مسافة في كل اللغات، حسب قواعد البنك المركزي السعودي.
  - مخطط الرمز من خط «Saudi Riyal Font» (رخصة SIL OFL 1.1)، وهو إعادة رسم للتصميم الرسمي. إذا وصل ملف SVG من البنك المركزي يُستبدل المسار نفسه.
- **ما لا يظهر في البطاقة:** الوصف، وسطر العرض، وعبارتا «السعر قبل / السعر بعد». العبارتان مكتوبتان لقارئ الشاشة بنص مخفي. المساحة المقتطعة للسعر وسطر السعر المرجعي يبقيان في الصفحة لسلوك البطاقات المشترك، لكنهما مخفيان في هذه البطاقة.
- **نافذة التفاصيل:** لم تتغير. تعرض الصورة والاسم و10 أونز والوصف كاملاً، و«السعر بعد 19» و«السعر قبل 25».

### القهوة التركية في الحرم

القهوة التركية السادة والقهوة التركية بالحليب صار سعرهما 10 ر.س بدلاً من 12، في `haram/data.ts`. هذا تصحيح لسعر البيع، دون سعر قبل ودون مقارنة. باقي أصناف القهوة وأسعار الفروع الأخرى لم تتغير.

### الاختبارات

| الاختبار | ما يتحقق منه |
|---|---|
| `tests/winter-menu.test.ts` | القيم الجديدة حرفياً: السجلات والأسعار والنصوص العشرة والحجم والصورة والسعر قبل والقهوة التركية |
| `tests/helpers/approved-winter-menu.ts` | يزيل الإضافات المعتمدة فقط ويعيد سعري القهوة، لتُقارن باقي البيانات بخطوطها الأساسية التاريخية دون أي تغيير |
| `tests/store-price-comparison-browser.mjs` | كل المسارات: قسم الشتاء أولاً، بطاقة واحدة، 25 و19 في البطاقة والنافذة، بلا إضافة، بلا تجاوز أفقي، والقهوة التركية 10 |
| `approvedWinterMenuTransition` | الحماية |

## 25. أم علي بالتلبينة النبوية: صنف شتوي ثانٍ بلا صورة بعد (31 ديسمبر 2026)

### الصنف

| | |
|---|---|
| المعرّف الثابت (catalog ID) | `umm-ali-talbinah` (في الحرم أيضاً `umm-ali-talbinah`، والمعرّف المعروض في الصفحة `haram-umm-ali-talbinah` حيث يلزم) |
| الاسم | «أم علي بالتلبينة النبوية» / "Umm Ali with Talbinah"، واللغات العشر في `haram/locales.ts` |
| الفروع | المقصد والبستان (`data/products.ts`) والحرم (`haram/data.ts`) |
| الموضع | قسم `winter` مباشرة بعد هوت شوكلت تلبينة (`winterCatalogIds` في `data/winter-products.ts`) |
| السعر | 27 ر.س سعر واحد: بلا سعر قبل، بلا خصم، بلا إضافة مكسرات |
| الحجم والوصف | `content/product-copy.ts`: «حوالي 400 جرام، يكفي شخصين»، والوصف المعتمد بالعربية والإنجليزية، وترجمات طبيعية للغات الثماني الأخرى |
| القيم الغذائية ومسببات الحساسية | لا توجد حقول لها في المنيو؛ لم تُضف سعرات ولا أنواع مكسرات ولا مسببات حساسية |
| الصورة | أُضيفت في 1 يناير 2027 (القسم 26)؛ كانت `null` حتى ذلك الحين |

### البطاقة النصية المؤقتة

- `null` يعني بطاقة نصية مقصودة في كل المنيوهات: لا صورة صنف آخر، ولا إطار فارغ، ولا «قريباً».
- `decorateWinterCard` تضيف سطر الحجم (`.pe-winter-serving`) وسعر 27 بعلامة الريال؛ ويظهر سطر الحجم في الحالة النصية فقط.
- في المنيو العام والحرم تبقى بطاقة الشتاء النصية داخل شبكة الصور (`presentationRuns` في `templates/menu-page.ts` و`createProductRuns` في `haram/render.ts`)، فتأخذ عرض عمودين مثل هوت شوكلت وبالارتفاع نفسه في الصف الواحد. في الآيباد كانت الشبكة واحدة أصلاً.
- البطاقة قابلة للنقر، والنافذة تعرض 27 والحجم والوصف بلا صورة.
- `src/seo/product-images.ts` فيه نص بديل وتعليق للصورة، لكن الصنف لا يدخل صفحات الصور ولا `sitemap-images.xml` ما دامت الصورة `null`.

### إضافة الصورة لاحقاً (المكان الوحيد للتعيين)

1. احفظ صورة المالك كما هي في `assets-source/menu/product-images/umm-ali-talbinah-YYYY-MM.png`، دون توليد ودون تعديل للمنتج.
2. أضف إلى `scripts/process-menu-product-images.mjs` بجانب سطر هوت شوكلت:
   `squareProductImage("umm-ali-talbinah-YYYY-MM.png", "umm-ali-talbinah-YYYY-MM.webp"),`
3. استبدل `null` في `src/menu/data/catalog-images.ts` بـ:
   `"umm-ali-talbinah": { file: "umm-ali-talbinah-YYYY-MM.webp", fit: "contain", position: "center" },`
4. شغّل المعالجة، ثم `node --experimental-strip-types scripts/generate-menu-image-map.ts`.
5. في `scripts/verify-unified-build.mjs` غيّر عدد الصور المربعة المعتمدة من 42 إلى 43، إن كان اسم الملف ينتهي بـ`-2026-12.webp` (وإلا عدّل نمط الحصر بدقة).
6. راجع النص البديل والتعليق في `src/seo/product-images.ts` مقابل الصورة الفعلية.
7. الاختبارات التي تنتظر `null` صراحة ويجب تحديثها بقيمة الصورة الفعلية:
   - `tests/winter-menu.test.ts`
   - `tests/product-image-catalog.test.ts`
   - `tests/product-image-readiness.test.ts` (احذف الصنف من `explicitTextOnly`)
   - `tests/menu-repair-browser.mjs` (قائمة البطاقات النصية في الآيباد تعود فارغة)
   - `tests/store-price-comparison-browser.mjs` (`noMedia`)
8. سجّل انتقال التجزئة الدقيق في كتلة جديدة بعد `// END umm-ali` في `tests/helpers/approved-haram-update.mjs`، كما في هذا الإصدار.

بعد ذلك تتحول البطاقة تلقائياً إلى بطاقة الشتاء المؤطّرة بالصورة في كل المنيوهات واللغات والنافذة، ويدخل الصنف فهرس الصور.

### الاختبارات والحماية

| الموضع | ما يتحقق منه |
|---|---|
| `tests/winter-menu.test.ts` | السجل الواحد لكل فرع، 27، لا سعر قبل ولا إضافة، الصورة `null`، الأسماء والأوصاف والحجم بالعربية والإنجليزية حرفياً، و400 جرام في اللغات العشر دون سعرات |
| `tests/helpers/approved-winter-menu.ts` | يزيل أم علي ضمن الإضافات المعتمدة، فتبقى مقارنة باقي البيانات بخطوطها الأساسية التاريخية |
| `tests/store-price-comparison-browser.mjs` | في كل المسارات: بطاقتا شتاء، أم علي مرة واحدة بعد هوت شوكلت، 27 بعلامة الريال دون مبلغ مشطوب، نصية، حدود متطابقة، لا قص، والنافذة بسعر 27 والحجم والوصف |
| `approvedUmmAliTransition` و`ummAliHash` | انتقالات التجزئة الدقيقة (الأساس main `c4f90f3`)، وملفات بيانات المنيو بقيمها في `approvedMenuDataHashes` |

## 26. صورة أم علي بالتلبينة النبوية وتوازن بطاقتي الشتاء (1 يناير 2027)

### الصورة

| | |
|---|---|
| المصدر | `assets-source/menu/product-images/umm-ali-talbinah-2027-01.png`: صورة المالك كما هي، مربعة 1024 بكسل، دون توليد ولا تعديل |
| المعالجة | سطر `squareProductImage("umm-ali-talbinah-2027-01.png", "umm-ali-talbinah-2027-01.webp")` في `scripts/process-menu-product-images.mjs`، ثم `pnpm images:optimize:menu` و`pnpm images:map:menu` |
| المخرجات | `public/menu/assets/products/umm-ali-talbinah-2027-01.webp` (1024×1024) والمقاسات 400w و560w و800w في `responsive/`، ثم `product-image-variants.ts` المولّد |
| التعيين الوحيد | `"umm-ali-talbinah": { file: "umm-ali-talbinah-2027-01.webp", fit: "contain", position: "center" }` في `src/menu/data/catalog-images.ts`، ومنه تأخذ الفروع الثلاثة واللغات العشر والمنيو العام والآيباد والنافذة |
| العدّ | الصور المربعة المعتمدة 43 في `scripts/verify-unified-build.mjs` وفي عدّ ملفات الإنتاج في `scripts/build-global-v1.mjs`، بالاسم الصريح لهذا الملف إلى جانب نمط `-2026-12.webp` |
| الاحتياط | إن فشل تحميل الصورة تصبح البطاقة بطاقة شتاء نصية (الاسم والحجم و27)، كما كانت قبل الصورة |

### توازن البطاقتين

ما إن صار للصنفين صورة حتى صارت البطاقتان متطابقتين في الإطار ومساحة الصورة المربعة وموضع السعر. بقي الفرق المعتمد في السعر: 27 سعر واحد لأم علي، وسعر قبل وبعد لهوت شوكلت.

حيث تكون شبكة المنيو ثلاثة أعمدة (640 إلى 1023 بكسل في المنيو العام والحرم، و600 إلى 939 في الآيباد)، كانت كل بطاقة تمتد على عمودين وتترك العمود الثالث فارغاً. عالجته في `src/styles/product-experience.css` بقواعد خاصة بالشتاء وحدها:
- من 720 بكسل (كل أجهزة الآيباد العمودية): شبكة قسم الشتاء عمودان متساويان، فتجلس البطاقتان جنباً إلى جنب، ويصغر الاسم بنسبة عرض البطاقة.
- دون 720 بكسل: كل بطاقة تمتد على الصف كاملاً، كما على الجوال.
- الجوال وسطح المكتب دون تغيير.

### الاختبارات والحماية

- `tests/store-price-comparison-browser.mjs`:
  - صورة أم علي محمّلة ومربعة وبالحجم نفسه لصورة هوت شوكلت، بلا قص (`contain`).
  - السعر 27 دون شطب، والحدود متطابقة، ولا قص للنص.
  - النافذة تعرض الصورة الصحيحة.
  - عند حجب الصور تعود بطاقة الشتاء النصية بسعر 27 وسطر الحجم.
- اختبارات الوحدة تنتظر التعيين الجديد، و`tests/menu-repair-browser.mjs` لا ينتظر أي بطاقة نصية في الآيباد.
- الحماية: `approvedUmmAliPhotoTransition` و`ummAliPhotoHash` (الأساس main `1b93750`).

