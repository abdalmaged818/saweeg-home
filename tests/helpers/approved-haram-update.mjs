import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import goRedesign from "../fixtures/go-redesign-v2-source-transition.json" with {type:"json"};
import bustanHours from "../fixtures/bustan-hours-source-transition.json" with {type:"json"};

// Exact owner-approved homepage menu actions and Haram-only price transition.
// Historical fixtures stay immutable; no wildcard or unchecked file exception.
export const approvedHaramSourceTransition = {
  "src/config/site.ts": [
    "b8d9eb73b520539789fbe75ce16a5311b7a49fd18159225daf7f4ee34c8267b2",
    "c8a0686fb6e58bb7553d63c03dd16dd2ed78ccdb93690b10f2561b351635d67e"
  ],
  "src/components/branches.ts": [
    "550d890f8789243e622d2f67049682962a7a0a932edf10789191fa6f3c04799b",
    "c1018713186955b21da279a12c2138f6c64dd5594da4691c005765e91ab4992a"
  ],
  "src/components/haram-store-card.ts": [
    "140f10fd5c89435a066599669a8b5118d83acf766aaa4bebd443354e773ad984",
    "cf426bdc7f2b0a0be78e76aec546ca7ea7697872e5dc76dd4f3c8cb4336ca683"
  ],
  "src/styles/haram-store-card.css": [
    "ad446d0e003f6febae982263257193877e5b7b6eed8cf4717540143b787b68fb",
    "bc9c7d8aac1686c831c921e3db3c98fae6202b7cb3419e1e5f127c9356004810"
  ],
  "src/menu/haram/data.ts": [
    "44df81f49d6cbd34b1961c54b8be110ad01191ed79a785749a751a190390ebc4",
    "24f46530f43a72a2e337c1fd4f09240932e0ebbf60bb1a1e6589f12978fea59f"
  ],
  "src/i18n/ar.ts": [
    "d085ddd85dd0da30f396b0ce4d0891974977513f46532271b76fbea6ed513727",
    "610158cc1d3e0ad98f937893f84239d968cda23ec7939e86a7a3c1a5a8485ea7"
  ],
  "src/i18n/en.ts": [
    "7f23a8e1353b1ecb67e019f90fe51a2f8ab223b049948c43f9c0116fe90c0a98",
    "3e55a5a0b513c16755b44e23901feb5c5e4606a279909d51ab75ca5504a66426"
  ],
  "src/types/site.ts": [
    "f76bf30f8314d0b6a7fc6aedd8c85b5488406679e7335e4be66417282921550e",
    "7e8eb50c9b507b3027f2aeb409c7b84dedc62be87c1ed4a3ca5d18156a4aa952"
  ],
};
export const approvedMenuDataHashes = {"src/menu/data/products.ts":"c325908f4be536866366d76ff927203db13915cee8e60a8bac44a761c6c86b62","src/menu/data/extras.ts":"3ed9ddcd14d3690e0575c34dceb94be4070d63dc5a5175faa0fbf51f541d353b","src/menu/haram/data.ts":"947a71da167167b10e94cac64638db59da9179c9dfe65d4fec71509b944bef0c","src/menu/haram/locales.ts":"aba65935c4be00c8ad6bc5b6229ee5cb2c6b368a76082d098a2302f8c0fb4646","src/menu/haram/types.ts":"53d22e6e4f06bdc3ba5f4502facbfd086b95d70845f8e0a99233b1f7bb691cac","src/menu/data/catalog-images.ts":"7b9522538a81900fe1206598a2debb2708e186d6befc2ff3f286556b0e448934","src/menu/i18n/catalog.ts":"86af59533687a4ebda62fc5728c3d3fdd0a5f0367163c69fecd87abbef247688","src/menu/i18n/ids.ts":"1860a58d98c72f9d72b2465ccbc7f092eeedb89ef31b31eb7c1fc0f140fba538","src/menu/haram/render.ts":"ec5fc3c50838db5eafa67cbc4d3d5831ceeb39c64940e6cba56a1b9381a1959e","src/menu/templates/menu-page.ts":"7794a4f6d2037b434292143e13ed94771f94e1ec2169d15a974a0b9ab01d0fcd","src/styles/components.css":"e2839613932ba7642b099d3d6e0f06059f45a85f364e96bb3f1146ee8f835159","src/menu/i18n/ice-cream-additions.ts":"57154fa6b967165ae2f06a3156e0e2ca5e27f4e70ecb9a67e1e7ec9b636f2f89"};
const approvedIpadBuildTransition={"package.json":["58727fe823253ca4fc813a0f9be44fbd7f6401fedb17249c571d142c76e18444","7c44606efae325aa54969a94248e317c1f4caceec17758832533e4e11785fffe"],"vite.config.ts":["b44b6640aaf1ebaf26972430b16f72e0a6c5d397ffe395a958932b856874d2e8","3ee4198be0c1c182535b5bf15c6dd47255f6d8060fd52b37a20d0d08036c9a66"],".github/workflows/global-v1-browser.yml":["432861ffa48e3f132bd7ed1fef697422bca06c9f04165237653dd5813bdcfe5e","000506773bcbbda54bdab17a53d7ada6d05618e07edfe1e90f369ec726964e19"],".github/workflows/sabtiya-browser.yml":["73892f8e6862857d1d9da93dfd7d7beade55eb02f79c00e9086c7ed2d15049da","cdbe4e17f9228f0e2d1fb8c7d2205ec8994d0661740d6a356988a85d6578fe30"]}; export const sourceDigest = bytes => createHash("sha256").update(bytes).digest("hex");
export function approvedHaramSourceHash(file, originalHash) {
  const menuDataHash = approvedMenuDataHashes[file];
  if (menuDataHash) return menuDataHash;
  const transition = approvedHaramSourceTransition[file];
  let expected=originalHash;
  if (transition) {
    assert.equal(originalHash, transition[0], file + ": unexpected pre-update source");
    expected=transition[1];
  }
  // Exact owner-approved Go v2 UI changes, after the already-approved price update.
  // No wildcard or skipped source. The approved menu data and Haram renderer use exact, separately tested hashes.
  const visual=goRedesign.files[file];
  if (visual) {
    assert.equal(expected,visual.before,file+": unexpected pre-redesign source");
    expected=visual.after;
  }
  const hours=bustanHours.files[file];
  if(hours){assert.equal(expected,hours.before,file+": unexpected pre-hours-correction source");expected=hours.after;}
  const ipadBuild=approvedIpadBuildTransition[file]; if(ipadBuild){assert.equal(expected,ipadBuild[0],file+": unexpected pre-iPad build source");expected=ipadBuild[1];} return expected;
}
export function assertProtectedSource(file, before, after) {
  assert.equal(sourceDigest(after), approvedHaramSourceHash(file, sourceDigest(before)), file);
}

