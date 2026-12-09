# الدليل التقني للمنيو

يشرح هذا الدليل كيف بُنيت صفحات منيو سويق، وأين يُعدَّل كل جزء. يغطي المنيو العام لفرعي المقصد وبستان المستظل، والمنيو العام لفرع الحرم، ومنيو الآيباد في الفروع الثلاثة. آخر تحديث: إصدار الإصلاح التقني للمنيو (ديسمبر 2026)، وتقريره في `docs/menu-repair-report.md`.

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

- `renderWelcome`: شاشة ترحيب ثنائية اللغة.
- `renderMenu`: يبني المنيو بترتيب الكتالوج. البطاقة بلا صورة تحمل الصنف `sm-grid__item--text`، فتأخذ ارتفاع محتواها.
- عودة تلقائية إلى ترحيب الفرع نفسه بعد 180 ثانية بلا تفاعل.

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
| ملفات الصور المنشورة | `public/menu/assets/products/` |
| الصور الأصلية ومعالجتها | `assets-source/menu/product-images/` و`pnpm run images:optimize:menu` |

## 6. التنسيق والخطوط

- **الألوان:** من `src/styles/tokens.css` فقط.
- **المنيو العام:** `src/menu/styles/main.css` (tokens، base، layout، components، responsive، chrome، menu-addition).
- **منيو الحرم:** `src/styles/main.css` ثم `src/menu/haram/haram.css`.
- **الآيباد:** معزول عن تنسيق الموقع العام. يستورد `src/styles/tokens.css` و`src/styles/menu-addition.css` و`src/menu/styles/ipad-fonts.css` و`src/menu/styles/ipad.css` فقط.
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

- **السعر:** غيّر `price` في `products.ts` أو `extras.ts` أو `haram/data.ts`. هذه الملفات محمية ببصمات في `tests/helpers/approved-haram-update.mjs` وبجداول أسعار في الاختبارات، فحدّث البصمة والجدول المعتمد في الـ Pull Request نفسه، واذكر السبب.
- **التوفر في فرع:** عدّل مصفوفة `branches` في المنتج. لا تحذف المنتج ولا تدمجه مع منتج مشابه.
- **الترجمة:** نصوص المقصد والبستان في `i18n/catalog.ts`، ونصوص الحرم في `haram/locales.ts`، ونصوص الإضافة في `i18n/ice-cream-additions.ts`، ونص الضريبة في `i18n/vat-notice.ts` أو `haram/locales.ts`.
- **صورة منتج:** أضف الملف عبر `pnpm run images:optimize:menu`، ثم اربطه في `catalog-images.ts` بمعرّف `catalogId`. الترتيب لا يتغير عند إضافة صورة، لأن العرض يتبع الكتالوج لا توفر الصور.
- **ترتيب المنتجات:** ترتيبها داخل `products.ts`، أو `haram/types.ts` و`haram/data.ts` للحرم، هو الترتيب المعروض في العام والآيباد معاً.
- **لغة جديدة للحرم:** أضفها إلى `haramLocales` وإلى `locales.ts` مع `direction`. ثم أضف ملف خطها إلى `ipad-fonts.css` إن كانت كتابتها جديدة، ومسارها في `vite.config.ts`.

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
