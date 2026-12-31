import type { ProductImageKey } from "../data/catalog-images.ts";
import type { BranchId } from "../types/menu";

/**
 * THE central product copy layer (menu redesign release 2026-12).
 *
 * One entry per stable variant key: the same `catalogId` that every product, drink/extra and Al-Haram
 * record already carries for its photograph. Public pages, the Al-Haram pages and the iPad menus all
 * read descriptions and serving text from here through productCopyFor(); nothing is keyed by Arabic
 * name, price, card position or image filename. Photos (catalog-images.ts), availability and prices
 * (products.ts, extras.ts, haram/data.ts) stay separate and are not affected by this file.
 *
 *   description.ar  approved full description, Google Sheets column F, verbatim.
 *   serving.ar      approved size / quantity, Google Sheets column D, verbatim.
 *   en              reviewed translation (see docs/menu-redesign-content-2026-12.md).
 *   ur id bn tr fa fr ms ru
 *                   Al-Haram keys only: machine-assisted translations of the approved Arabic, written
 *                   for this release and not certified by a specialist translator.
 *
 * There is no cross-language fallback: a missing locale renders no description block at all and
 * tests/product-content.test.ts fails for any active record without its full locale set.
 * Records that may look alike (for example "saudi-coffee-cup" and "saudi-coffee") keep separate
 * entries with duplicated text on purpose, exactly like their separate photo keys.
 */
export const contentLocales = ["ar", "en", "ur", "id", "bn", "tr", "fa", "fr", "ms", "ru"] as const;
export type ContentLocale = (typeof contentLocales)[number];
export type LocalizedCopy = Partial<Record<ContentLocale, string>>;

export interface ProductCopy {
  description: LocalizedCopy;
  serving: LocalizedCopy;
}

export const productCopy = {
  // Owner-approved winter content (2026-12-26). Arabic is authoritative; the serving is 10 oz, not converted.
  "talbinah-hot-chocolate": {
    description: {
      ar: "١٠ اونز من الشكولاته الغنية بقوام مخملي، تمتزج بأصالة التلبينة وعبق ماء الورد المديني، لتمنحك دفء الشتاء و أصالة المذاق.",
      en: "A 10 oz serving of rich, velvety hot chocolate, blended with traditional talbinah and fragrant Madinah rose water—a comforting taste of winter rooted in tradition.",
      ur: "۱۰ اونس بھرپور، مخملی ہاٹ چاکلیٹ، روایتی تلبینہ اور مدینے کے خوشبودار عرقِ گلاب کے امتزاج کے ساتھ، جو سردیوں کی گرماہٹ اور اصیل ذائقے کا لطف دے۔",
      id: "Cokelat panas kaya rasa bertekstur lembut seperti beludru dalam sajian 10 oz, dipadukan dengan talbinah tradisional dan harumnya air mawar Madinah untuk menghadirkan kehangatan musim dingin dan cita rasa autentik.",
      bn: "১০ আউন্স সমৃদ্ধ, মখমলি হট চকলেটের সঙ্গে ঐতিহ্যবাহী তালবিনা ও মদিনার সুগন্ধি গোলাপজলের মিশেল—শীতের উষ্ণতা আর খাঁটি স্বাদের এক অনন্য অভিজ্ঞতা।",
      tr: "10 oz’luk porsiyonda sunulan yoğun ve kadifemsi sıcak çikolata, geleneksel telbine ve Medine’nin hoş kokulu gül suyuyla buluşarak kışın sıcaklığını ve özgün lezzetini sunar.",
      fa: "۱۰ اونس هات چاکلت غلیظ با بافتی مخملی، آمیخته با تلبینهٔ اصیل و عطر گلاب مدینه؛ ترکیبی برای لذت بردن از گرمای زمستان و طعمی اصیل.",
      fr: "Une portion de 10 oz de chocolat chaud riche et velouté, associée à la talbina traditionnelle et à l’eau de rose parfumée de Médine, pour retrouver la chaleur de l’hiver et une saveur authentique.",
      ms: "Hidangan 10 oz coklat panas yang kaya dengan tekstur selembut baldu, digabungkan dengan talbinah tradisional dan keharuman air mawar Madinah untuk menikmati kehangatan musim sejuk serta cita rasa asli.",
      ru: "Порция насыщенного горячего шоколада объёмом 10 унций с бархатистой текстурой, традиционной тальбиной и ароматной розовой водой из Медины — согревающий зимний напиток с аутентичным вкусом."
    },
    serving: {
      ar: "10 أونز",
      en: "10 oz",
      ur: "10 اونس",
      id: "10 oz",
      bn: "10 আউন্স",
      tr: "10 oz",
      fa: "10 اونس",
      fr: "10 oz",
      ms: "10 oz",
      ru: "10 унций"
    }
  },
  // Owner-approved winter content (2026-12-31). Arabic is authoritative; "approximately" and "serves two" kept.
  "umm-ali-talbinah": {
    description: {
      ar: "طبقات من الرقاق المحمّص والمكسرات، تتشرّب مزيجًا غنيًا من التلبينة النبوية والحليب المحلّى، بنفحات الهيل والقرفة وماء الورد. تُقدّم ساخنة في كوب فخار، بكمية تقارب ٤٠٠ جرام تكفي شخصين.",
      en: "Layers of toasted pastry and nuts, soaked in a rich blend of talbinah and sweetened milk, with cardamom, cinnamon, and rose water. Served hot in a pottery cup; approximately 400 g, serves two.",
      ur: "بھنی ہوئی پیسٹری اور میوہ جات کی تہیں، تلبینہ اور میٹھے دودھ کے بھرپور آمیزے میں بھیگی ہوئی، الائچی، دارچینی اور عرقِ گلاب کی خوشبو کے ساتھ۔ مٹی کے کپ میں گرم پیش کی جاتی ہے؛ تقریباً ۴۰۰ گرام، دو افراد کے لیے۔",
      id: "Lapisan pastri panggang dan kacang, direndam dalam campuran kaya talbinah dan susu manis, dengan sentuhan kapulaga, kayu manis, dan air mawar. Disajikan hangat dalam cangkir tembikar; sekitar 400 g, untuk dua orang.",
      bn: "সেঁকা পেস্ট্রি ও বাদামের স্তর, তালবিনা ও মিষ্টি দুধের সমৃদ্ধ মিশ্রণে ভেজানো, সঙ্গে এলাচ, দারুচিনি ও গোলাপজলের সুবাস। মাটির কাপে গরম পরিবেশিত; প্রায় ৪০০ গ্রাম, দুজনের জন্য।",
      tr: "Kızarmış hamur ve kuruyemiş katmanları, telbine ve tatlandırılmış sütün yoğun karışımıyla ıslatılır; kakule, tarçın ve gül suyu dokunuşuyla. Toprak bir fincanda sıcak servis edilir; yaklaşık 400 g, iki kişiliktir.",
      fa: "لایه‌هایی از خمیر برشته و مغزها، خیس‌خورده در ترکیبی غنی از تلبینه و شیر شیرین، با رایحهٔ هل، دارچین و گلاب. داغ در فنجان سفالی سرو می‌شود؛ حدود ۴۰۰ گرم، برای دو نفر.",
      fr: "Des couches de pâte grillée et de fruits secs, imbibées d’un riche mélange de talbina et de lait sucré, relevé de cardamome, de cannelle et d’eau de rose. Servi chaud dans une tasse en terre cuite ; environ 400 g, pour deux personnes.",
      ms: "Lapisan pastri bakar dan kacang, direndam dalam campuran kaya talbinah dan susu manis, dengan sentuhan buah pelaga, kayu manis dan air mawar. Dihidangkan panas dalam cawan tembikar; kira-kira 400 g, untuk dua orang.",
      ru: "Слои поджаренного теста и орехов, пропитанные насыщенной смесью тальбины и сладкого молока, с нотками кардамона, корицы и розовой воды. Подаётся горячим в глиняной чашке; около 400 г, на двоих."
    },
    serving: {
      ar: "حوالي 400 جرام، يكفي شخصين",
      en: "Approximately 400 g, serves two",
      ur: "تقریباً 400 گرام، دو افراد کے لیے",
      id: "Sekitar 400 g, untuk dua orang",
      bn: "প্রায় 400 গ্রাম, দুজনের জন্য",
      tr: "Yaklaşık 400 g, iki kişilik",
      fa: "حدود 400 گرم، برای دو نفر",
      fr: "Environ 400 g, pour deux personnes",
      ms: "Kira-kira 400 g, untuk dua orang",
      ru: "Около 400 г, на двоих"
    }
  },
  "talbinah-ice-cream-cup": {
    description: {
      ar: "آيس كريم التلبينة بالشعير والحليب والعسل، بنكهة الفانيليا الناعمة. نقدّمه بقوام كريمي في كوب.",
      en: "Talbinah ice cream made with barley, milk and honey, with a smooth vanilla flavour. We serve it with a creamy texture in a cup.",
      ur: "جو، دودھ اور شہد سے بنی تلبینہ آئس کریم، ونیلا کے نرم ذائقے کے ساتھ۔ ہم اسے کریمی ساخت میں کپ میں پیش کرتے ہیں۔",
      id: "Es krim talbinah dari jelai, susu, dan madu, dengan rasa vanila yang lembut. Kami menyajikannya bertekstur krim dalam cup.",
      bn: "যব, দুধ ও মধু দিয়ে তৈরি তালবিনা আইসক্রিম, মোলায়েম ভ্যানিলা স্বাদে। আমরা এটি ক্রিমি টেক্সচারে কাপে পরিবেশন করি।",
      tr: "Arpa, süt ve balla yapılan, yumuşak vanilya aromalı talbinah dondurması. Kremamsı kıvamda, kapta sunuyoruz.",
      fa: "بستنی تلبینه با جو، شیر و عسل، با طعم ملایم وانیل. آن را با بافتی خامه‌ای در لیوان سرو می‌کنیم.",
      fr: "Glace à la talbinah préparée avec de l’orge, du lait et du miel, au doux parfum de vanille. Nous la servons onctueuse, en pot.",
      ms: "Ais krim talbinah daripada barli, susu dan madu, dengan perisa vanila yang lembut. Kami menghidangkannya dengan tekstur berkrim dalam cawan.",
      ru: "Мороженое из тальбины на ячмене, молоке и мёде, с мягким ванильным вкусом. Подаём кремовым, в стаканчике."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "mango-ice-cream-cup": {
    description: {
      ar: "آيس كريم بنكهة المانجا، يُقدّم في كوب.",
      en: "Mango-flavoured ice cream, served in a cup."
    },
    serving: {
      ar: "كوب",
      en: "Cup"
    }
  },
  "mango-ice-cream-biscuit": {
    description: {
      ar: "آيس كريم بنكهة المانجا، يُقدّم داخل بسكوت.",
      en: "Mango-flavoured ice cream, served in a cone."
    },
    serving: {
      ar: "بسكوت",
      en: "Cone"
    }
  },
  "mixed-mango-ice-cream-cup": {
    description: {
      ar: "آيس كريم يجمع بين المانجا والتلبينة، يُقدّم في كوب.",
      en: "Ice cream that brings together mango and talbinah, served in a cup."
    },
    serving: {
      ar: "كوب",
      en: "Cup"
    }
  },
  "mixed-mango-ice-cream-biscuit": {
    description: {
      ar: "آيس كريم يجمع بين المانجا والتلبينة، يُقدّم داخل بسكوت.",
      en: "Ice cream that brings together mango and talbinah, served in a cone."
    },
    serving: {
      ar: "بسكوت",
      en: "Cone"
    }
  },
  "cold-talbinah": {
    description: {
      ar: "تلبينة من الشعير والحليب والعسل بنكهة الفانيليا، نقدّمها باردة بقوام كريمي ناعم.",
      en: "Talbinah made from barley, milk and honey with a vanilla flavour. We serve it cold, with a smooth, creamy texture.",
      ur: "جو، دودھ اور شہد سے بنا تلبینہ، ونیلا کے ذائقے کے ساتھ؛ ہم اسے ٹھنڈا اور نرم کریمی ساخت میں پیش کرتے ہیں۔",
      id: "Talbinah dari jelai, susu, dan madu dengan rasa vanila, kami sajikan dingin dengan tekstur krim yang lembut.",
      bn: "যব, দুধ ও মধু দিয়ে তৈরি ভ্যানিলা স্বাদের তালবিনা, যা আমরা ঠান্ডা ও মোলায়েম ক্রিমি টেক্সচারে পরিবেশন করি।",
      tr: "Arpa, süt ve baldan yapılan vanilya aromalı talbinah; soğuk ve yumuşak, kremamsı kıvamda sunuyoruz.",
      fa: "تلبینه از جو، شیر و عسل با طعم وانیل، که آن را سرد و با بافتی خامه‌ای و نرم سرو می‌کنیم.",
      fr: "Talbinah à l’orge, au lait et au miel, parfumée à la vanille, servie froide avec une texture onctueuse et douce.",
      ms: "Talbinah daripada barli, susu dan madu berperisa vanila, kami hidangkan sejuk dengan tekstur berkrim yang lembut.",
      ru: "Тальбина на ячмене, молоке и мёде со вкусом ванили; подаём холодной, с нежной кремовой текстурой."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "hot-talbinah": {
    description: {
      ar: "تلبينة ساخنة من الشعير والحليب والعسل، ننكّهها بالهيل والقرفة ونزيّنها بالكاجو والبيكان المتبّل بالقرفة.",
      en: "Hot talbinah made from barley, milk and honey. We flavour it with cardamom and cinnamon and top it with cashews and cinnamon-spiced pecans.",
      ur: "جو، دودھ اور شہد سے بنا گرم تلبینہ؛ ہم اسے الائچی اور دارچینی سے مہکاتے ہیں اور کاجو اور دارچینی لگے پیکان سے سجاتے ہیں۔",
      id: "Talbinah panas dari jelai, susu, dan madu, kami beri aroma kapulaga dan kayu manis serta taburan kacang mete dan pecan berbumbu kayu manis.",
      bn: "যব, দুধ ও মধু দিয়ে তৈরি গরম তালবিনা; আমরা এতে এলাচ ও দারুচিনির সুগন্ধ দিই এবং কাজু ও দারুচিনি মাখানো পেকান বাদাম দিয়ে সাজাই।",
      tr: "Arpa, süt ve baldan yapılan sıcak talbinah; kakule ve tarçınla tatlandırıp kaju ve tarçınlı pekanla süslüyoruz.",
      fa: "تلبینه داغ از جو، شیر و عسل؛ آن را با هل و دارچین معطر می‌کنیم و با بادام هندی و پکان دارچینی تزئین می‌کنیم.",
      fr: "Talbinah chaude à l’orge, au lait et au miel, parfumée à la cardamome et à la cannelle, garnie de noix de cajou et de noix de pécan à la cannelle.",
      ms: "Talbinah panas daripada barli, susu dan madu, kami perisakan dengan buah pelaga dan kayu manis serta hias dengan gajus dan pecan berempah kayu manis.",
      ru: "Горячая тальбина на ячмене, молоке и мёде; ароматизируем кардамоном и корицей и украшаем кешью и пеканом с корицей."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "talbinah-matcha": {
    description: {
      ar: "نضيف الماتشا إلى تلبينة الشعير بالحليب والعسل، فتجتمع نكهة الشاي الأخضر مع قوام التلبينة الكريمي.",
      en: "We add matcha to barley talbinah with milk and honey, bringing together the flavour of green tea and the creamy texture of talbinah.",
      ur: "ہم جو کے تلبینہ میں دودھ اور شہد کے ساتھ ماچا شامل کرتے ہیں، یوں سبز چائے کا ذائقہ تلبینہ کی کریمی ساخت سے مل جاتا ہے۔",
      id: "Kami menambahkan matcha ke talbinah jelai dengan susu dan madu, sehingga rasa teh hijau berpadu dengan tekstur talbinah yang lembut.",
      bn: "দুধ ও মধুসহ যবের তালবিনায় আমরা ম্যাচা যোগ করি, ফলে সবুজ চায়ের স্বাদ তালবিনার ক্রিমি টেক্সচারের সাথে মেলে।",
      tr: "Arpa talbinahına süt ve balla birlikte matcha ekliyoruz; yeşil çay aroması talbinahın kremamsı dokusuyla buluşuyor.",
      fa: "ماچا را به تلبینه جو با شیر و عسل اضافه می‌کنیم تا طعم چای سبز با بافت خامه‌ای تلبینه همراه شود.",
      fr: "Nous ajoutons du matcha à la talbinah d’orge au lait et au miel : le goût du thé vert rencontre la texture onctueuse de la talbinah.",
      ms: "Kami menambah matcha ke dalam talbinah barli bersama susu dan madu, menggabungkan rasa teh hijau dengan tekstur talbinah yang berkrim.",
      ru: "Добавляем матчу к ячменной тальбине с молоком и мёдом: вкус зелёного чая сочетается с кремовой текстурой тальбины."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "hot-talbinah-one-liter": {
    description: {
      ar: "تلبينة ساخنة من الشعير والحليب والعسل بنكهة الهيل والقرفة، يعلوها الكاجو والبيكان المتبّل بالقرفة. نقدّمها في عبوة لتر للمشاركة.",
      en: "Hot talbinah made from barley, milk and honey with cardamom and cinnamon, topped with cashews and cinnamon-spiced pecans. We serve it in a one-litre container for sharing.",
      ur: "جو، دودھ اور شہد سے بنا گرم تلبینہ، الائچی اور دارچینی کے ذائقے کے ساتھ، اوپر کاجو اور دارچینی لگے پیکان۔ ہم اسے مل بانٹنے کے لیے ایک لیٹر کے برتن میں پیش کرتے ہیں۔",
      id: "Talbinah panas dari jelai, susu, dan madu dengan rasa kapulaga dan kayu manis, bertabur kacang mete dan pecan berbumbu kayu manis. Kami menyajikannya dalam wadah satu liter untuk dinikmati bersama.",
      bn: "যব, দুধ ও মধু দিয়ে তৈরি এলাচ ও দারুচিনির স্বাদের গরম তালবিনা, উপরে কাজু ও দারুচিনি মাখানো পেকান বাদাম। ভাগ করে খাওয়ার জন্য আমরা এটি এক লিটারের পাত্রে পরিবেশন করি।",
      tr: "Arpa, süt ve baldan yapılan, kakule ve tarçın aromalı sıcak talbinah; üzerinde kaju ve tarçınlı pekan. Paylaşmak için bir litrelik kapta sunuyoruz.",
      fa: "تلبینه داغ از جو، شیر و عسل با طعم هل و دارچین، با بادام هندی و پکان دارچینی روی آن. آن را در ظرف یک‌لیتری برای سهیم شدن سرو می‌کنیم.",
      fr: "Talbinah chaude à l’orge, au lait et au miel, parfumée à la cardamome et à la cannelle, garnie de noix de cajou et de noix de pécan à la cannelle. Servie dans un contenant d’un litre, à partager.",
      ms: "Talbinah panas daripada barli, susu dan madu berperisa buah pelaga dan kayu manis, ditabur gajus dan pecan berempah kayu manis. Kami menghidangkannya dalam bekas satu liter untuk dikongsi.",
      ru: "Горячая тальбина на ячмене, молоке и мёде со вкусом кардамона и корицы, сверху кешью и пекан с корицей. Подаём в литровой ёмкости, чтобы разделить с близкими."
    },
    serving: {
      ar: "عبوة؛ 1 لتر",
      en: "Container; 1 litre",
      ur: "برتن؛ 1 لیٹر",
      id: "Wadah; 1 liter",
      bn: "পাত্র; 1 লিটার",
      tr: "Kap; 1 litre",
      fa: "ظرف؛ 1 لیتر",
      fr: "Contenant ; 1 litre",
      ms: "Bekas; 1 liter",
      ru: "Ёмкость; 1 л"
    }
  },
  "lotus-cheesecake": {
    description: {
      ar: "ثلاث طبقات: قاعدة من البسكويت، وطبقة كريمية من التلبينة، وطبقة من اللوتس على الوجه.",
      en: "Three layers: a biscuit base, a creamy layer of talbinah, and a layer of Lotus on top.",
      ur: "تین تہیں: بسکٹ کی بنیاد، تلبینہ کی کریمی تہ، اور اوپر لوٹس کی تہ۔",
      id: "Tiga lapisan: dasar biskuit, lapisan talbinah yang lembut, dan lapisan Lotus di atasnya.",
      bn: "তিনটি স্তর: বিস্কুটের ভিত, তালবিনার ক্রিমি স্তর এবং উপরে লোটাসের স্তর।",
      tr: "Üç kat: bisküvi taban, kremamsı talbinah katmanı ve üstte bir kat Lotus.",
      fa: "سه لایه: پایه‌ای از بیسکویت، لایه‌ای خامه‌ای از تلبینه و لایه‌ای از لوتوس روی آن.",
      fr: "Trois couches : une base de biscuit, une couche onctueuse de talbinah et une couche de Lotus sur le dessus.",
      ms: "Tiga lapisan: tapak biskut, lapisan talbinah yang berkrim, dan lapisan Lotus di atasnya.",
      ru: "Три слоя: основа из печенья, кремовый слой тальбины и слой Lotus сверху."
    },
    serving: {
      ar: "علبة",
      en: "Pack",
      ur: "پیک",
      id: "Kemasan",
      bn: "প্যাক",
      tr: "Paket",
      fa: "بسته",
      fr: "Boîte",
      ms: "Pek",
      ru: "Упаковка"
    }
  },
  "dates-with-saweeg": {
    description: {
      ar: "حبات تمر نغطّيها بالخواضة، وهي صلصة السويق المدينية المصنوعة من الدخن المحمّص.",
      en: "Dates that we cover with khawadah, the Madinah saweeg sauce made from roasted millet.",
      ur: "کھجوریں جنہیں ہم خواضہ سے ڈھانپتے ہیں؛ خواضہ مدینے کی سویق چٹنی ہے جو بھنے ہوئے باجرے سے بنتی ہے۔",
      id: "Kurma yang kami lapisi dengan khawadah, saus saweeg khas Madinah yang dibuat dari jewawut sangrai.",
      bn: "খেজুর, যা আমরা খাওয়াদা দিয়ে ঢেকে দিই; খাওয়াদা হলো ভাজা কাউন দিয়ে তৈরি মদিনার সাওয়িক সস।",
      tr: "Kavrulmuş darıdan yapılan Medine usulü saweeg sosu khawadah ile kapladığımız hurmalar.",
      fa: "دانه‌های خرما که آن‌ها را با «خواضه» می‌پوشانیم؛ سس سوییق مدینه‌ای که از ارزن برشته تهیه می‌شود.",
      fr: "Des dattes que nous enrobons de khawadah, la sauce médinoise au saweeg, préparée à partir de millet torréfié.",
      ms: "Kurma yang kami salut dengan khawadah, sos saweeg khas Madinah yang dibuat daripada sekoi panggang.",
      ru: "Финики, которые мы покрываем хаваддой — мединским соусом из саввика, приготовленным из обжаренного проса."
    },
    serving: {
      ar: "علبة",
      en: "Pack",
      ur: "پیک",
      id: "Kemasan",
      bn: "প্যাক",
      tr: "Paket",
      fa: "بسته",
      fr: "Boîte",
      ms: "Pek",
      ru: "Упаковка"
    }
  },
  "damkah": {
    description: {
      ar: "حلى مديني من التمر المعجون بسويق الدخن المحمّص والسمن البرّي. تضيف المكسرات قرمشة خفيفة لكل قطعة.",
      en: "A Madinah sweet of dates kneaded with roasted millet saweeg and samn barri (traditional ghee). Nuts add a light crunch to every piece.",
      ur: "کھجور سے بنی مدینے کی ایک مٹھائی، جسے بھنے ہوئے باجرے کے سویق اور دیسی گھی (سمن بری) کے ساتھ گوندھا جاتا ہے۔ خشک میوے ہر ٹکڑے کو ہلکی خستگی دیتے ہیں۔",
      id: "Kudapan manis khas Madinah dari kurma yang diuleni dengan saweeg jewawut sangrai dan samn barri (minyak samin). Kacang memberi sedikit renyah pada setiap potongnya.",
      bn: "মদিনার একটি মিষ্টি, যা খেজুরকে ভাজা কাউনের সাওয়িক ও দেশি ঘি (সামন বাররি) দিয়ে মেখে তৈরি। বাদাম প্রতিটি টুকরোয় হালকা মচমচে ভাব যোগ করে।",
      tr: "Kavrulmuş darı saweeg'i ve samn barri (sade yağ) ile yoğrulan hurmadan yapılan bir Medine tatlısı. Kuruyemişler her parçaya hafif bir çıtırlık katar.",
      fa: "شیرینی مدینه‌ای از خرمای ورزداده با سوییق ارزن برشته و روغن حیوانی (سمن بری). آجیل به هر تکه کمی ترد بودن می‌دهد.",
      fr: "Douceur médinoise de dattes pétries avec du saweeg de millet torréfié et du samn barri (beurre clarifié). Les fruits à coque ajoutent un léger croquant à chaque morceau.",
      ms: "Manisan Madinah daripada kurma yang diuli bersama saweeg sekoi panggang dan samn barri (minyak sapi). Kacang memberi sedikit rangup pada setiap ketulan.",
      ru: "Мединская сладость из фиников, вымешанных с саввиком из обжаренного проса и топлёным маслом самн барри. Орехи придают каждому кусочку лёгкий хруст."
    },
    serving: {
      ar: "علبة؛ 8 قطع",
      en: "Pack; 8 pieces",
      ur: "پیک؛ 8 عدد",
      id: "Kemasan; 8 buah",
      bn: "প্যাক; 8টি",
      tr: "Paket; 8 adet",
      fa: "بسته؛ 8 عدد",
      fr: "Boîte ; 8 pièces",
      ms: "Pek; 8 biji",
      ru: "Упаковка; 8 шт."
    }
  },
  "saweeg-maamoul-box": {
    description: {
      ar: "٢٧ حبة معمول بعجينة الدخن المحمّص وحشوة التمر الطبيعي، مغلّفة وجاهزة للضيافة أو الإهداء.",
      en: "27 maamoul pieces made with roasted millet dough and a natural date filling, wrapped and ready for hosting or gifting.",
      ur: "بھنے ہوئے باجرے کے آٹے اور قدرتی کھجور کی بھرائی سے بنے معمول کے ۲۷ دانے، پیک شدہ اور مہمان نوازی یا تحفے کے لیے تیار۔",
      id: "27 buah maamoul dari adonan jewawut sangrai berisi kurma alami, dikemas dan siap untuk jamuan atau hadiah.",
      bn: "ভাজা কাউনের খামির ও প্রাকৃতিক খেজুরের পুরে তৈরি ২৭টি মামুল, মোড়ানো এবং আপ্যায়ন বা উপহারের জন্য প্রস্তুত।",
      tr: "Kavrulmuş darı hamuru ve doğal hurma dolgusuyla 27 adet maamoul; paketlenmiş, ikram veya hediye için hazır.",
      fa: "۲۷ عدد معمول با خمیر ارزن برشته و مغز خرمای طبیعی، بسته‌بندی‌شده و آماده برای پذیرایی یا هدیه.",
      fr: "27 maamouls à la pâte de millet torréfié, fourrés aux dattes naturelles, emballés et prêts à servir ou à offrir.",
      ms: "27 biji maamoul daripada doh sekoi panggang berinti kurma asli, dibungkus dan sedia untuk jamuan atau hadiah.",
      ru: "27 штук маамуля из теста на обжаренном просе с начинкой из натуральных фиников, в упаковке — готово к угощению или подарку."
    },
    serving: {
      ar: "بوكس؛ 27 حبة؛ حوالي 620 جرام",
      en: "Box; 27 pieces; about 620 g",
      ur: "باکس؛ 27 عدد؛ تقریباً 620 گرام",
      id: "Kotak; 27 buah; sekitar 620 g",
      bn: "বক্স; 27টি; প্রায় 620 গ্রাম",
      tr: "Kutu; 27 adet; yaklaşık 620 g",
      fa: "باکس؛ 27 عدد؛ حدود 620 گرم",
      fr: "Coffret ; 27 pièces ; environ 620 g",
      ms: "Kotak; 27 biji; kira-kira 620 g",
      ru: "Коробка; 27 шт.; около 620 г"
    }
  },
  "safawi-dates-nuts-box": {
    description: {
      ar: "٢٥ حبة من تمر الصفاوي، نحشو كل حبة بصلصة السويق والبيكان والكاجو المكرملين.",
      en: "25 Safawi dates. We fill each date with saweeg sauce and caramelised pecans and cashews.",
      ur: "صفاوی کھجور کے ۲۵ دانے؛ ہر دانے میں سویق چٹنی اور کیرامل کیے ہوئے پیکان اور کاجو بھرے جاتے ہیں۔",
      id: "25 butir kurma Safawi; setiap butir kami isi dengan saus saweeg serta pecan dan kacang mete karamel.",
      bn: "২৫টি সাফাওয়ি খেজুর; প্রতিটিতে আমরা সাওয়িক সস এবং ক্যারামেল করা পেকান ও কাজু বাদাম ভরে দিই।",
      tr: "25 adet Safawi hurması; her birini saweeg sosu ile karamelize pekan ve kajuyla dolduruyoruz.",
      fa: "۲۵ دانه خرمای صفاوی که هر دانه را با سس سوییق و پکان و بادام هندی کاراملی پر می‌کنیم.",
      fr: "25 dattes Safawi, chacune fourrée de sauce au saweeg et de noix de pécan et de cajou caramélisées.",
      ms: "25 biji kurma Safawi; setiap biji kami isi dengan sos saweeg serta pecan dan gajus berkaramel.",
      ru: "25 фиников Сафави; каждый мы начиняем соусом из саввика, карамелизованными пеканом и кешью."
    },
    serving: {
      ar: "بوكس؛ 25 حبة؛ مايعادل 400 جرام",
      en: "Box; 25 pieces; about 400 g",
      ur: "باکس؛ 25 عدد؛ تقریباً 400 گرام",
      id: "Kotak; 25 buah; sekitar 400 g",
      bn: "বক্স; 25টি; প্রায় 400 গ্রাম",
      tr: "Kutu; 25 adet; yaklaşık 400 g",
      fa: "باکس؛ 25 عدد؛ حدود 400 گرم",
      fr: "Coffret ; 25 pièces ; environ 400 g",
      ms: "Kotak; 25 biji; kira-kira 400 g",
      ru: "Коробка; 25 шт.; около 400 г"
    }
  },
  "date-pecan-tart-box": {
    description: {
      ar: "١٤ حبة تارت بعجينة البيكان المقرمشة وحشوة التمر الطرية، مرتّبة في بوكس للضيافة والمشاركة.",
      en: "14 tarts with a crisp pecan pastry and a soft date filling, arranged in a box for hosting and sharing."
    },
    serving: {
      ar: "بوكس؛ 14 حبة",
      en: "Box; 14 pieces"
    }
  },
  "pecan-basbousa-box": {
    description: {
      ar: "١٢ حبة من بسبوسة الدخن والبيكان بقوام طري، مرتّبة في بوكس للضيافة والمشاركة.",
      en: "12 pieces of soft millet and pecan basbousa, arranged in a box for hosting and sharing.",
      ur: "باجرے اور پیکان کی نرم بسبوسہ کے ۱۲ ٹکڑے، مہمان نوازی اور مل بانٹنے کے لیے باکس میں سجائے ہوئے۔",
      id: "12 potong basbousa jewawut dan pecan bertekstur lembut, ditata dalam kotak untuk jamuan dan berbagi.",
      bn: "কাউন ও পেকান বাদামের নরম বাসবুসার ১২টি টুকরো, আপ্যায়ন ও ভাগ করে খাওয়ার জন্য বক্সে সাজানো।",
      tr: "Yumuşak dokulu 12 parça darılı ve pekanlı basbousa; ikram ve paylaşım için kutuya dizilmiş.",
      fa: "۱۲ تکه بسبوسه ارزن و پکان با بافتی نرم، چیده‌شده در باکس برای پذیرایی و سهیم شدن.",
      fr: "12 morceaux de basbousa au millet et aux noix de pécan, à la texture moelleuse, disposés dans une boîte à servir et à partager.",
      ms: "12 ketul basbousa sekoi dan pecan bertekstur lembut, disusun dalam kotak untuk jamuan dan dikongsi.",
      ru: "12 кусочков нежной басбусы из проса с пеканом, уложенных в коробку для угощения и чтобы разделить с близкими."
    },
    serving: {
      ar: "بوكس؛ 12 حبة",
      en: "Box; 12 pieces",
      ur: "باکس؛ 12 عدد",
      id: "Kotak; 12 buah",
      bn: "বক্স; 12টি",
      tr: "Kutu; 12 adet",
      fa: "باکس؛ 12 عدد",
      fr: "Coffret ; 12 pièces",
      ms: "Kotak; 12 biji",
      ru: "Коробка; 12 шт."
    }
  },
  "sachet-box": {
    description: {
      ar: "١٢ ظرفًا من تلبينة الشعير العضوي بالهيل والقرفة. يحتوي كل ظرف على ٢٠ جم تكفي لتحضير كوب واحد.",
      en: "12 sachets of organic barley talbinah with cardamom and cinnamon. Each sachet holds 20 g, enough to prepare one cup.",
      ur: "الائچی اور دارچینی کے ساتھ نامیاتی جو کے تلبینہ کے ۱۲ ساشے۔ ہر ساشے میں ۲۰ گرام ہے جو ایک کپ کے لیے کافی ہے۔",
      id: "12 saset talbinah dari jelai organik dengan kapulaga dan kayu manis. Setiap saset berisi 20 g, cukup untuk satu cangkir.",
      bn: "এলাচ ও দারুচিনিসহ জৈব যবের তালবিনার ১২টি স্যাশে। প্রতিটি স্যাশেতে ২০ গ্রাম, এক কাপ তৈরির জন্য যথেষ্ট।",
      tr: "Kakule ve tarçınlı organik arpa talbinahından 12 saşe. Her saşe 20 g olup bir bardak için yeterlidir.",
      fa: "۱۲ ساشه تلبینه از جوی ارگانیک با هل و دارچین. هر ساشه ۲۰ گرم است و برای تهیه یک لیوان کافی است.",
      fr: "12 sachets de talbinah d’orge biologique à la cardamome et à la cannelle. Chaque sachet contient 20 g, de quoi préparer une tasse.",
      ms: "12 paket talbinah barli organik dengan buah pelaga dan kayu manis. Setiap paket mengandungi 20 g, cukup untuk satu cawan.",
      ru: "12 саше тальбины из органического ячменя с кардамоном и корицей. В каждом саше 20 г — на одну чашку."
    },
    serving: {
      ar: "بوكس؛ 12 ظرف؛ 20 جرام لكل ظرف",
      en: "Box; 12 sachets; 20 g each",
      ur: "باکس؛ 12 ساشے؛ 20 گرام ہر ایک",
      id: "Kotak; 12 saset; 20 g masing-masing",
      bn: "বক্স; 12টি স্যাশে; 20 গ্রাম প্রতিটি",
      tr: "Kutu; 12 saşe; 20 g her biri",
      fa: "باکس؛ 12 ساشه؛ 20 گرم هر کدام",
      fr: "Coffret ; 12 sachets ; 20 g chacun",
      ms: "Kotak; 12 paket; 20 g setiap satu",
      ru: "Коробка; 12 саше; по 20 г"
    }
  },
  "al-jabirah-box": {
    description: {
      ar: "عبوة تلبينة الجابرة (٢٥٠ جم)، وعسل (٩٠ جم)، وكوبان ورقيان للتقديم. يضمّ البوكس أيضًا ٣ أظرف مكسرات، كل منها ٤٥ جم: كاجو مكرمل، وبيكان مكرمل، وبيكان بالقرفة.",
      en: "A pack of Al Jabirah talbinah (250 g), honey (90 g) and two paper cups for serving. The box also includes 3 nut packs of 45 g each: caramelised cashews, caramelised pecans and cinnamon pecans.",
      ur: "الجبیرہ تلبینہ کا پیک (۲۵۰ گرام)، شہد (۹۰ گرام) اور پیش کرنے کے لیے دو کاغذی کپ۔ باکس میں ۴۵ گرام کے ۳ میوہ پیک بھی ہیں: کیرامل کاجو، کیرامل پیکان اور دارچینی والا پیکان۔",
      id: "Satu kemasan talbinah Al Jabirah (250 g), madu (90 g), dan dua gelas kertas untuk penyajian. Kotak ini juga berisi 3 kemasan kacang masing-masing 45 g: kacang mete karamel, pecan karamel, dan pecan kayu manis.",
      bn: "আল জাবিরাহ তালবিনার একটি প্যাকেট (২৫০ গ্রাম), মধু (৯০ গ্রাম) এবং পরিবেশনের জন্য দুটি কাগজের কাপ। বক্সে আরও আছে ৪৫ গ্রামের ৩টি বাদামের প্যাকেট: ক্যারামেল কাজু, ক্যারামেল পেকান এবং দারুচিনি পেকান।",
      tr: "Bir paket Al Jabirah talbinah (250 g), bal (90 g) ve servis için iki kâğıt bardak. Kutuda ayrıca her biri 45 g olan 3 kuruyemiş paketi bulunur: karamelize kaju, karamelize pekan ve tarçınlı pekan.",
      fa: "بسته تلبینه الجابره (۲۵۰ گرم)، عسل (۹۰ گرم) و دو لیوان کاغذی برای سرو. باکس همچنین ۳ بسته آجیل ۴۵ گرمی دارد: بادام هندی کاراملی، پکان کاراملی و پکان دارچینی.",
      fr: "Un paquet de talbinah Al Jabirah (250 g), du miel (90 g) et deux gobelets en papier pour le service. La boîte contient aussi 3 sachets de fruits à coque de 45 g chacun : noix de cajou caramélisées, noix de pécan caramélisées et noix de pécan à la cannelle.",
      ms: "Satu pek talbinah Al Jabirah (250 g), madu (90 g) dan dua cawan kertas untuk hidangan. Kotak ini juga mengandungi 3 pek kacang, setiap satu 45 g: gajus berkaramel, pecan berkaramel dan pecan kayu manis.",
      ru: "Упаковка тальбины Al Jabirah (250 г), мёд (90 г) и два бумажных стаканчика для подачи. В коробке также 3 пакетика орехов по 45 г: карамелизованные кешью, карамелизованный пекан и пекан с корицей."
    },
    serving: {
      ar: "بوكس؛ بودرة تلبينة 250 جرام؛ عسل 90 جرام؛ 3 أظرف مكسرات مختلفة 45 جرام لكل نوع؛ كوبان",
      en: "Box; 250 g talbinah powder; 90 g honey; 3 different nut packs, 45 g each; two cups",
      ur: "باکس؛ 250 گرام تلبینہ پاؤڈر؛ 90 گرام شہد؛ میوے کے 3 مختلف پیک، ہر ایک 45 گرام؛ دو کپ",
      id: "Kotak; 250 g bubuk talbinah; 90 g madu; 3 kemasan kacang berbeda, masing-masing 45 g; dua gelas",
      bn: "বক্স; 250 গ্রাম তালবিনা পাউডার; 90 গ্রাম মধু; 3টি ভিন্ন বাদামের প্যাক, প্রতিটি 45 গ্রাম; দুটি কাপ",
      tr: "Kutu; 250 g talbinah tozu; 90 g bal; 3 farklı kuruyemiş paketi, her biri 45 g; iki bardak",
      fa: "باکس؛ 250 گرم پودر تلبینه؛ 90 گرم عسل؛ 3 بسته آجیل مختلف، هر کدام 45 گرم؛ دو لیوان",
      fr: "Coffret ; 250 g de poudre de talbinah ; 90 g de miel ; 3 sachets de fruits à coque différents, 45 g chacun ; deux gobelets",
      ms: "Kotak; 250 g serbuk talbinah; 90 g madu; 3 pek kacang berlainan, setiap satu 45 g; dua cawan",
      ru: "Коробка; 250 г порошка тальбины; 90 г мёда; 3 разных пакетика орехов по 45 г; два стаканчика"
    }
  },
  "gift-box": {
    description: {
      ar: "اختر عبوتين من تلبينة الجابرة أو بودرة السويق، ونغلّفهما لك في بوكس بطابع مديني.",
      en: "Choose two packs of Al Jabirah talbinah or saweeg powder, and we wrap them for you in a box with a Madinah character.",
      ur: "الجبیرہ تلبینہ یا سویق پاؤڈر کے دو پیک منتخب کریں، ہم انہیں مدینے کے انداز والے باکس میں آپ کے لیے پیک کر دیتے ہیں۔",
      id: "Pilih dua kemasan talbinah Al Jabirah atau bubuk saweeg, dan kami membungkusnya untuk Anda dalam kotak bernuansa Madinah.",
      bn: "আল জাবিরাহ তালবিনা বা সাওয়িক পাউডারের দুটি প্যাকেট বেছে নিন, আমরা সেগুলো মদিনার আবহের একটি বক্সে আপনার জন্য মুড়ে দেব।",
      tr: "Al Jabirah talbinah veya saweeg tozundan iki paket seçin; sizin için Medine dokunuşlu bir kutuda paketleyelim.",
      fa: "دو بسته از تلبینه الجابره یا پودر سوییق انتخاب کنید تا آن‌ها را برایتان در باکسی با حال‌وهوای مدینه بسته‌بندی کنیم.",
      fr: "Choisissez deux paquets de talbinah Al Jabirah ou de poudre de saweeg : nous les emballons pour vous dans une boîte au style médinois.",
      ms: "Pilih dua pek talbinah Al Jabirah atau serbuk saweeg, dan kami membungkusnya untuk anda dalam kotak bercirikan Madinah.",
      ru: "Выберите две упаковки тальбины Al Jabirah или порошка саввика — мы упакуем их для вас в коробку в мединском стиле."
    },
    serving: {
      ar: "بوكس؛ عبوتان من اختيار العميل: بودرة تلبينة أو بودرة سويق",
      en: "Box; two packs of your choice: talbinah powder or saweeg powder",
      ur: "باکس؛ آپ کی پسند کے دو پیک: تلبینہ پاؤڈر یا سویق پاؤڈر",
      id: "Kotak; dua kemasan pilihan Anda: bubuk talbinah atau bubuk saweeg",
      bn: "বক্স; আপনার পছন্দের দুটি প্যাক: তালবিনা পাউডার বা সাওয়িক পাউডার",
      tr: "Kutu; seçiminize göre iki paket: talbinah tozu veya saweeg tozu",
      fa: "باکس؛ دو بسته به انتخاب شما: پودر تلبینه یا پودر سوییق",
      fr: "Coffret ; deux paquets au choix : poudre de talbinah ou poudre de saweeg",
      ms: "Kotak; dua pek pilihan anda: serbuk talbinah atau serbuk saweeg",
      ru: "Коробка; две упаковки на выбор: порошок тальбины или порошок саввика"
    }
  },
  "talbinah-powder-sachet": {
    description: {
      ar: "بودرة تلبينة من الشعير العضوي المطحون مع الهيل والقرفة. تكفي العبوة لتحضير نحو ١٢ كوبًا من التلبينة، بمقدار ٢٠ جم لكل كوب.",
      en: "Talbinah powder of ground organic barley with cardamom and cinnamon. One pack makes about 12 cups of talbinah, at 20 g per cup.",
      ur: "پسے ہوئے نامیاتی جو سے بنا تلبینہ پاؤڈر، الائچی اور دارچینی کے ساتھ۔ ایک پیک سے تقریباً ۱۲ کپ تلبینہ تیار ہوتا ہے، فی کپ ۲۰ گرام۔",
      id: "Bubuk talbinah dari jelai organik yang digiling dengan kapulaga dan kayu manis. Satu kemasan cukup untuk sekitar 12 cangkir talbinah, 20 g per cangkir.",
      bn: "এলাচ ও দারুচিনিসহ গুঁড়ো করা জৈব যবের তালবিনা পাউডার। এক প্যাকেটে প্রায় ১২ কাপ তালবিনা তৈরি হয়, প্রতি কাপে ২০ গ্রাম।",
      tr: "Kakule ve tarçınla öğütülmüş organik arpadan talbinah tozu. Bir paket, bardak başına 20 g ile yaklaşık 12 bardak talbinah için yeterlidir.",
      fa: "پودر تلبینه از جوی ارگانیک آسیاب‌شده با هل و دارچین. هر بسته برای تهیه حدود ۱۲ لیوان تلبینه کافی است، ۲۰ گرم برای هر لیوان.",
      fr: "Poudre de talbinah à base d’orge biologique moulue avec de la cardamome et de la cannelle. Un paquet permet de préparer environ 12 tasses de talbinah, à raison de 20 g par tasse.",
      ms: "Serbuk talbinah daripada barli organik yang dikisar bersama buah pelaga dan kayu manis. Satu pek cukup untuk kira-kira 12 cawan talbinah, 20 g bagi setiap cawan.",
      ru: "Порошок тальбины из молотого органического ячменя с кардамоном и корицей. Упаковки хватает примерно на 12 чашек тальбины, по 20 г на чашку."
    },
    serving: {
      ar: "ظرف؛ 250 جرام؛ حوالي 12 كوب",
      en: "Pack; 250 g; about 12 cups",
      ur: "پیک؛ 250 گرام؛ تقریباً 12 کپ",
      id: "Kemasan; 250 g; sekitar 12 cangkir",
      bn: "প্যাক; 250 গ্রাম; প্রায় 12 কাপ",
      tr: "Paket; 250 g; yaklaşık 12 bardak",
      fa: "بسته؛ 250 گرم؛ حدود 12 لیوان",
      fr: "Paquet ; 250 g ; environ 12 tasses",
      ms: "Pek; 250 g; kira-kira 12 cawan",
      ru: "Упаковка; 250 г; около 12 чашек"
    }
  },
  "saweeg-powder-sachet": {
    description: {
      ar: "دخن محمّص ومطحون لتحضير الخواضة، وهي صلصة السويق التي نقدّمها مع التمر. ويُستخدم أيضًا في المعمول والمشروبات.",
      en: "Roasted, ground millet for preparing khawadah, the saweeg sauce we serve with dates. It is also used in maamoul and drinks.",
      ur: "بھنا اور پسا ہوا باجرا، خواضہ تیار کرنے کے لیے؛ خواضہ وہ سویق چٹنی ہے جو ہم کھجور کے ساتھ پیش کرتے ہیں۔ یہ معمول اور مشروبات میں بھی استعمال ہوتا ہے۔",
      id: "Jewawut sangrai yang digiling untuk membuat khawadah, saus saweeg yang kami sajikan dengan kurma. Juga dipakai untuk maamoul dan minuman.",
      bn: "খাওয়াদা তৈরির জন্য ভাজা ও গুঁড়ো করা কাউন; খাওয়াদা হলো সেই সাওয়িক সস যা আমরা খেজুরের সাথে পরিবেশন করি। এটি মামুল ও পানীয়তেও ব্যবহৃত হয়।",
      tr: "Hurmayla sunduğumuz saweeg sosu khawadah'ı hazırlamak için kavrulmuş ve öğütülmüş darı. Maamoul ve içeceklerde de kullanılır.",
      fa: "ارزن برشته و آسیاب‌شده برای تهیه خواضه، سس سوییقی که با خرما سرو می‌کنیم. در معمول و نوشیدنی‌ها هم استفاده می‌شود.",
      fr: "Millet torréfié et moulu pour préparer la khawadah, la sauce au saweeg que nous servons avec les dattes. Il s’utilise aussi dans les maamouls et les boissons.",
      ms: "Sekoi panggang yang dikisar untuk menyediakan khawadah, sos saweeg yang kami hidangkan bersama kurma. Ia juga digunakan dalam maamoul dan minuman.",
      ru: "Обжаренное молотое просо для приготовления хавадды — соуса из саввика, который мы подаём с финиками. Используется также в маамуле и напитках."
    },
    serving: {
      ar: "ظرف؛ 250 جرام",
      en: "Pack; 250 g",
      ur: "پیک؛ 250 گرام",
      id: "Kemasan; 250 g",
      bn: "প্যাক; 250 গ্রাম",
      tr: "Paket; 250 g",
      fa: "بسته؛ 250 گرم",
      fr: "Paquet ; 250 g",
      ms: "Pek; 250 g",
      ru: "Упаковка; 250 г"
    }
  },
  "talbinah-sachets": {
    description: {
      ar: "حصة واحدة من تلبينة الشعير العضوي بالهيل والقرفة. حرّك محتوى الظرف مع ٢٥٠ مل من الحليب البارد على نار هادئة لمدة ٥ دقائق.",
      en: "One serving of organic barley talbinah with cardamom and cinnamon. Stir the sachet into 250 ml of cold milk over low heat for 5 minutes."
    },
    serving: {
      ar: "ظرف؛ 20 جرام؛ حصة واحدة",
      en: "Sachet; 20 g; one serving"
    }
  },
  "mixed-nuts-sachet": {
    description: {
      ar: "مزيج مجروش من البيكان والكاجو المكرملين، يضيف قرمشة إلى التلبينة والحلويات.",
      en: "A crushed mix of caramelised pecans and cashews that adds crunch to talbinah and desserts.",
      ur: "کیرامل کیے ہوئے پیکان اور کاجو کا کُٹا ہوا آمیزہ، جو تلبینہ اور میٹھوں کو خستگی دیتا ہے۔",
      id: "Campuran pecan dan kacang mete karamel yang ditumbuk kasar, menambah renyah pada talbinah dan hidangan penutup.",
      bn: "ক্যারামেল করা পেকান ও কাজু বাদামের ভাঙা মিশ্রণ, যা তালবিনা ও মিষ্টান্নে মচমচে ভাব যোগ করে।",
      tr: "Talbinah ve tatlılara çıtırlık katan, iri çekilmiş karamelize pekan ve kaju karışımı.",
      fa: "مخلوطی خردشده از پکان و بادام هندی کاراملی که به تلبینه و دسرها تردی می‌دهد.",
      fr: "Mélange concassé de noix de pécan et de noix de cajou caramélisées, qui apporte du croquant à la talbinah et aux desserts.",
      ms: "Campuran pecan dan gajus berkaramel yang ditumbuk kasar, menambah rangup pada talbinah dan pencuci mulut.",
      ru: "Дроблёная смесь карамелизованных пекана и кешью, добавляющая хруст тальбине и десертам."
    },
    serving: {
      ar: "ظرف؛ 45 جرام",
      en: "Pack; 45 g",
      ur: "پیک؛ 45 گرام",
      id: "Kemasan; 45 g",
      bn: "প্যাক; 45 গ্রাম",
      tr: "Paket; 45 g",
      fa: "بسته؛ 45 گرم",
      fr: "Sachet ; 45 g",
      ms: "Pek; 45 g",
      ru: "Упаковка; 45 г"
    }
  },
  "saudi-coffee-cup": {
    description: {
      ar: "قهوة سعودية نُحضّرها من البن والهيل ونقدّمها ساخنة في كوب.",
      en: "Saudi coffee that we prepare from coffee beans and cardamom and serve hot in a cup."
    },
    serving: {
      ar: "كوب",
      en: "Cup"
    }
  },
  "saudi-coffee-dallah-with-sweets": {
    description: {
      ar: "دلة قهوة بالهيل مع تمر وسويق و٣ حبات معمول. اختر معها علبة من قطعتين: بسبوسة بيكان أو تارت تمر.",
      en: "A dallah of cardamom coffee with dates and saweeg and 3 maamoul pieces. Choose a two-piece pack to go with it: pecan basbousa or date tart."
    },
    serving: {
      ar: "دلة مع حلى",
      en: "Dallah with sweets"
    }
  },
  "water": {
    description: {
      ar: "عبوة مياه للشرب بسعة ٣٣٠ مل.",
      en: "A 330 ml bottle of drinking water."
    },
    serving: {
      ar: "عبوة؛ 330 مل",
      en: "Bottle; 330 ml"
    }
  },
  "maamoul": {
    description: {
      ar: "٥ حبات معمول من دقيق الدخن المحمّص بحشوة التمر الطبيعي، لتقديمها مع القهوة.",
      en: "5 maamoul pieces made from roasted millet flour with a natural date filling, to serve with coffee."
    },
    serving: {
      ar: "علبة؛ 5 قطع",
      en: "Pack; 5 pieces"
    }
  },
  "tart": {
    description: {
      ar: "قطعتان من تارت التمر، تجمعان بين قرمشة عجينة البيكان وطراوة حشوة التمر.",
      en: "Two date tarts that combine a crisp pecan pastry with a soft date filling."
    },
    serving: {
      ar: "علبة؛ قطعتين",
      en: "Pack; 2 pieces"
    }
  },
  "basbousa": {
    description: {
      ar: "قطعتان من بسبوسة الدخن بقوام طري ونكهة البيكان.",
      en: "Two pieces of soft millet basbousa with a pecan flavour."
    },
    serving: {
      ar: "علبة؛ قطعتين",
      en: "Pack; 2 pieces"
    }
  },
  "chocolate-ice-cream-cup": {
    description: {
      ar: "آيس كريم التلبينة بالشعير والحليب والعسل، بنكهة الشوكولاتة الغنية. نقدّمه بقوام كريمي في كوب.",
      en: "Talbinah ice cream made with barley, milk and honey, with a rich chocolate flavour. We serve it with a creamy texture in a cup.",
      ur: "جو، دودھ اور شہد سے بنی تلبینہ آئس کریم، چاکلیٹ کے بھرپور ذائقے کے ساتھ۔ ہم اسے کریمی ساخت میں کپ میں پیش کرتے ہیں۔",
      id: "Es krim talbinah dari jelai, susu, dan madu, dengan rasa cokelat yang kaya. Kami menyajikannya bertekstur krim dalam cup.",
      bn: "যব, দুধ ও মধু দিয়ে তৈরি তালবিনা আইসক্রিম, গাঢ় চকলেট স্বাদে। আমরা এটি ক্রিমি টেক্সচারে কাপে পরিবেশন করি।",
      tr: "Arpa, süt ve balla yapılan, yoğun çikolata aromalı talbinah dondurması. Kremamsı kıvamda, kapta sunuyoruz.",
      fa: "بستنی تلبینه با جو، شیر و عسل، با طعم غلیظ شکلات. آن را با بافتی خامه‌ای در لیوان سرو می‌کنیم.",
      fr: "Glace à la talbinah préparée avec de l’orge, du lait et du miel, au riche parfum de chocolat. Nous la servons onctueuse, en pot.",
      ms: "Ais krim talbinah daripada barli, susu dan madu, dengan perisa coklat yang pekat. Kami menghidangkannya dengan tekstur berkrim dalam cawan.",
      ru: "Мороженое из тальбины на ячмене, молоке и мёде, с насыщенным шоколадным вкусом. Подаём кремовым, в стаканчике."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "mixed-ice-cream-cup": {
    description: {
      ar: "نجمع الفانيليا والشوكولاتة في كوب واحد من آيس كريم التلبينة المحضّر بالشعير والحليب والعسل.",
      en: "We bring vanilla and chocolate together in one cup of talbinah ice cream, made with barley, milk and honey.",
      ur: "جو، دودھ اور شہد سے بنی تلبینہ آئس کریم کے ایک کپ میں ہم ونیلا اور چاکلیٹ کو یکجا کرتے ہیں۔",
      id: "Kami memadukan vanila dan cokelat dalam satu cup es krim talbinah yang dibuat dari jelai, susu, dan madu.",
      bn: "যব, দুধ ও মধু দিয়ে তৈরি তালবিনা আইসক্রিমের এক কাপে আমরা ভ্যানিলা ও চকলেট একসাথে দিই।",
      tr: "Arpa, süt ve balla hazırlanan talbinah dondurmasında vanilya ile çikolatayı tek bir kapta buluşturuyoruz.",
      fa: "وانیل و شکلات را در یک لیوان بستنی تلبینه که با جو، شیر و عسل تهیه شده کنار هم می‌آوریم.",
      fr: "Nous réunissons vanille et chocolat dans un même pot de glace à la talbinah, préparée avec de l’orge, du lait et du miel.",
      ms: "Kami menggabungkan vanila dan coklat dalam satu cawan ais krim talbinah yang dibuat daripada barli, susu dan madu.",
      ru: "Соединяем ваниль и шоколад в одном стаканчике мороженого из тальбины, приготовленного на ячмене, молоке и мёде."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "madini-crepe-cheese": {
    description: {
      ar: "كريب ساخن نحشوه بثلاثة أنواع من الجبن: الموزاريلا والقشقوان والشيدر، ونضيف إليه الدقّة المدينية.",
      en: "A hot crepe that we fill with three kinds of cheese: mozzarella, kashkaval and cheddar, and finish with Madini daqqa.",
      ur: "گرم کریپ جس میں ہم تین قسم کا پنیر بھرتے ہیں: موزریلا، قشقوان اور چیڈر، اور اس میں مدینی دقہ شامل کرتے ہیں۔",
      id: "Crepe hangat yang kami isi dengan tiga jenis keju: mozzarella, kashkaval, dan cheddar, lalu kami tambahkan daqqa Madinah.",
      bn: "গরম ক্রেপ, যাতে আমরা তিন ধরনের পনির ভরি: মোজারেলা, কাশকাভাল ও চেডার, আর যোগ করি মদিনার দাক্কা।",
      tr: "Üç çeşit peynirle doldurduğumuz sıcak krep: mozzarella, kaşar ve çedar; üzerine Medine usulü daqqa ekliyoruz.",
      fa: "کرپ داغ که آن را با سه نوع پنیر پر می‌کنیم: موزارلا، قشقوان و چدار، و «دقه مدینه‌ای» به آن اضافه می‌کنیم.",
      fr: "Crêpe chaude garnie de trois fromages : mozzarella, kashkaval et cheddar, relevée de daqqa médinoise.",
      ms: "Krep panas yang kami isi dengan tiga jenis keju: mozzarella, kashkaval dan cheddar, serta ditambah daqqa Madinah.",
      ru: "Горячий креп с тремя видами сыра: моцарелла, кашкавал и чеддер, с добавлением мединской дакки."
    },
    serving: {
      ar: "حبة",
      en: "One piece",
      ur: "ایک عدد",
      id: "Satu buah",
      bn: "একটি",
      tr: "Tek adet",
      fa: "یک عدد",
      fr: "Une pièce",
      ms: "Satu biji",
      ru: "1 шт."
    }
  },
  "madini-crepe-signature": {
    description: {
      ar: "كريب بحشوة من دبس السكّر المنكّه بالهيل، على الطريقة المدينية.",
      en: "A crepe filled with cardamom-flavoured sugar molasses, made the Madinah way.",
      ur: "الائچی کے ذائقے والے چینی کے شیرے (دبس السکر) سے بھرا کریپ، مدینے کے انداز میں۔",
      id: "Crepe berisi molase gula beraroma kapulaga, ala Madinah.",
      bn: "এলাচের স্বাদযুক্ত চিনির ঝোলাগুড় (দিবস আস-সুক্কার) ভরা ক্রেপ, মদিনার ধাঁচে।",
      tr: "Kakule aromalı şeker pekmeziyle doldurulmuş, Medine usulü krep.",
      fa: "کرپ با مغزی از شیره شکر معطر به هل، به سبک مدینه.",
      fr: "Crêpe garnie de mélasse de sucre parfumée à la cardamome, à la manière médinoise.",
      ms: "Krep berinti molases gula berperisa buah pelaga, cara Madinah.",
      ru: "Креп с начинкой из сахарной патоки со вкусом кардамона, по-медински."
    },
    serving: {
      ar: "حبة",
      en: "One piece",
      ur: "ایک عدد",
      id: "Satu buah",
      bn: "একটি",
      tr: "Tek adet",
      fa: "یک عدد",
      fr: "Une pièce",
      ms: "Satu biji",
      ru: "1 шт."
    }
  },
  "saudi-coffee-dallah": {
    description: {
      ar: "قهوة سعودية بالهيل، نقدّمها ساخنة في دلة تناسب جلسات الضيافة.",
      en: "Saudi coffee with cardamom, served hot in a dallah suited to gatherings."
    },
    serving: {
      ar: "دلة",
      en: "Dallah"
    }
  },
  "tea-extra": {
    description: {
      ar: "شاهي أحمر على الطريقة التقليدية، نقدّمه ساخنًا في كوب.",
      en: "Black tea made the traditional way, served hot in a cup."
    },
    serving: {
      ar: "كوب",
      en: "Cup"
    }
  },
  "tea-flask": {
    description: {
      ar: "شاهي أحمر نقدّمه في ثلاجة بسعة لتر واحد، تحفظ حرارته أثناء التقديم.",
      en: "Black tea served in a one-litre thermos that keeps it hot while serving."
    },
    serving: {
      ar: "ثلاجة؛ مايعادل 1000 مل",
      en: "Thermos; about 1,000 ml"
    }
  },
  "pecan-basbousa": {
    description: {
      ar: "قطعتان من بسبوسة الدخن بقوام طري ونكهة البيكان.",
      en: "Two pieces of soft millet basbousa with a pecan flavour.",
      ur: "باجرے کی بسبوسہ کے دو ٹکڑے، نرم ساخت اور پیکان کے ذائقے کے ساتھ۔",
      id: "Dua potong basbousa jewawut bertekstur lembut dengan rasa pecan.",
      bn: "নরম টেক্সচার ও পেকান বাদামের স্বাদের কাউনের বাসবুসার দুটি টুকরো।",
      tr: "Yumuşak dokulu, pekan aromalı iki parça darı basbousa.",
      fa: "دو تکه بسبوسه ارزن با بافتی نرم و طعم پکان.",
      fr: "Deux morceaux de basbousa au millet, à la texture moelleuse et au goût de noix de pécan.",
      ms: "Dua ketul basbousa sekoi bertekstur lembut dengan perisa pecan.",
      ru: "Два кусочка басбусы из проса с нежной текстурой и вкусом пекана."
    },
    serving: {
      ar: "علبة؛ قطعتين",
      en: "Pack; 2 pieces",
      ur: "پیک؛ 2 عدد",
      id: "Kemasan; 2 buah",
      bn: "প্যাক; 2টি",
      tr: "Paket; 2 adet",
      fa: "بسته؛ 2 عدد",
      fr: "Boîte ; 2 pièces",
      ms: "Pek; 2 biji",
      ru: "Упаковка; 2 шт."
    }
  },
  "date-tart": {
    description: {
      ar: "قطعتان من تارت التمر، تجمعان بين قرمشة عجينة البيكان وطراوة حشوة التمر.",
      en: "Two date tarts that combine a crisp pecan pastry with a soft date filling.",
      ur: "کھجور ٹارٹ کے دو ٹکڑے، جن میں پیکان کے خستہ آٹے اور کھجور کی نرم بھرائی کا امتزاج ہے۔",
      id: "Dua tart kurma yang memadukan renyahnya adonan pecan dengan lembutnya isian kurma.",
      bn: "দুটি খেজুরের টার্ট, যাতে পেকান বাদামের মচমচে খামির ও খেজুরের নরম পুর একসাথে।",
      tr: "Çıtır pekan hamuru ile yumuşak hurma dolgusunu buluşturan iki hurmalı tart.",
      fa: "دو تکه تارت خرما که ترد بودن خمیر پکان و نرمی مغز خرما را با هم دارند.",
      fr: "Deux tartes aux dattes qui associent le croquant d’une pâte aux noix de pécan au fondant d’une garniture de dattes.",
      ms: "Dua tart kurma yang menggabungkan kerangupan doh pecan dengan kelembutan inti kurma.",
      ru: "Два тарта с финиками, сочетающие хрустящее тесто с пеканом и нежную финиковую начинку."
    },
    serving: {
      ar: "علبة؛ قطعتين",
      en: "Pack; 2 pieces",
      ur: "پیک؛ 2 عدد",
      id: "Kemasan; 2 buah",
      bn: "প্যাক; 2টি",
      tr: "Paket; 2 adet",
      fa: "بسته؛ 2 عدد",
      fr: "Boîte ; 2 pièces",
      ms: "Pek; 2 biji",
      ru: "Упаковка; 2 шт."
    }
  },
  "saweeg-maamoul": {
    description: {
      ar: "٥ حبات معمول من دقيق الدخن المحمّص بحشوة التمر الطبيعي، لتقديمها مع القهوة.",
      en: "5 maamoul pieces made from roasted millet flour with a natural date filling, to serve with coffee.",
      ur: "بھنے ہوئے باجرے کے آٹے سے بنے معمول کے ۵ دانے، قدرتی کھجور کی بھرائی کے ساتھ، قہوے کے ساتھ پیش کرنے کے لیے۔",
      id: "5 buah maamoul dari tepung jewawut sangrai berisi kurma alami, untuk disajikan bersama kopi.",
      bn: "ভাজা কাউনের আটায় তৈরি, প্রাকৃতিক খেজুরের পুরভরা ৫টি মামুল, কফির সাথে পরিবেশনের জন্য।",
      tr: "Doğal hurma dolgulu, kavrulmuş darı unundan 5 adet maamoul; kahveyle sunmak için.",
      fa: "۵ عدد معمول از آرد ارزن برشته با مغز خرمای طبیعی، برای سرو همراه قهوه.",
      fr: "5 maamouls à la farine de millet torréfié, fourrés aux dattes naturelles, à servir avec le café.",
      ms: "5 biji maamoul daripada tepung sekoi panggang berinti kurma asli, untuk dihidangkan bersama kopi.",
      ru: "5 штук маамуля из муки обжаренного проса с начинкой из натуральных фиников — к кофе."
    },
    serving: {
      ar: "علبة؛ 5 قطع",
      en: "Pack; 5 pieces",
      ur: "پیک؛ 5 عدد",
      id: "Kemasan; 5 buah",
      bn: "প্যাক; 5টি",
      tr: "Paket; 5 adet",
      fa: "بسته؛ 5 عدد",
      fr: "Boîte ; 5 pièces",
      ms: "Pek; 5 biji",
      ru: "Упаковка; 5 шт."
    }
  },
  "saudi-coffee": {
    description: {
      ar: "قهوة سعودية نُحضّرها من البن والهيل ونقدّمها ساخنة في كوب.",
      en: "Saudi coffee that we prepare from coffee beans and cardamom and serve hot in a cup.",
      ur: "سعودی کافی جو ہم کافی کے بیجوں اور الائچی سے تیار کر کے کپ میں گرم پیش کرتے ہیں۔",
      id: "Kopi Saudi yang kami buat dari biji kopi dan kapulaga, disajikan panas dalam cup.",
      bn: "কফি বিন ও এলাচ দিয়ে আমাদের তৈরি সৌদি কফি, কাপে গরম পরিবেশন করা হয়।",
      tr: "Kahve çekirdeği ve kakuleyle hazırlayıp kapta sıcak sunduğumuz Suudi kahvesi.",
      fa: "قهوه سعودی که آن را از قهوه و هل تهیه می‌کنیم و داغ در لیوان سرو می‌کنیم.",
      fr: "Café saoudien préparé avec du café et de la cardamome, servi chaud en gobelet.",
      ms: "Kopi Saudi yang kami sediakan daripada biji kopi dan buah pelaga, dihidangkan panas dalam cawan.",
      ru: "Саудовский кофе, который мы готовим из кофе и кардамона и подаём горячим в стаканчике."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "turkish-coffee-plain": {
    description: {
      ar: "قهوة تركية تُقدّم بدون حليب.",
      en: "Turkish coffee, served without milk.",
      ur: "ترکی کافی، دودھ کے بغیر پیش کی جاتی ہے۔",
      id: "Kopi Turki, disajikan tanpa susu.",
      bn: "তুর্কি কফি, দুধ ছাড়া পরিবেশন করা হয়।",
      tr: "Sütsüz servis edilen Türk kahvesi.",
      fa: "قهوه ترک، بدون شیر سرو می‌شود.",
      fr: "Café turc, servi sans lait.",
      ms: "Kopi Turki, dihidangkan tanpa susu.",
      ru: "Турецкий кофе, подаётся без молока."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "turkish-coffee-with-milk": {
    description: {
      ar: "قهوة تركية تُحضّر بالحليب.",
      en: "Turkish coffee prepared with milk.",
      ur: "ترکی کافی، دودھ کے ساتھ تیار کی جاتی ہے۔",
      id: "Kopi Turki yang dibuat dengan susu.",
      bn: "দুধ দিয়ে তৈরি তুর্কি কফি।",
      tr: "Sütle hazırlanan Türk kahvesi.",
      fa: "قهوه ترک، با شیر تهیه می‌شود.",
      fr: "Café turc préparé avec du lait.",
      ms: "Kopi Turki yang disediakan dengan susu.",
      ru: "Турецкий кофе, приготовленный с молоком."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "coffee-of-the-day-hot": {
    description: {
      ar: "نُحضّر قهوة اليوم من بنّ إثيوبي أو كولومبي، بحسب المحصول المختار لهذا اليوم. نقدّمها ساخنة في كوب.",
      en: "We prepare the coffee of the day from Ethiopian or Colombian beans, depending on the harvest chosen for that day. We serve it hot in a cup.",
      ur: "آج کی کافی ہم ایتھوپیا یا کولمبیا کی کافی سے تیار کرتے ہیں، اس دن کے منتخب کردہ فصل کے مطابق۔ ہم اسے کپ میں گرم پیش کرتے ہیں۔",
      id: "Kami membuat kopi hari ini dari biji kopi Etiopia atau Kolombia, sesuai hasil panen yang dipilih untuk hari itu. Kami menyajikannya panas dalam cup.",
      bn: "আজকের কফি আমরা ইথিওপিয়া বা কলম্বিয়ার কফি বিন দিয়ে তৈরি করি, সেদিনের জন্য বাছাই করা ফসল অনুযায়ী। আমরা এটি কাপে গরম পরিবেশন করি।",
      tr: "Günün kahvesini, o gün için seçilen hasada göre Etiyopya veya Kolombiya çekirdeklerinden hazırlıyoruz. Kapta sıcak sunuyoruz.",
      fa: "قهوه روز را از دانه‌های قهوه اتیوپی یا کلمبیا تهیه می‌کنیم، بسته به محصولی که برای آن روز انتخاب شده است. آن را داغ در لیوان سرو می‌کنیم.",
      fr: "Nous préparons le café du jour avec des grains d’Éthiopie ou de Colombie, selon la récolte choisie ce jour-là. Servi chaud en gobelet.",
      ms: "Kami menyediakan kopi hari ini daripada biji kopi Ethiopia atau Colombia, mengikut hasil tuaian yang dipilih untuk hari itu. Kami menghidangkannya panas dalam cawan.",
      ru: "Кофе дня готовим из эфиопских или колумбийских зёрен — в зависимости от урожая, выбранного на этот день. Подаём горячим в стаканчике."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "coffee-of-the-day-cold": {
    description: {
      ar: "نُحضّر قهوة اليوم من بنّ إثيوبي أو كولومبي، بحسب المحصول المختار لهذا اليوم. نقدّمها باردة في كوب.",
      en: "We prepare the coffee of the day from Ethiopian or Colombian beans, depending on the harvest chosen for that day. We serve it cold in a cup.",
      ur: "آج کی کافی ہم ایتھوپیا یا کولمبیا کی کافی سے تیار کرتے ہیں، اس دن کے منتخب کردہ فصل کے مطابق۔ ہم اسے کپ میں ٹھنڈا پیش کرتے ہیں۔",
      id: "Kami membuat kopi hari ini dari biji kopi Etiopia atau Kolombia, sesuai hasil panen yang dipilih untuk hari itu. Kami menyajikannya dingin dalam cup.",
      bn: "আজকের কফি আমরা ইথিওপিয়া বা কলম্বিয়ার কফি বিন দিয়ে তৈরি করি, সেদিনের জন্য বাছাই করা ফসল অনুযায়ী। আমরা এটি কাপে ঠান্ডা পরিবেশন করি।",
      tr: "Günün kahvesini, o gün için seçilen hasada göre Etiyopya veya Kolombiya çekirdeklerinden hazırlıyoruz. Kapta soğuk sunuyoruz.",
      fa: "قهوه روز را از دانه‌های قهوه اتیوپی یا کلمبیا تهیه می‌کنیم، بسته به محصولی که برای آن روز انتخاب شده است. آن را سرد در لیوان سرو می‌کنیم.",
      fr: "Nous préparons le café du jour avec des grains d’Éthiopie ou de Colombie, selon la récolte choisie ce jour-là. Servi froid en gobelet.",
      ms: "Kami menyediakan kopi hari ini daripada biji kopi Ethiopia atau Colombia, mengikut hasil tuaian yang dipilih untuk hari itu. Kami menghidangkannya sejuk dalam cawan.",
      ru: "Кофе дня готовим из эфиопских или колумбийских зёрен — в зависимости от урожая, выбранного на этот день. Подаём холодным в стаканчике."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "tea": {
    description: {
      ar: "شاهي أحمر على الطريقة التقليدية، نقدّمه ساخنًا في كوب.",
      en: "Black tea made the traditional way, served hot in a cup.",
      ur: "روایتی طریقے سے بنی سیاہ چائے، جو ہم کپ میں گرم پیش کرتے ہیں۔",
      id: "Teh hitam dengan cara tradisional, disajikan panas dalam cup.",
      bn: "প্রচলিত পদ্ধতিতে তৈরি লাল চা (কালো চা), কাপে গরম পরিবেশন করা হয়।",
      tr: "Geleneksel usulde demlenmiş siyah çay, kapta sıcak sunulur.",
      fa: "چای سیاه به روش سنتی که داغ در لیوان سرو می‌کنیم.",
      fr: "Thé noir préparé de façon traditionnelle, servi chaud en gobelet.",
      ms: "Teh hitam cara tradisional, dihidangkan panas dalam cawan.",
      ru: "Чёрный чай, заваренный по традиции, подаётся горячим в стаканчике."
    },
    serving: {
      ar: "كوب",
      en: "Cup",
      ur: "کپ",
      id: "Cup",
      bn: "কাপ",
      tr: "Kap",
      fa: "لیوان",
      fr: "Gobelet",
      ms: "Cawan",
      ru: "Стаканчик"
    }
  },
  "tea-thermos": {
    description: {
      ar: "شاهي أحمر نقدّمه في ثلاجة بسعة لتر واحد، تحفظ حرارته أثناء التقديم.",
      en: "Black tea served in a one-litre thermos that keeps it hot while serving.",
      ur: "سیاہ چائے جو ہم ایک لیٹر کے تھرمس میں پیش کرتے ہیں، جو پیش کرتے وقت اسے گرم رکھتا ہے۔",
      id: "Teh hitam yang kami sajikan dalam termos satu liter yang menjaga teh tetap panas selama disajikan.",
      bn: "এক লিটারের ফ্লাস্কে পরিবেশিত লাল চা (কালো চা); ফ্লাস্কটি পরিবেশনের সময় চা গরম রাখে।",
      tr: "Servis sırasında sıcaklığını koruyan bir litrelik termosta sunduğumuz siyah çay.",
      fa: "چای سیاه که در فلاسک یک‌لیتری سرو می‌کنیم؛ فلاسک چای را هنگام پذیرایی گرم نگه می‌دارد.",
      fr: "Thé noir servi dans un thermos d’un litre qui le garde chaud pendant le service.",
      ms: "Teh hitam yang kami hidangkan dalam termos satu liter yang mengekalkan kepanasannya semasa dihidangkan.",
      ru: "Чёрный чай в литровом термосе, который сохраняет его горячим во время подачи."
    },
    serving: {
      ar: "ثلاجة؛ مايعادل 1000 مل",
      en: "Thermos; about 1,000 ml",
      ur: "تھرمس؛ تقریباً 1,000 ملی لیٹر",
      id: "Termos; sekitar 1.000 ml",
      bn: "ফ্লাস্ক; প্রায় 1,000 মিলি",
      tr: "Termos; yaklaşık 1.000 ml",
      fa: "فلاسک؛ حدود 1,000 میلی‌لیتر",
      fr: "Thermos ; environ 1 000 ml",
      ms: "Termos; kira-kira 1,000 ml",
      ru: "Термос; около 1 000 мл"
    }
  },
  "bottled-water": {
    description: {
      ar: "عبوة مياه للشرب بسعة ٣٣٠ مل.",
      en: "A 330 ml bottle of drinking water.",
      ur: "۳۳۰ ملی لیٹر پینے کے پانی کی بوتل۔",
      id: "Sebotol air minum 330 ml.",
      bn: "৩৩০ মিলি পানীয় জলের একটি বোতল।",
      tr: "330 ml içme suyu şişesi.",
      fa: "یک بطری آب آشامیدنی ۳۳۰ میلی‌لیتری.",
      fr: "Une bouteille d’eau potable de 330 ml.",
      ms: "Sebotol air minuman 330 ml.",
      ru: "Бутылка питьевой воды 330 мл."
    },
    serving: {
      ar: "عبوة؛ 330 مل",
      en: "Bottle; 330 ml",
      ur: "بوتل؛ 330 ملی لیٹر",
      id: "Botol; 330 ml",
      bn: "বোতল; 330 মিলি",
      tr: "Şişe; 330 ml",
      fa: "بطری؛ 330 میلی‌لیتر",
      fr: "Bouteille ; 330 ml",
      ms: "Botol; 330 ml",
      ru: "Бутылка; 330 мл"
    }
  },
  "al-jabirah-sachet": {
    description: {
      ar: "حصة واحدة من تلبينة الشعير العضوي بالهيل والقرفة. حرّك محتوى الظرف مع ٢٥٠ مل من الحليب البارد على نار هادئة لمدة ٥ دقائق.",
      en: "One serving of organic barley talbinah with cardamom and cinnamon. Stir the sachet into 250 ml of cold milk over low heat for 5 minutes.",
      ur: "الائچی اور دارچینی کے ساتھ نامیاتی جو کے تلبینہ کی ایک خوراک۔ ساشے کو ۲۵۰ ملی لیٹر ٹھنڈے دودھ میں ہلکی آنچ پر ۵ منٹ تک ہلائیں۔",
      id: "Satu porsi talbinah dari jelai organik dengan kapulaga dan kayu manis. Aduk isi saset dengan 250 ml susu dingin di atas api kecil selama 5 menit.",
      bn: "এলাচ ও দারুচিনিসহ জৈব যবের তালবিনার এক পরিবেশন। স্যাশের উপকরণ ২৫০ মিলি ঠান্ডা দুধের সাথে মৃদু আঁচে ৫ মিনিট নাড়ুন।",
      tr: "Kakule ve tarçınlı organik arpa talbinahından bir porsiyon. Saşenin içeriğini 250 ml soğuk sütle kısık ateşte 5 dakika karıştırın.",
      fa: "یک وعده تلبینه از جوی ارگانیک با هل و دارچین. محتوای ساشه را با ۲۵۰ میلی‌لیتر شیر سرد روی حرارت ملایم به مدت ۵ دقیقه هم بزنید.",
      fr: "Une portion de talbinah d’orge biologique à la cardamome et à la cannelle. Mélangez le contenu du sachet à 250 ml de lait froid sur feu doux pendant 5 minutes.",
      ms: "Satu hidangan talbinah barli organik dengan buah pelaga dan kayu manis. Kacau isi paket bersama 250 ml susu sejuk di atas api perlahan selama 5 minit.",
      ru: "Одна порция тальбины из органического ячменя с кардамоном и корицей. Размешайте содержимое саше в 250 мл холодного молока и держите на слабом огне 5 минут."
    },
    serving: {
      ar: "ظرف؛ 20 جرام؛ حصة واحدة",
      en: "Sachet; 20 g; one serving",
      ur: "ساشے؛ 20 گرام؛ ایک خوراک",
      id: "Saset; 20 g; satu porsi",
      bn: "স্যাশে; 20 গ্রাম; এক পরিবেশন",
      tr: "Saşe; 20 g; tek porsiyon",
      fa: "ساشه؛ 20 گرم؛ یک وعده",
      fr: "Sachet ; 20 g ; une portion",
      ms: "Paket; 20 g; satu hidangan",
      ru: "Саше; 20 г; одна порция"
    }
  },
  "ajwa-dates-nuts-box": {
    description: {
      ar: "٢٥ حبة من تمر العجوة، نحشو كل حبة بصلصة السويق والبيكان والكاجو المكرملين.",
      en: "25 Ajwa dates. We fill each date with saweeg sauce and caramelised pecans and cashews.",
      ur: "عجوہ کھجور کے ۲۵ دانے؛ ہر دانے میں سویق چٹنی اور کیرامل کیے ہوئے پیکان اور کاجو بھرے جاتے ہیں۔",
      id: "25 butir kurma Ajwa; setiap butir kami isi dengan saus saweeg serta pecan dan kacang mete karamel.",
      bn: "২৫টি আজওয়া খেজুর; প্রতিটিতে আমরা সাওয়িক সস এবং ক্যারামেল করা পেকান ও কাজু বাদাম ভরে দিই।",
      tr: "25 adet Ajwa hurması; her birini saweeg sosu ile karamelize pekan ve kajuyla dolduruyoruz.",
      fa: "۲۵ دانه خرمای عجوه که هر دانه را با سس سوییق و پکان و بادام هندی کاراملی پر می‌کنیم.",
      fr: "25 dattes Ajwa, chacune fourrée de sauce au saweeg et de noix de pécan et de cajou caramélisées.",
      ms: "25 biji kurma Ajwa; setiap biji kami isi dengan sos saweeg serta pecan dan gajus berkaramel.",
      ru: "25 фиников Аджва; каждый мы начиняем соусом из саввика, карамелизованными пеканом и кешью."
    },
    serving: {
      ar: "بوكس؛ 25 حبة؛ مايعادل 350 جرام",
      en: "Box; 25 pieces; about 350 g",
      ur: "باکس؛ 25 عدد؛ تقریباً 350 گرام",
      id: "Kotak; 25 buah; sekitar 350 g",
      bn: "বক্স; 25টি; প্রায় 350 গ্রাম",
      tr: "Kutu; 25 adet; yaklaşık 350 g",
      fa: "باکس؛ 25 عدد؛ حدود 350 گرم",
      fr: "Coffret ; 25 pièces ; environ 350 g",
      ms: "Kotak; 25 biji; kira-kira 350 g",
      ru: "Коробка; 25 шт.; около 350 г"
    }
  },
  "date-tart-box": {
    description: {
      ar: "١٤ حبة تارت بعجينة البيكان المقرمشة وحشوة التمر الطرية، مرتّبة في بوكس للضيافة والمشاركة.",
      en: "14 tarts with a crisp pecan pastry and a soft date filling, arranged in a box for hosting and sharing.",
      ur: "پیکان کے خستہ آٹے اور کھجور کی نرم بھرائی والے ٹارٹ کے ۱۴ دانے، مہمان نوازی اور مل بانٹنے کے لیے باکس میں سجائے ہوئے۔",
      id: "14 buah tart dengan adonan pecan yang renyah dan isian kurma yang lembut, ditata dalam kotak untuk jamuan dan berbagi.",
      bn: "পেকান বাদামের মচমচে খামির ও খেজুরের নরম পুরের ১৪টি টার্ট, আপ্যায়ন ও ভাগ করে খাওয়ার জন্য বক্সে সাজানো।",
      tr: "Çıtır pekan hamuru ve yumuşak hurma dolgulu 14 adet tart; ikram ve paylaşım için kutuya dizilmiş.",
      fa: "۱۴ عدد تارت با خمیر ترد پکان و مغز نرم خرما، چیده‌شده در باکس برای پذیرایی و سهیم شدن.",
      fr: "14 tartelettes à la pâte croustillante aux noix de pécan et à la garniture fondante aux dattes, disposées dans une boîte à servir et à partager.",
      ms: "14 biji tart dengan doh pecan yang rangup dan inti kurma yang lembut, disusun dalam kotak untuk jamuan dan dikongsi.",
      ru: "14 тартов из хрустящего теста с пеканом и нежной финиковой начинкой, уложенных в коробку для угощения и чтобы разделить с близкими."
    },
    serving: {
      ar: "بوكس؛ 14 حبة",
      en: "Box; 14 pieces",
      ur: "باکس؛ 14 عدد",
      id: "Kotak; 14 buah",
      bn: "বক্স; 14টি",
      tr: "Kutu; 14 adet",
      fa: "باکس؛ 14 عدد",
      fr: "Coffret ; 14 pièces",
      ms: "Kotak; 14 biji",
      ru: "Коробка; 14 шт."
    }
  }
} satisfies Partial<Record<ProductImageKey, ProductCopy>>;

export type ProductCopyKey = keyof typeof productCopy;

/**
 * Branch-specific serving text, used only where the approved sheet differs per branch for the same
 * key. Al-Maqsed's column D for the dallah with sweets lists its contents; Al-Bustan's says
 * "دلة مع حلى" (the default above).
 */
export const servingByBranch: Partial<Record<BranchId, Partial<Record<ProductCopyKey, LocalizedCopy>>>> = {
  maqsed: {
    "saudi-coffee-dallah-with-sweets": {
      ar: "دلة؛ 500 جرام قهوة سعودية؛ 3 حبات معمول؛ صحن تمر سويق؛ عبوة من اختيار العميل (بسبوسة بيكان أو تارت تمر)",
      en: "Dallah; 500 g Saudi coffee; 3 maamoul pieces; a plate of Saweeg dates; one pack of your choice (pecan basbousa or date tart)"
    }
  }
};

/**
 * Explicit aliases: retired or inactive keys and what replaced them. None of them is rendered, and
 * none inherits copy silently: a record whose key has no entry in productCopy shows no description.
 */
export const retiredCopyKeys = {
  "coffee-of-the-day-bustan": { replacedBy: ["coffee-of-the-day-hot", "coffee-of-the-day-cold"], reason: "Al-Bustan coffee of the day split into hot and cold (owner decision, 2026-12)" },
  "coffee-of-the-day-maqsed": { replacedBy: [], reason: "Inactive at Al-Maqsed; not reactivated" },
  "chocolate-ice-cream-biscuit": { replacedBy: [], reason: "Biscuit serving inactive in every branch" },
  "mixed-ice-cream-biscuit": { replacedBy: [], reason: "Biscuit serving inactive in every branch" }
} as const satisfies Partial<Record<ProductImageKey, { replacedBy: readonly ProductImageKey[]; reason: string }>>;

export interface ResolvedProductCopy {
  description?: string;
  serving?: string;
}

const hasCopy = (key: string): key is ProductCopyKey => Object.hasOwn(productCopy, key);

/** Description and serving for one variant key, branch and locale. Never falls back to another language. */
export const productCopyFor = (catalogId: string, locale: ContentLocale, branch?: BranchId): ResolvedProductCopy => {
  if (!hasCopy(catalogId)) return {};
  const entry: ProductCopy = productCopy[catalogId];
  const servingOverride = branch ? servingByBranch[branch]?.[catalogId] : undefined;
  return {
    description: entry.description[locale],
    serving: (servingOverride ?? entry.serving)[locale]
  };
};
