import { getHaramLocale } from "./haram/locales.ts";
import { haramLocales, type HaramLocale } from "./haram/types.ts";

/**
 * Document-level copy for the iPad kiosk routes, shared by the build-time page generator and the
 * runtime renderer so the server-sent HTML already carries the final lang, dir, script and title
 * (SAW-15). No DOM, no CSS imports.
 */
export type IpadBranch = "maqsed" | "bustan" | "haram";
export type IpadScript = "arabic" | "latin" | "urdu" | "persian" | "bengali";

export const ipadScriptFor = (locale: string): IpadScript =>
  locale === "ar" ? "arabic" : locale === "ur" ? "urdu" : locale === "fa" ? "persian" : locale === "bn" ? "bengali" : "latin";

export const ipadBranchArabicName = (branch: IpadBranch): string =>
  branch === "maqsed" ? "فرع المقصد" : branch === "bustan" ? "فرع بستان المستظل" : "فرع الحرم";

export const ipadBranchEnglishName = (branch: IpadBranch): string =>
  branch === "maqsed" ? "Al Maqsed Branch" : branch === "bustan" ? "Bustan Al Mustazill Branch" : "Al Haram Branch";

const sharedBranchName = (branch: "maqsed" | "bustan", locale: "ar" | "en"): string => locale === "ar"
  ? ipadBranchArabicName(branch)
  : ipadBranchEnglishName(branch);

/** Welcome-screen copy (same for the three branches; the branch is named in the header). */
export const ipadWelcome = {
  greeting: "حيّاكم في سويق",
  instruction: "اختر لغتك لعرض المينيو",
  instructionEnglish: "Choose your language to view the menu",
  navigationLabel: "اختيار اللغة · Choose language"
} as const;

export interface IpadDocumentCopy {
  lang: string;
  direction: "rtl" | "ltr";
  script: IpadScript;
  title: string;
}

/** Welcome pages stay bilingual with Arabic as the document language. */
export const ipadWelcomeDocument = (branch: IpadBranch): IpadDocumentCopy => ({
  lang: "ar",
  direction: "rtl",
  script: "arabic",
  title: ipadBranchArabicName(branch) + " | سويق"
});

export const isIpadMenuLocale = (branch: IpadBranch, locale: string): boolean =>
  branch === "haram" ? (haramLocales as readonly string[]).includes(locale) : locale === "ar" || locale === "en";

export const ipadMenuDocument = (branch: IpadBranch, locale: string): IpadDocumentCopy => {
  if (!isIpadMenuLocale(branch, locale)) throw new Error(`Unsupported iPad locale ${branch}/${locale}`);
  if (branch === "haram") {
    const copy = getHaramLocale(locale as HaramLocale);
    return { lang: locale, direction: copy.direction, script: ipadScriptFor(locale), title: copy.menuTitle + " | " + copy.branchName };
  }
  const shared = locale as "ar" | "en";
  return {
    lang: locale,
    direction: shared === "ar" ? "rtl" : "ltr",
    script: ipadScriptFor(locale),
    title: (shared === "ar" ? "قائمة سويق" : "Saweeg Menu") + " | " + sharedBranchName(branch, shared)
  };
};
