import { renderBranches } from "../components/branches.ts";
import { renderLink } from "../seo/components.ts";
import { createPathFor } from "./routes.ts";
import type { Locale, SiteCopy } from "../types/site.ts";
export const renderBranchesPage = (locale: Locale, copy: SiteCopy, prefix: string): string => `${renderBranches(copy, locale, true)}
  <section class="section container"><p>${locale === "ar" ? "تلبينة ساخنة أو باردة أو آيس كريم؟ تعرّف على اللي نقدّمه قبل زيارتك." : "Hot, cold or ice cream? See what we serve before you visit."}</p>${renderLink(createPathFor(prefix)(locale, "talbinah"), locale === "ar" ? "التلبينة النبوية من سويق" : "Prophetic Talbinah by Saweeg", locale)}</section>`;
