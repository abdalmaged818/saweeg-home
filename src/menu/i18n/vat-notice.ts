import { getHaramLocale } from "../haram/locales.ts";
import type { HaramLocale } from "../haram/types.ts";
import type { Language } from "../types/menu.ts";

/**
 * Approved VAT notices (SAW-12). Prices are unchanged; this only states that menu prices are
 * in Saudi riyals and include VAT, once per menu page.
 * Al-Maqsad and Bustan reuse the wording already shown on their iPad menus (moved here verbatim
 * from ipad-main.ts). Al-Haram reuses its translated locale copy for all ten languages.
 */
export const sharedVatNotice: Record<Language, string> = {
  ar: "جميع الأسعار بالريال السعودي وتشمل ضريبة القيمة المضافة",
  en: "All prices are in Saudi riyals and include VAT"
};

export const haramVatNotice = (locale: HaramLocale): string => getHaramLocale(locale).vatNotice;
