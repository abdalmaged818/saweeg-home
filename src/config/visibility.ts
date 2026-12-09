/**
 * Central visibility settings for reversible public features.
 *
 * `false` hides a feature without deleting its implementation, copy or assets: the renderer
 * emits no markup for it (no empty container, no hidden focusable link), and runtime
 * initializers do nothing. Set a value back to `true` and rebuild to restore the feature.
 * See docs/menu-technical-guide.md, section "Visibility controls".
 */
export const siteVisibility = {
  /** Arabic homepage "new Al-Haram branch" card (src/components/haram-store-card.ts). */
  homeHaramAnnouncement: false,
  /** Arabic homepage Sabtiya campaign card and its runtime initializer (src/components/sabtiya.ts). */
  homeSabtiyaAnnouncement: false,
  /** "Download Saweeg Profiles" in the shared footer and on the contact page (PDFs stay published). */
  profileDownloads: false,
  /** Language switch in the shared footer; the header language control is unaffected. */
  footerLanguageSwitch: false
} as const;

export type SiteVisibility = { readonly [K in keyof typeof siteVisibility]: boolean };
