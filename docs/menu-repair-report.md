# تقرير الإصلاح التقني للمنيو

- **الفرع:** `fix/menu-technical-repairs`
- **طلب الدمج:** [#57](https://github.com/abdalmaged818/saweeg-home/pull/57)
- **المرجع:** تقرير تدقيق المنيو بتاريخ 9 ديسمبر 2026 (SAW-01 إلى SAW-16)، وخطة التنفيذ ذات المراحل الثلاث.
- **بنية المشروع:** `docs/menu-technical-guide.md`.

هذا إصدار تقني فقط. لم يتغير أي منتج أو سعر أو توفر أو ربط صورة أو لغة. إضافة المكسرات بقيت 2 ر.س، والعودة بعد 180 ثانية من الخمول بقيت كما هي، ولم تتغير ألوان العلامة.

## 1. المرحلة الأولى: صفحة 404 وعزل الكشك

### SAW-07: سكربت تحويل الآيباد في صفحة 404

- **العيب:** إذا فُتح مسار غير موجود تحت الكشك، مثل `/menu/ipad/maqsed/fr/`، بقيت صفحة 404 العامة ظاهرة بكامل تنقل الموقع. وظهر في الكونسول `Invalid regular expression flags`.
- **السبب المؤكد:** في `scripts/generate-ipad-pages.ts` كان التعبير `/^\/menu\/ipad\/…\//` مكتوباً داخل نص بين علامتي اقتباس مفردتين. في هذا النص تتحول `\/` إلى `/`، فيصل إلى المتصفح التعبير `/^/menu/ipad/…//` وهو غير صالح. وكان المولّد يتجاهل السكربت إذا وجد علامته في الملف، فلا تُستبدل نسخة قديمة معطوبة أبداً.

قبل:

```ts
if (!current.includes(marker)) {
  const fallback = '<script id="' + marker + '">const ipadRoute=location.pathname.match(/^\/menu\/ipad\/(maqsed|bustan|haram)\//);…</script>';
  await writeFile(notFoundPath, current.replace("</body>", fallback + "</body>"), "utf8");
}
```

بعد (`scripts/generate-ipad-pages.ts`، الدالتان `ipadRouteFallbackScript` و`injectIpadRouteFallback`):

```ts
'(()=>{const p=location.pathname.split("/");const b=p[3];' +
'if(p[1]==="menu"&&p[2]==="ipad"&&' + JSON.stringify(branches) + '.includes(b)&&location.pathname!=="/menu/ipad/"+b+"/")' +
'{document.documentElement.style.visibility="hidden";location.replace("/menu/ipad/"+b+"/");}})();'
…
const clean = html.replace(staleFallback, "");               // يحذف أي نسخة سابقة
return clean.replace("</head>", ipadRouteFallbackScript() + "</head>");
```

**لماذا يعمل:**

- لا يوجد تعبير منتظم أصلاً، فلا مشكلة في الهروب.
- الفرع يجب أن يكون مقطع مسار كاملاً من قائمة بيضاء صريحة. فالمسار `/menu/ipad/maqsedx/` يبقى على صفحة 404 العادية، ولا يُختار له فرع آخر.
- صفحة ترحيب الفرع نفسها لا تُحوَّل، فلا يحدث دوران.
- السكربت يعمل في `<head>` ويخفي الصفحة قبل الانتقال، فلا يظهر تنقل الموقع العام.
- يحذف التوليد أي نسخة سابقة قبل الإضافة، فيبقى الناتج متطابقاً مهما تكرر.
- `scripts/verify-ipad-build.mjs` يفحص الناتج نفسه `dist/404.html`: سكربت واحد في `<head>`، وقابل للتنفيذ، ويحوّل المسارات الصحيحة فقط.

### SAW-16: عنوان صفحة 404 وملفات CSS

- **العنوان:** صار «الصفحة غير موجودة | سويق». مرّره `scripts/generate-pages.ts` إلى `renderDocument` بالخيارين `title` و`description`.
- **ملفا CSS:** فُحصا ولم يكن بينهما تكرار. الأول ملف تنسيق الموقع المشترك، والثاني (2.8 كيلوبايت) خاص بمدخل `src/main.ts` ويحمل تنسيق قسمي «سبتية» وبطاقة متجر الحرم. حذفه يعني تغيير مدخل الصفحة الرئيسية، لذلك تُرك كما هو.

## 2. المرحلة الثانية: عزل الآيباد، والخطوط، والتنقل بين الأقسام

### SAW-09: عزل تنسيق الآيباد

- **السبب المؤكد:** كان `src/menu/ipad-main.ts` يستورد `../styles/main.css`، أي تنسيق الموقع العام كاملاً. فوصلت إلى الكشك القاعدتان `html{scroll-padding-top:…}` و`section[id]{scroll-margin-top:96px}`، وصار القسم ينزل على بعد 186 بكسل بدل 125.
- **الإصلاح:** صار الآيباد يستورد ما يحتاجه فقط:

```ts
import "../styles/tokens.css";          // ألوان العلامة
import "../styles/menu-addition.css";   // سطر الإضافة، نُقل من src/styles/components.css إلى ملف مشترك
import "./styles/ipad-fonts.css";       // خطوط الكشك
import "./styles/ipad.css";
```

أنماط التركيز وإمكانية الوصول كانت موجودة أصلاً في `ipad.css`. واستورد الموقع العام والمنيو العام `menu-addition.css` أيضاً، فلم يتغير مظهر الإضافة في أي صفحة أخرى. يتحقق اختبار المتصفح من أن `scroll-padding-top` يساوي `auto` أو `0`، وأن صفحات الآيباد لا تحتوي القواعد العامة، وأن `--color-olive` ما زال `#5c6351`.

### SAW-08: خطوط الآيباد

- **العيب:** لم يُحمّل أي خط ويب في الآيباد.
- **عيب ثانٍ اكتشفه اختبار المتصفح:** القاعدة `html:has(.sm-menu){font-family:Inter}` أقوى من `[data-script="arabic"]`، فكانت العربية والأوردو والفارسية والبنغالية تُعرض بخط Inter مع خط بديل من النظام.
- **الإصلاح:**
  - 23 ملف WOFF2 بترخيص SIL OFL 1.1 في `src/menu/assets/fonts/`، مع نصوص الترخيص في `LICENSES.md`. المجموع 903 كيلوبايت، ولا ينزّل المتصفح إلا ملفات اللغة المعروضة.
  - `@font-face` في `src/menu/styles/ipad-fonts.css` مع `unicode-range`.
  - صار الخط الافتراضي في `:where(html)`، فتغلب عليه القاعدة الخاصة بكل لغة.
  - لا يوجد تحميل مسبق لأي خط.
- **التحقق بالمتصفح:** في كل مسار من المسارات الأربعة عشر، يتأكد الاختبار أن خط اللغة حُمّل فعلاً من النطاق نفسه، وأن `font-family` المحسوبة لأسماء المنتجات هي هذا الخط، وأنه لا يوجد نص مقصوص بعد تحميل الخطوط.

### SAW-01 وSAW-11: التنقل بين الأقسام في الآيباد

قبل (`src/menu/ipad-main.ts`):

```ts
lockActiveUntil = Date.now() + 900;
target.scrollIntoView({ block: "start", behavior: "smooth" });
…
const offset = top.getBoundingClientRect().height + 40;
if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) activeIndex = sections.length - 1;
```

بعد: يُستدعى `bindSectionNavigation` من الوحدة الجديدة `src/menu/scripts/section-navigation.ts`:

- **الخط المرجعي:** واحد للهبوط وللاختيار، وهو الحافة السفلى للواجهة اللاصقة، يُقاس من التخطيط في كل إطار. النقر يحرّك الصفحة بـ `window.scrollTo` إلى هذا الخط بالضبط. ويُعد القسم نشطاً إذا كان أعلاه ضمن نطاق 24 إلى 64 بكسل تحته.
- **بعد النقر:** يبقى القسم المنقور مختاراً حتى أول تفاعل يدوي (عجلة، أو لمس، أو مؤشر خارج الشريط، أو مفاتيح التمرير). لا يوجد مؤقت. النقرات السريعة تغيّر الهدف ولا تترك عملاً معلقاً، وأي لمسة توقف التحريك البرمجي وتعيد الاختيار إلى التتبع.
- **الأقسام القصيرة في النهاية:** القسم الذي لا يصل إلى الخط تتقاسمه الأقسام المماثلة في آخر نصف شاشة من التمرير، بالترتيب، بشرط ظهور عنوانه. فيُختار قبل الوصول إلى آخر بكسل.
- **إعادة القياس:** عند `resize` و`orientationchange` وتحميل الخطوط (`document.fonts`).
- **تقليل الحركة:** مع `prefers-reduced-motion` يكون الانتقال فورياً.
- **الشريط الأفقي:** الزر النشط يُمرَّر إليه ليبقى ظاهراً.
- **الحالة:** `aria-current` والصنف `is-active` يتغيران معاً.

### SAW-02 وSAW-03 وSAW-14: المنيو العام للمقصد والبستان

- **السبب المؤكد:** روابط الأقسام روابط `#`، والنقر عليها يطلق حدث `popstate`. وكان مستمع هذا الحدث يعيد بناء المنيو كاملاً، بما فيه 19 صورة، ويعيد التمييز إلى القسم الأول. ولم يكن هناك أي تتبع للتمرير. وكان الشريط اللاصق داخل حاوية تنتهي قبل `#extras`.

قبل (`src/menu/scripts/app.ts`):

```ts
window.addEventListener("popstate", () => { …; refreshContent(); });
```

بعد:

```ts
window.addEventListener("popstate", () => {
  const branch = options.fixedBranch ?? validBranch(…) ?? "maqsed";
  if (branch !== state.branch) { state.branch = branch; refreshContent(); return; }
  const index = fragmentIndex();
  if (index >= 0) navigation?.select(index);
});
```

- **إيقاف إعادة البناء:** أعيدت كتابة `renderMenuSections` في `src/menu/templates/menu-page.ts` بلا شريط. يُبنى الشريط في `renderCategoryNavigation`، ويوضع في غلاف `div.menu-browse` يضم الأقسام و`#extras` معاً.
- **النقر على قسم:** يمنع السلوك الافتراضي، وينقل الصفحة، ويكتب المقطع بـ `history.replaceState(history.state, …)`. لذلك لا يُضاف سجل في التاريخ، وتبقى حقول الحالة مثل `saweegPrevious` والفرع.
- **ما لم يتغير:** تغيير الفرع، وBack وForward، وتحديث الصفحة، والروابط المباشرة مثل `#category-ready`.
- **موضع الشريط:** يحسبه `stickBelow` من ارتفاع الترويسة الفعلي.
- **رابط «العودة للصفحة السابقة»:** فُحص قبل أي تغيير، ووُجد مقصوداً. الرابط يحمل عنوان الرئيسية احتياطاً، ولا يستدعي `history.back()` إلا إذا كان المرجع داخلياً. لذلك لم يُعدَّل، واختُبر من رابط داخلي ومن مرجع خارجي ومن دخول مباشر.

### SAW-04: شريط أقسام منيو الحرم العام

أضاف `renderHaramMenu` الشريط `nav.haram-category-nav` بأسماء الأقسام المترجمة في اللغات العشر، ويستخدم الوحدة المشتركة نفسها. الاتجاه يتبع `dir` الصفحة. لكل قسم هدف ثابت `#haram-category-*`، وهي معرّفات العناوين الموجودة سابقاً.

## 3. المرحلة الثالثة: البطاقات، والإضافة، وHTML المترجم، والضريبة

### SAW-05: البطاقات النصية

- **السبب:** شبكة `.sm-grid` تمد عناصر الصف إلى ارتفاع واحد. والبطاقة النصية `.sm-card--text` كانت أفقية: الاسم والسعر والإضافة في سطر واحد.
- **الإصلاح:**
  - يحمل عنصر `li` الذي فيه بطاقة نصية الصنف `sm-grid__item--text`، ويُعطى `align-self:start`. ويُضاف الصنف نفسه إذا فشل تحميل صورة وتحولت البطاقة إلى نصية.
  - البطاقة النصية صارت عمودية: الاسم، ثم السعر، ثم الإضافة.
  - لا توجد إطارات صور فارغة.
- **الترتيب:** يتبع الكتالوج، ولم يُرتَّب حسب توفر الصور.
- **المنيو العام بعرض 390:** صارت بطاقة `.compact-product-card` شبكة. الاسم والسعر في الصف الأول، والإضافة في صف كامل تحتهما.
- **الاختبار:** لا يزيد ارتفاع أي بطاقة نصية عن محتواها بأكثر من 2 بكسل، في المقاسات 768 و820 و1024×1366 و1180×820 و390، بالعربية والإنجليزية والروسية.

### SAW-12 (الترتيب): ترتيب واحد

كان المنيو العام يضع البطاقات المدمجة في آخر القسم. صار يعرض المنتجات بترتيب `products.ts`، ويجمع المنتجات المتتالية من النوع نفسه في شبكة واحدة. صار الترتيب مطابقاً للآيباد لكل فرع ولغة، والاختبار يتحقق من ذلك.

### SAW-06: تنسيق سعر الإضافة

قبل (`src/menu/i18n/ice-cream-additions.ts`):

```ts
const formatter = new Intl.NumberFormat(locale, { style: "currency", currency: "SAR", … });
return { label, price: `+${amount} ${currency}` };      // «+2 ر.س.» و«+2 SAR» بجانب «SAR 14»
```

بعد:

```ts
const formatted = priceLabel(value);                    // منسق السعر الأساسي للغة نفسها
const currencyFirst = at > 0;
const before = (currencyFirst ? "+" : "") + formatted.slice(0, at);
const amount = (currencyFirst ? "" : "+") + digits;     // «+SAR 2» أو «+2 ر.س»
```

ويعرضه `createAdditionLine` في `src/menu/scripts/addition-line.ts` للعارضات الثلاثة بهذا الشكل:

- الاسم، ثم مسافة حقيقية، ثم `<bdi dir=اتجاه الصفحة>`، وداخله المبلغ في `<bdi dir="ltr">`.
- `white-space:nowrap`، فلا ينفصل المبلغ عن العملة.

النتيجة لكل لغة: «+2 ر.س»، و«+SAR 2»، و«+2 سعودی ریال»، و«+2 ریال سعودی»، و«+2 SAR» (fr وru)، و«+SAR 2» (id وbn وtr وms).

- قيست مواضع الحروف في المتصفح: الإشارة تسبق الرقم، والعملة في الجهة نفسها التي تأخذها في السعر الأساسي.
- تظهر الإضافة مرة واحدة على أصناف الآيس كريم المؤهلة فقط.
- **سبب تعديل اختبار قديم:** في `tests/menu-localization.test.ts` كانت الإنجليزية تُختبر بالقيمة «+2 SAR»، وهي تخالف السعر الأساسي «SAR 14». استُبدل التوقع بقيم صريحة للغات العشر.

### SAW-15 وSAW-13: HTML المترجم والتحويل

- **صفحات الآيباد:** صار `scripts/generate-ipad-pages.ts` يكتب في الصفحة المرسلة من الخادم `lang` و`dir` و`data-script` الصحيحة والعنوان المترجم، من `src/menu/ipad-copy.ts`، وهو الملف نفسه الذي يستخدمه العارض. الاتجاه من تعريفات اللغات: العربية والأوردو والفارسية من اليمين إلى اليسار، والبقية من اليسار إلى اليمين. شاشات الترحيب بقيت ثنائية اللغة، وأسماء اللغات بقيت بلغاتها الأصلية.
- **التحويل:** صار `/menu/en/?branch=haram` يصل إلى `/menu/haram/en/`، عبر `haramRedirectFor`، مع الاحتفاظ ببقية المعاملات وبمقاطع `#haram-category-*` فقط.

### إشعار الضريبة

- **المقصد والبستان:** النص الذي كان في الآيباد نُقل حرفياً إلى `src/menu/i18n/vat-notice.ts` («جميع الأسعار بالريال السعودي وتشمل ضريبة القيمة المضافة» و«All prices are in Saudi riyals and include VAT»).
- **الحرم:** يستخدم `vatNotice` من ملف لغاته.
- يظهر الإشعار مرة واحدة في كل صفحة منيو: `p.menu-vat-notice` بعد المشروبات، و`p.haram-vat-notice` بعد آخر قسم، و`p.sm-footnote` في الآيباد. لم تُضف تذييلات الموقع إلى الكشك.

## 4. التحقق

### الفحوص المنفذة على آخر نسخة من الفرع

| الفحص | النتيجة |
| --- | --- |
| `pnpm run build`، ويشمل `tsc` و`vite build` وGlobal V1 و`verify-unified-build` و`verify-ipad-build` | نجح |
| اختبارات Node داخل البناء | 97 من 97 |
| `tests/saweeg-global-browser.mjs`، مقارنة البايتات التاريخية | 232 ملف إنتاج مطابقة بايتاً ببايت لبناء الأساس مع التغييرات المعتمدة فقط. ثم توقف محلياً لأن بيئة التشغيل تحجب Google Fonts، ويُشغَّل كاملاً في GitHub Actions |
| `tests/menu-repair-browser.mjs` (Chrome محلياً، وChromium من Playwright في CI) | نجح محلياً: 107 فحوص في 28 مساراً، و12 صورة. يشمل ذلك مطابقة الكتالوج، وتحويل 404 الكشك، والتنقل في 14 مسار آيباد، و10 تشغيلات للمنيو العام، و14 تشغيلاً لمنيو الحرم، والخطوط، والبطاقات، والإضافة، والضريبة، والعودة، والخمول |
| GitHub Actions على طلب الدمج | نجحت كلها (البناء، وGlobal V1 browser، وSabtiya browser مع اختبار الإصلاح الجديد). الروابط في القسم 9 |

**المقاسات:** 390×844 (جوال)، و768×1024 (آيباد ميني)، و820×1180 (آيباد رأسي)، و1024×1366، و1180×820 (آيباد أفقي)، و1440×900 (سطح مكتب).

**الصور:** في `docs/menu-repair-evidence/`، وفي artifact باسم `menu-repair-results` في CI.

### المسارات الحية بعد النشر

في القسم 9.

### القيود

- لم يُختبر على آيباد فعلي ولا على Safari لـ iPadOS. كل الاختبارات في Chromium وChrome لسطح المكتب، مع محاكاة المقاسات، وبلا لمس حقيقي.
- **فحوص باقية على الجهاز:**
  - التمرير بالإصبع بعد النقر على قسم.
  - الارتداد المرن عند آخر الصفحة.
  - ظهور خطوط الأوردو والبنغالية.
  - سرعة الصور على شبكة الفرع.
  - العودة بعد 180 ثانية.
- لم تُختبر قارئات الشاشة.

## 5. الحفاظ على الكتالوج

- **ملفات البيانات:** لم يتغير أي ملف بيانات. البصمات المعتمدة لا تزال صالحة، وهي في `tests/helpers/approved-haram-update.mjs` للملفات `products.ts` و`extras.ts` و`haram/data.ts` و`locales.ts` و`types.ts` و`catalog-images.ts` و`catalog.ts` و`ids.ts`.
- **المحتوى المعروض:** أُخذت لقطة له من `main` (a1f0180) قبل الإصلاح، في 28 مساراً، وحُفظت في `tests/fixtures/menu-repair-catalog-before.json`. تشمل معرّف المنتج، والاسم الظاهر، ونص السعر، وملف الصورة، والمشروبات والإضافات. يقارن اختبار المتصفح كل مسار بعد الإصلاح بهذه اللقطة، ويقارن اختبار Node المنيو العام بها.
- **النتيجة:** تطابق تام في المنتجات والأسماء والأسعار والصور والتوفر في المسارات الـ28. الأعداد: المقصد 23 منتجاً و6 إضافات، والبستان 21 و10، والحرم 35 في كل لغة، والآيباد 29 و31 و35.
- **الفرق الوحيد:** الترتيب داخل أقسام المنيو العام، وصار مطابقاً للكتالوج وللآيباد.

## 6. مصفوفة نتائج التدقيق

| النتيجة | الحالة | ما تم |
| --- | --- | --- |
| SAW-01 | أُصلحت | خط مرجعي واحد، ونطاق اختيار، وقفل يزول بالتفاعل لا بالمؤقت |
| SAW-02 | أُصلحت | لا إعادة بناء عند النقر، وتتبع للتمرير، وعناصر الصور تبقى نفسها |
| SAW-03 | أُصلحت | الشريط يغطي المشروبات والإضافات |
| SAW-04 | أُصلحت | شريط أقسام في الحرم باللغات العشر |
| SAW-05 | أُصلحت | بطاقات نصية بارتفاع محتواها، وتخطيط عمودي |
| SAW-06 | أُصلحت | منسق السعر الأساسي لكل لغة، وعزل bidi |
| SAW-07 | أُصلحت | سكربت صالح، وقائمة بيضاء، ولا دوران، وتوليد متكرر بلا اختلاف |
| SAW-08 | أُصلحت | خطوط مستضافة، وتصحيح أولوية `font-family` |
| SAW-09 | أُصلحت | عزل CSS الآيباد |
| SAW-10 | خارج النطاق | أحجام الصور وCDN وService Worker مستبعدة. إيقاف إعادة إنشاء الصور (SAW-02) يخفف جزءاً من الأثر |
| SAW-11 | أُصلحت | الأقسام القصيرة في النهاية تُختار قبل آخر بكسل |
| SAW-12 | أُصلحت جزئياً | الترتيب موحد وإشعار الضريبة مضاف. فروق المحتوى في القسم 7 |
| SAW-13 | أُصلحت | التحويل يحتفظ بالإنجليزية |
| SAW-14 | أُصلحت | لا سجلات تاريخ للأقسام. رابط «السابق» مقصود وبقي |
| SAW-15 | أُصلحت جزئياً | الـ HTML المرسل صحيح. تكرار أسماء المشروبات الإنجليزية مسألة محتوى |
| SAW-16 | أُصلحت | العنوان صُحح. ملفا CSS ليسا تكراراً، فبقيا |

## 7. مسائل محتوى تحتاج قرار المالك (لم تُغيَّر)

1. **«ظرف الجابرة» و«أظرف التلبينة»:** في الحرم منتجان مستقلان (`al-jabirah-sachet` و`talbinah-powder-sachet`). لم يُفترض أنهما المنتج نفسه.
2. **«بوكس تارت تمر» في الحرم:** `date-tart-box` مربوط صراحةً بلا صورة (`"date-tart-box": null` في `catalog-images.ts`)، بينما يعرض المقصد `date-pecan-tart-box` بصورته. الربط بلا صورة مقصود، والمنتجان قد يختلفان، فلم يُدمجا ولم تُنقل الصورة.
3. **اسم البستان:** «فرع البستان» في مبدّل المنيو العام، و«فرع بستان المستظل» في الآيباد.
4. **أسماء المشروبات الإنجليزية:** «Saudi Coffee» تتكرر 3 مرات و«Tea» مرتين، والفرق في السطر الثانوي فقط.
5. **صيغتا إشعار الضريبة بالعربية:** «وتشمل» في المقصد والبستان، و«وشاملة» في الحرم. بقيت الصيغتان كما اعتُمدتا.

## 8. أدلة الإصدار والرجوع

- **طلب الدمج:** [#57](https://github.com/abdalmaged818/saweeg-home/pull/57)
- **commits الفرع:** 
  - [`dd1fb3e`](https://github.com/abdalmaged818/saweeg-home/commit/dd1fb3ef0c3308f7bcd81faf5d4ce93b7bdf02e2) fix(ipad): repair 404 iPad branch fallback script (SAW-07)
  - [`02f2d88`](https://github.com/abdalmaged818/saweeg-home/commit/02f2d8886c9e7351b306d9c41644058c464f1ce1) fix(menu): repeatable kiosk 404 fallback, 404 title, build checks (Phase 1)
  - [`0214768`](https://github.com/abdalmaged818/saweeg-home/commit/0214768df0ffb244445b3c97d02fe929521aac0c) fix(ipad): isolate kiosk CSS, shared navigation, compact text cards, VAT (Phases 2-3)
  - [`5517091`](https://github.com/abdalmaged818/saweeg-home/commit/551709145aebfe62e6498a0a6aba3fef6acc28b5) feat(haram-menu): sticky category bar, shared addition line, VAT notice (SAW-04)
  - [`eb8856e`](https://github.com/abdalmaged818/saweeg-home/commit/eb8856e2c9ef2ffaa19f95743dc3f2f0df1bf513) fix(menu): nuts addition follows each locale's price format; shared VAT notice (SAW-06)
  - [`8d65901`](https://github.com/abdalmaged818/saweeg-home/commit/8d65901cae211ea7900315f853d7f975617beb37) fix(menu): measured section navigation; no rebuild on category clicks (SAW-01/02/11/13/14)
  - [`bd0c841`](https://github.com/abdalmaged818/saweeg-home/commit/bd0c84146b4e15ff854839547b98aeabcf81a0fb) fix(menu-styles): kiosk fonts and text cards; public sticky bar and compact cards
  - [`de49b46`](https://github.com/abdalmaged818/saweeg-home/commit/de49b4690445a89843bd13bab2e0f9f8d006e629) fix(public-menu): category bar spans extras; catalog order; VAT notice (SAW-02/03/12)
  - [`d732019`](https://github.com/abdalmaged818/saweeg-home/commit/d7320193ac0080acf5138f9c456e65e9788a139e) refactor(styles): move nuts-addition rules to shared menu-addition.css
  - [`f3f752a`](https://github.com/abdalmaged818/saweeg-home/commit/f3f752a7e831a338afa94f459c30e02e2da184a1) test(menu): regression suites for kiosk 404, navigation, fonts, cards, additions, VAT, catalog
  - [`a9a7808`](https://github.com/abdalmaged818/saweeg-home/commit/a9a7808822f0d07170bdfaabaec658b0f6e767bd) feat(ipad): self-hosted OFL kiosk fonts with licences (SAW-08)
  - [`1649f23`](https://github.com/abdalmaged818/saweeg-home/commit/1649f23e11aa47cd1c318ac380119f213c59f24a) test(protection): exact approved hashes for the reviewed menu repair; catalog capture helper
  - [`43dd858`](https://github.com/abdalmaged818/saweeg-home/commit/43dd8587efea23118d726760cbabf6b798faa97c) test(fixture): rendered catalog of all 28 menu routes captured from main before the repair
  - [`06dbbef`](https://github.com/abdalmaged818/saweeg-home/commit/06dbbef490e77e90e81bcf72641bc658487aff1b) ci: run the menu repair browser regression and keep its evidence
  - ومعها commitا الصور والمستندين ([`15a7c5e`](https://github.com/abdalmaged818/saweeg-home/commit/15a7c5e)).
- **Merge commit وتشغيل النشر:** [`9a46e37`](https://github.com/abdalmaged818/saweeg-home/commit/9a46e37a298c0a5cbb1b7f0594080201c02e29df)، و[تشغيل النشر 48269618607](https://github.com/abdalmaged818/saweeg-home/actions/runs/48269618607).
- **الرجوع عن الإصدار:**
  1. افتح Pull Request بالأمر `git revert -m 1 <merge-commit>` على فرع جديد من `main`.
  2. انتظر نجاح GitHub Actions، ثم ادمجه.
  3. لا تستخدم force-push، ولا تعدّل بصمات الحماية لتمرير الرجوع.
- **بصمات الحماية المعدّلة عمداً:** مسجلة بقيمتي قبل وبعد في `approvedMenuRepairTransition` و`approvedMenuDataHashes` داخل `tests/helpers/approved-haram-update.mjs`. السبب في كل حالة هو الإصلاحات الموثقة أعلاه، والملفات المعنية:
  - `.github/workflows/sabtiya-browser.yml`: خطوتان مضافتان لاختبار المتصفح ورفع نتائجه.
  - عدد ملفات الإنتاج المسموح به، في `scripts/build-global-v1.mjs` و`tests/saweeg-global-v1.test.ts`: زاد بعدد ملفات الخطوط فقط، ويُحسب منها مباشرة.

## 9. سجل الإصدار والتحقق الحي

- **طلب الدمج:** [#57](https://github.com/abdalmaged818/saweeg-home/pull/57)، دُمج في `main` يوم 9 ديسمبر 2026.
- **Merge commit:** [`9a46e37`](https://github.com/abdalmaged818/saweeg-home/commit/9a46e37a298c0a5cbb1b7f0594080201c02e29df). آخر commit في الفرع: `15a7c5e`.
- **فحوص GitHub Actions على آخر commit في الفرع:** نجحت كلها.
  - البناء الكامل `pnpm run build`: [تشغيل 48266150830](https://github.com/abdalmaged818/saweeg-home/actions/runs/48266150830).
  - Global V1 browser: [تشغيل 48266151218](https://github.com/abdalmaged818/saweeg-home/actions/runs/48266151218).
  - Sabtiya browser: [تشغيل 48266151065](https://github.com/abdalmaged818/saweeg-home/actions/runs/48266151065). يشمل:
    - المقارنة التاريخية بايتاً ببايت.
    - الخطوة الجديدة `tests/menu-repair-browser.mjs`، وحفظ نتائجها في artifact باسم `menu-repair-results`.
- **النشر:** [تشغيل 48269618607](https://github.com/abdalmaged818/saweeg-home/actions/runs/48269618607) على `main`، ونجح.

### التحقق الحي على go.saweegsa.com بعد النشر (Chrome لسطح المكتب)

| المسار | ما فُحص | النتيجة |
| --- | --- | --- |
| `/menu/ipad/maqsed/fr/` | تحويل الكشك | وصل إلى `/menu/ipad/maqsed/`، وشاشة الترحيب ظاهرة، وبلا ترويسة أو تذييل للموقع العام |
| `/menu/ipad/haram/de/` | تحويل الكشك | وصل إلى `/menu/ipad/haram/` |
| `/menu/ipad/foo/en/` | فرع غير معروف | بقيت صفحة 404 العامة بعنوان «الصفحة غير موجودة \| سويق». في `<head>` سكربت كشك واحد |
| `/menu/en/?branch=haram` | التحويل | وصل إلى `/menu/haram/en/`، والشريط فيه 5 أقسام بالإنجليزية، وإشعار الضريبة مرة واحدة |
| `/menu/ipad/maqsed/ar/` | HTML الأولي والعزل | الوسم الأولي `<html lang="ar" dir="rtl" data-script="arabic">`، و`scroll-padding-top: 0px`، ولا قواعد للموقع العام |
| `/menu/ipad/maqsed/ar/` | الخط | IBM Plex Sans Arabic محمّل من النطاق نفسه |
| `/menu/ipad/maqsed/ar/` | البطاقات والإضافة والضريبة | 10 بطاقات نصية بلا تمدد (0 بكسل)، والإضافة «+2 ر.س»، والإشعار مرة واحدة، و29 منتجاً |
| `/menu/ipad/maqsed/ar/` | التنقل | الأقسام 1 و2 و3 تهبط على بعد 0 بكسل تحت الشريط، وتبقى مختارة بعد تمرير ±5 بكسل. آخر قسم يُختار في القاع |
| `/menu/?branch=maqsed` | التنقل | النقر على 3 أقسام، منها المشروبات والإضافات، يهبط على بعد 0 بكسل. الشريط ظاهر عند 73 بكسل داخل `#extras` |
| `/menu/?branch=maqsed` | الصور والتاريخ | لم يُضف أي سجل في التاريخ، وبقيت كل عناصر الصور نفسها. الإضافة «إضافة مكسرات +2 ر.س»، والإشعار مرة واحدة |
| `/menu/ipad/haram/ur/` | الخط والإضافة والضريبة | الخط Noto Nastaliq Urdu محمّل، و`dir="rtl"`، والإضافة «+2 سعودی ریال»، والإشعار مرة واحدة |

ما زالت الفحوص على آيباد فعلي وSafari مطلوبة، كما في القسم 4.

## 10. إصدار توحيد الواجهة والتنقل (ديسمبر 2026)

- **الفرع:** `feat/site-consistency-navigation`.
- **طلب الدمج:** [#59](https://github.com/abdalmaged818/saweeg-home/pull/59)
- **الأساس:** `main` على `c439166`، أي بعد #57 و#58، وكل ما فيهما محفوظ.
- **البنية التفصيلية:** في القسم 10 من `docs/menu-technical-guide.md`.

### ما تغيّر

| المجال | التغيير | الملفات والدوال |
| --- | --- | --- |
| الرئيسية | 4 بطاقات رئيسية بالترتيب: تعرّف على سويق، والمنيو، وفروعنا، والمتجر. ثم 5 بطاقات تواصل بنفس التصميم. أُخفيت بطاقتا الحرم والسبتية | `src/pages/home.ts`: `homeDestinations`، و`homeSocialDestinations`، و`renderHomePage`. و`src/components/destination-gate.ts` و`src/styles/destination-gates.css` |
| إزالة الاعتماد على المواضع | `gates[]` صارت `destinations.<id>` و`storeLabel` | `src/content/go-redesign.ts`، و`src/components/header.ts`، و`src/components/footer.ts` |
| روابط التواصل | في مكان واحد. أُضيف Instagram وSnapchat، وأُزيلت معاملات التتبع من رابط TikTok | `src/config/site.ts`، وأيقونات `instagram` و`snapchat` و`leaf` في `src/components/icons.ts` |
| الإظهار | إعدادات مركزية قابلة للعكس | `src/config/visibility.ts`، و`initializeSabtiya` في `sabtiya.ts`، و`renderFooter`، و`renderContactPage` |
| اختيار الفرع | `/menu/` و`/menu/en/` تعرض «اختر فرعك»، ورابط «تغيير الفرع» في صفحات الفروع | `resolveMenuRoute` و`initializeApp` في `app.ts`. و`renderMenuSelectorPage` و`createBranchSelector` و`selectorHref` و`createHero` في `menu-page.ts` |
| الترويسة | المنيو العام يستخدم الترويسة الأصلية وقائمة الجوال الأصلية. صُحّح هامش شريط الترحيب | `createHeader` و`createPageShell` في `menu-page.ts`، و`renderHeader({activeId})`، و`src/styles/chrome.css`. وحُذفت التجاوزات من `src/menu/styles/*.css` |
| القسم المختار | خلفية زيتية ونص أبيض، مثل الحرم | `src/menu/styles/layout.css` |
| التذييل | أُخفيت التحميلات وزر اللغة، والحقوق في الوسط، والارتفاع أقل بـ 56–68% | `src/styles/chrome.css`، و`renderFooter`، و`src/styles/go-pages.css` (`contact-grid--no-downloads`) |
| بطاقة المتجر | عنوان «متجر سويق» بلون أخضر داكن | `createStoreSection` و`.store-card__eyebrow` |

### مقتطفات الكود

```ts
// src/pages/home.ts — الترتيب بالمعرّف، لا بموضع المصفوفة
export const homeDestinationOrder = ["about", "menu", "branches", "store"] as const;
return homeDestinationOrder.map((id) => ({ id, ...targets[id], ...ui.destinations[id] }));
```

```ts
// قبل (header.ts وfooter.ts): ${ui.gates[2].title}
// بعد:                          ${ui.storeLabel}
```

```ts
// src/menu/scripts/app.ts — لا يُختار فرع افتراضي أبداً
if (!params.has("branch")) return { kind: "selector", invalidBranch: false };
const branch = validBranch(params.get("branch"));
return branch ? { kind: "menu", branch } : { kind: "selector", invalidBranch: true };
```

```ts
// src/components/sabtiya.ts — لا يُدرج المكوّن حين يكون مخفياً، في أي تاريخ
export const initializeSabtiya = (visibility: SiteVisibility = siteVisibility): void => {
  if (!visibility.homeSabtiyaAnnouncement) return;
```

### قياس ارتفاع التذييل (بالبكسل، Chrome، نفس المقاسات)

| الصفحة والمقاس | قبل | بعد | الانخفاض |
| --- | --- | --- | --- |
| الرئيسية العربية 390×844 | 804 | 350 | 56% |
| الرئيسية العربية 768×1024 و820×1180 | 454 | 200 | 56% |
| الرئيسية العربية 1024×1366 و1440×900 | 454 | 192 | 58% |
| الرئيسية الإنجليزية 390×844 | 836 | 409 | 51% |
| الرئيسية الإنجليزية 768×1024 و820×1180 | 455 / 454 | 241 | 47% |
| الرئيسية الإنجليزية 1440×900 | 454 | 200 | 56% |
| منيو المقصد 390×844 | 950 | 352 | 63% |
| منيو المقصد 1440×900 | 554 | 194 | 65% |
| منيو البستان الإنجليزي 390×844 | 986 | 412 | 58% |
| منيو البستان الإنجليزي 820×1180 | 606 | 240 | 60% |
| التواصل، والحرم العربي 390×844 | 804 | 350 | 56% |
| الحرم بالأوردو 390×844 (`.haram-footer`) | 211 | 211 | لم يتغير. كان مضغوطاً، وبلا تحميلات أو زر لغة |

القيم الأولى من `main` قبل الإصدار، ومحفوظة في `tests/fixtures/site-consistency-footer-before.json`. يرفض اختبار المتصفح أي ارتفاع يزيد عن 60% من الأصل. كل روابط التذييل ما زالت 44 بكسل على الأقل عرضاً وارتفاعاً. القيم الإنجليزية أعلى قليلاً من العربية لأن الروابط القصيرة (مثل Keeta) صارت بعرض 44 بكسل على الأقل، فتلتف إلى سطر إضافي.

### صور قبل وبعد

في `docs/site-consistency-evidence/`:
- الرئيسية على الجوال: `before-home-m390.png` و`after-home-m390.png`.
- منيو المقصد على الجوال: `before-maqsed-m390.png` و`after-maqsed-m390.png`.
- التذييل: `before-home-footer-d1440.png` و`after-home-footer-d1440.png`، و`before-maqsed-footer-m390.png` و`after-maqsed-footer-m390.png`.
- الرئيسية الإنجليزية: `before-homeEn-d1440.png` و`after-homeEn-d1440.png`.
- صفحة اختيار الفرع: `after-menu-selector-m390.png` و`after-menu-selector-en-d1440.png`.

وفي CI تُحفظ صور الاختبار في artifact باسم `site-consistency-results`.

### الحفاظ على الكتالوج والإصلاحات السابقة

- **ملفات البيانات:** لم يتغير أي ملف بيانات (`products.ts`، و`extras.ts`، و`haram/data.ts`، و`locales.ts`، و`catalog-images.ts`، و`catalog.ts`، و`ids.ts`)، وما زالت مطابقة لبصماتها.
- **العرض:** قارن `tests/menu-repair-browser.mjs` المسارات الـ28 بلقطة ما قبل الإصلاح، وجاءت متطابقة في المنتجات والأسماء والأسعار والصور والإضافات. وتحقق أيضاً من:
  - تنسيق الإضافة 2 ر.س.
  - إشعار الضريبة.
  - البطاقات النصية.
  - الترتيب.
  - عودة الآيباد إلى لغة الفرع نفسه.
  - تحويل 404 الكشك.
  - خطوط الآيباد وعزل تنسيقه.
  - العودة بعد 180 ثانية.
  - تتبع الأقسام وموضع الهبوط تحت الترويسة الجديدة.
- **التغيير المقصود الوحيد في المسارات:** صفحة الدخول بلا فرع صارت صفحة اختيار.

### الاختبارات

| الفحص | النتيجة |
| --- | --- |
| `pnpm run build` | نجح، 104 من 104 اختبارات Node، وفيها `tests/site-consistency.test.ts` الجديد |
| `tests/site-consistency-browser.mjs` (جديد، 5 مقاسات) | 73 فحصاً، و16 صورة |
| `tests/menu-repair-browser.mjs` | نجح: 107 فحوص، بلا تعديل على توقعاته إلا مسار تبديل الفرع (صار عبر «تغيير الفرع» وصفحة الاختيار بدل أزرار الفروع) |
| `tests/saweeg-global-browser.mjs` | 231 ملف إنتاج مطابقة بايتاً ببايت لبناء الأساس مع التغييرات المعتمدة فقط |

**ما يغطيه الاختبار الجديد:**
- **الرئيسية:** البطاقات الأربع والخمس وروابطها وترتيبها، وتطابق تصميم البطاقات، وغياب الإعلانات بلا فراغ، واختبار السبتية في سبوت قادمة بساعة وهمية.
- **صفحة اختيار الفرع:** ثلاثة خيارات فقط، وبلا منتجات، وتنبيه الفرع غير الصالح، وعدم تخطيها بالتخزين المحلي، وعمل التحويل الإنجليزي القديم.
- **الترويسة:** مطابقة الرئيسية في الشريط والترويسة والحاوية والشعار وزر اللغة، وفتح قائمة الجوال وإغلاقها.
- **الأقسام:** القسم المختار بلون زيتي ونص أبيض، وهبوط كل قسم تحت الشريط.
- **التذييل والمتجر:** التذييل وتوسيط الحقوق، وتباين عنوان بطاقة المتجر (4.5:1 على الأقل).
- **الحرم وصفحة التواصل:** ترويسة الحرم في 4 لغات، وصفحة التواصل بلا صف فارغ، وملفات PDF ما زالت منشورة.
- **الآيباد:** بلا ترويسة أو تذييل عامين.

ملاحظة: ملف `tests/visual-redesign-browser.mjs` فارغ منذ 7 ديسمبر، ولم يُحسب نجاحه دليلاً على أي شيء.

### بصمات الحماية المعدّلة عمداً

- **`approvedSiteConsistencyTransition`** في `tests/helpers/approved-haram-update.mjs`: قيمة قبل وبعد لكل ملف مصدر محمي تغيّر، بلا استثناءات عامة.
- **`approvedMenuDataHashes`:** حُدّثت بصمة `menu-page.ts` فقط.
- **عدد ملفات الإنتاج:** نقص ملفاً واحداً، لأن Vite دمج حزمة `header-controller` في حزمة CSS المشتركة. مسجل في `approvedSiteConsistencyChunkDelta` داخل `scripts/build-global-v1.mjs` و`tests/saweeg-global-v1.test.ts`.
- **سير العمل في CI:** خطوتان مضافتان تتحقق منهما `tests/saweeg-global-foundation.test.ts`.

**الاختبارات التي غُيّرت توقعاتها:**
- `go-redesign-v2.test.ts`: الرئيسية، والتذييل، والتواصل، والتوجيه.
- `haram-store-card.test.ts` و`sabtiya.test.ts`: الإخفاء والاسترجاع.
- `verify-unified-build.mjs`: صار يتبع إعدادات الإظهار.
- `sabtiya-browser.mjs`: يقرأ `siteVisibility`. البطاقتان المخفيتان غائبتان في كل التواريخ (قبل السبت، ويوم الإطلاق، والسبت الأسبوعي)، بلا حاوية فارغة. وعند إعادة الإظهار تعود كل الفحوص الأصلية كما هي.
- `saweeg-global-v1-browser.mjs`: صفحات Global تحتفظ بأزرارها في التذييل («تغيير اللغة» و«العودة للأعلى»). لم يعد زر اللغة موجوداً في تذييل الموقع العام ليُقارن به، فصارت تُقارن بقيم القاعدة المشتركة `.footer-language`، وهي قاعدة لم تتغير.

**ما كشفه أول تشغيل في CI:** فشل فحصان لم يكونا ضمن ما شغّلته محلياً:
- فحص السبتية في المتصفح: كان يفترض وجود إعلان الحرم المخفي.
- فحص Global V1: وجد روابط قصيرة في التذييل المضغوط بعرض يقل عن 44 بكسل (مثل «كيتا» بعرض 19 بكسل).

عولجت الروابط بإضافة `min-width:44px` في `chrome.css`. وصار اختبار `site-consistency-browser.mjs` يفحص العرض والارتفاع معاً.

### أدلة الإصدار

- **طلب الدمج:** [#59](https://github.com/abdalmaged818/saweeg-home/pull/59)، ودُمج بعد نجاح كل الفحوص على `ffc431a`: build وbrowser وglobal-v1-browser.
- **التزام الدمج في `main`:** `07bb9e17ed4ab939fa6ad673f33a89ec8775a6e9`.
- **تشغيل النشر:** [48290759043](https://github.com/abdalmaged818/saweeg-home/actions/runs/48290759043).
  - فشلت المحاولة الأولى في خطوة GitHub Pages: رُفع الملف بنجاح، ثم لم تعثر عليه خطوة النشر (`No artifacts named "github-pages"`). العطل من جهة GitHub، ولا علاقة له بالكود.
  - نجحت المحاولة الثانية للالتزام نفسه.
- **النشر في GitHub Pages:** الحالة `success`، والالتزام `07bb9e1`، والعنوان https://go.saweegsa.com/.
- **الفحص الحي (9 ديسمبر 2026):**
  - الرئيسية العربية والإنجليزية: البطاقات الأربع بالترتيب والنصوص المعتمدة، والروابط الاجتماعية الخمسة صحيحة، ولا إعلانات ولا حاوية فارغة. التذييل 192 و200 بكسل على سطح المكتب، والحقوق في الوسط، ولا زر لغة في التذييل.
  - `/menu/` و`/menu/en/`: محدد الفروع بالعناوين والبطاقات المعتمدة. معامل `utm_source` وحده لا يختار فرعاً.
  - `?branch=nowhere`: يعرض المحدد مع رسالة «الفرع المطلوب غير متاح».
  - `/menu/en/?branch=haram`: يحوّل إلى `/menu/haram/en/`.
  - المقصد والبستان:
    - الترويسة الموحدة: 73 بكسل، مع شريط الترحيب وزر الجوال.
    - رابط «تغيير الفرع» يعود إلى `/menu/`.
    - القسم المختار: rgb(92,99,81) بنص أبيض.
    - عنوان «متجر سويق» و«Saweeg Store»: rgb(52,67,49).
  - صفحة التواصل: بلا صف تحميلات. ملفا PDF ما زالا يعملان (200، application/pdf).
  - منيو الآيباد الثلاثة: 200، وبلا ترويسة أو تذييل عامين.

### القيود

- **لم يُختبر على جهاز فعلي:** لا آيباد ولا Safari ولا قارئات شاشة.
- **الخطوط في الاختبار المحلي:** بيئة الاختبار المحلية لا تصل إلى Google Fonts، فقيست الترويسات بالخطوط البديلة وكانت متطابقة. وفي CI تُحمَّل الخطوط الحقيقية.
- **ملفات PDF:** ما زالت تُفتح بروابطها المباشرة. الإخفاء يخص واجهة الموقع فقط.

## 11. إصدار إعادة تصميم الآيباد وتسليم الصور (ديسمبر 2026)

- **الفرع:** `feat/ipad-redesign-image-delivery`.
- **الأساس:** `main` عند `e45978e`.
- **طلب الدمج:** [#61](https://github.com/abdalmaged818/saweeg-home/pull/61).
- **الشرح التقني الكامل:** `docs/menu-technical-guide.md`، الأقسام 11–16.
- **ملخص التسليم:** `docs/AI_HANDOFF.md`.

### ما تغيّر

| الجزء | قبل | بعد | الملفات |
| --- | --- | --- | --- |
| ترويسة الآيباد | شريط شفاف بشعار 40 بكسل، وزر دائري، واسم الفرع | ترويسة الموقع نفسها: سطح أبيض، و64 بكسل، وشعار 48، وزر بإطار. بلا روابط عامة | `ipad-main.ts` (`createKioskHeader`)، `ipad.css` |
| شاشة الترحيب | شعار كبير، واسم الفرع، وخط زخرفي، وعنوان إنجليزي كبير، وأزرار لغة صغيرة | الترويسة، ثم «حيّاكم في سويق»، ثم إرشاد عربي وسطر إنجليزي، ثم بطاقات بشكل بطاقات الرئيسية (2 أو 10) | `ipad-main.ts` (`renderWelcome`)، `ipad-copy.ts` (`ipadWelcome`)، `ipad.css` |
| زر اللغة | «تغيير اللغة» في العربية | «Change language» في كل صفحات العربية والإنجليزية (`lang="en" dir="ltr"`). لغات الحرم الأخرى بلا تغيير | `ipad-main.ts` |
| بطاقات المنتجات | عمودان في Air، وحواف 16، وبلا ظل | 3 أعمدة في mini وAir، و4 في Pro 13، وظل البطاقات العام، واسم بوزن 600، وسعر أخضر داكن | `ipad.css` |
| شريط الأقسام | أزرار بلا إطار | أزرار بإطار وحواف 10 مثل المنيو العام، والمختار زيتي بنص أبيض | `ipad.css` |
| قاعدة اختيار القسم | تمرير 5 بكسل بعد النقر على القسم قبل الأخير ينقل الاختيار للأخير | المسافة المشتركة تبدأ من موضع الهبوط الفعلي | `section-navigation.ts` (`pickActiveSection`) |
| الصور | ملف 1400 بكسل لكل بطاقة، وكلها `lazy` | `srcset` بعرض 400 و560 و800 مع الأصل، و`sizes` حسب كل تخطيط، وصور الشاشة الأولى في الآيباد `eager` وأولاها `high` | `process-menu-product-images.mjs`، `product-image-variants.ts`، `product-image.ts`، العارضات الثلاثة |

```ts
// src/menu/ipad-main.ts — زر اللغة
const englishControl = locale === "ar" || locale === "en";
changeLanguage.append(englishControl
  ? labelled("span", "sm-lang-control__label", "Change language", "en", "ltr")
  : labelled("span", "sm-lang-control__label", harborCopy!.changeLanguage, locale, direction));
```

```ts
// src/menu/ipad-main.ts — أولوية الصور بعد التخطيط
const prioritiseImages = (scope: HTMLElement): void => {
  let first = true;
  for (const image of scope.querySelectorAll<HTMLImageElement>("img[data-pending-image]")) {
    const box = (image.parentElement ?? image).getBoundingClientRect();
    const visible = box.top < window.innerHeight + firstScreenMargin && box.bottom > 0; // هامش 160 بكسل لتبديل الخط
    applyProductImage(image, image.dataset.pendingImage!, { sizes: productImageSizes.ipad,
      loading: visible ? "eager" : "lazy", fetchPriority: visible && first ? "high" : visible ? "auto" : "low" });
    if (visible) first = false;
  }
};
```

### جرد الصور النشطة

**طريقة القياس:**

- القياس على بناء `main` (`e45978e`) قبل أي تغيير.
- عرض البطاقة بالبكسل CSS من `scripts/measure-menu-images.mjs`.
- كل الصور قبل الإصدار كانت WebP بعرض كامل، وكلها `loading="lazy"`.
- كل صورة نشطة كانت أكبر من حاجة البطاقة بنحو مرتين.
- كل صورة نزلت مرة واحدة لكل صفحة، لا مرة لكل لغة.

| المعرّف (`catalogId`) | الملف | الأبعاد | الحجم قبل | 560w | 800w | عرض البطاقة: آيباد Air / جوال عام | أكبر من الحاجة قبل؟ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| al-jabirah-box | `al-jabirah-box.webp` | 1400×1050 WebP | 38 KB | 8 KB | 13 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| chocolate-ice-cream-biscuit | `chocolate-ice-cream-biscuit-2026-10-refresh.webp` | 1080×1080 WebP | 21 KB | 6 KB | 10 KB | — / — px | لا يظهر في الصفحات المقيسة |
| chocolate-ice-cream-cup | `chocolate-ice-cream-cup-2026-10-refresh.webp` | 1080×1080 WebP | 39 KB | 8 KB | 14 KB | 376 / 171 px | نعم (1080 مقابل نحو 752 مطلوب) |
| cold-talbinah | `cold-talbinah-2026-09.webp` | 1400×1050 WebP | 14 KB | 3 KB | 5 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| damkah | `damkah-2026-09.webp` | 1400×1050 WebP | 58 KB | 10 KB | 18 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| date-pecan-tart-box | `date-pecan-tart-box.webp` | 1400×1050 WebP | 54 KB | 11 KB | 19 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| dates-with-saweeg | `dates-with-saweeg-2026-09.webp` | 1400×1050 WebP | 24 KB | 6 KB | 10 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| gift-box | `gift-box-2026-09.webp` | 1400×1050 WebP | 50 KB | 10 KB | 17 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| al-jabirah-sachet | `haram-al-jabirah-sachet.webp` | 1400×1050 WebP | 37 KB | 4 KB | 7 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| pecan-basbousa-box | `haram-pecan-basbousa-box.webp` | 1400×1050 WebP | 40 KB | 7 KB | 13 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| hot-talbinah | `hot-talbinah-2026-09.webp` | 1400×1050 WebP | 28 KB | 6 KB | 10 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| hot-talbinah-one-liter | `hot-talbinah-one-liter.webp` | 1400×1050 WebP | 40 KB | 9 KB | 14 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| saweeg-maamoul-box | `maamoul-box-2026-09.webp` | 1400×1050 WebP | 35 KB | 9 KB | 14 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| madini-crepe-cheese | `madini-crepe-cheese.webp` | 1400×1050 WebP | 77 KB | 11 KB | 19 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| madini-crepe-signature | `madini-crepe-signature.webp` | 1400×1050 WebP | 96 KB | 13 KB | 24 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| mixed-nuts-sachet | `mixed-caramelized-nuts-pack.webp` | 1400×1050 WebP | 10 KB | 2 KB | 3 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| mixed-ice-cream-biscuit | `mixed-ice-cream-biscuit-2026-10-refresh.webp` | 1080×1080 WebP | 21 KB | 6 KB | 10 KB | — / — px | لا يظهر في الصفحات المقيسة |
| mixed-ice-cream-cup | `mixed-ice-cream-cup-2026-10-refresh.webp` | 1080×1080 WebP | 27 KB | 7 KB | 11 KB | 376 / 171 px | نعم (1080 مقابل نحو 752 مطلوب) |
| safawi-dates-nuts-box | `safawi-dates-gift-box-2026-09.webp` | 1400×1050 WebP | 51 KB | 11 KB | 18 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| saweeg-powder-sachet | `sawiq-powder.webp` | 1400×1050 WebP | 40 KB | 7 KB | 13 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| talbinah-ice-cream-cup | `talbinah-ice-cream-2026-09.webp` | 1400×1050 WebP | 71 KB | 10 KB | 19 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| lotus-cheesecake | `talbinah-lotus-cheesecake-2026-09.webp` | 1400×1050 WebP | 68 KB | 11 KB | 20 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| talbinah-matcha | `talbinah-matcha-2026-10.webp` | 1400×1050 WebP | 43 KB | 9 KB | 15 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| talbinah-powder-sachet | `talbinah-powder.webp` | 1400×1050 WebP | 60 KB | 11 KB | 20 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| sachet-box | `talbinah-sachet-box-2026-10.webp` | 1400×1050 WebP | 50 KB | 11 KB | 18 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |
| talbinah-sachets | `talbinah-sachets.webp` | 1400×1050 WebP | 31 KB | 7 KB | 12 KB | 376 / 171 px | نعم (1400 مقابل نحو 752 مطلوب) |

**ما لم يتغير:**

- الملفات الأصلية بعرض 1400 و1080 بقيت كما هي بايتاً ببايت، ويثبت ذلك `--verify` واختبار `product-image-catalog`.
- الصور القديمة المحتفظ بها لم تُحذف، ولم تُولَّد لها نسخ.

### القياس قبل وبعد

**ظروف القياس:**

- خادم محلي يحاكي GitHub Pages: `Cache-Control: max-age=600` مع ETag.
- Chromium مع كثافة الشاشة المذكورة لكل صف.
- تحميل بارد في سياق جديد، ثم تمرير كامل، ثم إعادة تحميل دافئة في السياق نفسه.

البيانات الكاملة في `docs/ipad-redesign-evidence/image-measurements-{before,after}.json`.

| الصفحة والمقاس | الشاشة الأولى قبل → بعد | بعد التمرير الكامل قبل → بعد | الانخفاض | عدد طلبات الصور | التحميل الدافئ | LCP قبل → بعد | أولوية صورة الشاشة الأولى قبل → بعد |
| --- | --- | --- | --- | --- | --- | --- | --- |
| منيو المقصد العام — جوال 390×844 @3x | 816 → 170 KB | 816 → 170 KB | 79% | 19 → 19 | 0 → 0 بايت | H2 484 ms → H2 164 ms | lazy → lazy/auto |
| منيو المقصد العام — 820×1180 @2x | 816 → 170 KB | 816 → 170 KB | 79% | 19 → 19 | 0 → 0 بايت | H3 168 ms → H3 396 ms | lazy → lazy/auto |
| منيو الحرم العربي العام — جوال 390×844 @3x | 742 → 136 KB | 1010 → 197 KB | 80% | 22 → 22 | 0 → 0 بايت | H3 368 ms → — | lazy → lazy/auto |
| آيباد المقصد عربي — mini 744×1133 @2x | 673 → 170 KB | 816 → 170 KB | 79% | 19 → 19 | 0 → 0 بايت | IMG 168 ms → IMG 216 ms | lazy → eager/high |
| آيباد المقصد عربي — Air 820×1180 @2x | 673 → 170 KB | 816 → 170 KB | 79% | 19 → 19 | 0 → 0 بايت | IMG 144 ms → IMG 184 ms | lazy → eager/high |
| آيباد المقصد عربي — Pro 13 1024×1366 @2x | 816 → 170 KB | 816 → 170 KB | 79% | 19 → 19 | 0 → 0 بايت | IMG 164 ms → IMG 168 ms | lazy → eager/high |
| آيباد البستان إنجليزي — Air @2x | 935 → 194 KB | 976 → 194 KB | 80% | 21 → 21 | 0 → 0 بايت | IMG 152 ms → IMG 152 ms | lazy → eager/high |
| آيباد الحرم أوردو — Air @2x | 694 → 197 KB | 1010 → 197 KB | 80% | 22 → 22 | 0 → 0 بايت | IMG 176 ms → IMG 228 ms | lazy → eager/high |

**قراءة الجدول:**

- **البايتات:** انخفضت بين 79% و80% في كل صفحة مقيسة. المتصفح يختار نسخة 560w لكل بطاقة، ولا ينزّل الصورة الواحدة مرتين.
- **التحميل الدافئ:** 0 بايت قبل وبعد. الاسم الثابت للملف مع مدة التخزين تكفي، ولا يوجد معامل يتغير مع كل زيارة.
- **LCP في الآيباد:** صار صورة `eager` بأولوية عالية، بدل صورة `lazy`.
- **أزمنة LCP:** على خادم محلي بلا تقييد للشبكة لا تعني شيئاً، ولا تُعد دليلاً على تحسن أو تراجع.
- **منيو الحرم العام:** لم يسجّل المراقب قيمة LCP في القياس الثاني.

### الجودة البصرية

قورنت نسخة 560w بالأصل المصغّر إلى العرض نفسه في ثلاث صور:

- كيس التلبينة: كتابة دقيقة على الغلاف.
- كريب مديني: صورة فوتوغرافية.
- آيس كريم الشوكولاتة: خلفية شفافة.

لم يظهر فرق: النصوص والحواف والألوان والشفافية سليمة. اختبار `tests/product-image-delivery.test.ts` يتحقق من بقاء الشفافية ومن نسبة الأبعاد في كل نسخة.

### صور قبل وبعد

كلها في `docs/ipad-redesign-evidence/` بالمقاس نفسه للصورتين:

- شاشات الترحيب:
  - `welcome-maqsed-air`.
  - `welcome-haram-air` و`welcome-haram-mini`.
- قوائم المنيو:
  - المقصد العربي بثلاثة مقاسات: `menu-maqsed-ar-mini` و`menu-maqsed-ar-air` و`menu-maqsed-ar-pro`.
  - `menu-bustan-en-air`.
  - `menu-haram-ur-air`.
  - `menu-haram-bn-mini`.

### الاختبارات

| الفحص | النتيجة |
| --- | --- |
| `pnpm run build` (توليد، وأنواع، وبناء، وكل اختبارات Node) | 109/109 محلياً |
| `tests/ipad-kiosk-browser.mjs` في Chromium | 43 مجموعة فحص محلياً: الترحيب، والقوائم الأربع عشرة، والمقاسات، والتنقل، وفشل الصورة، والرجوع والخمول، والمنيو العام |
| `tests/ipad-kiosk-browser.mjs` في WebKit | في CI فقط: نجح: 43 مجموعة فحص، بالأقسام نفسها التي يغطيها Chromium (التشغيل [48311822297](https://github.com/abdalmaged818/saweeg-home/actions/runs/48311822297)) |
| `tests/menu-repair-browser.mjs` | 107 فحصاً محلياً، والكتالوج محفوظ في 28 مساراً |
| `tests/site-consistency-browser.mjs` | 73 فحصاً محلياً |
| `tests/saweeg-global-browser.mjs` | محلياً: 309 ملفات إنتاج مطابقة بايتاً ببايت، ثم توقف عند Google Fonts المحجوبة محلياً. النتيجة الكاملة في CI |
| CI | `78e0ffd`: build وbrowser وglobal-v1-browser كلها ناجحة. فيها اختبارات Sabtiya وGlobal كاملة، ومقارنة البايتات التاريخية، و`menu-repair-browser`، و`site-consistency-browser`، والكشك في Chromium وWebKit. ثم كشف WebKit حالة تبديل الخط (أدناه)، وأُصلحت. نتيجة الالتزام الأخير في فحوص الطلب #61 |

**ما كشفه CI في WebKit (أُصلح في الاختبار، لا في الواجهة):**

- قرأ الاختبار لون القسم المختار في منتصف انتقاله اللوني (180 ms). صار ينتظر انتهاء الانتقال عبر `getAnimations()`.
- لم تكتمل الصور الكسولة في `/menu/ipad/bustan/en/` بين خطوات تمرير ثابتة. صار التمرير ينتظر الصور الظاهرة في كل خطوة.

**ما أصلحه WebKit في الواجهة:** في `/menu/ipad/haram/ar/` ارتفع المحتوى قليلاً بعد تحميل الخط العربي، فدخلت صورة إلى الشاشة الأولى وهي ما زالت كسولة.

- **الإصلاح:** صار `prioritiseImages` يعدّ الصور ضمن 160 بكسل تحت حافة الشاشة من الشاشة الأولى (`firstScreenMargin`).
- **الأثر على البايتات:** لا يتغير، لأن هذه الصور كانت تُحمَّل في التحميل البارد أصلاً.

**ملاحظات:**

- ملف `tests/visual-redesign-browser.mjs` ما زال فارغاً، ولا يُحسب دليلاً.
- WebKit هو محرك Safari عبر Playwright، وليس جهاز iPad فعلياً.

### تغييرات الحماية المعتمدة

- **`approvedIpadRedesignTransition`:** في `tests/helpers/approved-haram-update.mjs`. فيها `[قبل، بعد]` لكل ملف محمي تغيّر:
  - `.github/workflows/sabtiya-browser.yml`
  - `scripts/process-menu-product-images.mjs`
  - `src/menu/ipad-copy.ts`
  - `src/menu/ipad-main.ts`
  - `src/menu/scripts/section-navigation.ts`
  - `src/menu/styles/ipad.css`
- **`approvedMenuDataHashes`:** تغيّرت بصمتا `menu-page.ts` و`haram/render.ts` فقط. التغيير فيهما استدعاء `applyProductImage` بدل بناء مسار الصورة يدوياً.
- **عدد ملفات الإنتاج:** زاد بعدد النسخ المذكورة في `product-image-variants.ts` بالضبط (78)، مع التأكد من وجود كل منها. التحقق في `scripts/build-global-v1.mjs` و`tests/saweeg-global-v1.test.ts`.
- **هوية الصورة:** اختبارات حفظ الكتالوج صارت تقرأ `data-product-image`، وتتحقق أن الأصل هو أكبر خيار في `srcset`.
- **المقارنة التاريخية:** `tests/saweeg-global-browser.mjs` ينسخ التغييرات المعتمدة والملفات الجديدة. ويتحقق أن كل ملف جديد لم يكن موجوداً في الأساس.
- **سير العمل:** `tests/saweeg-global-foundation.test.ts` يقبل ثلاث خطوات مضافة فقط: Chromium، وWebKit، ورفع الأدلة.

### الرجوع

```bash
git revert -m 1 <merge-sha>   # في فرع جديد، ثم Pull Request ودمج بعد نجاح الفحوص
```

الرجوع يعيد ترويسة الآيباد وبطاقاته السابقة، ومسار الصورة الكامل. ملفات `responsive/` تُحذف مع الرجوع، ولا يعتمد عليها أي شيء آخر.

### المتبقي

- **فحص على جهاز فعلي:** iPad mini وiPad Air وiPad Pro في وضع الكشك. يشمل اللمس، ووضوح الخط الأردي، وزمن العودة بعد الخمول.
- **أعمال تحريرية مؤجلة، وليست تنفيذاً ناقصاً:**
  - مراجعة أسماء المنتجات.
  - الصور المتشابهة.
  - الأصناف التي تبدو مكررة.
  - الترجمات المتخصصة.

## 12. إصدار جاهزية الصور لكل المنتجات (ديسمبر 2026)

- **الفرع:** `feat/central-image-readiness`.
- **الأساس:** `main` عند `24004d5`.
- **طلب الدمج:** يُضاف رابطه عند فتحه.
- **الشرح التقني:** `docs/menu-technical-guide.md` القسم 17.
- **خريطة الصور:** `docs/menu-image-map.csv`.
- **ما لا يشمله:** لم تُضف صور جديدة. لا تصميم تفاعلي ولا أوصاف. توحيد السعر والنص لم يُنفَّذ، وهذا الإصدار لا يكمل بنية المنتج الموحّد.

### ما تغيّر

| الجزء | قبل | بعد | الملفات |
| --- | --- | --- | --- |
| مرجع الصورة | `catalogId` اختياري يرجع إلى `id`، ولا مرجع للمشروبات، و4 أصناف حرم بلا مفتاح | `catalogId` إلزامي من نوع `ProductImageKey` في كل منتج ومشروب وصنف حرم (29 + 11 + 35)، و13 مفتاحاً جديداً كلها `null` | `types/menu.ts`، `products.ts`، `extras.ts`، `haram/data.ts`، `haram/types.ts`، `catalog-images.ts`، `data/haram.ts` |
| قرار صورة/نص | `displayMode` في المنتجات، و`hasImage=false` وحقل `image` في الحرم، والمشروبات بلا صور أبداً | قرار واحد: `resolveProductPhoto(catalogId)` في كل العارضات | `product-image.ts`، `menu-page.ts`، `haram/render.ts`، `ipad-main.ts` |
| المشروبات في المنيو العام | صفوف نصية فقط | صف نصي عند `null`، وبطاقة صورة في موضعها عند إسناد ملف | `menu-page.ts`، `layout.css` |
| فشل التحميل | العام: تختفي الصورة ويبقى إطار فارغ بزخرفة | البطاقة تصير نصية في مكانها، وخليتها لا تتمدد، في العارضات الثلاثة | `menu-page.ts`، `haram/render.ts`، `ipad-main.ts`، `layout.css`، `haram.css` |
| الأبعاد | الآيباد ثابت 1400×1050، والعام يخمّن 1400×1050 عند غياب البيانات | من البيانات المولّدة دائماً. البيانات الناقصة ← بطاقة نصية وخطأ في وحدة التحكم | `product-image.ts`، `ipad-main.ts` |
| المعالج | مهام 4:3 و1080 مربعة ثابتة | نوع `squareProductImage` صريح بلا تكبير. الأبعاد من الملف الناتج. خطأ باسم المفتاح إذا لم تكن للصورة المسندة مهمة. دالة `processImageJobs` قابلة للاستيراد في الاختبار | `process-menu-product-images.mjs`، `.d.mts` |
| فحص البناء | — | `scripts/verify-product-images.ts` في `pnpm run build` | `package.json` |
| خريطة الصور | — | `docs/menu-image-map.csv` مولّدة (54 مفتاحاً)، و`pnpm images:map:menu` | `scripts/generate-menu-image-map.ts` |

```ts
// src/menu/templates/menu-page.ts — نوع البطاقة يُشتق من الصورة، والترتيب محفوظ
for (const run of presentationRuns(categoryProducts)) {
  const grid = createElement("div", run.photo ? "product-grid products-grid" : "compact-products-grid");
  run.items.forEach(({ item, photo }) => grid.append(photo
    ? createPhotoCard({ kind: "product", item }, photo, state.language)
    : createTextProductCard(item, state.language)));
  section.append(grid);
}
```

```ts
// src/menu/haram/data.ts — المرجع صريح، ولا علامة صورة
item("turkish-coffee-plain", "drinks", 12, "turkish-coffee-plain"),   // كان: item(..., undefined, false)
```

### الحفاظ على الكتالوج

**الطريقة:** التقاط آلي لكل بطاقة في 28 مساراً، على بناء `main` قبل الإصدار وبناء الفرع بعده. المسارات: العام للمقصد والبستان بالعربية والإنجليزية، والحرم بلغاته العشر، وكل نسخ الآيباد. لكل بطاقة يُلتقط بالترتيب: الاسم، والسعر، والصورة، ونوع العرض، ووجود إطار الصورة، والكمية، والإضافة، والقسم.

- **النتيجة:** 940 بطاقة متطابقة تماماً.
- **أخطاء الصفحات:** لا توجد.
- **في الاختبارات:**
  - اختبار المطابقة الدلالية في `menu-localization.test.ts` يثبت أن نوع العرض المشتق يساوي قيمة `displayMode` السابقة لكل منتج، وأن صور الحرم لم تتغير.
  - `product-image-catalog.test.ts` يثبت أن مفتاح كل منتج يساوي `catalogId ?? id` السابق.
- **المعالج:** `--verify` يعيد إنتاج كل الصور الحالية ونسخها وملف البيانات بايتاً ببايت.

### الانتقال بالإسناد (نسخة مؤقتة، لم تُحفظ ولم تُنشر)

**الطريقة:** نسخة مؤقتة من الفرع، فيها إسنادات تجريبية، ثم بناؤها والتقاط المسارات الـ28 ومقارنتها ببناء الفرع.

- **النتيجة:** صفر فروق خارج الصور.

| الحالة | الإسناد المؤقت | المسارات التي تغيّرت | ما لم يتغير |
| --- | --- | --- | --- |
| استبدال صورة منتج مؤكد الاشتراك | `chocolate-ice-cream-cup` ← ملف آخر | 24: البستان العام والآيباد ×2، والحرم العام والآيباد ×20 | المقصد لا يعرضه. صورة البسكوت مستقلة |
| منتج مختصر | `mango-ice-cream-cup` ← ملف | 4: المقصد العام والآيباد، عربي وإنجليزي. صار بطاقة صورة مع إضافة المكسرات | مانجا بسكوت والمكس بقيت نصية |
| مشروب | `water` ← ملف | 8: المقصد والبستان، العام والآيباد | «مياه معبأة» في الحرم (هوية غير مؤكدة) |
| مشروب بمعرّف مكرر | `tea-extra` ← ملف | 3: البستان فقط | «شاهي» الحرم (مفتاح `tea`) |
| صنف حرم كان `hasImage=false` | `turkish-coffee-plain` ← ملف | 20: الحرم العام والآيباد بكل اللغات | القهوة التركية بالحليب |
| إزالة صورة | `gift-box` ← `null` | 28: بطاقة نصية بلا إطار في كل مكان | المنتج وسعره وتوفره |

**فشل التحميل:** متصفح حقيقي، كل طلبات صورة الدمكة ترجع 404، في 28 مساراً بعرضين (390 و1180):

- 56 من 56: لا صورة، ولا إطار، والاسم والسعر باقيان، و`data-image-state="failed"`.
- ارتفاع خلية الآيباد يساوي ارتفاع البطاقة (115–128 بكسل)، ولا أخطاء صفحات.

### الاختبارات

| الفحص | النتيجة |
| --- | --- |
| `pnpm run build`: توليد، و`verify-product-images.ts`، و`tsc`، وVite، و119 اختبار Node، وفحص المسارات | نجح |
| `tests/product-image-readiness.test.ts` (جديد، 10 اختبارات) | نجح |
| `tests/menu-repair-browser.mjs` (محلياً) | نجح: 107 فحوص. فشل تشغيل سابق مرة واحدة في توقيت شريط الأقسام في `/menu/haram/ru/` على الجوال، ولم يتكرر في 20 تكراراً موجّهاً على بناء `main` والفرع |
| `tests/site-consistency-browser.mjs` (محلياً) | نجح: 73 فحصاً |
| `tests/ipad-kiosk-browser.mjs` (محلياً، Chromium) | نجح: 43 فحصاً. WebKit يعمل في CI |
| `tests/saweeg-global-browser.mjs` (محلياً) | البناء التاريخي مع الملفات المعتمدة مطابق بايتاً ببايت (309 ملفات). فشل فحص واحد بسبب طلب خطوط Google المحجوب في بيئة الاختبار المحلية. الحكم لـCI |

**توقعات اختبار عُدّلت عمداً (فقط ما مسّه الإصدار):**

| الملف | التعديل |
| --- | --- |
| `product-image-catalog.test.ts` | إضافة المفاتيح الـ13 الجديدة صراحة، كلها `null` |
| `product-image-catalog.test.ts`، `menu-official-data.test.ts` | المقارنة بالأساس تستبعد `displayMode` و`catalogId`، ثم تُفحص قيمتهما بشكل منفصل: المفتاح يساوي السابق، والعرض المشتق يساوي العلامة السابقة |
| `menu-official-data.test.ts`، `visual-redesign.test.ts` | استبدال أنماط الكود التي تشير إلى الآلية المحذوفة (`item.image` و`imageFile`) بأنماط القرار المركزي |
| `tests/helpers/menu-localization-snapshot.ts` | يُسقط القيم المنقولة من القرار المركزي، فتبقى البصمة الدلالية المعتمدة كما هي |

### تغييرات الحماية المعتمدة

- **`approvedImageReadinessTransition`:** قائمة جديدة في `tests/helpers/approved-haram-update.mjs`، تأتي بعد قائمة الآيباد. فيها `[قبل، بعد]` لكل ملف تغيّر:
  - `package.json`
  - `scripts/process-menu-product-images.mjs`
  - `src/menu/data/haram.ts`
  - `src/menu/haram/haram.css`
  - `src/menu/ipad-main.ts`
  - `src/menu/scripts/product-image.ts`
  - `src/menu/styles/layout.css`
  - `src/menu/types/menu.ts`
- **`approvedMenuDataHashes`:** تغيّرت بصمات `products.ts` و`extras.ts` و`catalog-images.ts` و`haram/data.ts` و`haram/types.ts` و`haram/render.ts` و`menu-page.ts`.
- **`tests/go-redesign-v2.test.ts`:** فرع واحد يقبل القائمة الجديدة بالبصمة المتسلسلة نفسها. بلا استثناءات عامة.
- **`scripts/verify-unified-build.mjs`:** أضيف الاختبار الجديد إلى قائمة الاختبارات.

### الرجوع

```bash
git revert -m 1 <merge-sha>   # في فرع جديد، ثم Pull Request ودمج بعد نجاح الفحوص
```

الرجوع يعيد `displayMode` و`hasImage` والعرض السابق. لا توجد ملفات صور جديدة، فلا شيء آخر يُحذف.

### أسئلة الهوية المفتوحة

تحتاج قرار المالك. حتى ذلك الحين لكل طرف مفتاح منفصل:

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

التفاصيل في `docs/menu-image-map.csv`.

## 13. إصدار الصور المعتمدة والأسماء العربية (ديسمبر 2026)

- **الفرع:** `feat/approved-photos-arabic-names`، فوق إصدار جاهزية الصور (PR #62).
- **طلب الدمج:** يُضاف رابطه عند فتحه.
- **المصدر:** جدول قاعدة بيانات المنتجات، بلقطة 2026-12-11: الحرم 35 صفاً، والمقصد 30، والبستان 32، و42 ملف صورة في Drive.
- **الشرح:** `docs/menu-technical-guide.md` القسم 18.
- **الربط صفاً بصف:** `docs/menu-photo-name-reconciliation-2026-12.csv`.

### النتيجة

| البند | العدد |
| --- | --- |
| صفوف مربوطة بسجل وصورة | 94 من 97 |
| صفوف تنتظر قرار المالك | 3: بسكوت تلبينة المقصد، وقهوة اليوم الحارة والباردة في البستان |
| صور مربعة جديدة | 41، مسندة إلى 50 مفتاحاً |
| مفاتيح كانت نصية وصارت بصورة | 26 |
| مفاتيح استُبدلت صورتها | 24 |
| أسماء عربية تغيّرت | 28 مشتركة و10 للحرم |
| بطاقات بصورة في المسارات الـ28 | من 600 إلى 936 من 940. الأربع الباقية: قهوة اليوم في البستان، نصية بانتظار القرار |
| فروقات أسعار مسجلة دون تعديل | 20، كلها في تبويب الحرم |

### الحفاظ على الكتالوج

**الطريقة:** التقاط 940 بطاقة في 28 مساراً قبل الإصدار وبعده.

- **الفروق الوحيدة:** الأسماء العربية، والصور، ووجود إطار الصورة، وثلاثة أسطر كمية عربية: «ثلاجة» و«ظرف واحد» أُزيلتا من سطر الكمية، و«كوب» أُضيفت.
- **لا فروق في:** الأسعار، والمعرّفات، والترتيب، والأقسام، وإضافات المكسرات، والأسماء غير العربية.
- **أخطاء الصفحات:** لا توجد.

### الاختبارات

| الفحص | النتيجة |
| --- | --- |
| `pnpm images:optimize:menu` ثم `node scripts/process-menu-product-images.mjs --verify` | نجح؛ 129 نسخة متجاوبة تطابق 43 ملفاً مسنداً |
| `pnpm run build`: 123 اختبار Node، والتحقق الموحّد، وفحص المسارات | نجح |
| `tests/approved-photos-names.test.ts` (جديد) | نجح: كل صف مربوط، والصفوف المعلّقة لم يُنشر لها شيء، وأشكال التقديم مستقلة، والصور والنسخ مربعة |
| فحص بصري: جوال 390 وآيباد عمودي 820، بالعربية والإنجليزية والروسية | الإطارات 1:1، بلا تجاوز ولا قص ولا صور مكسورة |
| `tests/ipad-kiosk-browser.mjs` (Chromium محلياً) | نجح: 43 فحصاً |
| `tests/menu-repair-browser.mjs` | نجح: 95 فحصاً. فحص البطاقات النصية صار على البستان، والمقصد والحرم بلا بطاقات نصية |
| `tests/site-consistency-browser.mjs` | نجح: 73 فحصاً |

**إصلاح تحميل الصور في الآيباد على WebKit:**

- **المشكلة:** فحص «صور الشاشة الأولى تُحمَّل فوراً» فشل مرتين في CI على WebKit، في طلب الدمج #62، وعلى مسارين مختلفين. في الحالتين حُمّلت صورة واحدة فوراً، وأُجّلت البقية حتى التي في الصف نفسه.
- **السبب المرجّح:** وسم ورقة الأنماط يأتي بعد سكربتات module، وWebKit قد يشغّل السكربت قبل أن تُطبَّق الأنماط. فتُقاس المواضع والصور بلا إطار، فتظهر كل صورة بارتفاعها الكامل.
- **الإصلاح في `ipad-main.ts`:**
  - `whenStylesheetsApplied()` ينتظر تطبيق أوراق الأنماط المرتبطة.
  - `prioritiseImages()` يقيس كل المواضع أولاً، ثم يضبط الصور.
- **ما لم يتغير:** حد الشاشة الأولى، والصورة ذات الأولوية العالية.
- **التحقق:** WebKit غير متاح محلياً لأن الشبكة تمنع تنزيله، فالتحقق عليه في CI.

**توقعات الاختبار:** لم تُعدّل يدوياً. صارت تمر عبر `tests/helpers/approved-photos-names.ts` و`tests/fixtures/approved-photos-names-2026-12.json`، التي تطبّق على الأساسات التاريخية تغييرات هذا الإصدار فقط، وهي الصور والأسماء العربية. ثم يتحقق الاختبار أن كل ما عداها ثابت.

**بصمات الحماية:**

- `approvedPhotosNamesTransition`: قائمة جديدة مرتبطة بعد إصدار الجاهزية، تُسجَّل فيها بصمتا كل ملف قبل التغيير وبعده.
- `approvedMenuDataHashes`: حُدّثت بصمات `catalog-images.ts` و`haram/locales.ts` و`i18n/catalog.ts`.
- عدد ملفات الإنتاج يزيد بالضبط بعدد الصور المربعة الـ41 المسندة، في `build-global-v1.mjs` و`saweeg-global-v1.test.ts` و`verify-unified-build.mjs`.

**الرجوع:** `git revert -m 1 <merge-sha>`. يعيد الصور والأسماء السابقة، والملفات القديمة ما زالت موجودة.

## 14. إصدار إعادة تصميم المنيو (ديسمبر 2026)

**الطلب:** PR #64، ودُمج في `main` بالالتزام `e6f3fcf`. نجح تشغيل النشر 48823051811، وتجزئة نشر Pages هي `e6f3fcf68adf4a440534dfa808c27a008e75e02c`.

### ما تغيّر

- **بطاقات المنتجات في كل المنيوهات** (المقصد والبستان، والحرم بلغاته العشر، والآيباد):
  - صورة مربعة، والاسم تحتها.
  - السعر في «حزّ» على الصورة.
  - إشارة فتح هادئة.
  - شريط إضافة المكسرات متصل بالبطاقة.
- **نافذة منتج مشتركة:**
  - المحتوى: صورة أكبر، والاسم، والسعر، والحجم، والوصف الكامل بلغة الصفحة، وكتلة إضافة المكسرات (+2 ر.س، اختيارية وبسعر إضافي).
  - التخطيط: ملء الشاشة على الجوال، وورقة في الوسط من عرض 700px.
  - السلوك: Escape وزر الرجوع يغلقانها. التمرير والتركيز يعودان كما كانا، ولا تبقى خطوة في التاريخ.
- **طبقة أوصاف مركزية مفتاحها `catalogId`:**
  - العربية منقولة حرفياً من العمودين F (الوصف) وD (الحجم).
  - الإنجليزية مراجَعة.
  - ثماني لغات أخرى لأصناف الحرم.
- **الآيباد:**
  - ترحيب بلا ترويسة وبشعار كبير، وعبارة «اختر لغتك لعرض المينيو».
  - ترويسة شعارها في الوسط.
  - بطاقة «مين سويق؟»، ونافذة قصة بعشر لغات فيها رمز QR لـ`https://saweegsa.com/`، وليست رابطاً.
  - إعادة الضبط بعد 180 ثانية تغلق أي نافذة أولاً.
- **قهوة اليوم في البستان:** صارت «حارة» و«باردة» بسعر 10 ر.س لكل منهما. السجل القديم متقاعد، وقهوة المقصد بقيت غير مفعّلة.

### ما لم يتغير

- الأسعار، والأسماء، والتوفر، والمسارات، وصفحة 404، والبيانات الوصفية، والفهرسة، والصفحة الرئيسية، ومتجر سلة.
- **مقارنة القبل والبعد:** 944 بطاقة في 28 مساراً، ولم يتغير فيها إلا 4 مسارات للبستان، كلها بسبب تقسيم القهوة.

### اختلافات متعمدة عن النموذج

- **السعر:** يُعرض بمنسّق الموقع الحالي (`14 ر.س` / `SAR 14`)، لا برمز الريال SVG الذي في النموذج.
- **الصور:** هي ملفات الإنتاج المربعة بحجم 1024 ونسخها المتجاوبة، لا نسخ النموذج بحجم 512.
- **View Transitions:** لم تُستخدم.
- **الإغلاق بالتاريخ:** يعتمد على خطوة تاريخ بالرابط نفسه، بدل المسارات `#` التي في النموذج.
- **سطر الكمية الحالي على البطاقة** (مثل «8 قطع»): بقي كما هو. والنموذج نفسه يعرضه.

### الاختبارات

| المجموعة | النتيجة |
|---|---|
| `pnpm run build` (132 اختبار وحدة، منها `product-experience.test.ts`) | ناجح |
| `product-experience-browser.mjs` بمتصفح Chromium | 42/42 |
| `product-experience-browser.mjs` بمحرك WebKit (في CI، ليس جهاز آيباد) | 42/42 |
| `ipad-kiosk-browser.mjs` بمتصفح Chromium وبمحرك WebKit | 43/43 لكل منهما |
| `menu-repair-browser.mjs` | 96/96 |
| `site-consistency-browser.mjs` | 73/73 |
| مقارنة البايتات التاريخية لـ`saweeg-global-browser.mjs` | 401 ملفاً متطابقاً |

**القياسات المغطاة في الاختبارات:** 390، و768×1024، و820×1180، و1024×1366.

### التحقق الحي

عبر Claude in Chrome على `go.saweegsa.com`:
- تطابقت 10 صفحات مع البناء المختبَر بايتاً ببايت، ومعها ملفات الأصول ذات التجزئة.
- في البستان: «قهوة اليوم - حارة» و«قهوة اليوم - باردة» بسعر 10 ر.س.
- نافذة التلبينة الحارة تفتح بالوصف المعتمد، وتُغلق دون أن تترك خطوة في التاريخ.
- في آيباد الحرم: القصة تُفتح، وفيها رمز QR والنطاق، ولا روابط فيها. وإشعار الضريبة يظهر مرة واحدة.

### ما بقي مفتوحاً

- **الترجمات:** ترجمات اللغات الثماني (الأوصاف والقصة) آلية بمساعدة النموذج، وتحتاج مراجعة مختص. المصطلحات في `docs/menu-redesign-content-2026-12.md`.
- **جهاز فعلي:** لم يُختبر الإصدار على آيباد فعلي.
- **أوصاف مكررة:** السجلات المتشابهة (مثل القهوة السعودية بين الفروع) لها أوصاف مكررة عمداً، حتى يقرر المالك توحيدها.

## 15. تحديثات توفر الفروع (13 ديسمبر 2026)

- **الطلب والنشر:** دُمج PR #66 بالالتزام `8715900`. نجح تشغيل النشر 49091671657، وتجزئة نشر Pages هي `8715900cd95953a4e3804c7f303bbf6add928353`.
- **ما تغيّر:**
  - **البستان:** قهوة اليوم حارة وباردة، 10 ر.س لكل منهما. كانت منشورة من PR #64، فتحققت منها فقط ولم أضف شيئاً.
  - **البستان:** آيس كريم الشوكولاتة والمكس بالشوكولاتة (كوب) مخفيان. أُضيف كوب المانجا وكوب المكس بالمانجا من سجلات المقصد نفسها، بسعر 14 ر.س، ومع كل منهما إضافة المكسرات +2 ر.س.
  - **الحرم:** «كريب مديني - جبن» و«كريب مديني - سقنتشر» مخفيان على الويب والآيباد في اللغات العشر. قسم الحلويات بقي فيه 6 أصناف.
- **ما لم يتغير:** لم يُحذف أي سجل أو صورة أو وصف أو ترجمة. الشوكولاتة ما زالت في الحرم، والكريب ما زال في البستان، والمقصد كما هو.
- **الاختبارات:**
  - `pnpm build`: 136 اختبار وحدة، كلها ناجحة.
  - `product-experience-browser.mjs` بمتصفح Chromium وبمحرك WebKit: 68 من 68 لكل منهما.
  - `menu-repair-browser`: 96 من 96.
  - `site-consistency`: 73 من 73.
  - `ipad-kiosk` بمتصفح Chromium وبمحرك WebKit: 43 من 43 لكل منهما.
  - مقارنة بايتات Global: نجحت.
- **التحقق الحي:** فحصت 26 مساراً على go.saweegsa.com:
  - البستان على الويب والآيباد: 32 بطاقة. فيها التلبينة والمانجا والمكس بالمانجا بسعر 14 ر.س مع إضافة المكسرات +2، والقهوة الحارة والباردة بسعر 10 ر.س. لا شوكولاتة ولا بسكويت.
  - الحرم في 20 مساراً: 33 بطاقة في كل منها، ولا كريب.
  - المقصد: 29 بطاقة، كما كان.
  - نوافذ المانجا والقهوة تعرض الصورة والوصف الصحيحين.
- **الاسترجاع:** موضح في `docs/menu-technical-guide.md` القسم 20.
