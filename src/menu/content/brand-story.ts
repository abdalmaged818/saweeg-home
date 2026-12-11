import type { ContentLocale } from "./product-copy.ts";

/**
 * iPad closing card and brand story ("مين سويق؟"), in every Al-Haram locale.
 *   ar  owner-approved copy (menu prototype v2, content.js), verbatim.
 *   en  reviewed from the prototype draft.
 *   ur id bn tr fa fr ms ru  machine-assisted translations written for this release; not certified.
 * Branch lines are informational only: nothing in the story links anywhere.
 */
export interface BrandStoryCopy {
  closingTitle: string;
  closingText: string;
  title: string;
  subtitle: string;
  intro: string;
  branchesTitle: string;
  branchesLead: string;
  branches: { name: string; text: string }[];
  homeTitle: string;
  home: string;
  qrInstruction: string;
  qrLabel: string;
}

export const brandStory: Record<ContentLocale, BrandStoryCopy> = {
  ar: {
    closingTitle: "مين سويق؟",
    closingText: "تعرّف على قصتنا وفروعنا في المدينة.",
    title: "حيّاك في سويق",
    subtitle: "حكايتنا من المدينة المنورة",
    intro: "سويق علامة سعودية من المدينة المنورة، متخصصة في التلبينة النبوية. فكرتنا بدأت من أكلة بسيطة أساسها الشعير، ولها مكانة في موروثنا. في سويق، نقدّمها بالطريقة اللي نعرفها ونحبّها، ونبتكر طرقًا جديدة تستمتع فيها بمذاقها.",
    branchesTitle: "ثلاثة فروع، والضيافة مدينية",
    branchesLead: "تلقانا في ثلاثة أماكن في المدينة المنورة:",
    branches: [
      { name: "فرع الحرم", text: "عند باب السلام ٣١٤، وحيّاك على مدار الساعة." },
      { name: "فرع المقصد", text: "داخل مقصد قباء، بجوار مسجد قباء." },
      { name: "فرع البستان", text: "داخل بستان المستظل." }
    ],
    homeTitle: "ومن سويق إلى بيتك",
    home: "ودّك تحضّر التلبينة في بيتك، أو تهدي أحد من ضيافة المدينة؟ في متجرنا الإلكتروني تلقى تلبينة الجابرة وبوكسات جاهزة للإهداء.",
    qrInstruction: "امسح الرمز بكاميرا جوالك واطلب من متجر سويق.",
    qrLabel: "رمز QR لمتجر سويق الإلكتروني"
  },
  en: {
    closingTitle: "Who is Saweeg?",
    closingText: "Discover our story and our branches in Madinah.",
    title: "Welcome to Saweeg",
    subtitle: "Our story from Madinah",
    intro: "Saweeg is a Saudi brand from Madinah that specialises in Prophetic talbinah. Our idea began with a simple dish made from barley that holds a place in our heritage. At Saweeg, we serve it the way we know and love, and we create new ways for you to enjoy its taste.",
    branchesTitle: "Three branches, with Madinah hospitality",
    branchesLead: "You’ll find us in three places in Madinah:",
    branches: [
      { name: "Al Haram Branch", text: "At Bab Al-Salam 314, welcoming you around the clock." },
      { name: "Al Maqsed Branch", text: "Inside Maqsed Quba, beside Quba Mosque." },
      { name: "Bustan Al Mustazill Branch", text: "Inside Bustan Al Mustazill." }
    ],
    homeTitle: "From Saweeg to your home",
    home: "Would you like to make talbinah at home, or give someone a gift of Madinah hospitality? In our online store you’ll find Al Jabirah talbinah and boxes ready for gifting.",
    qrInstruction: "Scan the code with your phone camera and order from the Saweeg store.",
    qrLabel: "QR code for the Saweeg online store"
  },
  ur: {
    closingTitle: "سویق کون ہے؟",
    closingText: "مدینہ میں ہماری کہانی اور ہماری شاخوں کے بارے میں جانیں۔",
    title: "سویق میں خوش آمدید",
    subtitle: "مدینہ منورہ سے ہماری کہانی",
    intro: "سویق مدینہ منورہ کا ایک سعودی برانڈ ہے جو نبوی تلبینہ میں مہارت رکھتا ہے۔ ہمارا خیال ایک سادہ کھانے سے شروع ہوا جس کی بنیاد جو ہے اور جو ہماری روایت میں ایک خاص مقام رکھتا ہے۔ سویق میں ہم اسے اسی طرح پیش کرتے ہیں جیسے ہم اسے جانتے اور پسند کرتے ہیں، اور اس کے ذائقے سے لطف اٹھانے کے نئے طریقے بھی بناتے ہیں۔",
    branchesTitle: "تین شاخیں، مدینے کی مہمان نوازی",
    branchesLead: "مدینہ منورہ میں آپ ہمیں تین جگہوں پر پائیں گے:",
    branches: [
      { name: "حرم شاخ", text: "باب السلام ۳۱۴ کے پاس، چوبیس گھنٹے آپ کا استقبال ہے۔" },
      { name: "المقصد شاخ", text: "مقصد قباء کے اندر، مسجد قباء کے ساتھ۔" },
      { name: "البستان شاخ", text: "بستان المستظل کے اندر۔" }
    ],
    homeTitle: "سویق سے آپ کے گھر تک",
    home: "کیا آپ گھر پر تلبینہ بنانا چاہتے ہیں، یا کسی کو مدینے کی مہمان نوازی کا تحفہ دینا چاہتے ہیں؟ ہمارے آن لائن اسٹور میں الجبیرہ تلبینہ اور تحفے کے لیے تیار باکس موجود ہیں۔",
    qrInstruction: "اپنے فون کے کیمرے سے کوڈ اسکین کریں اور سویق اسٹور سے آرڈر کریں۔",
    qrLabel: "سویق آن لائن اسٹور کا QR کوڈ"
  },
  id: {
    closingTitle: "Siapa Saweeg?",
    closingText: "Kenali kisah kami dan cabang-cabang kami di Madinah.",
    title: "Selamat datang di Saweeg",
    subtitle: "Kisah kami dari Madinah",
    intro: "Saweeg adalah merek Saudi dari Madinah yang khusus menyajikan talbinah nabawi. Gagasan kami berawal dari hidangan sederhana berbahan dasar jelai yang memiliki tempat dalam warisan kami. Di Saweeg, kami menyajikannya dengan cara yang kami kenal dan cintai, serta menciptakan cara-cara baru untuk menikmati rasanya.",
    branchesTitle: "Tiga cabang, dengan keramahan khas Madinah",
    branchesLead: "Temui kami di tiga tempat di Madinah:",
    branches: [
      { name: "Cabang Al Haram", text: "Di Bab As-Salam 314, menyambut Anda sepanjang waktu." },
      { name: "Cabang Al Maqsed", text: "Di dalam Maqsed Quba, di samping Masjid Quba." },
      { name: "Cabang Al Bustan", text: "Di dalam Bustan Al Mustazill." }
    ],
    homeTitle: "Dari Saweeg ke rumah Anda",
    home: "Ingin membuat talbinah di rumah, atau memberi hadiah khas Madinah? Di toko online kami tersedia talbinah Al Jabirah dan kotak siap hadiah.",
    qrInstruction: "Pindai kode dengan kamera ponsel Anda untuk memesan dari toko Saweeg.",
    qrLabel: "Kode QR toko online Saweeg"
  },
  bn: {
    closingTitle: "Saweeg কে?",
    closingText: "মদিনায় আমাদের গল্প ও আমাদের শাখাগুলো সম্পর্কে জানুন।",
    title: "Saweeg-এ স্বাগতম",
    subtitle: "মদিনা মুনাওয়ারা থেকে আমাদের গল্প",
    intro: "Saweeg মদিনা মুনাওয়ারার একটি সৌদি ব্র্যান্ড, যা নববী তালবিনায় বিশেষজ্ঞ। আমাদের ভাবনা শুরু হয়েছিল যবভিত্তিক একটি সাধারণ খাবার থেকে, যার আমাদের ঐতিহ্যে বিশেষ স্থান রয়েছে। Saweeg-এ আমরা এটি পরিবেশন করি যেভাবে আমরা চিনি ও ভালোবাসি, আর এর স্বাদ উপভোগের নতুন উপায়ও তৈরি করি।",
    branchesTitle: "তিনটি শাখা, মদিনার আতিথেয়তা",
    branchesLead: "মদিনা মুনাওয়ারায় তিনটি জায়গায় আমাদের পাবেন:",
    branches: [
      { name: "হারাম শাখা", text: "বাব আস-সালাম ৩১৪-এর কাছে, দিনরাত সবসময় আপনাকে স্বাগত।" },
      { name: "আল মাকসাদ শাখা", text: "মাকসাদ কুবার ভেতরে, কুবা মসজিদের পাশে।" },
      { name: "আল বুস্তান শাখা", text: "বুস্তান আল মুস্তাজিলের ভেতরে।" }
    ],
    homeTitle: "Saweeg থেকে আপনার ঘরে",
    home: "ঘরে তালবিনা তৈরি করতে চান, নাকি কাউকে মদিনার আতিথেয়তার উপহার দিতে চান? আমাদের অনলাইন স্টোরে পাবেন আল জাবিরাহ তালবিনা ও উপহারের জন্য প্রস্তুত বক্স।",
    qrInstruction: "ফোনের ক্যামেরা দিয়ে কোডটি স্ক্যান করে Saweeg স্টোর থেকে অর্ডার করুন।",
    qrLabel: "Saweeg অনলাইন স্টোরের QR কোড"
  },
  tr: {
    closingTitle: "Saweeg kimdir?",
    closingText: "Hikâyemizi ve Medine’deki şubelerimizi keşfedin.",
    title: "Saweeg’e hoş geldiniz",
    subtitle: "Medine’den hikâyemiz",
    intro: "Saweeg, Medine’den, Nebevî talbinah konusunda uzmanlaşmış bir Suudi markasıdır. Fikrimiz, temeli arpa olan ve mirasımızda yeri bulunan sade bir yemekten doğdu. Saweeg’de onu bildiğimiz ve sevdiğimiz şekilde sunuyor, tadını çıkarmanız için yeni yollar yaratıyoruz.",
    branchesTitle: "Üç şube, Medine misafirperverliğiyle",
    branchesLead: "Bizi Medine’de üç yerde bulabilirsiniz:",
    branches: [
      { name: "Harem Şubesi", text: "Bab-ı Selam 314’te; günün her saati sizi bekliyoruz." },
      { name: "Al Maqsed Şubesi", text: "Maqsed Kuba içinde, Kuba Mescidi’nin yanında." },
      { name: "Al Bustan Şubesi", text: "Bustan Al Mustazill içinde." }
    ],
    homeTitle: "Saweeg’den evinize",
    home: "Talbinahı evde hazırlamak ya da birine Medine’den bir ikram hediye etmek mi istiyorsunuz? Online mağazamızda Al Jabirah talbinah ve hediyeye hazır kutular bulabilirsiniz.",
    qrInstruction: "Kodu telefonunuzun kamerasıyla tarayın ve Saweeg mağazasından sipariş verin.",
    qrLabel: "Saweeg online mağazası QR kodu"
  },
  fa: {
    closingTitle: "سوییق کیست؟",
    closingText: "با داستان ما و شعبه‌هایمان در مدینه آشنا شوید.",
    title: "به سوییق خوش آمدید",
    subtitle: "داستان ما از مدینه منوره",
    intro: "سوییق یک برند سعودی از مدینه منوره است که در تلبینه نبوی تخصص دارد. ایده ما از غذایی ساده آغاز شد که پایه‌اش جو است و در میراث ما جایگاهی دارد. در سوییق آن را به همان شیوه‌ای که می‌شناسیم و دوست داریم سرو می‌کنیم و راه‌های تازه‌ای برای لذت بردن از طعمش می‌آفرینیم.",
    branchesTitle: "سه شعبه، با مهمان‌نوازی مدینه‌ای",
    branchesLead: "ما را در سه جا در مدینه منوره پیدا می‌کنید:",
    branches: [
      { name: "شعبه حرم", text: "کنار باب السلام ۳۱۴، شبانه‌روز پذیرای شما هستیم." },
      { name: "شعبه المقصد", text: "داخل مقصد قبا، کنار مسجد قبا." },
      { name: "شعبه البستان", text: "داخل بستان المستظل." }
    ],
    homeTitle: "از سوییق تا خانه شما",
    home: "می‌خواهید تلبینه را در خانه آماده کنید یا کسی را با سوغات مدینه خوشحال کنید؟ در فروشگاه اینترنتی ما تلبینه الجابره و باکس‌های آماده هدیه پیدا می‌کنید.",
    qrInstruction: "کد را با دوربین گوشی‌تان اسکن کنید و از فروشگاه سوییق سفارش دهید.",
    qrLabel: "کد QR فروشگاه اینترنتی سوییق"
  },
  fr: {
    closingTitle: "Qui est Saweeg ?",
    closingText: "Découvrez notre histoire et nos boutiques à Médine.",
    title: "Bienvenue chez Saweeg",
    subtitle: "Notre histoire, de Médine",
    intro: "Saweeg est une marque saoudienne de Médine, spécialisée dans la talbinah prophétique. Notre idée est née d’un plat simple à base d’orge, qui occupe une place dans notre patrimoine. Chez Saweeg, nous la servons comme nous la connaissons et l’aimons, et nous inventons de nouvelles façons d’en savourer le goût.",
    branchesTitle: "Trois boutiques, l’hospitalité de Médine",
    branchesLead: "Retrouvez-nous à trois adresses à Médine :",
    branches: [
      { name: "Boutique Al Haram", text: "À Bab As-Salam 314, ouverte à toute heure." },
      { name: "Boutique Al Maqsed", text: "À l’intérieur de Maqsed Quba, à côté de la mosquée de Quba." },
      { name: "Boutique Al Bustan", text: "À l’intérieur de Bustan Al Mustazill." }
    ],
    homeTitle: "De Saweeg à chez vous",
    home: "Envie de préparer la talbinah chez vous, ou d’offrir un peu de l’hospitalité de Médine ? Notre boutique en ligne propose la talbinah Al Jabirah et des coffrets prêts à offrir.",
    qrInstruction: "Scannez le code avec l’appareil photo de votre téléphone pour commander sur la boutique Saweeg.",
    qrLabel: "Code QR de la boutique en ligne Saweeg"
  },
  ms: {
    closingTitle: "Siapakah Saweeg?",
    closingText: "Kenali kisah kami dan cawangan kami di Madinah.",
    title: "Selamat datang ke Saweeg",
    subtitle: "Kisah kami dari Madinah",
    intro: "Saweeg ialah jenama Saudi dari Madinah yang pakar dalam talbinah nabawi. Idea kami bermula daripada hidangan ringkas berasaskan barli yang mempunyai tempat dalam warisan kami. Di Saweeg, kami menghidangkannya dengan cara yang kami kenali dan sukai, serta mencipta cara baharu untuk menikmati rasanya.",
    branchesTitle: "Tiga cawangan, dengan layanan mesra Madinah",
    branchesLead: "Temui kami di tiga tempat di Madinah:",
    branches: [
      { name: "Cawangan Al Haram", text: "Di Bab As-Salam 314, menyambut anda sepanjang masa." },
      { name: "Cawangan Al Maqsed", text: "Di dalam Maqsed Quba, bersebelahan Masjid Quba." },
      { name: "Cawangan Al Bustan", text: "Di dalam Bustan Al Mustazill." }
    ],
    homeTitle: "Dari Saweeg ke rumah anda",
    home: "Ingin menyediakan talbinah di rumah, atau menghadiahkan buah tangan dari Madinah? Di kedai dalam talian kami terdapat talbinah Al Jabirah dan kotak yang sedia untuk dihadiahkan.",
    qrInstruction: "Imbas kod dengan kamera telefon anda untuk memesan dari kedai Saweeg.",
    qrLabel: "Kod QR kedai dalam talian Saweeg"
  },
  ru: {
    closingTitle: "Кто такие Saweeg?",
    closingText: "Узнайте нашу историю и наши филиалы в Медине.",
    title: "Добро пожаловать в Saweeg",
    subtitle: "Наша история из Медины",
    intro: "Saweeg — саудовский бренд из Медины, специализирующийся на пророческой тальбине. Наша идея родилась из простого блюда на основе ячменя, которое занимает особое место в нашем наследии. В Saweeg мы подаём его так, как знаем и любим, и придумываем новые способы насладиться его вкусом.",
    branchesTitle: "Три филиала и мединское гостеприимство",
    branchesLead: "Нас можно найти в трёх местах Медины:",
    branches: [
      { name: "Филиал Аль-Харам", text: "У ворот Баб ас-Салам 314, ждём вас круглосуточно." },
      { name: "Филиал Аль-Максад", text: "В Максад Куба, рядом с мечетью Куба." },
      { name: "Филиал Аль-Бустан", text: "В Бустан аль-Мустазилль." }
    ],
    homeTitle: "Из Saweeg к вам домой",
    home: "Хотите приготовить тальбину дома или подарить кому-то частичку мединского гостеприимства? В нашем интернет-магазине есть тальбина Al Jabirah и готовые подарочные наборы.",
    qrInstruction: "Отсканируйте код камерой телефона, чтобы заказать в магазине Saweeg.",
    qrLabel: "QR-код интернет-магазина Saweeg"
  }
};

/** Plain-text domain shown under the QR code (never a link inside the kiosk). */
export const storeDomain = "saweegsa.com";
/** What the QR code encodes. tests/product-experience.test.ts decodes the code and compares. */
export const storeQrTarget = "https://saweegsa.com/";

/**
 * QR code for https://saweegsa.com/ (version 2, error correction M), generated once with the
 * "qrcode" package and stored as an SVG path of 25x25 modules so the kiosk needs no
 * runtime library or network. Render with viewBox "-4 -4 33 33" (4-module quiet zone).
 */
export const storeQr = {
  size: 25,
  path: "M0 0h7v1h-7zM8 0h4v1h-4zM13 0h4v1h-4zM18 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM9 1h1v1h-1zM11 1h2v1h-2zM14 1h1v1h-1zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM10 2h1v1h-1zM12 2h1v1h-1zM14 2h1v1h-1zM18 2h1v1h-1zM20 2h3v1h-3zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h1v1h-1zM10 3h1v1h-1zM12 3h3v1h-3zM16 3h1v1h-1zM18 3h1v1h-1zM20 3h3v1h-3zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM11 4h2v1h-2zM14 4h2v1h-2zM18 4h1v1h-1zM20 4h3v1h-3zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h3v1h-3zM16 5h1v1h-1zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h7v1h-7zM8 7h1v1h-1zM14 7h3v1h-3zM0 8h1v1h-1zM4 8h1v1h-1zM6 8h5v1h-5zM17 8h5v1h-5zM24 8h1v1h-1zM1 9h4v1h-4zM11 9h1v1h-1zM14 9h3v1h-3zM20 9h2v1h-2zM23 9h1v1h-1zM1 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM11 10h1v1h-1zM14 10h2v1h-2zM17 10h1v1h-1zM19 10h4v1h-4zM0 11h1v1h-1zM2 11h1v1h-1zM7 11h1v1h-1zM9 11h1v1h-1zM14 11h1v1h-1zM16 11h1v1h-1zM22 11h2v1h-2zM4 12h1v1h-1zM6 12h2v1h-2zM10 12h1v1h-1zM12 12h1v1h-1zM14 12h1v1h-1zM16 12h3v1h-3zM21 12h4v1h-4zM0 13h3v1h-3zM4 13h2v1h-2zM8 13h3v1h-3zM14 13h4v1h-4zM20 13h1v1h-1zM23 13h1v1h-1zM2 14h2v1h-2zM5 14h2v1h-2zM8 14h1v1h-1zM13 14h3v1h-3zM19 14h4v1h-4zM2 15h2v1h-2zM5 15h1v1h-1zM7 15h1v1h-1zM10 15h1v1h-1zM12 15h1v1h-1zM14 15h1v1h-1zM18 15h3v1h-3zM22 15h2v1h-2zM0 16h2v1h-2zM6 16h6v1h-6zM13 16h2v1h-2zM16 16h7v1h-7zM8 17h1v1h-1zM12 17h1v1h-1zM14 17h1v1h-1zM16 17h1v1h-1zM20 17h1v1h-1zM0 18h7v1h-7zM8 18h1v1h-1zM10 18h5v1h-5zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM0 19h1v1h-1zM6 19h1v1h-1zM9 19h1v1h-1zM11 19h1v1h-1zM13 19h1v1h-1zM16 19h1v1h-1zM20 19h3v1h-3zM0 20h1v1h-1zM2 20h3v1h-3zM6 20h1v1h-1zM8 20h1v1h-1zM12 20h2v1h-2zM16 20h9v1h-9zM0 21h1v1h-1zM2 21h3v1h-3zM6 21h1v1h-1zM9 21h2v1h-2zM13 21h3v1h-3zM17 21h3v1h-3zM22 21h3v1h-3zM0 22h1v1h-1zM2 22h3v1h-3zM6 22h1v1h-1zM10 22h1v1h-1zM16 22h3v1h-3zM21 22h1v1h-1zM23 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM10 23h1v1h-1zM12 23h1v1h-1zM14 23h2v1h-2zM19 23h5v1h-5zM0 24h7v1h-7zM8 24h4v1h-4zM13 24h3v1h-3zM17 24h2v1h-2zM22 24h3v1h-3z"
} as const;

/** Product dialog labels for every menu language. */
export interface ProductDialogLabels {
  close: string;
  details: string;
  serving: string;
  additionOptional: string;
}

export const productDialogLabels: Record<ContentLocale, ProductDialogLabels> = {
  ar: { close: "إغلاق", details: "عرض التفاصيل", serving: "الحجم / الكمية", additionOptional: "إضافة اختيارية بسعر إضافي، لا تشمل سعر المنتج" },
  en: { close: "Close", details: "View details", serving: "Size / quantity", additionOptional: "Optional, charged in addition to the product price" },
  ur: { close: "بند کریں", details: "تفصیلات دیکھیں", serving: "سائز / مقدار", additionOptional: "اختیاری اضافہ، اضافی قیمت پر، پروڈکٹ کی قیمت میں شامل نہیں" },
  id: { close: "Tutup", details: "Lihat detail", serving: "Ukuran / jumlah", additionOptional: "Tambahan opsional dengan biaya tersendiri, tidak termasuk harga produk" },
  bn: { close: "বন্ধ করুন", details: "বিস্তারিত দেখুন", serving: "আকার / পরিমাণ", additionOptional: "ঐচ্ছিক সংযোজন, আলাদা মূল্যে; পণ্যের দামের মধ্যে অন্তর্ভুক্ত নয়" },
  tr: { close: "Kapat", details: "Ayrıntıları gör", serving: "Boyut / miktar", additionOptional: "İsteğe bağlı ek, ayrıca ücretlendirilir; ürün fiyatına dahil değildir" },
  fa: { close: "بستن", details: "مشاهده جزئیات", serving: "اندازه / مقدار", additionOptional: "افزودنی اختیاری با هزینه جداگانه، جزو قیمت محصول نیست" },
  fr: { close: "Fermer", details: "Voir le détail", serving: "Taille / quantité", additionOptional: "Supplément facultatif, facturé en plus du prix du produit" },
  ms: { close: "Tutup", details: "Lihat butiran", serving: "Saiz / kuantiti", additionOptional: "Tambahan pilihan dengan caj berasingan, tidak termasuk dalam harga produk" },
  ru: { close: "Закрыть", details: "Подробнее", serving: "Размер / количество", additionOptional: "Дополнительно по желанию, оплачивается сверх цены товара" }
};
