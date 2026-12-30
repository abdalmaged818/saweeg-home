import type { Locale } from "../types/site.ts";
import type { ProductImageKey } from "../menu/data/catalog-images.ts";

/**
 * Editorial articles (SEO phase 01 foundation). Everything an article needs is one record: metadata, dates,
 * author, sections, photographs, links and references. Only `status: "published"` records produce pages,
 * sitemap entries and links, so a draft can never expose unfinished content.
 *
 * The blog index stays `noindex` and out of the sitemap until `minimumForIndex` articles are published,
 * because a listing of a single article would only repeat that article.
 */
export type ArticleLink = "gallery" | "talbinah" | "menu" | "branches" | "store:jabirah" | "store:sachet" | "store:category" | "store:iceCreamStory" | "store:guide";
export interface ArticleSection {
  title: string;
  paragraphs: string[];
  /** Photographs from src/seo/product-images.ts; inactive ones are skipped automatically. */
  photos?: ProductImageKey[];
  links?: { to: ArticleLink; label: string }[];
}
export interface ArticleText {
  title: string; seoTitle: string; description: string; excerpt: string;
  intro: string[]; sections: ArticleSection[]; closing: string[];
}
export interface Article {
  slug: string;
  status: "published" | "draft";
  /** ISO dates with the Riyadh offset. */
  published: string; modified: string;
  author: "saweeg";
  heroImage: ProductImageKey;
  related: string[];
  references: { label: Record<Locale, string>; url: string }[];
  text: Record<Locale, ArticleText>;
}

export const minimumForIndex = 2;

export const articles: Article[] = [
  {
    slug: "talbinah-experience",
    status: "published",
    published: "2026-12-30T15:00:00+03:00",
    modified: "2026-12-30T15:00:00+03:00",
    author: "saweeg",
    heroImage: "talbinah-ice-cream-cup",
    related: [],
    references: [],
    text: {
      ar: { // Approved article copy, verbatim; photographs and links added around it.
        title: "من التلبينة الساخنة إلى الآيس كريم: كيف نقدّم التلبينة النبوية في سويق؟",
        seoTitle: "من التلبينة الساخنة إلى الآيس كريم: كيف نقدّم التلبينة النبوية في سويق؟",
        description: "تعرّف على تجربة التلبينة النبوية في سويق، من التلبينة الساخنة والباردة إلى الآيس كريم والحلويات من قلب المدينة المنورة.",
        excerpt: "جولة على طرق تقديم التلبينة في فروعنا، من الكوب الساخن إلى الآيس كريم والحلويات.",
        intro: [
          "للتلبينة النبوية مكانة خاصة في الموروث الغذائي، فهي وصفة بسيطة أساسها الشعير المطحون، ارتبطت بالبيت والضيافة والعناية بمن نحب.",
          "وفي المدينة المنورة، اخترنا في سويق أن نكتشف طرقًا مختلفة لتقديم هذه الوصفة، لتكون أقرب إلى أذواق الناس وتفاصيل يومهم."
        ],
        sections: [
          { title: "التلبينة الساخنة", paragraphs: ["تبدأ التجربة عند كثير من زوارنا بكوب التلبينة الساخنة، بقوامها الناعم وطابعها الدافئ، خصوصًا في أجواء المدينة الباردة."], photos: ["hot-talbinah"] },
          { title: "التلبينة الباردة", paragraphs: ["ولمن يفضّل المشروبات الباردة، نقدّم التلبينة بتجربة مختلفة، تجمع بين مكوّنها الأساسي وطريقة تقديم تناسب الأجواء الدافئة."], photos: ["cold-talbinah"] },
          { title: "آيس كريم التلبينة", paragraphs: ["من التجارب التي نقدّمها في سويق آيس كريم التلبينة النبوية، حيث يجتمع الشعير مع تجربة الآيس كريم في منتج يجسّد اهتمامنا بتقديم الموروث بأسلوب معاصر."], links: [{ to: "store:iceCreamStory", label: "اقرأ قصة آيس كريم التلبينة في متجرنا" }] },
          { title: "التلبينة في الحلويات والمشروبات", paragraphs: ["امتدت تجربة التلبينة في سويق إلى مجموعة من الحلويات والمشروبات، مثل تشيز كيك التلبينة وماتشا التلبينة وهوت شوكليت التلبينة، بحسب الموسم والمنتجات المتوفرة في كل فرع."], photos: ["lotus-cheesecake", "talbinah-matcha", "talbinah-hot-chocolate"], links: [{ to: "gallery", label: "شاهد صور التلبينة كلها" }] },
          { title: "التلبينة في المنزل", paragraphs: ["ولأن تجربة سويق تمتد إلى البيت، نوفر الجابرة وأظرف التلبينة النبوية، لتستمتع بتحضير كوبك بالطريقة التي تفضّلها، سواء بالحليب أو الماء."], photos: ["talbinah-powder-sachet", "al-jabirah-sachet"], links: [{ to: "store:jabirah", label: "الجابرة في المتجر" }, { to: "store:sachet", label: "ظرف التلبينة في المتجر" }] },
          { title: "وين تجرّب التلبينة في المدينة؟", paragraphs: ["تقدر تزورنا في فروع سويق بالمدينة المنورة، في الحرم والمقصد والبستان، وتستكشف المنيو والخيارات المتوفرة في كل فرع."], links: [{ to: "branches", label: "مواقع الفروع وأوقات العمل" }, { to: "menu", label: "منيو سويق" }, { to: "talbinah", label: "كل شيء عن التلبينة في سويق" }] }
        ],
        closing: ["سويق… جرعة سلام من جوار خير الأنام."]
      },
      en: {
        title: "From Hot Talbinah to Ice Cream: How We Serve Prophetic Talbinah at Saweeg",
        seoTitle: "From Hot Talbina to Ice Cream: How Saweeg Serves Prophetic Talbina",
        description: "How Saweeg serves Prophetic Talbinah in Madinah: hot and cold cups, ice cream, desserts and drinks, and Talbinah to prepare at home.",
        excerpt: "A tour of the ways we serve Talbinah in our branches, from the hot cup to ice cream and desserts.",
        intro: [
          "Prophetic Talbinah holds a special place in our food heritage. It is a simple recipe built on ground barley, long associated with home, hospitality and caring for the people we love.",
          "Here in Madinah, we set out to find different ways of serving it, closer to people’s tastes and to the way they spend their day."
        ],
        sections: [
          { title: "Hot Talbinah", paragraphs: ["For many of our visitors, it starts with a cup of hot Talbinah: smooth, warming and especially welcome when Madinah turns cool."], photos: ["hot-talbinah"] },
          { title: "Cold Talbinah", paragraphs: ["For those who prefer a cold drink, we serve the same barley base chilled, in a form made for warmer days."], photos: ["cold-talbinah"] },
          { title: "Talbinah ice cream", paragraphs: ["Our Prophetic Talbinah ice cream brings barley into a soft, creamy swirl. It sums up what we care about: serving heritage in a contemporary way."], links: [{ to: "store:iceCreamStory", label: "Read the ice cream story on our store (in Arabic)" }] },
          { title: "Talbinah in desserts and drinks", paragraphs: ["Talbinah has since found its way into our desserts and drinks, including Talbinah cheesecake, Talbinah matcha and Talbinah hot chocolate. What you find depends on the season and the branch."], photos: ["lotus-cheesecake", "talbinah-matcha", "talbinah-hot-chocolate"], links: [{ to: "gallery", label: "See all our Talbinah photos" }] },
          { title: "Talbinah at home", paragraphs: ["Saweeg comes home with you too. Al-Jabirah powder and single Talbinah sachets let you prepare a cup the way you like it, with milk or with water."], photos: ["talbinah-powder-sachet", "al-jabirah-sachet"], links: [{ to: "store:jabirah", label: "Al-Jabirah in our store" }, { to: "store:sachet", label: "Talbinah sachet in our store" }] },
          { title: "Where to try Talbinah in Madinah", paragraphs: ["Visit us at Al Haram, Al-Maqsed or Bustan Al-Mustazal, and explore the menu and choices at each branch."], links: [{ to: "branches", label: "Branch locations and opening hours" }, { to: "menu", label: "Saweeg menu" }, { to: "talbinah", label: "All about Talbinah at Saweeg" }] }
        ],
        closing: ["Saweeg: a moment of peace beside the Prophet’s Mosque."]
      }
    }
  }
];

export const publishedArticles = articles.filter((article) => article.status === "published");
export const blogIndexIndexable = publishedArticles.length >= minimumForIndex;
