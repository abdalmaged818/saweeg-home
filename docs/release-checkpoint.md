# نقطة استئناف الإصدار الحالي

ملف قصير يسمح لأي جلسة لاحقة بالمتابعة دون تكرار ما اكتمل. يُحدَّث في آخر التزام قبل الدمج. بعد الدمج، الحالة النهائية في التقرير العربي وفي `docs/menu-repair-report.md` القسم 11.

- **الإصدار:** إعادة تصميم الآيباد وتسليم الصور. الفرع `feat/ipad-redesign-image-delivery`، وأساسه `main` عند `e45978e`.
- **طريقة الرفع:** واجهة GitHub في المتصفح. الدفع عبر git غير متاح لجلسة Claude.

## مكتمل

- [x] قياس الأساس: الصور وبايتات النقل، وصور قبل في `docs/ipad-redesign-evidence/`.
- [x] الترويسة، وشاشات الترحيب، والبطاقات، وزر «Change language»، وأولوية الصور (`src/menu/ipad-main.ts` و`ipad.css` و`ipad-copy.ts`).
- [x] النسخ المتجاوبة: `scripts/process-menu-product-images.mjs` و`src/menu/data/product-image-variants.ts` و`src/menu/scripts/product-image.ts`، ودمجها في العارضات الثلاثة.
- [x] إصلاح `pickActiveSection` للقسم قبل الأخير، مع اختبار.
- [x] الاختبارات الجديدة: `tests/ipad-kiosk-browser.mjs` (Chromium وWebKit في CI) و`tests/product-image-delivery.test.ts`.
- [x] تحديث البصمات بنطاق ضيق: `approvedIpadRedesignTransition`.
- [x] الوثائق: الدليل الأقسام 11–16، و`docs/AI_HANDOFF.md`، والتقرير القسم 11.
- [x] محلياً: البناء 109/109، والكشك 43 مجموعة، وإصلاح المنيو 107، وتوحيد الموقع 73، والمقارنة التاريخية 309 ملفات مطابقة.

## المتبقي

- [x] الرفع وفتح [#61](https://github.com/abdalmaged818/saweeg-home/pull/61). كل الفحوص ناجحة على `78e0ffd`، ومنها الكشك في Chromium وWebKit (43 مجموعة لكل منهما).
- [x] إصلاح هامش الشاشة الأولى (`firstScreenMargin`) بعد ملاحظة WebKit على `9feb8fe`.
- [ ] انتظار الفحوص على آخر التزام، ثم الدمج، ثم متابعة تشغيل `Build and deploy Saweeg gateway`، ثم الفحص الحي، ثم تأكيد الالتزام المنشور.
- [ ] تسليم التقرير العربي النهائي.
