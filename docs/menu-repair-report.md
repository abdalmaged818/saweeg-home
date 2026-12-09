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
