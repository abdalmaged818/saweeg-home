import type { Locale } from "../types/site.ts";
import { bustanPeriods } from "./bustan-hours.ts";

// Approved interface copy from the Go Saweeg v2 handoff; menu data stays independent.
export const goCopy = {
  ar: {
    welcome: "يا هلا فيك", welcomeSub: "كل ما يخص سويق، في مكان واحد.",
    menu: "المنيو", branches: "الفروع", branchesTitle: "فروع سويق",
    // Homepage destinations by stable id (order is set in src/pages/home.ts, never by array index).
    destinations: {
      about: { title: "تعرّف على سويق", text: "حكايتنا من المدينة المنورة، ومنتجات تجمع الأصالة بروح عصرية.", cta: "تعرّف علينا" },
      menu: { title: "المنيو", text: "اختر فرعك واستعرض الأصناف والأسعار.", cta: "استعرض المنيو" },
      branches: { title: "فروعنا", text: "تعرّف على فروع سويق وأوقات العمل ومواقعها.", cta: "اكتشف الفروع" },
      store: { title: "المتجر الإلكتروني", text: "منتجات سويق وهداياها إلى باب بيتك.", cta: "تسوّق الآن" }
    },
    /** Label of the store link in the header, mobile navigation and footer. */
    storeLabel: "المتجر الإلكتروني",
    socialHeading: "تابعنا وتواصل معنا",
    social: {
      instagram: { title: "إنستقرام", text: "تابع جديد سويق ومنتجاتنا ولحظاتنا.", cta: "تابعنا على إنستقرام" },
      snapchat: { title: "سناب شات", text: "خلك قريب من يوميات سويق وجديدنا.", cta: "تابعنا على سناب" },
      tiktok: { title: "تيك توك", text: "اكتشف سويق بطريقتنا، وشاهد أحدث مقاطعنا.", cta: "شاهد حسابنا" },
      x: { title: "X", text: "تابع أخبار سويق وآخر مستجداتنا.", cta: "تابعنا على X" },
      whatsapp: { title: "واتساب", text: "نسعد بتواصلكم ونجيب عن استفساراتكم.", cta: "تواصل معنا" }
    },
    menuSelector: {
      title: "اختر فرعك", text: "استعرض الأصناف والأسعار المتاحة في الفرع الذي ترغب بزيارته.",
      label: "فروع سويق", changeBranch: "تغيير الفرع", invalid: "الفرع المطلوب غير متاح. اختر أحد فروعنا.",
      branches: {
        maqsed: { title: "فرع المقصد", text: "استعرض أصناف وأسعار فرع المقصد.", cta: "استعرض المنيو" },
        bustan: { title: "فرع بستان المستظل", text: "استعرض أصناف وأسعار فرع بستان المستظل.", cta: "استعرض المنيو" },
        haram: { title: "فرع الحرم", text: "اختر لغتك واستعرض منيو فرع الحرم.", cta: "اختر اللغة" }
      }
    },
    footerMain: "تجربة تتوارثها الأجيال", footerSub: "أول علامة سعودية متخصصة بالتلبينة",
    hours: "أوقات العمل", hourUnit: "ساعة", aroundClock: "نستقبلكم على مدار الساعة",
    branchNames: { maqsed: "فرع المقصد", bustan: "فرع بستان المستظل", haram: "فرع الحرم" },
    branchLines: { maqsed: "من هنا بدأت حكاية سويق", bustan: "مذاق سويق وسط هدوء البستان", haram: "جرعة سلام من جوار خير الأنام" },
    branchLocations: { maqsed: "داخل مقصد قباء، بجوار مسجد قباء", bustan: "داخل بستان المستظل، المدينة المنورة", haram: "باب السلام ٣١٤" },
    schedules: { maqsed: [["السبت – الأربعاء", "٤:٣٠ عصرًا – ١٢ منتصف الليل"], ["الخميس والجمعة", "٤:٣٠ عصرًا – ٢ صباحًا"]], bustan: bustanPeriods.ar },
    contactTitle: "خلك قريب من سويق", contactIntro: "تابع أخبارنا، تواصل معنا، واكتشف كل جديد من قلب المدينة المنورة.",
    channels: "قنوات التواصل", delivery: "اطلب سويق الآن", downloads: "تحميل الملفات التعريفية",
    store: "تسوّق من سويق", storeText: "اطلب التلبينة والسويق والبوكسات والهدايا من متجرنا الإلكتروني.", storeCta: "زيارة المتجر",
    links: "روابط سويق", order: "اطلب سويق", branchAction: "شوف الفروع"
  },
  en: {
    welcome: "Welcome to Saweeg", welcomeSub: "Everything Saweeg, in one place.",
    menu: "Menu", branches: "Branches", branchesTitle: "Saweeg branches",
    destinations: {
      about: { title: "Meet Saweeg", text: "Discover our story and products, rooted in Madinah.", cta: "About Saweeg" },
      menu: { title: "Menu", text: "Choose your branch and explore its items and prices.", cta: "View the menu" },
      branches: { title: "Our Branches", text: "Find our branches, opening hours, and locations.", cta: "Explore our branches" },
      store: { title: "Online Store", text: "Discover Saweeg products and gifts, delivered to your door.", cta: "Shop now" }
    },
    storeLabel: "Online Store",
    socialHeading: "Follow and contact us",
    social: {
      instagram: { title: "Instagram", text: "Discover our latest products and Saweeg moments.", cta: "Follow us" },
      snapchat: { title: "Snapchat", text: "Stay close to our daily moments and latest updates.", cta: "Follow us" },
      tiktok: { title: "TikTok", text: "Discover Saweeg through our latest videos.", cta: "Watch our videos" },
      x: { title: "X", text: "Follow Saweeg news and updates.", cta: "Follow us on X" },
      whatsapp: { title: "WhatsApp", text: "We’re happy to help with your questions.", cta: "Contact us" }
    },
    menuSelector: {
      title: "Choose your branch", text: "Explore the items and prices available at your chosen branch.",
      label: "Saweeg branches", changeBranch: "Change branch", invalid: "That branch isn’t available. Please choose one of our branches.",
      branches: {
        maqsed: { title: "Al-Maqsad Branch", text: "Explore this branch’s items and prices.", cta: "View the menu" },
        bustan: { title: "Bustan Al-Mustazal Branch", text: "Explore this branch’s items and prices.", cta: "View the menu" },
        haram: { title: "Al-Haram Branch", text: "Choose your language to explore the menu.", cta: "Choose your language" }
      }
    },
    footerMain: "An experience passed down through generations", footerSub: "The first Saudi brand specializing in Talbinah",
    hours: "Opening hours", hourUnit: "hours", aroundClock: "Welcoming you around the clock",
    branchNames: { maqsed: "Al-Maqsed Branch", bustan: "Bustan Al-Mustazal Branch", haram: "Al Haram Branch" },
    branchLines: { maqsed: "Where the Saweeg story began", bustan: "The taste of Saweeg in the calm of the garden", haram: "A moment of peace beside the Prophet’s Mosque" },
    branchLocations: { maqsed: "Inside Maqsed Quba, beside Quba Mosque", bustan: "Inside Bustan Al-Mustazal, Madinah", haram: "Bab Al-Salam 314" },
    schedules: { maqsed: [["Saturday – Wednesday", "4:30 PM – midnight"], ["Thursday and Friday", "4:30 PM – 2:00 AM (next day)"]], bustan: bustanPeriods.en },
    contactTitle: "Stay close to Saweeg", contactIntro: "Follow our news, reach out, and discover everything new from the heart of Madinah.",
    channels: "Get in touch", delivery: "Order Saweeg now", downloads: "Download Saweeg Profiles",
    store: "Shop Saweeg", storeText: "Discover talbinah, saweeg, gift boxes, and more in our online store.", storeCta: "Visit the store",
    links: "Saweeg links", order: "Order Saweeg", branchAction: "View branches"
  }
} as const satisfies Record<Locale, unknown>;

export const returnCopy = {
  ar: { previous: "العودة للصفحة السابقة", home: "العودة للصفحة الرئيسية", nav: "الرئيسية" },
  en: { previous: "Back to previous page", home: "Back to homepage", nav: "Home" },
  ur: { previous: "پچھلے صفحے پر واپس جائیں", home: "مرکزی صفحے پر واپس جائیں", nav: "مرکزی صفحہ" },
  id: { previous: "Kembali ke halaman sebelumnya", home: "Kembali ke beranda", nav: "Beranda" },
  bn: { previous: "আগের পাতায় ফিরুন", home: "হোমপেজে ফিরুন", nav: "হোম" },
  tr: { previous: "Önceki sayfaya dön", home: "Ana sayfaya dön", nav: "Ana sayfa" },
  fa: { previous: "بازگشت به صفحهٔ قبل", home: "بازگشت به صفحهٔ اصلی", nav: "خانه" },
  fr: { previous: "Revenir à la page précédente", home: "Retour à l’accueil", nav: "Accueil" },
  ms: { previous: "Kembali ke halaman sebelumnya", home: "Kembali ke laman utama", nav: "Laman utama" },
  ru: { previous: "Вернуться на предыдущую страницу", home: "На главную страницу", nav: "Главная" }
} as const;
