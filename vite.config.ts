import { resolve } from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { publishedArticles } from "./src/seo/articles.ts";
import { defineConfig } from "vite";

const projectRoot = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: "./",
  build: {
    target: "es2022",
    rollupOptions: {
      input: {
        homeAr: resolve(projectRoot, "index.html"),
        homeEn: resolve(projectRoot, "en/index.html"),
        aboutAr: resolve(projectRoot, "about/index.html"),
        aboutEn: resolve(projectRoot, "en/about/index.html"),
        branchesAr: resolve(projectRoot, "branches/index.html"),
        branchesEn: resolve(projectRoot, "en/branches/index.html"),
        contactAr: resolve(projectRoot, "contact/index.html"),
        contactEn: resolve(projectRoot, "en/contact/index.html"),
        newsAr: resolve(projectRoot, "news/index.html"),
        newsEn: resolve(projectRoot, "en/news/index.html"),
        umrahForumAr: resolve(projectRoot, "news/umrah-forum-2026/index.html"),
        umrahForumEn: resolve(projectRoot, "en/news/umrah-forum-2026/index.html"),
        culturesFestivalAr: resolve(projectRoot, "news/cultures-festival-2026/index.html"),
        culturesFestivalEn: resolve(projectRoot, "en/news/cultures-festival-2026/index.html"),
        bustanEmirVisitAr: resolve(projectRoot, "news/bustan-emir-visit/index.html"),
        bustanEmirVisitEn: resolve(projectRoot, "en/news/bustan-emir-visit/index.html"),
        princessSaraMeetingAr: resolve(projectRoot, "news/princess-sara-meeting/index.html"),
        princessSaraMeetingEn: resolve(projectRoot, "en/news/princess-sara-meeting/index.html"),
        blogAr: resolve(projectRoot, "blog/index.html"),
        blogEn: resolve(projectRoot, "en/blog/index.html"),
        talbinahAr: resolve(projectRoot, "talbinah/index.html"),
        talbinahEn: resolve(projectRoot, "en/talbinah/index.html"),
        galleryAr: resolve(projectRoot, "talbinah/gallery/index.html"),
        galleryEn: resolve(projectRoot, "en/talbinah/gallery/index.html"),
        productsAr: resolve(projectRoot, "products/index.html"),
        productsEn: resolve(projectRoot, "en/products/index.html"),
        ...Object.fromEntries(publishedArticles.flatMap(({ slug }) => [
          [`article-ar-${slug}`, resolve(projectRoot, "blog", slug, "index.html")],
          [`article-en-${slug}`, resolve(projectRoot, "en/blog", slug, "index.html")]
        ])),
        opportunitiesAr: resolve(projectRoot, "opportunities/index.html"),
        opportunitiesEn: resolve(projectRoot, "en/opportunities/index.html"),
        notFound: resolve(projectRoot, "404.html"),
        menuAr: resolve(projectRoot, "menu/index.html"),
        menuEn: resolve(projectRoot, "menu/en/index.html"),
        menuHaramSelector: resolve(projectRoot, "menu/haram/index.html"),
        menuHaramAr: resolve(projectRoot, "menu/haram/ar/index.html"),
        menuHaramEn: resolve(projectRoot, "menu/haram/en/index.html"),
        menuHaramUr: resolve(projectRoot, "menu/haram/ur/index.html"),
        menuHaramId: resolve(projectRoot, "menu/haram/id/index.html"),
        menuHaramBn: resolve(projectRoot, "menu/haram/bn/index.html"),
        menuHaramTr: resolve(projectRoot, "menu/haram/tr/index.html"),
        menuHaramFa: resolve(projectRoot, "menu/haram/fa/index.html"),
        menuHaramFr: resolve(projectRoot, "menu/haram/fr/index.html"),
        menuHaramMs: resolve(projectRoot, "menu/haram/ms/index.html"),
        menuHaramRu: resolve(projectRoot, "menu/haram/ru/index.html"),
        menuHaramNotFound: resolve(projectRoot, "menu/haram/404.html"),
        menuNotFound: resolve(projectRoot, "menu/404.html"),
        ipadMaqsed: resolve(projectRoot, "menu/ipad/maqsed/index.html"),
        ipadMaqsedAr: resolve(projectRoot, "menu/ipad/maqsed/ar/index.html"),
        ipadMaqsedEn: resolve(projectRoot, "menu/ipad/maqsed/en/index.html"),
        ipadBustan: resolve(projectRoot, "menu/ipad/bustan/index.html"),
        ipadBustanAr: resolve(projectRoot, "menu/ipad/bustan/ar/index.html"),
        ipadBustanEn: resolve(projectRoot, "menu/ipad/bustan/en/index.html"),
        ipadHaram: resolve(projectRoot, "menu/ipad/haram/index.html"),
        ipadHaramAr: resolve(projectRoot, "menu/ipad/haram/ar/index.html"),
        ipadHaramEn: resolve(projectRoot, "menu/ipad/haram/en/index.html"),
        ipadHaramUr: resolve(projectRoot, "menu/ipad/haram/ur/index.html"),
        ipadHaramId: resolve(projectRoot, "menu/ipad/haram/id/index.html"),
        ipadHaramBn: resolve(projectRoot, "menu/ipad/haram/bn/index.html"),
        ipadHaramTr: resolve(projectRoot, "menu/ipad/haram/tr/index.html"),
        ipadHaramFa: resolve(projectRoot, "menu/ipad/haram/fa/index.html"),
        ipadHaramFr: resolve(projectRoot, "menu/ipad/haram/fr/index.html"),
        ipadHaramMs: resolve(projectRoot, "menu/ipad/haram/ms/index.html"),
        ipadHaramRu: resolve(projectRoot, "menu/ipad/haram/ru/index.html")
      }
    }
  }
});
