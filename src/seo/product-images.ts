import { canonicalProductImages, type ProductImageKey } from "../menu/data/catalog-images.ts";
import { productImageVariants } from "../menu/data/product-image-variants.ts";
import { products } from "../menu/data/products.ts";
import { extras } from "../menu/data/extras.ts";
import { haramMenuItems } from "../menu/haram/data.ts";
import { productCopy } from "../menu/content/product-copy.ts";
import type { BranchId, Locale } from "../types/site.ts";

/**
 * Search-facing identity of every menu photograph (SEO phase 01, see docs/seo/phase-01-audit.md).
 *
 * The photograph itself stays in src/menu/data/catalog-images.ts, descriptions in product-copy.ts and
 * availability in the menu data files. This file adds only what search and accessibility need: a page
 * title, alternative text written from the actual photograph, a caption and the public section.
 *
 * `satisfies Record<ProductImageKey, …>` makes the entry mandatory: adding a product image to the central
 * registry without describing it here fails `tsc`. Once described, an ACTIVE product appears in its page
 * section and in sitemap-images.xml automatically; a product hidden in every branch leaves both.
 */
export type TalbinahSection = "hot" | "cold" | "ice-cream" | "desserts" | "drinks" | "home" | "gifts";
export type CatalogSection = "sweets" | "hospitality" | "coffee-tea" | "gift-boxes" | "pantry";
export type ImageSection = TalbinahSection | CatalogSection;

interface ImageText { title: string; alt: string; caption: string }
interface ImageRecord { section: ImageSection; ar: ImageText; en: ImageText; sitemap?: false; season?: "winter" }
/** Another key of the same photograph (same file); its branches are merged into the described key. */
interface ImageAlias { sameAs: ProductImageKey }

export const productImageText = {
  "hot-talbinah": {
    section: "hot",
    ar: { title: "التلبينة النبوية الساخنة", alt: "التلبينة النبوية الساخنة من سويق في كوب أخضر يعلوها مجروش المكسرات", caption: "كوب التلبينة الساخنة، بمجروش الكاجو والبيكان على الوجه." },
    en: { title: "Hot Prophetic Talbinah", alt: "Hot Prophetic Talbinah in a green Saweeg cup, topped with crushed nuts", caption: "A cup of hot Talbinah finished with crushed cashews and pecans." }
  },
  "hot-talbinah-one-liter": {
    section: "hot",
    ar: { title: "التلبينة النبوية الساخنة – 1 لتر", alt: "عبوة لتر من التلبينة النبوية الساخنة من سويق وبجانبها أكواب ورقية", caption: "عبوة اللتر مع أكوابها، لمن يشارك التلبينة مع أهله ورفقته." },
    en: { title: "Hot Prophetic Talbinah – 1 litre", alt: "One-litre box of Saweeg hot Prophetic Talbinah beside a stack of paper cups", caption: "The one-litre box with its cups, made for sharing." }
  },
  "cold-talbinah": {
    section: "cold",
    ar: { title: "التلبينة النبوية الباردة", alt: "عبوة التلبينة النبوية الباردة من سويق بملصق أسود", caption: "التلبينة الباردة في عبوتها، جاهزة للشرب." },
    en: { title: "Cold Prophetic Talbinah", alt: "Bottle of Saweeg cold Prophetic Talbinah with a black label", caption: "Cold Talbinah in its bottle, ready to drink." }
  },
  "talbinah-ice-cream-cup": {
    section: "ice-cream",
    ar: { title: "آيس كريم التلبينة النبوية", alt: "آيس كريم التلبينة النبوية من سويق في كوب أخضر مع مجروش المكسرات", caption: "آيس كريم التلبينة بالفانيليا، والمكسرات إضافة حسب رغبتك." },
    en: { title: "Prophetic Talbinah ice cream", alt: "Saweeg Prophetic Talbinah ice cream in a green cup with crushed nuts", caption: "Vanilla Talbinah ice cream, with nuts as an optional topping." }
  },
  "chocolate-ice-cream-cup": {
    section: "ice-cream",
    ar: { title: "آيس كريم التلبينة بالشوكولاتة", alt: "آيس كريم التلبينة بالشوكولاتة من سويق في كوب أخضر", caption: "آيس كريم التلبينة بنكهة الشوكولاتة." },
    en: { title: "Chocolate Talbinah ice cream", alt: "Saweeg chocolate Talbinah ice cream in a green cup", caption: "Talbinah ice cream in chocolate." }
  },
  "mixed-ice-cream-cup": {
    section: "ice-cream",
    ar: { title: "آيس كريم التلبينة مكس فانيليا وشوكولاتة", alt: "آيس كريم التلبينة مكس الفانيليا والشوكولاتة من سويق في كوب", caption: "الفانيليا والشوكولاتة في كوب واحد من آيس كريم التلبينة." },
    en: { title: "Vanilla and chocolate Talbinah ice cream", alt: "Saweeg Talbinah ice cream swirled with vanilla and chocolate in a cup", caption: "Vanilla and chocolate swirled in one cup of Talbinah ice cream." }
  },
  "mixed-mango-ice-cream-cup": {
    section: "ice-cream",
    ar: { title: "آيس كريم التلبينة مع المانجا – كوب", alt: "آيس كريم التلبينة مع المانجا من سويق في كوب أخضر", caption: "التلبينة مع المانجا في كوب." },
    en: { title: "Talbinah and mango ice cream – cup", alt: "Saweeg Talbinah and mango ice cream in a green cup", caption: "Talbinah and mango together in a cup." }
  },
  "mixed-mango-ice-cream-biscuit": {
    section: "ice-cream",
    ar: { title: "آيس كريم التلبينة مع المانجا – بسكوت", alt: "آيس كريم التلبينة مع المانجا من سويق في بسكوت", caption: "نفس خلطة التلبينة والمانجا، في بسكوت." },
    en: { title: "Talbinah and mango ice cream – cone", alt: "Saweeg Talbinah and mango ice cream in a cone", caption: "The same Talbinah and mango swirl, in a cone." }
  },
  "lotus-cheesecake": {
    section: "desserts",
    ar: { title: "تشيز كيك التلبينة", alt: "تشيز كيك التلبينة النبوية من سويق في علبة خضراء بطبقة لوتس", caption: "تشيز كيك التلبينة بطبقة من فتات اللوتس على الوجه." },
    en: { title: "Talbinah cheesecake", alt: "Saweeg Talbinah cheesecake in a green tub with a Lotus crumb topping", caption: "Talbinah cheesecake under a layer of Lotus crumb." }
  },
  "talbinah-matcha": {
    section: "drinks",
    ar: { title: "ماتشا التلبينة", alt: "ماتشا التلبينة من سويق في كوب شفاف بطبقتين خضراء وبيضاء", caption: "طبقة ماتشا فوق التلبينة في كوب شفاف." },
    en: { title: "Talbinah matcha", alt: "Saweeg matcha Talbinah in a clear cup with green and cream layers", caption: "Matcha layered over Talbinah in a clear cup." }
  },
  "talbinah-hot-chocolate": {
    section: "drinks", season: "winter",
    ar: { title: "هوت شوكليت التلبينة", alt: "هوت شوكليت التلبينة من سويق في كوب شتوي بحافة من الرقائق المقرمشة", caption: "هوت شوكليت التلبينة في كوب الشتوية." },
    en: { title: "Talbinah hot chocolate", alt: "Saweeg Talbinah hot chocolate in a winter cup with a crunchy flake rim", caption: "Talbinah hot chocolate in its winter cup." }
  },
  // Winter product (2026-12-31). No photograph yet (catalog-images.ts: null), so it is not in any page or sitemap.
  // When the photograph is assigned it appears automatically; check this alt text and caption against it then.
  "umm-ali-talbinah": {
    section: "desserts", season: "winter",
    ar: { title: "أم علي بالتلبينة النبوية", alt: "أم علي بالتلبينة النبوية من سويق تُقدّم ساخنة في كوب فخار", caption: "أم علي بالتلبينة النبوية في كوب فخار، تكفي شخصين." },
    en: { title: "Umm Ali with Talbinah", alt: "Saweeg Umm Ali with Talbinah served hot in a pottery cup", caption: "Umm Ali with Talbinah in a pottery cup, serves two." }
  },
  "talbinah-powder-sachet": {
    section: "home",
    ar: { title: "الجابرة – تلبينة نبوية 250 جم", alt: "عبوة الجابرة للتلبينة النبوية من سويق بلون أخضر ورسم روشان", caption: "عبوة الجابرة 250 جم، لتحضير التلبينة في البيت." },
    en: { title: "Al-Jabirah – Prophetic Talbinah powder, 250 g", alt: "Green Al-Jabirah Prophetic Talbinah powder pack by Saweeg with a lattice-window drawing", caption: "The 250 g Al-Jabirah pack for making Talbinah at home." }
  },
  "al-jabirah-sachet": {
    section: "home",
    ar: { title: "ظرف التلبينة النبوية – 20 جم", alt: "ظرف الجابرة للتلبينة النبوية من سويق لكوب واحد", caption: "ظرف واحد لكوب واحد، بوزن 20 جم." },
    en: { title: "Prophetic Talbinah sachet – 20 g", alt: "Single-serve Al-Jabirah Prophetic Talbinah sachet by Saweeg", caption: "One 20 g sachet makes one cup." }
  },
  "talbinah-sachets": { sameAs: "al-jabirah-sachet" },
  "sachet-box": {
    section: "gifts",
    ar: { title: "بوكس أظرف التلبينة النبوية", alt: "بوكس أظرف التلبينة النبوية من سويق مفتوح وأمامه ظرف الجابرة", caption: "12 ظرفًا في بوكس واحد، للبيت أو للإهداء." },
    en: { title: "Prophetic Talbinah sachet box", alt: "Open Saweeg box of individual Prophetic Talbinah sachets with one sachet in front", caption: "Twelve sachets in one box, for home or as a gift." }
  },
  "al-jabirah-box": {
    section: "gifts",
    ar: { title: "بوكس الجابرة", alt: "بوكس الجابرة من سويق: عبوة تلبينة نبوية وأظرف مكسرات وكوبان", caption: "محتويات بوكس الجابرة: التلبينة والمكسرات والكوبان مع علبة الإهداء." },
    en: { title: "Al-Jabirah gift box", alt: "Saweeg Al-Jabirah box with Prophetic Talbinah powder, nut packs and two cups", caption: "Inside the Al-Jabirah box: Talbinah, nut packs and two cups beside the gift carrier." }
  },
  "gift-box": {
    section: "gifts",
    ar: { title: "بوكس الإهداء", alt: "بوكس الإهداء من سويق وأمامه عبوة تلبينة نبوية وعبوة بودرة سويق", caption: "عبوتان من اختيارك، تلبينة أو سويق، في بوكس بطابع مديني." },
    en: { title: "Saweeg gift box", alt: "Saweeg gift box with a pack of Prophetic Talbinah and a pack of sawiq powder in front", caption: "Two packs of your choice, Talbinah or sawiq, in a Madinah-inspired box." }
  },
  // ---- General catalogue: described as what they are, never as Talbinah. ----
  "mango-ice-cream-cup": {
    section: "sweets",
    ar: { title: "آيس كريم المانجا – كوب", alt: "آيس كريم المانجا من سويق في كوب أخضر", caption: "آيس كريم المانجا في كوب." },
    en: { title: "Mango ice cream – cup", alt: "Saweeg mango ice cream in a green cup", caption: "Mango ice cream in a cup." }
  },
  "mango-ice-cream-biscuit": {
    section: "sweets",
    ar: { title: "آيس كريم المانجا – بسكوت", alt: "آيس كريم المانجا من سويق في بسكوت", caption: "آيس كريم المانجا في بسكوت." },
    en: { title: "Mango ice cream – cone", alt: "Saweeg mango ice cream in a cone", caption: "Mango ice cream in a cone." }
  },
  "dates-with-saweeg": {
    section: "sweets",
    ar: { title: "تمر سويق", alt: "تمر مغطى بصلصة السويق المدينية في علبة من سويق", caption: "تمر مغطى بالخواضة، صلصة السويق المدينية." },
    en: { title: "Dates with sawiq", alt: "Dates covered in Madinah sawiq sauce in a Saweeg tub", caption: "Dates covered in khawadah, the Madinah sawiq sauce." }
  },
  "damkah": {
    section: "sweets",
    ar: { title: "دمكة", alt: "دمكة مدينية من التمر والسويق والمكسرات في علبة من سويق", caption: "الدمكة، حلى مديني من التمر والسويق." },
    en: { title: "Damkah", alt: "Damkah, a Madinah sweet of dates, sawiq and nuts, in a Saweeg tub", caption: "Damkah, a Madinah sweet of dates and sawiq." }
  },
  "madini-crepe-cheese": {
    section: "sweets",
    ar: { title: "كريب مديني بالجبن", alt: "كريب مديني بالجبن من سويق في غلاف أخضر", caption: "الكريب المديني بالجبن في غلافه." },
    en: { title: "Madini crepe with cheese", alt: "Saweeg Madini cheese crepe in a green paper cone", caption: "The Madini cheese crepe in its paper cone." }
  },
  "madini-crepe-signature": {
    section: "sweets",
    ar: { title: "كريب مديني سقنتشر", alt: "كريب مديني سقنتشر من سويق في غلاف أخضر", caption: "الكريب المديني السقنتشر بدبس السكّر والهيل." },
    en: { title: "Madini signature crepe", alt: "Saweeg Madini signature crepe in a green paper cone", caption: "The signature Madini crepe with cardamom molasses." }
  },
  "pecan-basbousa": {
    section: "sweets",
    ar: { title: "بسبوسة بيكان", alt: "قطعتان من بسبوسة الدخن بالبيكان من سويق", caption: "بسبوسة الدخن بالبيكان، قطعتان." },
    en: { title: "Pecan basbousa", alt: "Two pieces of Saweeg millet basbousa topped with pecans", caption: "Millet basbousa with pecans, two pieces." }
  },
  "basbousa": { sameAs: "pecan-basbousa" },
  "date-tart": {
    section: "sweets",
    ar: { title: "تارت تمر", alt: "قطعتا تارت تمر من سويق بعجينة مقرمشة", caption: "تارت التمر، قطعتان." },
    en: { title: "Date tart", alt: "Two Saweeg date tarts with a crisp pastry", caption: "Date tarts, two pieces." }
  },
  "tart": { sameAs: "date-tart" },
  "saweeg-maamoul": {
    section: "sweets",
    ar: { title: "معمول سويق", alt: "معمول سويق بالدخن المحمّص وحشوة التمر بنقشة وردة", caption: "معمول الدخن المحمّص بحشوة التمر." },
    en: { title: "Saweeg maamoul", alt: "Stack of Saweeg roasted-millet maamoul with a rose pattern", caption: "Roasted-millet maamoul with a date filling." }
  },
  "maamoul": { sameAs: "saweeg-maamoul" },
  "saudi-coffee-dallah": {
    section: "hospitality",
    ar: { title: "دلة قهوة سعودية", alt: "دلة قهوة سعودية مع أكواب ورقية على صينية خشبية من سويق", caption: "دلة القهوة السعودية مع أكوابها على الصينية." },
    en: { title: "Saudi coffee dallah", alt: "Saudi coffee dallah and paper cups on a wooden Saweeg tray", caption: "A dallah of Saudi coffee with its cups on the tray." }
  },
  "saudi-coffee-dallah-with-sweets": {
    section: "hospitality",
    ar: { title: "دلة قهوة سعودية مع حلا", alt: "صينية ضيافة من سويق: دلة قهوة سعودية وتمر وصلصة السويق ومعمول", caption: "صينية الضيافة: القهوة والتمر والسويق والمعمول." },
    en: { title: "Saudi coffee dallah with sweets", alt: "Saweeg hospitality tray with a Saudi coffee dallah, dates, sawiq sauce and maamoul", caption: "The hospitality tray: coffee, dates, sawiq and maamoul." }
  },
  "saudi-coffee": {
    section: "coffee-tea",
    ar: { title: "قهوة سعودية", alt: "قهوة سعودية بالهيل في كوب سويق الأخضر", caption: "كوب قهوة سعودية بالهيل." },
    en: { title: "Saudi coffee", alt: "Saudi coffee with cardamom in a green Saweeg cup", caption: "A cup of Saudi coffee with cardamom." }
  },
  "saudi-coffee-cup": { sameAs: "saudi-coffee" },
  "turkish-coffee-plain": {
    section: "coffee-tea",
    ar: { title: "قهوة تركية سادة", alt: "قهوة تركية سادة في كوب سويق الأخضر", caption: "القهوة التركية السادة." },
    en: { title: "Turkish coffee, plain", alt: "Plain Turkish coffee in a green Saweeg cup", caption: "Plain Turkish coffee." }
  },
  "turkish-coffee-with-milk": {
    section: "coffee-tea",
    ar: { title: "قهوة تركية بالحليب", alt: "قهوة تركية بالحليب في كوب سويق الأخضر", caption: "القهوة التركية بالحليب." },
    en: { title: "Turkish coffee with milk", alt: "Turkish coffee with milk in a green Saweeg cup", caption: "Turkish coffee with milk." }
  },
  "coffee-of-the-day-hot": {
    section: "coffee-tea",
    ar: { title: "قهوة اليوم – حارة", alt: "قهوة اليوم الحارة في كوب سويق الأخضر", caption: "قهوة اليوم، حارة." },
    en: { title: "Coffee of the day, hot", alt: "Hot coffee of the day in a green Saweeg cup", caption: "Coffee of the day, served hot." }
  },
  "coffee-of-the-day-cold": {
    section: "coffee-tea",
    ar: { title: "قهوة اليوم – باردة", alt: "قهوة اليوم الباردة بالثلج في كوب سويق الأخضر", caption: "قهوة اليوم، باردة بالثلج." },
    en: { title: "Coffee of the day, iced", alt: "Iced coffee of the day in a green Saweeg cup", caption: "Coffee of the day over ice." }
  },
  "tea": {
    section: "coffee-tea",
    ar: { title: "شاهي", alt: "شاهي أحمر بالنعناع في كوب سويق الأخضر", caption: "كوب شاهي أحمر." },
    en: { title: "Black tea", alt: "Black tea with a sprig of mint in a green Saweeg cup", caption: "A cup of black tea." }
  },
  "tea-extra": { sameAs: "tea" },
  "tea-thermos": {
    section: "hospitality",
    ar: { title: "ثلاجة شاهي", alt: "ثلاجة شاهي مع أكواب وسكر على صينية خشبية من سويق", caption: "ثلاجة الشاهي بسعة لتر، مع الأكواب والسكر." },
    en: { title: "Tea thermos", alt: "Tea thermos with cups and sugar on a wooden Saweeg tray", caption: "The one-litre tea thermos with cups and sugar." }
  },
  "tea-flask": { sameAs: "tea-thermos" },
  "saweeg-maamoul-box": {
    section: "gift-boxes",
    ar: { title: "بوكس معمول سويق", alt: "بوكس معمول سويق المفتوح بحبات مغلفة", caption: "بوكس المعمول بحباته المغلفة." },
    en: { title: "Saweeg maamoul box", alt: "Open Saweeg box of individually wrapped maamoul", caption: "The maamoul box with individually wrapped pieces." }
  },
  "safawi-dates-nuts-box": {
    section: "gift-boxes",
    ar: { title: "بوكس تمر صفاوي محشي بالمكسرات", alt: "بوكس تمر صفاوي محشي بالمكسرات من سويق", caption: "تمر صفاوي محشي بالسويق والمكسرات." },
    en: { title: "Stuffed Safawi dates box", alt: "Saweeg box of Safawi dates stuffed with nuts", caption: "Safawi dates stuffed with sawiq sauce and nuts." }
  },
  "ajwa-dates-nuts-box": {
    section: "gift-boxes",
    ar: { title: "بوكس تمر عجوة محشي بالمكسرات", alt: "بوكس تمر عجوة محشي بالمكسرات من سويق", caption: "تمر عجوة محشي بالسويق والمكسرات." },
    en: { title: "Stuffed Ajwa dates box", alt: "Saweeg box of Ajwa dates stuffed with nuts", caption: "Ajwa dates stuffed with sawiq sauce and nuts." }
  },
  "date-tart-box": {
    section: "gift-boxes",
    ar: { title: "بوكس تارت تمر", alt: "بوكس تارت التمر من سويق للضيافة", caption: "بوكس تارت التمر للضيافة." },
    en: { title: "Date tart box", alt: "Saweeg box of date tarts for sharing", caption: "The date tart box for hosting." }
  },
  "date-pecan-tart-box": { sameAs: "date-tart-box" },
  "pecan-basbousa-box": {
    section: "gift-boxes",
    ar: { title: "بوكس بسبوسة بيكان", alt: "بوكس بسبوسة الدخن بالبيكان من سويق", caption: "بوكس بسبوسة البيكان للضيافة." },
    en: { title: "Pecan basbousa box", alt: "Saweeg box of millet and pecan basbousa", caption: "The pecan basbousa box for hosting." }
  },
  "saweeg-powder-sachet": {
    section: "pantry",
    ar: { title: "بودرة السويق – 250 جم", alt: "عبوة بودرة السويق من سويق برسم سبحة تمر", caption: "بودرة السويق من الدخن المحمّص." },
    en: { title: "Sawiq powder – 250 g", alt: "Saweeg sawiq powder pack with a drawing of strung dates", caption: "Sawiq powder made from roasted millet." }
  },
  "mixed-nuts-sachet": {
    section: "pantry",
    ar: { title: "مكسرات مكس مكرملة", alt: "ظرف مكسرات مكس مكرملة من سويق بلون أخضر", caption: "بيكان وكاجو مكرملان ومجروشان." },
    en: { title: "Caramelised mixed nuts", alt: "Green Saweeg pack of caramelised mixed nuts", caption: "Crushed caramelised pecans and cashews." }
  },
  // Third-party bottled water: shown in the menu, but not a Saweeg product photograph for search.
  "bottled-water": {
    section: "coffee-tea", sitemap: false,
    ar: { title: "مياه معبأة", alt: "عبوة مياه للشرب بسعة 330 مل", caption: "مياه معبأة." },
    en: { title: "Bottled water", alt: "330 ml bottle of drinking water", caption: "Bottled water." }
  },
  "water": { sameAs: "bottled-water" },
  // ---- Inactive in every branch: kept described, never published while inactive. ----
  "chocolate-ice-cream-biscuit": {
    section: "ice-cream",
    ar: { title: "آيس كريم التلبينة بالشوكولاتة – بسكوت", alt: "آيس كريم التلبينة بالشوكولاتة من سويق في بسكوت", caption: "آيس كريم التلبينة بالشوكولاتة في بسكوت." },
    en: { title: "Chocolate Talbinah ice cream – cone", alt: "Saweeg chocolate Talbinah ice cream in a cone", caption: "Chocolate Talbinah ice cream in a cone." }
  },
  "mixed-ice-cream-biscuit": {
    section: "ice-cream",
    ar: { title: "آيس كريم التلبينة مكس – بسكوت", alt: "آيس كريم التلبينة مكس الفانيليا والشوكولاتة من سويق في بسكوت", caption: "آيس كريم التلبينة مكس في بسكوت." },
    en: { title: "Vanilla and chocolate Talbinah ice cream – cone", alt: "Saweeg vanilla and chocolate Talbinah ice cream in a cone", caption: "Vanilla and chocolate Talbinah ice cream in a cone." }
  },
  // Text-only menu entries without a photograph.
  "coffee-of-the-day-maqsed": { sameAs: "coffee-of-the-day-hot" },
  "coffee-of-the-day-bustan": { sameAs: "coffee-of-the-day-hot" }
} as const satisfies Record<ProductImageKey, ImageRecord | ImageAlias>;

export interface ProductPhoto {
  key: ProductImageKey;
  file: string;
  /** Root-relative URL of the full-size approved photograph. */
  path: string;
  srcset: string;
  width: number;
  height: number;
  section: ImageSection;
  branches: BranchId[];
  active: boolean;
  sitemap: boolean;
  winter: boolean;
  aliases: ProductImageKey[];
  text: Record<Locale, ImageText>;
  description: Record<Locale, string>;
  serving: Record<Locale, string>;
}

const branchOrder: BranchId[] = ["haram", "maqsed", "bustan"];
const base = "/menu/assets/products/";

/** Branches where an image key is on the menu now, read from the live menu data. */
export const branchesFor = (key: ProductImageKey): BranchId[] => {
  const found = new Set<BranchId>();
  for (const item of [...products, ...extras]) if (item.catalogId === key) item.branches.forEach((branch) => found.add(branch));
  if (haramMenuItems.some((item) => item.catalogId === key)) found.add("haram");
  return branchOrder.filter((branch) => found.has(branch));
};

const entries = Object.entries(productImageText) as [ProductImageKey, ImageRecord | ImageAlias][];
const copyOf = (key: ProductImageKey) => (productCopy as Partial<Record<ProductImageKey, { description: { ar?: string; en?: string }; serving: { ar?: string; en?: string } }>>)[key];

/** One record per photograph (never per size or per duplicate key). */
export const productPhotos: ProductPhoto[] = entries.flatMap(([key, record]) => {
  if ("sameAs" in record) return [];
  const image = canonicalProductImages[key];
  if (!image) return [];
  const size = productImageVariants[image.file];
  if (!size) throw new Error(`Missing generated metadata for ${image.file}`);
  const aliases = entries.filter(([, other]) => "sameAs" in other && other.sameAs === key).map(([alias]) => alias);
  for (const alias of aliases) {
    const other = canonicalProductImages[alias];
    if (other && other.file !== image.file) throw new Error(`${alias} no longer shares the photograph of ${key}: describe it separately in productImageText`);
  }
  const branches = branchOrder.filter((branch) => [key, ...aliases].some((item) => canonicalProductImages[item] && branchesFor(item).includes(branch)));
  const copy = copyOf(key);
  return [{
    key, file: image.file, path: base + image.file,
    srcset: [...size.variants.map((width) => `${base}responsive/${image.file.replace(/\.webp$/, `-${width}w.webp`)} ${width}w`), `${base}${image.file} ${size.width}w`].join(", "),
    width: size.width, height: size.height,
    section: record.section, branches, active: branches.length > 0,
    sitemap: branches.length > 0 && record.sitemap !== false, winter: record.season === "winter", aliases,
    text: { ar: record.ar, en: record.en },
    description: { ar: copy?.description.ar ?? "", en: copy?.description.en ?? "" },
    serving: { ar: copy?.serving.ar ?? "", en: copy?.serving.en ?? "" }
  }];
});

export const talbinahSections: TalbinahSection[] = ["hot", "cold", "ice-cream", "desserts", "drinks", "home", "gifts"];
export const catalogSections: CatalogSection[] = ["sweets", "hospitality", "coffee-tea", "gift-boxes", "pantry"];
export const activePhotos = productPhotos.filter((photo) => photo.active);
export const photosIn = (section: ImageSection): ProductPhoto[] => activePhotos.filter((photo) => photo.section === section);
export const isTalbinahPhoto = (photo: ProductPhoto): boolean => (talbinahSections as string[]).includes(photo.section);
