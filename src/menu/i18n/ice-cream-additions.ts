import { hasIceCreamNutsAddition, iceCreamNutsAddition } from "../data/ice-cream-additions.ts";

const additionLabels: Record<string, string> = {
  ar: "إضافة مكسرات",
  en: "Add nuts",
  ur: "گری دار میوے شامل کریں",
  id: "Tambahkan kacang",
  bn: "বাদাম যোগ করুন",
  tr: "Kuruyemiş ekle",
  fa: "افزودن مغزها",
  fr: "Ajouter des fruits à coque",
  ms: "Tambah kekacang",
  ru: "Добавить орехи"
};

export const getIceCreamNutsAddition = (
  productId: string,
  locale: string
): { label: string; price: string } | undefined => {
  if (!hasIceCreamNutsAddition(productId)) return undefined;

  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "SAR",
    currencyDisplay: "symbol",
    maximumFractionDigits: 0
  });
  const parts = formatter.formatToParts(iceCreamNutsAddition.price);
  const amount = parts
    .filter((part) => ["integer", "group", "decimal", "fraction"].includes(part.type))
    .map((part) => part.value)
    .join("");
  const currency = parts.find((part) => part.type === "currency")?.value ?? "SAR";

  return {
    label: additionLabels[locale] ?? additionLabels.en,
    price: `+${amount} ${currency}`
  };
};
