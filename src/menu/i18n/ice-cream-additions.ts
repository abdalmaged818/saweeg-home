import { hasIceCreamNutsAddition, iceCreamNutsAddition } from "../data/ice-cream-additions.ts";
import { getHaramLocale } from "../haram/locales.ts";
import { haramLocales, type HaramLocale } from "../haram/types.ts";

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

export interface IceCreamNutsAdditionText {
  label: string;
  /** Text before the amount from the locale's base-price formatter, led by the sign when present (e.g. "+SAR "). */
  before: string;
  /** The amount 2, carrying the sign when the amount comes first ("+2"); rendered left-to-right. */
  amount: string;
  /** Text after the signed amount (e.g. " ر.س"). */
  after: string;
  /** Full plain text, e.g. "+2 ر.س" or "+SAR 2"; always starts with "+". */
  price: string;
}

/** The approved base-price formatter of each menu locale (Arabic and English match the shared menus). */
const defaultPriceLabel = (locale: string): ((price: number) => string) =>
  getHaramLocale(((haramLocales as readonly string[]).includes(locale) ? locale : "en") as HaramLocale).priceLabel;

/**
 * Optional nuts addition for eligible ice cream (SAW-06). The amount is always the central
 * SAR 2 and is formatted with the same priceLabel used for the card's base price, so currency
 * position and digits match the base price in every locale.
 */
export const getIceCreamNutsAddition = (
  productId: string,
  locale: string,
  priceLabel: (price: number) => string = defaultPriceLabel(locale)
): IceCreamNutsAdditionText | undefined => {
  if (!hasIceCreamNutsAddition(productId)) return undefined;
  const value = iceCreamNutsAddition.price;
  const formatted = priceLabel(value);
  const digits = String(value);
  const at = formatted.indexOf(digits);
  if (at < 0 || formatted.indexOf(digits, at + digits.length) >= 0) {
    throw new Error(`Addition price for ${locale} must contain the amount ${digits} exactly once.`);
  }
  // The sign leads the whole price: "+SAR 2" when the currency comes first, otherwise it is
  // attached to the amount ("+2 ر.س"), which the renderer keeps as one left-to-right run.
  const currencyFirst = at > 0;
  const before = (currencyFirst ? "+" : "") + formatted.slice(0, at);
  const after = formatted.slice(at + digits.length);
  const amount = (currencyFirst ? "" : "+") + digits;
  return {
    label: additionLabels[locale] ?? additionLabels.en,
    before,
    amount,
    after,
    price: before + amount + after
  };
};
