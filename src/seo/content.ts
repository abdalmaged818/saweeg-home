import type { Locale } from "../types/site.ts";
import type { CatalogSection, TalbinahSection } from "./product-images.ts";

/**
 * Copy of the Talbinah pages, the product catalogue and the first article (SEO phase 01).
 * Arabic blocks marked "approved" are the owner's text, verbatim. Product facts (weights, cups, preparation,
 * ingredients) match the store product pages and src/menu/content/product-copy.ts, checked 2026-12-30.
 * No medical, therapeutic or nutritional claims belong in this file.
 */
export interface Question { q: string; a: string }
interface SectionText { title: string; text: string }

export interface TalbinahCopy {
  h1: string; eyebrow: string; intro: string; heroCaption: string; heroMenu: string; heroGallery: string;
  whatTitle: string; what: string[]; hadithLabel: string; hadithLink: string; guideLead: string; guideLink: string;
  saweegTitle: string; saweeg: string; aboutLink: string; toppingAlt: string; toppingCaption: string;
  productsTitle: string; productsText: string; galleryLink: string; iceCreamLead: string; iceCreamLink: string;
  homeTitle: string; home: string[]; stepsTitle: string; steps: string[]; stepsNote: string; storeLink: string;
  visitTitle: string; visit: string; branchesLink: string; storefrontAlt: string; storefrontCaption: string;
  allergenTitle: string; allergen: string;
  faqTitle: string; faq: Question[];
  articleLead: string; articleLink: string;
}

export const talbinahCopy: Record<Locale, TalbinahCopy> = {
  ar: {
    h1: "التلبينة النبوية من سويق", // approved
    eyebrow: "من المدينة المنورة",
    intro: "من قلب المدينة المنورة، نقدّم في سويق التلبينة النبوية بتجربة تجمع بين أصالة الموروث وبساطة التقديم العصري. من كوب التلبينة الدافئ إلى آيس كريم التلبينة، لكل تجربة طابعها الخاص.", // approved
    heroCaption: "كوب التلبينة الساخنة كما نقدّمه في فروعنا.",
    heroMenu: "استعرض المنيو", heroGallery: "شاهد الصور",
    whatTitle: "ما هي التلبينة النبوية؟",
    what: [ // approved
      "التلبينة غذاء تقليدي يُحضّر من الشعير المطحون، ويُطهى مع الماء أو الحليب حتى يصل إلى قوام ناعم. وسُمّيت بهذا الاسم لمشابهتها اللبن في لونها وقوامها.",
      "ارتبطت التلبينة بالموروث النبوي، وورد ذكرها في السنة النبوية في حديث أم المؤمنين عائشة رضي الله عنها."
    ],
    hadithLabel: "المرجع:", hadithLink: "صحيح البخاري، كتاب الأطعمة، باب التلبينة، حديث رقم 5417",
    guideLead: "تبي تفاصيل أكثر عن أصلها وتسميتها؟", guideLink: "اقرأ مقال «ما هي التلبينة النبوية؟» في متجرنا",
    saweegTitle: "التلبينة في سويق",
    saweeg: "في سويق، بدأت حكايتنا من اهتمامنا بالموروث الغذائي، ورغبتنا في تقديمه بطريقة تناسب تفاصيل حياتنا اليوم. لذلك نقدّم التلبينة بأكثر من طريقة، مع الحفاظ على ارتباطها بمكوّنها الأساسي، الشعير.", // approved
    aboutLink: "تعرّف على قصة سويق",
    toppingAlt: "إضافة مجروش المكسرات على كوب التلبينة النبوية الساخنة من سويق",
    toppingCaption: "اللمسة الأخيرة على كوب التلبينة الساخنة.",
    productsTitle: "اكتشف منتجات التلبينة النبوية",
    productsText: "هذي أصناف التلبينة الموجودة في منيو فروعنا الآن. تحت كل صنف الفروع اللي تقدّمه.",
    galleryLink: "كل صور التلبينة النبوية",
    iceCreamLead: "وللآيس كريم حكاية لحاله:", iceCreamLink: "كيف حوّلنا التلبينة إلى آيس كريم",
    homeTitle: "التلبينة في بيتك",
    home: [ // approved
      "إذا ودّك تستمتع بالتلبينة في البيت، تقدر تختار الجابرة بعبوة 250 جرامًا، أو أظرف التلبينة بكميات فردية مناسبة لكل كوب.",
      "تتكوّن الجابرة من الشعير العضوي المطحون مع الهيل والقرفة، ويمكن تحضيرها بالحليب أو الماء وإضافة العسل حسب الرغبة."
    ],
    stepsTitle: "طريقة تحضير كوب واحد",
    steps: [
      "أضف 20 جرامًا من الجابرة، أو ظرفًا واحدًا، إلى 250 مل من الحليب أو الماء البارد.",
      "حرّك المزيج حتى يذوب تمامًا.",
      "ضعه على نار هادئة 5 دقائق مع التحريك المستمر.",
      "أضف العسل حسب رغبتك."
    ],
    stepsNote: "تحريك البودرة في السائل وهو بارد يساعدك على قوام بدون تكتلات.",
    storeLink: "تسوّق التلبينة من المتجر",
    visitTitle: "جرّب التلبينة في المدينة المنورة",
    visit: "ننتظركم في فروع سويق بالمدينة المنورة، لتجربة التلبينة النبوية ومنتجاتها بطريقتنا.", // approved
    branchesLink: "كل تفاصيل الفروع",
    storefrontAlt: "واجهة سويق في فرع الحرم بالمدينة المنورة",
    storefrontCaption: "فرع سويق في الحرم، عند باب السلام ٣١٤.",
    allergenTitle: "تنبيه الحساسية",
    allergen: "التلبينة أساسها الشعير، والشعير يحتوي على الجلوتين. وتدخل في أصنافنا مكوّنات مثل الحليب والمكسرات، ومنها الكاجو والبيكان، ويدخل البسكويت في بعض الحلويات. إذا عندك حساسية، اسأل فريق الفرع قبل الطلب، واقرأ مكوّنات العبوة قبل التحضير.",
    faqTitle: "أسئلة شائعة عن التلبينة النبوية",
    faq: [
      { q: "مم تتكوّن التلبينة النبوية؟", a: "أساسها الشعير المطحون مع الحليب أو الماء. نحضّرها في فروعنا بالشعير والحليب والعسل، وننكّه الساخنة بالهيل والقرفة. أما الجابرة وأظرفها فمكوّناتها الشعير العضوي المطحون والهيل والقرفة." },
      { q: "ما الفرق بين التلبينة والسويق؟", a: "التلبينة شعير مطحون يُطهى مع الحليب أو الماء حتى ينعم قوامه. والسويق حبوب تُحمّص ثم تُطحن. في سويق نستخدم الدخن المحمّص لتحضير الخواضة، وهي صلصة السويق المدينية اللي نقدّمها مع التمر." },
      { q: "هل يمكن تحضير التلبينة بالماء؟", a: "نعم. تقدر تحضّر الجابرة بالماء أو بالحليب، بنفس المقدار: 20 جرامًا لكل 250 مل. الحليب يعطيها قوامًا كريميًا أكثر." },
      { q: "هل تُقدّم التلبينة باردة؟", a: "نعم. نقدّم التلبينة الباردة بنكهة الفانيليا في فروعنا الثلاثة، وعندنا أيضًا آيس كريم التلبينة وماتشا التلبينة." },
      { q: "أين أجد التلبينة النبوية في المدينة المنورة؟", a: "في فروع سويق الثلاثة: فرع الحرم عند باب السلام ٣١٤، وفرع المقصد داخل مقصد قباء بجوار مسجد قباء، وفرع بستان المستظل. أوقات العمل والمواقع في بطاقات الفروع أعلاه." },
      { q: "كيف أطلب التلبينة من سويق؟", a: "زورنا في أقرب فرع، أو اطلب من تطبيقات التوصيل الموجودة في أسفل الصفحة. ومنتجات التحضير المنزلي مثل الجابرة والأظرف تلقاها في الفروع والمتجر الإلكتروني، والكمية المتوفرة تظهر في صفحة كل منتج." },
      { q: "كم كوبًا تكفي عبوة الجابرة؟", a: "عبوة 250 جرامًا تكفي لنحو 12 كوبًا، بمقدار 20 جرامًا لكل كوب. والظرف الواحد وزنه 20 جرامًا ويكفي لكوب واحد." },
      { q: "هل تحتوي التلبينة على الجلوتين؟", a: "نعم. الشعير من الحبوب المحتوية على الجلوتين، لذلك لا تناسب التلبينة من يتجنّب الجلوتين." }
    ],
    articleLead: "من المدونة:", articleLink: "من التلبينة الساخنة إلى الآيس كريم: كيف نقدّم التلبينة النبوية في سويق؟"
  },
  en: {
    h1: "Prophetic Talbinah by Saweeg",
    eyebrow: "From Madinah",
    intro: "In the heart of Madinah, we serve Prophetic Talbinah (also spelled Talbina) in a way that keeps its heritage and suits the way people eat today. It might be a warm cup or a swirl of Talbinah ice cream, and each has a character of its own.",
    heroCaption: "Hot Talbinah, as we serve it in our branches.",
    heroMenu: "View the menu", heroGallery: "See the photos",
    whatTitle: "What is Prophetic Talbinah?",
    what: [
      "Talbinah is a traditional food made from ground barley, cooked with water or milk until smooth. Its name comes from laban, the Arabic word for milk, which it resembles in colour and texture.",
      "It is part of the Prophetic tradition and is mentioned in the Sunnah, in a hadith narrated by Aisha, Mother of the Believers, may Allah be pleased with her."
    ],
    hadithLabel: "Reference:", hadithLink: "Sahih al-Bukhari 5417, Book of Foods, chapter on Talbinah",
    guideLead: "Want to know more about its origins and name?", guideLink: "Read “What Is Prophetic Talbina?” on our store",
    saweegTitle: "Talbinah at Saweeg",
    saweeg: "Saweeg began with a love of our food heritage and a wish to serve it in a way that fits life today. That is why we offer Talbinah in several forms, always built on its main ingredient: barley.",
    aboutLink: "Read the Saweeg story",
    toppingAlt: "Crushed nuts being spooned over a cup of Saweeg hot Prophetic Talbinah",
    toppingCaption: "The finishing touch on a cup of hot Talbinah.",
    productsTitle: "Explore our Talbinah",
    productsText: "These Talbinah items are on our branch menus now. Each one lists the branches that serve it.",
    galleryLink: "All Talbinah photos",
    iceCreamLead: "The ice cream has a story of its own:", iceCreamLink: "How we turned Talbinah into ice cream (in Arabic)",
    homeTitle: "Talbinah at home",
    home: [
      "To enjoy Talbinah at home, choose the 250 g pack of Al-Jabirah, our Talbinah powder, or single sachets measured for one cup each.",
      "Al-Jabirah is made of ground organic barley with cardamom and cinnamon. Prepare it with milk or water, and add honey if you like."
    ],
    stepsTitle: "How to make one cup",
    steps: [
      "Add 20 g of Al-Jabirah, or one sachet, to 250 ml of cold milk or water.",
      "Stir until fully mixed.",
      "Cook over low heat for 5 minutes, stirring all the time.",
      "Add honey to taste."
    ],
    stepsNote: "Mixing the powder in while the liquid is still cold helps you avoid lumps.",
    storeLink: "Shop Talbinah online",
    visitTitle: "Try Talbinah in Madinah",
    visit: "Visit any of our Madinah branches to try Prophetic Talbinah, and everything we make with it, the Saweeg way.",
    branchesLink: "Full branch details",
    storefrontAlt: "The Saweeg storefront at the Al Haram branch in Madinah",
    storefrontCaption: "Our Al Haram branch, at Bab Al-Salam 314.",
    allergenTitle: "Allergen notice",
    allergen: "Talbinah is made from barley, which contains gluten. Our items also use ingredients such as milk and nuts, including cashews and pecans, and some desserts contain biscuit. If you have an allergy, ask the branch team before you order, and read the pack ingredients before you prepare it.",
    faqTitle: "Talbinah questions, answered",
    faq: [
      { q: "What is Prophetic Talbinah made of?", a: "Ground barley with milk or water. In our branches we make it with barley, milk and honey, and flavour the hot version with cardamom and cinnamon. Al-Jabirah powder and its sachets contain ground organic barley, cardamom and cinnamon." },
      { q: "What is the difference between Talbinah and sawiq?", a: "Talbinah is ground barley cooked with milk or water until smooth. Sawiq is grain that is roasted first and then ground. At Saweeg we use roasted millet to make khawadah, the Madinah sawiq sauce we serve with dates." },
      { q: "Can I make Talbinah with water?", a: "Yes. Al-Jabirah works with water or milk in the same measure: 20 g to 250 ml. Milk gives a creamier cup." },
      { q: "Do you serve Talbinah cold?", a: "Yes. Cold vanilla Talbinah is on the menu at all three branches, along with Talbinah ice cream and Talbinah matcha." },
      { q: "Where can I find Talbinah in Madinah?", a: "At our three branches: Al Haram, at Bab Al-Salam 314; Al-Maqsed, inside Maqsed Quba beside Quba Mosque; and Bustan Al-Mustazal. Opening hours and maps are in the branch cards above." },
      { q: "How do I order from Saweeg?", a: "Visit your nearest branch, or order through the delivery apps linked at the bottom of this page. Al-Jabirah and the sachets are sold in our branches and online store, and each product page shows current stock." },
      { q: "How many cups does a pack of Al-Jabirah make?", a: "The 250 g pack makes about 12 cups, at 20 g per cup. A single sachet weighs 20 g and makes one cup." },
      { q: "Does Talbinah contain gluten?", a: "Yes. Barley contains gluten, so Talbinah is not suitable for anyone avoiding it." }
    ],
    articleLead: "From the blog:", articleLink: "From Hot Talbinah to Ice Cream: How We Serve Prophetic Talbinah at Saweeg"
  }
};

export interface GalleryCopy {
  h1: string; eyebrow: string; intro: string; jump: string;
  sections: Record<TalbinahSection, SectionText>; experience: SectionText;
  moreTitle: string; more: string; catalogLink: string; landingLink: string;
}
export const galleryCopy: Record<Locale, GalleryCopy> = {
  ar: {
    h1: "صور التلبينة النبوية من سويق", eyebrow: "معرض الصور",
    intro: "صور أصناف التلبينة كما نقدّمها في فروعنا بالمدينة المنورة، من الكوب الساخن إلى بوكسات الإهداء. مع كل صورة اسم الصنف والفروع اللي تقدّمه.",
    jump: "أقسام المعرض",
    sections: {
      "hot": { title: "التلبينة الساخنة", text: "بالشعير والحليب والعسل، ومنكّهة بالهيل والقرفة." },
      "cold": { title: "التلبينة الباردة", text: "بنكهة الفانيليا وقوام كريمي، في عبوة سهلة الحمل." },
      "ice-cream": { title: "آيس كريم التلبينة", text: "التلبينة بقوام الآيس كريم، سادة أو مع الشوكولاتة والمانجا." },
      "desserts": { title: "حلويات التلبينة", text: "لمن يحب التلبينة كحلى بعد الوجبة أو مع القهوة." },
      "drinks": { title: "مشروبات التلبينة", text: "التلبينة مع الماتشا، ومع الشوكولاتة الساخنة في الشتاء." },
      "home": { title: "التلبينة في البيت", text: "بودرة جاهزة للتحضير بالحليب أو الماء، بعبوة 250 جرامًا أو ظرف لكوب واحد." },
      "gifts": { title: "بوكسات الإهداء", text: "هدية من المدينة المنورة، مرتّبة وجاهزة للتقديم." }
    },
    experience: { title: "تجربة سويق في المدينة المنورة", text: "لقطات من فروعنا ومشاركاتنا في المدينة، والتلبينة حاضرة فيها." },
    moreTitle: "أكثر من التلبينة", more: "عندنا أيضًا تمر السويق والدمكة والمعمول والقهوة السعودية وبوكسات الضيافة.",
    catalogLink: "تصفّح باقي منتجات سويق", landingLink: "تعرّف على التلبينة النبوية من سويق"
  },
  en: {
    h1: "Prophetic Talbinah photos by Saweeg", eyebrow: "Photo gallery",
    intro: "Photos of the Talbinah we serve in our Madinah branches, from the hot cup to the gift boxes. Each photo names the item and the branches that serve it.",
    jump: "Gallery sections",
    sections: {
      "hot": { title: "Hot Talbinah", text: "Barley, milk and honey, flavoured with cardamom and cinnamon." },
      "cold": { title: "Cold Talbinah", text: "Vanilla-flavoured and creamy, in a bottle that is easy to carry." },
      "ice-cream": { title: "Talbinah ice cream", text: "Talbinah as soft ice cream, on its own or with chocolate or mango." },
      "desserts": { title: "Talbinah desserts", text: "Talbinah as a sweet, after a meal or with coffee." },
      "drinks": { title: "Talbinah drinks", text: "Talbinah with matcha, and with hot chocolate in winter." },
      "home": { title: "Talbinah at home", text: "Powder to prepare with milk or water, in a 250 g pack or a sachet for one cup." },
      "gifts": { title: "Gift boxes", text: "A gift from Madinah, arranged and ready to give." }
    },
    experience: { title: "Saweeg in Madinah", text: "Moments from our branches and events in the city, with Talbinah in the picture." },
    moreTitle: "Beyond Talbinah", more: "We also make sawiq dates, damkah, maamoul, Saudi coffee and hospitality boxes.",
    catalogLink: "Browse the rest of our products", landingLink: "Learn about Prophetic Talbinah at Saweeg"
  }
};

/** Approved event and branch photographs already published on the site (no guests or officials). */
export interface ExperiencePhoto { base: string; responsive: boolean; width: number; height: number; page: "branches" | "umrah-forum-2026" | "cultures-festival-2026"; text: Record<Locale, { alt: string; caption: string; link: string }> }
export const experiencePhotos: ExperiencePhoto[] = [
  { base: "assets/images/saweeg-haram-storefront-2026-10.webp", responsive: false, width: 1142, height: 1377, page: "branches", text: {
    ar: { alt: "واجهة سويق في فرع الحرم بالمدينة المنورة", caption: "فرع الحرم، عند باب السلام ٣١٤.", link: "فروع سويق" },
    en: { alt: "The Saweeg storefront at the Al Haram branch in Madinah", caption: "Our Al Haram branch, at Bab Al-Salam 314.", link: "Saweeg branches" } } },
  { base: "assets/participations/umrah-forum-2026/umrah-forum-2026-gallery-03", responsive: true, width: 1440, height: 1800, page: "umrah-forum-2026", text: {
    ar: { alt: "إضافة مجروش المكسرات على كوب التلبينة النبوية من سويق في منتدى العمرة والزيارة", caption: "تجهيز كوب التلبينة في منتدى العمرة والزيارة 2026.", link: "سويق في منتدى العمرة والزيارة" },
    en: { alt: "Crushed nuts being added to a cup of Saweeg Talbinah at the Umrah and Visit Forum", caption: "Finishing a cup of Talbinah at the 2026 Umrah and Visit Forum.", link: "Saweeg at the Umrah and Visit Forum" } } },
  { base: "assets/participations/cultures-festival-2026/cultures-festival-2026-gallery-02", responsive: true, width: 1440, height: 1800, page: "cultures-festival-2026", text: {
    ar: { alt: "كوب آيس كريم التلبينة من سويق في مهرجان الثقافات والشعوب بالمدينة المنورة", caption: "آيس كريم التلبينة في مهرجان الثقافات والشعوب 2026.", link: "سويق في مهرجان الثقافات والشعوب" },
    en: { alt: "A cup of Saweeg Talbinah ice cream at the Festival of Cultures and Peoples in Madinah", caption: "Talbinah ice cream at the 2026 Festival of Cultures and Peoples.", link: "Saweeg at the Festival of Cultures and Peoples" } } },
  { base: "assets/participations/cultures-festival-2026/cultures-festival-2026-gallery-03", responsive: true, width: 1440, height: 1800, page: "cultures-festival-2026", text: {
    ar: { alt: "عبوة التلبينة الباردة من سويق على طاولة في الهواء الطلق", caption: "التلبينة الباردة في أجواء المهرجان.", link: "سويق في مهرجان الثقافات والشعوب" },
    en: { alt: "A bottle of Saweeg cold Talbinah on an outdoor table", caption: "Cold Talbinah at the festival grounds.", link: "Saweeg at the Festival of Cultures and Peoples" } } }
];

export interface CatalogCopy {
  h1: string; eyebrow: string; intro: string; jump: string; sections: Record<CatalogSection, SectionText>;
  talbinahTitle: string; talbinah: string; talbinahLink: string; menuTitle: string; menu: string; menuLink: string;
}
export const catalogCopy: Record<Locale, CatalogCopy> = {
  ar: {
    h1: "منتجات سويق من المدينة المنورة", eyebrow: "الحلى والقهوة والضيافة",
    intro: "أصنافنا من غير التلبينة: حلويات مدينية بالتمر والسويق، وقهوة وشاهي، وبوكسات للضيافة والإهداء. الأسعار في منيو كل فرع.",
    jump: "أقسام المنتجات",
    sections: {
      "sweets": { title: "الحلويات", text: "حلى مديني بالتمر والسويق، ومخبوزات بالدخن والبيكان، وآيس كريم المانجا." },
      "hospitality": { title: "جلسات الضيافة", text: "دلة القهوة وثلاجة الشاهي، لجلسة تجمع الأهل والرفقة." },
      "coffee-tea": { title: "القهوة والشاهي", text: "أكواب ساخنة وباردة، ترافق الحلى أو تكفي لحالها." },
      "gift-boxes": { title: "بوكسات الضيافة", text: "تمر محشي ومعمول وتارت، مرتّبة في بوكسات." },
      "pantry": { title: "لمطبخك", text: "بودرة السويق والمكسرات المكرملة، لتحضير الأصناف في البيت." }
    },
    talbinahTitle: "تدوّر على التلبينة؟", talbinah: "أصناف التلبينة النبوية لها صفحتها ومعرض صورها.", talbinahLink: "التلبينة النبوية من سويق",
    menuTitle: "الأسعار والمتوفر اليوم", menu: "اختر فرعك وشوف المنيو كامل بالأسعار.", menuLink: "منيو سويق"
  },
  en: {
    h1: "Saweeg products from Madinah", eyebrow: "Sweets, coffee and hospitality",
    intro: "Everything we make beyond Talbinah: Madinah sweets with dates and sawiq, coffee and tea, and boxes for hosting and gifting. Prices are on each branch menu.",
    jump: "Product sections",
    sections: {
      "sweets": { title: "Sweets", text: "Madinah sweets with dates and sawiq, millet and pecan bakes, and mango ice cream." },
      "hospitality": { title: "For gatherings", text: "A dallah of coffee or a thermos of tea for family and friends." },
      "coffee-tea": { title: "Coffee and tea", text: "Hot and iced cups, with something sweet or on their own." },
      "gift-boxes": { title: "Hospitality boxes", text: "Stuffed dates, maamoul and tarts, arranged in boxes." },
      "pantry": { title: "For your kitchen", text: "Sawiq powder and caramelised nuts to use at home." }
    },
    talbinahTitle: "Looking for Talbinah?", talbinah: "Our Prophetic Talbinah has its own page and photo gallery.", talbinahLink: "Prophetic Talbinah by Saweeg",
    menuTitle: "Prices and today’s menu", menu: "Choose your branch to see its full menu with prices.", menuLink: "Saweeg menu"
  }
};

/** Shared small labels. */
export const seoUi = {
  ar: { home: "الرئيسية", servedAt: "متوفر في:", serving: "التقديم:", winter: "صنف شتوي", inStore: "شوفه في المتجر", inMenu: "شوفه في المنيو", newTab: "يفتح في نافذة جديدة", breadcrumb: "مسار الصفحة", talbinah: "التلبينة النبوية", gallery: "معرض الصور", products: "منتجات سويق", branch: { haram: "الحرم", maqsed: "المقصد", bustan: "بستان المستظل" } },
  en: { home: "Home", servedAt: "Served at:", serving: "Serving:", winter: "Winter item", inStore: "See it in the store", inMenu: "See it on the menu", newTab: "opens in a new tab", breadcrumb: "Breadcrumb", talbinah: "Prophetic Talbinah", gallery: "Photo gallery", products: "Saweeg products", branch: { haram: "Al Haram", maqsed: "Al-Maqsed", bustan: "Bustan Al-Mustazal" } }
} as const;
