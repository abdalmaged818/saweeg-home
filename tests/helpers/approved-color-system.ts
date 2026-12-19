// Saweeg digital color system (2026-12-13): the only asset byte changes of that release are COLOR values inside
// editable Saweeg SVG and manifest files (paths, geometry and dimensions untouched). Each entry lists the exact
// [old, new] color replacements; the expected file is the baseline with exactly these replacements applied.
export const approvedAssetColorChanges: Record<string, [string, string][]> = {
  "public/assets/brand/logo-saweeg.svg": [["#5a6450", "#3D493C"]],
  "public/menu/assets/brand/logo-saweeg.svg": [["#5a6450", "#3D493C"]],
  "public/favicon.svg": [["#556A51", "#515E50"]],
  "public/menu/favicon.svg": [["#556A51", "#515E50"]],
  "public/menu/assets/brand/favicon.svg": [["#556A51", "#515E50"], ["#344331", "#3D493C"], ["#B7865D", "#CEB585"]],
  "public/assets/brand/saweeg-pattern.svg": [["#5C6351", "#515E50"], ["#C4A972", "#CEB585"]],
  "public/assets/brand/saweeg-star.svg": [["#5C6351", "#515E50"]],
  // Winter color release (2026-12-19): the manifest colors move once more, to the winter page background
  // (--sw-color-page-bg, Talbeenah beige). Logos, favicons and decorative SVGs are not recolored in that release.
  "public/site.webmanifest": [["#F4F1EC", "#F6F4EE"], ["#F6F4EE", "#F5E8D9"]],
  "public/menu/site.webmanifest": [["#F4F1EC", "#F6F4EE"], ["#F6F4EE", "#F5E8D9"]]
};

export function withApprovedAssetColors(file: string, before: string): string {
  let after = before;
  for (const [from, to] of approvedAssetColorChanges[file] ?? []) {
    const pattern = new RegExp(from, "gi");
    if (!pattern.test(after)) throw new Error(`${file}: expected color ${from} not found`);
    after = after.replace(new RegExp(from, "gi"), to);
  }
  return after;
}
