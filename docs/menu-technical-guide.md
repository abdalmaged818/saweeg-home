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
| منتجات وأسعار وتوفر المقصد والبستان | `src/menu/data/products.ts` (حقل `branches` للتوفر، و`displayMode` لنوع البطاقة) |
| المشروبات والإضافات للمقصد والبستان | `src/menu/data/extras.ts` |
| ترتيب الأقسام | `src/menu/data/categories.ts` |
| أسماء ونصوص المنتجات (ar/en) | `src/menu/i18n/catalog.ts` و`src/menu/i18n/ids.ts` |
| منتجات وأسعار الحرم | `src/menu/haram/data.ts`، وقائمة المعرّفات في `src/menu/haram/types.ts` |
| ترجمات الحرم العشر، ومنسق السعر، وإشعار الضريبة | `src/menu/haram/locales.ts` |
| أهلية إضافة المكسرات وسعرها | `src/menu/data/ice-cream-additions.ts` |
| تسميات الإضافة | `src/menu/i18n/ice-cream-additions.ts` |
| ربط المنتج بالصورة | `src/menu/data/catalog-images.ts` (حسب `catalogId` الثابت، لا حسب الفرع أو اللغة) |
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
| المعالج | `scripts/process-menu-product-images.mjs` | يبقي الملف المعتمد بعرض 1400 بكسل (أو 1080 للآيس كريم) كما هو بايتاً ببايت. ويولّد لكل صورة نشطة 3 نسخ بعرض 400 و560 و800 بكسل، بالقص والإطار والخلفية والشفافية نفسها. |
| النسخ المولدة | `public/menu/assets/products/responsive/*-{400,560,800}w.webp` | 78 ملفاً (26 صورة × 3 نسخ). الصور القديمة المحتفظ بها لا تُولَّد لها نسخ. |
| البيانات | `src/menu/data/product-image-variants.ts` | يولّدها المعالج. فيها العرض والارتفاع والنسخ لكل ملف. |
| المساعد المشترك | `src/menu/scripts/product-image.ts` | `productImageSource` و`applyProductImage` و`productImageSizes` |
| العارضات | `menu-page.ts` و`haram/render.ts` و`ipad-main.ts` | كلها تستدعي `applyProductImage`، ولا يبني أي منها مسار صورة يدوياً. |

**لماذا هذه العروض:** قيست البطاقات قبل التغيير:

- الآيباد: 232–252 بكسل CSS، أي 464–504 بكسل فعلي بكثافة 2×.
- الجوال العام: 171 بكسل، أي 513 بكسل بكثافة 3×.
- سطح المكتب: نحو 277 بكسل.

العرض 560 يغطي معظم هذه الحالات دون تكبير. والعرض 800 احتياطي للبطاقات الأعرض. والأصل يبقى أكبر الخيارات في `srcset`.

```ts
// src/menu/scripts/product-image.ts
export const applyProductImage = (image: HTMLImageElement, file: string, options: ProductImageOptions): void => {
  const source = productImageSource(file);
  image.loading = options.loading ?? "lazy";
  image.decoding = "async";
  if (options.fetchPriority) image.fetchPriority = options.fetchPriority;
  image.width = source.width;
  image.height = source.height;
  image.dataset.productImage = file;          // هوية الصورة المعتمدة
  if (source.srcset) { image.sizes = options.sizes; image.srcset = source.srcset; }
  image.src = source.src;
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
| منتجات المقصد والبستان، والمعرّفات الثابتة، والأسعار، والتوفر، والترتيب | `src/menu/data/products.ts` (`id`، `catalogId`، `price`، `branches`، ترتيب المصفوفة) |
| المشروبات والإضافات | `src/menu/data/extras.ts` |
| ترتيب الأقسام | `src/menu/data/categories.ts` |
| أسماء المقصد والبستان (ar/en)، والكمية | `src/menu/i18n/catalog.ts` و`src/menu/i18n/ids.ts` |
| منتجات الحرم وأسعاره وترتيبه | `src/menu/haram/data.ts` و`src/menu/haram/types.ts` (`haramCategoryIds`، `haramLocales`) |
| ترجمات الحرم العشر | `src/menu/haram/locales.ts` |
| أشكال التقديم (كوب، بسكوت، 1 لتر…) | معرّفات منفصلة في `products.ts` و`haram/data.ts`، ولكل شكل `catalogId` خاص به |
| ربط المنتج بالصورة | `src/menu/data/catalog-images.ts`: `catalogId` ← ملف. القيمة `null` تعني منتجاً نصياً معتمداً |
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

**الفرق بين البيانات المشتركة وبيانات الحرم:** المقصد والبستان يتشاركان `products.ts` و`extras.ts`، ويختلفان في `branches` فقط. الحرم له قائمة أصناف وأسعار ولغات مستقلة. أما الصورة فمشتركة بين الجميع عبر `catalogId` نفسه.

## 15. مسار البناء والتشغيل

```text
بيانات src/menu/data + i18n + haram
  → scripts/generate-pages.ts و scripts/generate-ipad-pages.ts   (صفحات HTML ثابتة فيها #app و data-*)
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
   - هذه الملفات محمية في `approvedMenuDataHashes` داخل `tests/helpers/approved-haram-update.mjs`. حدّث بصمة الملف وحده في الطلب نفسه.
   - حدّث كذلك جدول الأسعار المعتمد في الاختبار الذي يفشل.
2. **إضافة منتج أو إخفاؤه في فرع واحد:**
   - عدّل `branches` في المنتج.
   - المنتج الجديد يحتاج: `id` و`catalogId` ثابتين، واسمين في `i18n/catalog.ts`، وقيمة في `catalog-images.ts` (ملف أو `null`).
3. **استبدال صورة منتج:**
   - ضع الأصل في `assets-source/menu/product-images/` باسم جديد مؤرخ.
   - أضف مهمة في `imageJobs` بالقص المعتمد.
   - شغّل `pnpm images:optimize:menu`.
   - حدّث الملف في `catalog-images.ts`. الاسم الجديد يتجاوز ذاكرة المتصفح تلقائياً.
4. **توليد النسخ المتجاوبة والتحقق منها:**
   - `pnpm images:optimize:menu` يكتب الأصل والنسخ و`product-image-variants.ts`.
   - `node scripts/process-menu-product-images.mjs --verify` يتأكد أن الملفات مطابقة دون كتابة.
   - `tests/product-image-delivery.test.ts` يفحص الأبعاد والشفافية والوجود.
5. **تحديث صورة واحدة في كل مكان:**
   - الصورة مربوطة بـ`catalogId`، فتغيير السطر الواحد في `catalog-images.ts` يحدّثها في المنيو العام ومنيو الحرم والآيباد وكل اللغات.
   - لا تربط الصور حسب الفرع أو اللغة.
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
- ملفات البيانات لها بصمة واحدة في `approvedMenuDataHashes`.
- عند تغيير مقصود:
  - أضف قائمة جديدة للإصدار، أو حدّث بصمة الملف المعني فقط.
  - اذكر السبب في تقرير الإصدار.
- لا تضف استثناءات عامة، ولا تتخطَّ الاختبار، ولا تحذف ملفاً من الحماية.
