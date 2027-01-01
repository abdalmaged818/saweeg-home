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
export const approvedMenuDataHashes = {"src/menu/data/products.ts":"1907e9eebb6c8eca0bdc93723357780099795faad8878c9dbe0d23908adf22f7","src/menu/data/extras.ts":"d8af965722e04e93e24197a9ce48c5382e5f05ca24b858a8cba5af7c3e4af2a4","src/menu/haram/data.ts":"5378c84cef7934db827b94bece4ee1d02970a2297d7c93675bb1e69c2794946d","src/menu/haram/locales.ts":"9b0873a5cd4cb61b175b47b97575c2e6778e15e070111cdbeeb86d3387cda411","src/menu/haram/types.ts":"6702f79798e89229527df2823b4abafa69b0efdd41eedf40240365890427b1b8","src/menu/data/catalog-images.ts":"9eaa0b9a6fad52ed192addc438556f190f50d7b31dee924447798732dc5899a6","src/menu/i18n/catalog.ts":"eafde04a96674df767c7648bfd3f588a0ae4bd4f7a9abdfb838e77e15100d806","src/menu/i18n/ids.ts":"e432338e8ab005e7ff74a84de356e991d1c3d307de7ce2a4955050756e88e4dc","src/menu/haram/render.ts":"e0d1ea3e83f46884c48dc1303d3486ad37839bae2967c936a3b9763cf85fa0ec","src/menu/templates/menu-page.ts":"5a09f582d65dd0343a609209f6485431be3966a0eae91c4cfcdb1e9bdb24f383","src/styles/components.css":"d1f09f588c2cc1fce0ea28eaf8e29cf5fb120a4d9d89025831ae844a679d5e03","src/menu/i18n/ice-cream-additions.ts":"2fbd4799be5ccef30c18e68dd8146bc9ac5bd22eed725302ebe9b14efe8d7f6e"};
// BEGIN menu-technical-repair
// Exact reviewed source changes of the menu technical repair release (fix/menu-technical-repairs).
// [hash on main before the repair, hash after]; see docs/menu-repair-report.md. No wildcard.
export const approvedMenuRepairTransition = {
  "scripts/generate-pages.ts": ["4323a2b28efbde0c776d1164d5b9326c081cb2a0d5fd99668235e2740493c415", "2db7961225e7f5559436b9b06a84868c11784def612e0d1b86b5b132b1438ebf"],
  "src/menu/haram/haram.css": ["9996dcafe0eb0939c608b020f30215bb13f68cba5218dda1914929e27d4a95a4", "7d60b5b6dfcf99633a82baf23248b8fd09ee94c8db85ed4dcc9d7052a3f669e4"],
  "src/menu/ipad-main.ts": ["ccb7534b3e9939388954d4535fc283aff40014cebcf59a6ded3f4d6cc35e9c02", "20f8174c4c435e18ed6cb9ac604afaae2b8f36f247cfddcc8ca092f70b268d99"],
  "src/menu/scripts/app.ts": ["7bfbea91402de34e08c3f290a1bc71e7ecf9c587291e3e9d500c6673a0fd2d0c", "7bc592ed039f82d305e85df158459ae3dde023e0b41a9d009cbf686db1797e0a"],
  "src/menu/styles/components.css": ["9e8691e0f6728125a26bf1ddd97e256544bef80160fcca3b75dd38cde49ecea3", "af3dac42a1ca003005439390f9a8fe6e1b1051c4e37f8b835d2e8bfef3d478f8"],
  "src/menu/styles/ipad.css": ["6051fe1d8068515e551459b7b713a81528073ed4d92cff3ad1db64b34fb21e0e", "8f99d4ebf4c2b5845e26626d6e9f49e2e26a5e5852e599096cadff3422109539"],
  "src/menu/styles/layout.css": ["99bfd37507665bc156b2a67676cb2b59287454685d89fc39d08c355e9208858f", "7bf23d2701214a296ae03445a610ed77f3bdc55c9ff0c33daf4d034a66498b8e"],
  "src/menu/styles/main.css": ["90842451f488cd17c8b4aa65aea2e2b73ea55b859b94b348a7286ad4876b4916", "f2acaf644a22eb19bf86c58bd79f7047b9be2ab82fe47a23b370b1f8d90469bb"],
  "src/styles/main.css": ["963b5bde2f430a84ac8133717b2f9df144488e11124a01bac1c69efe31af867a", "9902b6807930c8af1f57e6b5e4cd81099ff01abfc3944d91a8ee62a7e165ad91"],
  ".github/workflows/sabtiya-browser.yml": ["cdbe4e17f9228f0e2d1fb8c7d2205ec8994d0661740d6a356988a85d6578fe30", "3bcb53b4d30f14c0ecff2dc8f8d856dabce00762dcfc2183cc302de0b13f6969"]
};
// END menu-technical-repair
// BEGIN site-consistency
// Exact reviewed source changes of the site consistency release (feat/site-consistency-navigation):
// [hash on main c439166 before the release, hash after]; see docs/menu-repair-report.md section 10. No wildcard.
export const approvedSiteConsistencyTransition = {
  ".github/workflows/sabtiya-browser.yml": ["3bcb53b4d30f14c0ecff2dc8f8d856dabce00762dcfc2183cc302de0b13f6969", "c77432c7c39a8363af062727be2f4948d416d2e51367134aecf9ec574e3f0e64"],
  "src/components/footer.ts": ["a9502d3d3cd3c7e4f7c19c75fe899d2d6def027b56c6739423fde25641c497d5", "b457d70f24a4e9f0b87d39d91b29da63323d8587fd18791e7e069b1419e2fbd6"],
  "src/components/header.ts": ["c6ec4bb2afbb5ee4e06745fc43cef0797fd9523beb989d55d1c4ca08095612dd", "7a52daf22f7d634573678a2dd12ce84e7735a6efdd13105dc96b915178d99eca"],
  "src/components/icons.ts": ["7428712ff11204b6ca082b38bfe13262359cc6c2b5eca85aca834619227b0cf3", "5d0bed2aac57d11720cfe3d2bb6bbf3ba57a6f64fb328e253fd09a3c1ce83b21"],
  "src/components/sabtiya.ts": ["6df32b95ecb6182f713c79c2a3d4a61345b597b91cb37c3c552e2d6dffa5c963", "a3931b872f32a57455110ac909f68d333f6ea10a10f9e4428ec582a0c2435880"],
  "src/config/site.ts": ["c8a0686fb6e58bb7553d63c03dd16dd2ed78ccdb93690b10f2561b351635d67e", "dcf0906902513a633e9833508baee0fa2e9cebfd49dc1719b1e68f7cefc2c7fa"],
  "src/content/go-redesign.ts": ["e0fa36d7e3fbe0a101af7592c16722a58406fdf269947cbf375b17b53cfeb41b", "5f03f02afed9dd2de0533616d7b64aa3f03fa6008bcc3b7fcd8e08b5c3f334f3"],
  "src/menu/scripts/app.ts": ["7bc592ed039f82d305e85df158459ae3dde023e0b41a9d009cbf686db1797e0a", "7d361b35d0e1bf64f8e660fdad000eb70d1ae51845d743c5aaf277f0f18386d3"],
  "src/menu/styles/components.css": ["af3dac42a1ca003005439390f9a8fe6e1b1051c4e37f8b835d2e8bfef3d478f8", "290b76b6619b1f6ab7c31b13eea4dcaaa2fdafaa2918aebffd281da7f141a166"],
  "src/menu/styles/layout.css": ["7bf23d2701214a296ae03445a610ed77f3bdc55c9ff0c33daf4d034a66498b8e", "bfdb680d9934c0d1e84dfc9ed313431482af289599ca76d31ad575836b2767bf"],
  "src/menu/styles/main.css": ["f2acaf644a22eb19bf86c58bd79f7047b9be2ab82fe47a23b370b1f8d90469bb", "cd2fcba12a05568c78baa93704d70681bb38fefcb768a3b5eb3dc155456c66a3"],
  "src/menu/styles/responsive.css": ["87f756d0d529996f5e92f8679f1ac30b66841239f092aeea6fbe2f9043bf5a5a", "a2cf2b85a73b968db482b416c255b489e3701805bacc113713fdbe951e785b82"],
  "src/pages/contact.ts": ["55612d356b05563cae0e1046434117c044b2711b2226279bda5f5bca45f4a490", "1ba9f7ac7303ac89643f655f6795984056e14bbd404241151fb9ddd395fa40c6"],
  "src/pages/home.ts": ["8cf9105015bb34d742e8ea5e1864a8bbbbd170f1c196d8fa45db2b29b764abb5", "52c6888a81abc6576667517bf8ea468a9ff60648d4ffd5a07075aa2425b4fa0e"],
  "src/saweeg-global/shared-shell.ts": ["5237291d89e402d601a66e0533e51fd77693882728dd7b158b673ea4539e854d", "b58fa618fb93276c7a0f927746641fb1a28ba7d0cf7eef10cdd97e771ea9b2ea"],
  "src/styles/chrome.css": ["d45555e2b1b5354d55b8c6d360d68f3416b17d108012999a89c52adab49b368e", "f124fa53954522734eca446aa9ba543f819c0e583be43412d90a85cc96bd79cc"],
  "src/styles/go-pages.css": ["2d4bced546a63812dfe3ee3fb37716af04adde96b0b4ae085f7a63a934a4f9ce", "bb6674af610216418fdd94050bceee94fcce869a281b80b407f0549e2158261e"],
  "src/styles/main.css": ["9902b6807930c8af1f57e6b5e4cd81099ff01abfc3944d91a8ee62a7e165ad91", "e32e631268b5a977485a7d079961b2f79c525b656bd31fb070af8443063968f1"],
  "src/types/site.ts": ["62ea9e2034e257139ad0041b50724eefe6963fedbc8550c798d973341bb2c896", "67351f21d732a93a1151b616626ed9d400a89e474c66f966b343a22ff2b68a0a"]
};
// END site-consistency
// BEGIN ipad-redesign
// Exact reviewed source changes of the iPad redesign and image delivery release (feat/ipad-redesign-image-delivery):
// [hash on main e45978e before the release, hash after]; see docs/menu-repair-report.md section 11. No wildcard.
export const approvedIpadRedesignTransition = {
  ".github/workflows/sabtiya-browser.yml": ["c77432c7c39a8363af062727be2f4948d416d2e51367134aecf9ec574e3f0e64", "0849a1697eec37cbe83ff27e9994358883f8ce08c987f120369662798eb14674"],
  "scripts/process-menu-product-images.mjs": ["b519a7e41b6f50a3a4c716ae04db7af68846893f8f5176de36f05d97abef1051", "d216a2e76085bc85ebef33b901250cc409a398aa5f8dc7cba9b7638f55a16484"],
  "src/menu/ipad-copy.ts": ["948a7a481401ce173e83fe4bca623c621277769dd725870e51dabf4ec8b0abaf", "73e6816574b10c5b82ae9908f7a9143a2d4a854d1164949711c2e34eacbe5ff0"],
  "src/menu/ipad-main.ts": ["20f8174c4c435e18ed6cb9ac604afaae2b8f36f247cfddcc8ca092f70b268d99", "dfabbc9e76850572500e80c52cad9905c65098fe83669ef1ad0e6edeb6ecc4d8"],
  "src/menu/scripts/section-navigation.ts": ["235532a44cda0425ad2af2444612097019dc25f772237e1d0c588700a841f63d", "b54f94edb81452c9eaa71ebd83103368ae8f5dfcb92caf52670a1c091555f855"],
  "src/menu/styles/ipad.css": ["8f99d4ebf4c2b5845e26626d6e9f49e2e26a5e5852e599096cadff3422109539", "68858261e0fd700a0dd607a723e8a4ba36e5a2069bc67d96e4e262dff9493a49"]
};
// END ipad-redesign
// BEGIN image-readiness
// Exact reviewed source changes of the product image readiness release (feat/central-image-readiness):
// [hash on main 24004d5 before the release, hash after]; see docs/menu-repair-report.md section 12. No wildcard.
export const approvedImageReadinessTransition = {
  "package.json": ["7c44606efae325aa54969a94248e317c1f4caceec17758832533e4e11785fffe", "af20cac7a140476ad49913a94b1b7139acc588853b0e145a27829389269443fb"],
  "scripts/process-menu-product-images.mjs": ["d216a2e76085bc85ebef33b901250cc409a398aa5f8dc7cba9b7638f55a16484", "2da0e4b438c844f9614d6ed715bfaac9eb78efdfb72791751424d3b25a2f4e3d"],
  "src/menu/data/haram.ts": ["f645467d710a51dc53e7deebba8f2ac569bb9c61f58d22acbfa740bc944610fe", "ddc9e0705dfb1b6e91fd3f956bf58d9e7e998daa7ce455382cea289d3922957b"],
  "src/menu/haram/haram.css": ["7d60b5b6dfcf99633a82baf23248b8fd09ee94c8db85ed4dcc9d7052a3f669e4", "cf1d9cf0896657a1730c05dc0b8b9fee81cba1b22a0e362ba0075b286a5c9e2f"],
  "src/menu/ipad-main.ts": ["dfabbc9e76850572500e80c52cad9905c65098fe83669ef1ad0e6edeb6ecc4d8", "b935a7b860377f987c3f60a0b55a76fc4443c654a9d1c6c68d43db1565481fb3"],
  "src/menu/scripts/product-image.ts": ["82d199e03f0f0277fdebfd0a9fe4f8b05baf9af5e215806d621681aac9aea16d", "7d1ec75f3def135ba0a8bf1af0777de1cbc281637ee0a2354c6dc86bc1b7f61d"],
  "src/menu/styles/layout.css": ["bfdb680d9934c0d1e84dfc9ed313431482af289599ca76d31ad575836b2767bf", "6272be8c5733d8641868fcf0182649bcd4aac74b771200506b3772a7621945bd"],
  "src/menu/types/menu.ts": ["83d8a4c116c4a6cbac849aad994958ad1f5cf1f69a1e4c7fa82fee0ca5d420ed", "cb15bc7c5fb35da07b29c35cbb82e768bf2adc2435b03640564b5e0d5235617e"]
};
// END image-readiness
// BEGIN photos-names
// Exact reviewed source changes of the approved photographs and Arabic names release (feat/approved-photos-arabic-names):
// [hash after the image-readiness release abf511b, hash after]; see docs/menu-repair-report.md section 13. No wildcard.
export const approvedPhotosNamesTransition = {
  "scripts/build-global-v1.mjs": ["aef245c2446f20ffffa2e597551b421b82572c4863cd61bfd87144fa5399d623", "9537a9c1869b58d3af5b58fafaecd03c98fa8e04e74e86951aeddd178e1d3d18"],
  "scripts/generate-menu-image-map.ts": ["55ddd692df91879d193714f30501ed70aca97119a998d8419c383848f6c42be6", "9a45774b81ba8aa28efbfeb1c5e5754f15b15314b0248cd1868062d2623a6982"],
  "scripts/process-menu-product-images.mjs": ["2da0e4b438c844f9614d6ed715bfaac9eb78efdfb72791751424d3b25a2f4e3d", "2c99015b66dbcc817cf82541b009dab8ff8eb5fd7cd27dc97c1725ab927ccab8"],
  "scripts/verify-unified-build.mjs": ["78edbfb96744348a70d863cd26cdba300a7a427f6af15600e31bc5fa18047f16", "5b23ac2c98e57659e34648fd163c0bacaa59f84867f465fedc2571f08b92849e"],
  "src/menu/data/product-image-variants.ts": ["696ada234e7dd28389eb18e3a246f38e0ef3ed4f652a476484e8750d50ca8324", "9d897c022f3c965d46509ffb93a2ad10f98925220b1b627cdc26f194389b04bf"],
  "src/menu/haram/haram.css": ["cf1d9cf0896657a1730c05dc0b8b9fee81cba1b22a0e362ba0075b286a5c9e2f", "7b4f2891b67b7ea6607a2b393cde7a09ca14d60aba4d879802acb17fef958a57"],
  "src/menu/ipad-main.ts": ["b935a7b860377f987c3f60a0b55a76fc4443c654a9d1c6c68d43db1565481fb3", "f7487431392666274cabf7883c0f86e8cb2f5e81e06962dd40275729fe822ddc"],
  "src/menu/styles/components.css": ["290b76b6619b1f6ab7c31b13eea4dcaaa2fdafaa2918aebffd281da7f141a166", "0170ca9a818971512a0596996484678635c30e327209aca831d5165b1655a440"],
  "src/menu/styles/ipad.css": ["68858261e0fd700a0dd607a723e8a4ba36e5a2069bc67d96e4e262dff9493a49", "bfc9f44d590e4f352791f6b74bdc49efb0f4fc8b558750a28f3229448cd6567f"]
};
// END photos-names
// BEGIN menu-redesign
// Exact reviewed source changes of the menu redesign release (feat/menu-redesign-descriptions):
// [hash on main 613d054 before the release, hash after]; see docs/menu-repair-report.md section 14. No wildcard.
// The menu data files of this release (extras, catalog images, shared catalog, ids, renderers) use the exact
// hashes in approvedMenuDataHashes above.
export const approvedMenuRedesignTransition = {
  ".github/workflows/sabtiya-browser.yml": ["0849a1697eec37cbe83ff27e9994358883f8ce08c987f120369662798eb14674", "35fced160d475d9c19c236fd16eb0748391a8d833a7130b1dc2c8c937497e0cf"],
  "package.json": ["af20cac7a140476ad49913a94b1b7139acc588853b0e145a27829389269443fb", "04bc3c9afd5225074948a9465320423a21fe360bb1b4a1bf9108953260f9194e"],
  "pnpm-lock.yaml": ["d9ca138a4d215f17e0b3d09cde5e06fa2f4eefc502d81aca9095fe6ddafc5d63", "9785910344b762aa1d7a054deb195f7aa80b53c30dbaf45aeb02271459783ce4"],
  "scripts/generate-menu-image-map.ts": ["9a45774b81ba8aa28efbfeb1c5e5754f15b15314b0248cd1868062d2623a6982", "63a1940934f6ec794bd42968392e32fbc7e267dea8fb404033622bda8d838a6a"],
  "scripts/verify-unified-build.mjs": ["5b23ac2c98e57659e34648fd163c0bacaa59f84867f465fedc2571f08b92849e", "f052de991052f447eae9bd395f2337eef9858f066dedff9b47a78f0ebfdbd2e2"],
  "src/menu/haram/haram.css": ["7b4f2891b67b7ea6607a2b393cde7a09ca14d60aba4d879802acb17fef958a57", "af5096897c34d078ff98a87f08c5a59d14fb4e258a15333a97cf0536059cf218"],
  "src/menu/ipad-copy.ts": ["73e6816574b10c5b82ae9908f7a9143a2d4a854d1164949711c2e34eacbe5ff0", "ce4b9795cafc7516639daebefd31a6152c12e1c5b53121d1507eb0c0ac94870d"],
  "src/menu/ipad-main.ts": ["f7487431392666274cabf7883c0f86e8cb2f5e81e06962dd40275729fe822ddc", "51c20e5114124762e7c6ac612f44f73a86628d71bf9eea3c2a2e219f231910ce"],
  "src/menu/scripts/app.ts": ["7d361b35d0e1bf64f8e660fdad000eb70d1ae51845d743c5aaf277f0f18386d3", "885be041fb737ba0a8a228110ff0bf684cd0649d147079e0b9397a8b45e47e96"],
  "src/menu/scripts/product-image.ts": ["7d1ec75f3def135ba0a8bf1af0777de1cbc281637ee0a2354c6dc86bc1b7f61d", "f31012b7b64314ab86e5fbfc80895dadc1dea2adf05db67fef8b369f989d969f"],
  "src/menu/styles/ipad.css": ["bfc9f44d590e4f352791f6b74bdc49efb0f4fc8b558750a28f3229448cd6567f", "65d1a4f48dc1b6f7367812b01a149eb8e0d5631721d956b34078f14cd9f72330"],
  "src/menu/styles/main.css": ["cd2fcba12a05568c78baa93704d70681bb38fefcb768a3b5eb3dc155456c66a3", "6819af5d34ef86fb86fa541a0868641fe4b298e685955fc6c5768f25761468a0"]
};
// END menu-redesign
// BEGIN branch-updates
// Exact reviewed source changes of the branch menu updates (feat/branch-menu-updates, 2026-12-13):
// [hash on main 0d8ffc0 before, hash after]; see docs/menu-repair-report.md section 15. No wildcard.
// The menu data files of this release (products.ts, haram/data.ts) use the exact
// hashes in approvedMenuDataHashes above.
export const approvedBranchUpdatesTransition = {
  "scripts/generate-menu-image-map.ts": ["63a1940934f6ec794bd42968392e32fbc7e267dea8fb404033622bda8d838a6a", "ee65ee7c8193bc95fcb30caef116b279be366186496ca79bc1db63454a65bad0"],
  "scripts/verify-product-images.ts": ["1172b212013a86e701ca412767826c0ecd787f436e99bd3d73626619ad3ba39d", "41a3d4d537c61b4c6b1c7aa266737545cbe3e8732b3e483f10f1dac07030f64e"],
  "scripts/verify-unified-build.mjs": ["f052de991052f447eae9bd395f2337eef9858f066dedff9b47a78f0ebfdbd2e2", "e881923395cae297705ac881849e999240c128d9bf811b464a763887c953b210"]
};
// END branch-updates
// BEGIN color-system
// Exact reviewed source changes of the Saweeg digital color system (style/saweeg-digital-color-system, 2026-12-13):
// [hash on main 566eac5 before, hash after]; colors only, see docs/menu-technical-guide.md section 21. No wildcard.
// The menu data files of this release (none: colors only) use the exact
// hashes in approvedMenuDataHashes above.
export const approvedColorSystemTransition = {
  ".github/workflows/sabtiya-browser.yml": ["35fced160d475d9c19c236fd16eb0748391a8d833a7130b1dc2c8c937497e0cf", "73e2976fd2a401ed3b0dd812a8651bb079a8cf20541390f266d6e41bc2c9f719"],
  "menu/404.html": ["082b743781349adb2e1ca650488a304929a5427f0168222d2725547b409b3490", "85ac8af97b71b25d2931ec170267051077dd033bd9b8a7fe26bf37f80e6dbb50"],
  "menu/en/index.html": ["e7daee86b24a60c2504b39913ca27c591fa4bcbac5b59e2c67db2d0b8d69ef24", "fc7279f8819a0561e343a1030da12240d539cf929ea31f2f0396ffa36e3d4334"],
  "menu/haram/404.html": ["aae528dbcaf984cad412f2e7e9c8ed64f18493512302d61be952d0d44c8f2835", "f367d444145cd8c37f2bfcbf3b3aa81856f08e61a0d21b2561ad9058ef70dfaf"],
  "menu/haram/ar/index.html": ["f9810ddba39c7b04f9884a18a0bf60b9e0dff8ed5f7affa527c85803e9b044aa", "c7a1559e8027e0f15aabe18d0e95d9d99031d802759f202675e7ec69693075c5"],
  "menu/haram/bn/index.html": ["357ca1cde4ff4528e0932111db3aa2dd520a98916c7a8d2215ce21e4599b88d5", "761f31bb18407b2c9dc1ab92088cd643d6045b6361ab51e1aee971513f5ff508"],
  "menu/haram/en/index.html": ["68406a4d33a9e401f3109cdff4bdb4a3d729405e7d23f653b76a1a200b9c59a0", "f367f9a55308539afe612a614dbbe241d6bd4770f7489f087c0ddcd22c2e7423"],
  "menu/haram/fa/index.html": ["2d20bccad3eaa409cabee58307fdfd706ad8011c0083b35eb1d4ba1efb502b00", "116006b41dc3d2af637688643dfd040fdfd4936590ba693c82ff89fbe885c14a"],
  "menu/haram/fr/index.html": ["2623d16b058add84b625ebd7e0e025ba86118c563558580a906a230ad6c1c3e8", "85f10b6b0bddc0fa041fb6eedb2898cd2a4c3b7d0ef109d402af0f1cb771d976"],
  "menu/haram/id/index.html": ["47606e88c969bd522dbd20229b9eb9456d379643acf337210f4efe4698c1aab7", "b61951782c1a7bf9da615f33468c45c59a1f015841f6e0673f5b7f48077afaad"],
  "menu/haram/index.html": ["aae528dbcaf984cad412f2e7e9c8ed64f18493512302d61be952d0d44c8f2835", "f367d444145cd8c37f2bfcbf3b3aa81856f08e61a0d21b2561ad9058ef70dfaf"],
  "menu/haram/ms/index.html": ["ce6a66235dcbe49bf8cd5aa964f2794f0be446fb0a9a58bcb8fb3b89d37eca64", "9018607a0f992dd4c792bea35baaa9ce94d6f6114536ea3e0ceca6b991272c95"],
  "menu/haram/ru/index.html": ["5af2ddc0d49a8a74a7fbddbe7029f2854a5a0f22e76f2f00e677fbcf619abc0a", "3af85fc644791cae7820afb53f2350747565bbf0ffdf6624c32b8bb507085be2"],
  "menu/haram/tr/index.html": ["69ca73933aa040ae479d4b8163111f0d477999aa72591062e7a46e345adac96a", "cf5f7dcec4d3277e4fd21bf3ba9b6292d36983ba482f7ddfb98a500eeefeadd9"],
  "menu/haram/ur/index.html": ["db9ba7e0f9471435de5b7abeb2b39623611955119a5ffcc498dcb8a266696e75", "c7f28f2fc029fd2429eda063416825b13b3d20fa4cc7bbbded1db8d0c588c04e"],
  "menu/index.html": ["c4c29e95636e7fa0e1ec045afbf8a3ecd6501fe46945e94e59507adacd606aca", "d28def31a2c95bc402a54f8f72de17cce312553f4c9e429245d1676bb2c3388d"],
  "public/assets/brand/logo-saweeg.svg": ["d3c1c4c58088a01487563701a7a4da4ba9a29f8ce24a88c3e5a8508e2225bc86", "e336981f1cce2d8b525f56939676efbf3e7ac5c4e84b6935d45e5358b0d20294"],
  "public/assets/brand/saweeg-pattern.svg": ["fd74fab69c13d0f6de250eb92614ab0d8daec02b1353d199f163a99cdfd0cb7e", "99cb2292985ad75128d280df993c1c37313c322eebb0e2a2bb63d2ad30e5cdc5"],
  "public/assets/brand/saweeg-star.svg": ["ee9b320b708e16fdb02e33b19d799224c1e1a5230642e1d53a0e10045025e504", "5599ea297e7bed8e27dc9db433b829261a56e439d512e6b5a78cde4d4dc25e25"],
  "public/favicon.svg": ["25abf464ac999d3edc62d0450441417082aed2e4b1472e45084c5ae2edd1a9c7", "c68a9f5980e7722cc4723ecd875832befef3a6f28353529b145d0bf45ded0fd0"],
  "public/menu/assets/brand/favicon.svg": ["39598291e471098836c94bdf4601a97092b2593c8045ccde0da4527a73fa9a69", "100fc0c57f10086dd20a57df73d0ec78a4cc96e5c37cb6c00e5efd25f88e3d24"],
  "public/menu/assets/brand/logo-saweeg.svg": ["d3c1c4c58088a01487563701a7a4da4ba9a29f8ce24a88c3e5a8508e2225bc86", "e336981f1cce2d8b525f56939676efbf3e7ac5c4e84b6935d45e5358b0d20294"],
  "public/menu/favicon.svg": ["25abf464ac999d3edc62d0450441417082aed2e4b1472e45084c5ae2edd1a9c7", "c68a9f5980e7722cc4723ecd875832befef3a6f28353529b145d0bf45ded0fd0"],
  "public/menu/site.webmanifest": ["606abf74cea43bc8e85cfd1d9f943b239819b4146fc40adc8f0ada73126c2999", "89b983cf84b6869b0a6cf8da6483fa9b0972c7b97194fd69b5d28f0a26d34d6f"],
  "public/site.webmanifest": ["7844f97f340913d191b421ce57d348ab67f5ddf6e5acafbb64ed8dbfc3de544c", "e4982bdae86dafdf58c5d6029c3f25a08fc12453350f144f408b757a9eb7bbfc"],
  "scripts/generate-ipad-pages.ts": ["67eb8df63eb6857c41d754b38f397299a6aefce3c808e32a64c150582cbe3548", "48046d2b6fba17fb4504d553f186c6bac04afbc91bf248f184612029cb220788"],
  "scripts/generate-pages.ts": ["2db7961225e7f5559436b9b06a84868c11784def612e0d1b86b5b132b1438ebf", "776b77e0eb287bcac055e130be521345fdcaafc756d155b67d49b1af46f9d2cc"],
  "src/menu/haram/haram.css": ["af5096897c34d078ff98a87f08c5a59d14fb4e258a15333a97cf0536059cf218", "157b97acfa628c1f74ce553653b0838772cf39c44f00a9df9a3fee549889d4af"],
  "src/menu/styles/base.css": ["4481bfed4b2b998107b38584d8b47cc8e3849ad9e2b622f95491e164d774ae0c", "38cf8b09db94f5eb419f1508b394f90fbc56eb5cff285d32b5534d04725963de"],
  "src/menu/styles/components.css": ["0170ca9a818971512a0596996484678635c30e327209aca831d5165b1655a440", "9c92c67a685c0c544d7a8b4a4c60319899b5903822d2520a11fac56b30473c08"],
  "src/menu/styles/ipad.css": ["65d1a4f48dc1b6f7367812b01a149eb8e0d5631721d956b34078f14cd9f72330", "cb69bdece795f60cb856592b6000f92b86fe5051801820a21de3122d33953fcd"],
  "src/menu/styles/layout.css": ["6272be8c5733d8641868fcf0182649bcd4aac74b771200506b3772a7621945bd", "2bdc5bd7aff0ab88093658d70e9a6084fb41e463c5b7e6284c3454073b8b788f"],
  "src/pages/document.ts": ["f24bed4cbb3d9550dfb3ce79c4b72274c275d7ae371efe7c2c28b0e896dd5b16", "a6790ff0adfa3f8089fead942b200aee5956b44eea301c6cdac58a308269b7b8"],
  "src/saweeg-global/world.css": ["7957a1f4c4ef0c19798df2e0f3ad43427d50ec267434d1379e6749d1b0342763", "cf6c0e9bd82e12f1bc4c81e4aa1bae6ee3a31afc4fa9f5dd357d1dc9d8719ab4"],
  "src/styles/chrome.css": ["f124fa53954522734eca446aa9ba543f819c0e583be43412d90a85cc96bd79cc", "c632eca4aaed395ed737bda24603b025b72ff7ce310850ddc29e9af8e3fd3a85"],
  "src/styles/destination-gates.css": ["62eb4fadfa51861074c31128d3a7adaf9e4cdb7ec412b7a70fd092746d945be4", "fc56e145ddf9a1c271a3c47d9f18813b3e40bca7d0d6803d3c6594926144ec8a"],
  "src/styles/menu-addition.css": ["5d84c12ae877171c36b2a2c231ff53964190924b5f1ab0cd0d0ca435d94d5473", "f2a6843c9f923c9af8fc22b6ab4604f13907e26b95f0e044764aee90180d8673"],
  "src/styles/product-experience.css": ["66d29c16e4be5e030a2e889d0c1aeca64d31d984cf601e212fb1bba932def53b", "32b229e35c085dfb7d0501d4aff4604a781aae8fcf54bb36b3ddb2e1a7ca655a"],
  "src/styles/tokens.css": ["cc9ff215f1b17bb9023df87e336ac377296eeb819adf7659efdf22bcd8a731f0", "aa47542f8ee7f1db3a117f3c16060d6a67f0dbf96ca56eaecdbe4e15bc73a5f4"]
};
// END color-system
// BEGIN winter-colors
// Exact reviewed source changes of the Saweeg winter color system (style/saweeg-winter-colors, 2026-12-19):
// [hash on main 8229f7d before, hash after]; colors only, see docs/menu-technical-guide.md section 22. No wildcard.
// The menu data files of this release (none: colors only) use the exact
// hashes in approvedMenuDataHashes above.
export const approvedWinterColorsTransition = {
  "menu/404.html": ["85ac8af97b71b25d2931ec170267051077dd033bd9b8a7fe26bf37f80e6dbb50", "2e74d9da6abb799fc0b7d3cc55193f2e54cb4bc6db79ce46fe0eb7f2aae8d43f"],
  "menu/en/index.html": ["fc7279f8819a0561e343a1030da12240d539cf929ea31f2f0396ffa36e3d4334", "ea84417dd5021e6ad55789cadb5d4326bf6e2b97ffe2f59e24b4e095b29b6602"],
  "menu/haram/404.html": ["f367d444145cd8c37f2bfcbf3b3aa81856f08e61a0d21b2561ad9058ef70dfaf", "371f6497f77229a41c4b9c9d22a50d6b0b3002613b4ffb154eb07cea50cbe74b"],
  "menu/haram/ar/index.html": ["c7a1559e8027e0f15aabe18d0e95d9d99031d802759f202675e7ec69693075c5", "0b858db3367eedb91b1002bdfc55b67eea0a727c88dbe2c648116050319f3ece"],
  "menu/haram/bn/index.html": ["761f31bb18407b2c9dc1ab92088cd643d6045b6361ab51e1aee971513f5ff508", "59d55a8e0a7cc0182fa9c5ffb77018d5d80416e7c7e190fad7eb71fb6747b415"],
  "menu/haram/en/index.html": ["f367f9a55308539afe612a614dbbe241d6bd4770f7489f087c0ddcd22c2e7423", "6001071d90461247b989f3c0a0f7cc950ccaa4c3d5c93a4a68d978d646ad4093"],
  "menu/haram/fa/index.html": ["116006b41dc3d2af637688643dfd040fdfd4936590ba693c82ff89fbe885c14a", "70c409bfe305c79e8433c6dc96c89cde5d8dfa0f4c3208083a1d015c9e83f66e"],
  "menu/haram/fr/index.html": ["85f10b6b0bddc0fa041fb6eedb2898cd2a4c3b7d0ef109d402af0f1cb771d976", "74e6cd21e7663bca588c6c8f05f5959d6bbdca3aed006b6b820c47345d5ad261"],
  "menu/haram/id/index.html": ["b61951782c1a7bf9da615f33468c45c59a1f015841f6e0673f5b7f48077afaad", "3755c98d4a16a0cc324c36e1db5244965f24e517f43c2bf88e619a47334674ed"],
  "menu/haram/index.html": ["f367d444145cd8c37f2bfcbf3b3aa81856f08e61a0d21b2561ad9058ef70dfaf", "371f6497f77229a41c4b9c9d22a50d6b0b3002613b4ffb154eb07cea50cbe74b"],
  "menu/haram/ms/index.html": ["9018607a0f992dd4c792bea35baaa9ce94d6f6114536ea3e0ceca6b991272c95", "6166735af09a96e57f9f6a49848775edfab0bf8da0f5fe4373936952219f5444"],
  "menu/haram/ru/index.html": ["3af85fc644791cae7820afb53f2350747565bbf0ffdf6624c32b8bb507085be2", "44df671363b3ce11af4431eb14a25307070a0c56b33b560cbcbd39a7169b9858"],
  "menu/haram/tr/index.html": ["cf5f7dcec4d3277e4fd21bf3ba9b6292d36983ba482f7ddfb98a500eeefeadd9", "597d5f961bfc0c808e3dc37269a4f8d89e213b6edc200f0236df03ed358cc7e4"],
  "menu/haram/ur/index.html": ["c7f28f2fc029fd2429eda063416825b13b3d20fa4cc7bbbded1db8d0c588c04e", "3e0745b955868a8417adb277576723bca8ac827bdebea6ff36a32b256b30aca0"],
  "menu/index.html": ["d28def31a2c95bc402a54f8f72de17cce312553f4c9e429245d1676bb2c3388d", "0596288ce6399f4b9fa148d91d158405bb5b1287dbb003834c2a13f83d39cda5"],
  "public/menu/site.webmanifest": ["89b983cf84b6869b0a6cf8da6483fa9b0972c7b97194fd69b5d28f0a26d34d6f", "338bc6b1bbd0204a2232d2acfe5805d0271698e24389359d7da50f23d69dc14a"],
  "public/site.webmanifest": ["e4982bdae86dafdf58c5d6029c3f25a08fc12453350f144f408b757a9eb7bbfc", "58cde36892f2bfeacfaecefdb330273b379cf8c02238dda315bbc7945efeac90"],
  "scripts/generate-ipad-pages.ts": ["48046d2b6fba17fb4504d553f186c6bac04afbc91bf248f184612029cb220788", "abe6d9e37fac93adabd22258eced027ee5757be9337f7d2121683f92803416e1"],
  "scripts/generate-pages.ts": ["776b77e0eb287bcac055e130be521345fdcaafc756d155b67d49b1af46f9d2cc", "093cbf1c29e300a87c616f100a2b25e1b69774b075d875f2b0204d0dd57e9a6c"],
  "src/menu/haram/haram.css": ["157b97acfa628c1f74ce553653b0838772cf39c44f00a9df9a3fee549889d4af", "537349903898f048875594f001485137cc1aba1bd5223ba571ba3a46a4a2c711"],
  "src/menu/styles/base.css": ["38cf8b09db94f5eb419f1508b394f90fbc56eb5cff285d32b5534d04725963de", "e3efc1325a82bbc69cc7caaedeb72cee46fba70f6ceb923aa11c5665030393d6"],
  "src/menu/styles/components.css": ["9c92c67a685c0c544d7a8b4a4c60319899b5903822d2520a11fac56b30473c08", "d0d7e59751812812c4bd3b1a7a4efaabb1c3e53db3522162e6144d8d038f42ad"],
  "src/menu/styles/ipad.css": ["cb69bdece795f60cb856592b6000f92b86fe5051801820a21de3122d33953fcd", "6e19af8041ea4dea0f88dfc6d6940b70ab3001b2fa43824f1a77a7893c7f459f"],
  "src/menu/styles/layout.css": ["2bdc5bd7aff0ab88093658d70e9a6084fb41e463c5b7e6284c3454073b8b788f", "8de1484ea9b70c70ae251892c6ea72b2e5808b40182073df06028b52c5cbd1d3"],
  "src/pages/document.ts": ["a6790ff0adfa3f8089fead942b200aee5956b44eea301c6cdac58a308269b7b8", "cddee44e78aae43a67f787b50bd0e30dfa513b347cbe5edc9a3bfbb32841cc74"],
  "src/saweeg-global/world.css": ["cf6c0e9bd82e12f1bc4c81e4aa1bae6ee3a31afc4fa9f5dd357d1dc9d8719ab4", "31feb13d56399bacc61c715b619a9f1bb52941ac0a34ecfc10a5272f4a11e765"],
  "src/styles/chrome.css": ["c632eca4aaed395ed737bda24603b025b72ff7ce310850ddc29e9af8e3fd3a85", "bdec94af534befdf5088b0d2a7ce5abae2c152d026228be370a958bd0dcfe9af"],
  "src/styles/destination-gates.css": ["fc56e145ddf9a1c271a3c47d9f18813b3e40bca7d0d6803d3c6594926144ec8a", "115b3cf7a152ef11c76a3ec4f7962d710e906e90ce86cf9cd8f4e0cb415253e7"],
  "src/styles/go-pages.css": ["bb6674af610216418fdd94050bceee94fcce869a281b80b407f0549e2158261e", "19f55db47e67393f302bdbaac2fbffb290fad5255fa4d8fd85911365d13470dd"],
  "src/styles/menu-addition.css": ["f2a6843c9f923c9af8fc22b6ab4604f13907e26b95f0e044764aee90180d8673", "8ba6d181e17b739acfecce44bb525c72117b969fc90a12d3c4f7feffbc602fe8"],
  "src/styles/participations.css": ["f7a0ef0e559bb1a9aace9d910465f53de0c58ee2c74ce29aeb06cb65f3f5f093", "47a6a105f822df2e80783afdb23286abcc8bf3a46a0065a2d8e154f1a50c714d"],
  "src/styles/product-experience.css": ["32b229e35c085dfb7d0501d4aff4604a781aae8fcf54bb36b3ddb2e1a7ca655a", "6f3a808c1b071c568f76d72235849cbf1379e5617d18d8ef1c3e8d58304a3b4e"],
  "src/styles/sabtiya.css": ["a6db0d272ffe47d696485b311129bfccb2b31eb27c32d403634a4c0e36782663", "2e084f9399c6288639abd0dd2a5dfa4f77dcc311a45fa21f79e64cccf48ed3c1"],
  "src/styles/tokens.css": ["aa47542f8ee7f1db3a117f3c16060d6a67f0dbf96ca56eaecdbe4e15bc73a5f4", "dfecd2d99d6bfb900b5a0e1f6036855dd66506cdffe51e9cb799d0f445333ccc"]
};
// END winter-colors
// BEGIN store-prices
// Exact reviewed source changes of the store/branch two-price presentation (feat/store-branch-prices, 2026-12-20):
// [hash on main 5309eb2 before, hash after]; display only (no price, availability or name change), see
// docs/menu-technical-guide.md section 23. No wildcard. menu-page.ts and haram/render.ts use the exact hashes in
// approvedMenuDataHashes above; the new store-reference-prices.ts and price-comparison.ts are new files.
export const approvedStorePricesTransition = {
  ".github/workflows/sabtiya-browser.yml": ["73e2976fd2a401ed3b0dd812a8651bb079a8cf20541390f266d6e41bc2c9f719", "821b3482e48df896e82880d12129771515cd4662dde5ec816558d0f4092c546f"],
  "scripts/verify-unified-build.mjs": ["e881923395cae297705ac881849e999240c128d9bf811b464a763887c953b210", "1dd950ad2462700229fd01290c7463193df0b587b6e87a6ca875235fc4b35519"],
  "src/menu/ipad-main.ts": ["51c20e5114124762e7c6ac612f44f73a86628d71bf9eea3c2a2e219f231910ce", "9bf0699d7fa165db85501cedcd39b7a3b2c7ae75a41b0a95c1fad31b21b255d7"],
  "src/menu/scripts/product-detail.ts": ["57f81d48c1a671dcdaaae03c1b012efbc958159b02fad6c9f49e65799b7327f0", "2c8db697321000c37c5f63ee6b5fee848197febda2b2770676850cf0db22b142"],
  "src/styles/product-experience.css": ["6f3a808c1b071c568f76d72235849cbf1379e5617d18d8ef1c3e8d58304a3b4e", "01b89512719f71fb97c8590feb83d234792d0a3d072f8f2613e375cbea6a2474"]
};
// END store-prices
// BEGIN price-labels
// Exact reviewed source changes of the before/after price labels and strikethrough (feat/price-before-after, 2026-12-20):
// [hash on main 2779e51 before, hash after]; label wording and strikethrough styling only (no price, eligibility or
// availability change), see docs/menu-technical-guide.md section 23. No wildcard.
export const approvedPriceLabelsTransition = {
  "src/menu/scripts/price-comparison.ts": ["e89da5533d8fee2524a8b5f85fad599a80c41c7ac3a6e8148f103ea75a6dbf95", "3f8139f8e932b22a8253ba7f09e745f350a85b17183b08afb8e3d21c931c3f1f"],
  "src/styles/product-experience.css": ["01b89512719f71fb97c8590feb83d234792d0a3d072f8f2613e375cbea6a2474", "0fc91655287fb57b8b57bca33cfb8037710587516dd3bc0e9719a0ba446a57d1"]
};
// END price-labels
// BEGIN winter-menu
// Exact reviewed source changes of the winter product (Talbinah Hot Chocolate, all branches, winter section) and the
// Al-Haram Turkish coffee price 12 -> 10 (feat/winter-hot-chocolate, 2026-12-26): [hash on main 6ded25c before,
// hash after]. See docs/menu-technical-guide.md section 24. No wildcard. Menu data files use approvedMenuDataHashes.
export const approvedWinterMenuTransition = {
  "scripts/process-menu-product-images.mjs": ["2c99015b66dbcc817cf82541b009dab8ff8eb5fd7cd27dc97c1725ab927ccab8", "edc8b8a1b13945c2f5e4716ac924d36e83b32ac9bdc83b3d01db163337976ca1"],
  "scripts/verify-unified-build.mjs": ["1dd950ad2462700229fd01290c7463193df0b587b6e87a6ca875235fc4b35519", "a04f523b7d591d211a5ffb3a24016a1a73e8f1d3d73915ded3753bf39c53b0de"],
  "src/menu/content/product-copy.ts": ["361c2ab2449eeeea1d9e8d6eb6ff9884f3f053eebd4cee95e2a306b6169964ce", "9ee3858e2566016dc76749d6af09de0d16dde99ec5bdf37963fa95b00fdb7e02"],
  "src/menu/data/categories.ts": ["e911a32da932a9bc5b9430133596027cedc52a83a0fb528752c08bc86f339a1c", "fcca1b8becadca06ca9076830e7769d9606b98aac5c742969c901d471eccf14d"],
  "src/menu/data/haram.ts": ["ddc9e0705dfb1b6e91fd3f956bf58d9e7e998daa7ce455382cea289d3922957b", "ef08ecf80d69d8451d031f7870a4689ade763a6e58347f8571a60b84b968d7b7"],
  "src/menu/data/product-image-variants.ts": ["9d897c022f3c965d46509ffb93a2ad10f98925220b1b627cdc26f194389b04bf", "0564942c29994e7470e6ea13c6e578b9313dcbf6c77ae8f12726846470328a92"],
  "src/menu/data/store-reference-prices.ts": ["a99ced0d397d84d702b4a58c9c99b962ee7c48c1ef9635a1244140cb8e648f18", "12cd0943e72c6983b1b9b5feb50b7f89a853b4cd4e6e5a6960389756fbfd2f68"],
  "src/menu/ipad-main.ts": ["9bf0699d7fa165db85501cedcd39b7a3b2c7ae75a41b0a95c1fad31b21b255d7", "09b75e628d201d6654dfb6aa1ebf3e3fa47df0af84fb64575bd963017e80c579"],
  "src/menu/scripts/price-comparison.ts": ["3f8139f8e932b22a8253ba7f09e745f350a85b17183b08afb8e3d21c931c3f1f", "9b3e392c6e930e4ff1ea8cde87d8adec5df06dc4cf27f596a992475b2d288180"],
  "src/menu/types/menu.ts": ["cb15bc7c5fb35da07b29c35cbb82e768bf2adc2435b03640564b5e0d5235617e", "e8d2ad90bec8034418938ac4424a973a1e2c99fc583d072afb2db7edf9d5215d"],
  "src/styles/product-experience.css": ["0fc91655287fb57b8b57bca33cfb8037710587516dd3bc0e9719a0ba446a57d1", "19ae9379fad5e1740a65721456c9c9382748b703824e5d719de6866e9a104da8"]
};
// END winter-menu
// BEGIN winter-card
// Exact reviewed source changes of the owner-approved winter card refinements (brown card, framed photograph,
// Saudi Riyal symbol, no labels on the card) (feat/winter-card-refine, 2026-12-26): [hash on main e31c5c9 before,
// hash after]. Display only: no price, product or availability change. No wildcard.
export const approvedWinterCardTransition = {
  "src/menu/data/winter-products.ts": ["a2b22a85a5450051aefef5b65d27f340cc56759fdad5048499e976cb6ce53d08", "04cfa8d1ae6b2c3dd02d7f2253ea4c7e08aab098c96bf406b38fc5b2ff1a0dba"],
  "src/menu/ipad-main.ts": ["09b75e628d201d6654dfb6aa1ebf3e3fa47df0af84fb64575bd963017e80c579", "ee8593f00c1b7c77446ad830c89df9177f2038b7886697440f9853b74c4b87ed"],
  "src/styles/product-experience.css": ["19ae9379fad5e1740a65721456c9c9382748b703824e5d719de6866e9a104da8", "7a82d9dd70cacf08123869d4faa34187fc26f8c8f1b063862cd92c174d8b0a52"]
};
// END winter-card
// BEGIN seo-foundation
// Exact reviewed source changes of the SEO and image search foundation (feat/saweeg-seo-image-foundation, 2026-12-30):
// [hash on main 0cfb912 before, hash after]. New public pages, metadata, internal links and sitemaps only: no price,
// product, availability or photograph change. See docs/seo/phase-01-results.md. No wildcard.
export const approvedSeoFoundationTransition = {
  "menu/en/index.html": ["ea84417dd5021e6ad55789cadb5d4326bf6e2b97ffe2f59e24b4e095b29b6602", "f0eaebcaead8e739df871db65956a89756e7b84f8ff970d0bab8ae66a46fbe6d"],
  "menu/haram/404.html": ["371f6497f77229a41c4b9c9d22a50d6b0b3002613b4ffb154eb07cea50cbe74b", "abd492a6247f1f02f8775a4234f692764b0e826e84e14f2a45627b278281e73f"],
  "menu/haram/ar/index.html": ["0b858db3367eedb91b1002bdfc55b67eea0a727c88dbe2c648116050319f3ece", "ca3a6cfea3995a2d77ca82f9d71120309aacc3d9b25276fe07a049a3cfdce42b"],
  "menu/haram/bn/index.html": ["59d55a8e0a7cc0182fa9c5ffb77018d5d80416e7c7e190fad7eb71fb6747b415", "7808688c18e9a652b4359ae399d4dbfd01de633ee4ef2c139bb2e49f8bfe6ccd"],
  "menu/haram/en/index.html": ["6001071d90461247b989f3c0a0f7cc950ccaa4c3d5c93a4a68d978d646ad4093", "2c33e178119e5ab9d86767f6b47c9ec2beb8e171f9948ba7d106f30de0f2f7be"],
  "menu/haram/fa/index.html": ["70c409bfe305c79e8433c6dc96c89cde5d8dfa0f4c3208083a1d015c9e83f66e", "ad13fc8a5523e5e0f9f22ed657f7246581d83b2f5653f90d95e57cd0dc670b35"],
  "menu/haram/fr/index.html": ["74e6cd21e7663bca588c6c8f05f5959d6bbdca3aed006b6b820c47345d5ad261", "99bea710d444fb6120f28b6d7c26986c29ffc99605d729d313303caede9531a0"],
  "menu/haram/id/index.html": ["3755c98d4a16a0cc324c36e1db5244965f24e517f43c2bf88e619a47334674ed", "7dcca60217383b7b44feec625260b1e69993ab4cc77ad5796c3bbd43cfeb999f"],
  "menu/haram/index.html": ["371f6497f77229a41c4b9c9d22a50d6b0b3002613b4ffb154eb07cea50cbe74b", "abd492a6247f1f02f8775a4234f692764b0e826e84e14f2a45627b278281e73f"],
  "menu/haram/ms/index.html": ["6166735af09a96e57f9f6a49848775edfab0bf8da0f5fe4373936952219f5444", "e5bb2da6f89486a4481bee8623c2281a819bdc8ddde4dc53381bdc0f16f3b045"],
  "menu/haram/ru/index.html": ["44df671363b3ce11af4431eb14a25307070a0c56b33b560cbcbd39a7169b9858", "ff448747f2781f2d4f5dd219d7139a2ea2d68b75b3ee30c6893a363b9c22a129"],
  "menu/haram/tr/index.html": ["597d5f961bfc0c808e3dc37269a4f8d89e213b6edc200f0236df03ed358cc7e4", "442d8bf33a44d29be42ecb4a9a1939575ab1eeba219078849efa52a69719edce"],
  "menu/haram/ur/index.html": ["3e0745b955868a8417adb277576723bca8ac827bdebea6ff36a32b256b30aca0", "a573806fe659b3cd7ea83e066030ca37501e1ba39f2cba71e20f574e7b7f3500"],
  "menu/index.html": ["0596288ce6399f4b9fa148d91d158405bb5b1287dbb003834c2a13f83d39cda5", "c5033560f45490ca4c28501e69afe97aa216539e784429fbb61a6c7597557275"],
  "package.json": ["04bc3c9afd5225074948a9465320423a21fe360bb1b4a1bf9108953260f9194e", "06aa7dc58679a90e58e5a2e2b51871fa153ecf104f97e33af23ab6519103ddfb"],
  "public/robots.txt": ["24327b67b014d758e05fd742e629729eb8f22ad28d8aa36645c5a875997ad7d2", "1d981c9627490481e340e3fd46e7a4015e4ccf2f6c565f2664aaeba65226d97e"],
  "public/sitemap.xml": ["ceb5ebf05f14fd2b71e7f882aa1355dc17ef7b53333cf16cd0ad73f9bf04ce26", "a6325d6117a0f8590b6f7c9095f5414ff34213831d3d30de01a932d9f078cf7d"],
  "scripts/build-global-v1.mjs": ["9537a9c1869b58d3af5b58fafaecd03c98fa8e04e74e86951aeddd178e1d3d18", "a02c8ecfcbc0c4a503df7de15b78f7110c1aa18f1a8aa21fa42e4412428fccde"],
  "scripts/generate-pages.ts": ["093cbf1c29e300a87c616f100a2b25e1b69774b075d875f2b0204d0dd57e9a6c", "2ff43ff6cc99d410ec8ad0c9c1926ea533b3afa08c933cc8d1edd56bfee8547a"],
  "src/components/footer.ts": ["7ab5ed4084f45f2c42037b081313bf9f3b0549cdd823e24e4f26a6a92117d892", "fdb0e3705b60f76237a27e94dd9af5d60e469504e6a1374f77d7f2764e70fba0"],
  "src/config/features.ts": ["0af96609d186d45a94646f37356672ae1d015f419437a037b54423c5e44afef1", "2653e487820d825cb0ce35b57a74f208d93e7910be12484c6e66129f26bad3c0"],
  "src/config/site.ts": ["dcf0906902513a633e9833508baee0fa2e9cebfd49dc1719b1e68f7cefc2c7fa", "bd0de51ab11d7510a21a73b503a2b95fbbe93621b312c62584ca577f477c13b7"],
  "src/i18n/ar.ts": ["e9c54ff46131c3f85f69f8b46871b229adce73599d471e237551be043c5ce41f", "3e1228f313db3be50b525d2cf19229a2b38f9420483f0ec956a41b02eb3d9002"],
  "src/i18n/en.ts": ["c2995840f48e17977438ef021c7d7b577661cff687651c7092a17eb72053e457", "17c2dd78f66f146168288a531f8a9c8ee0f0246826081ac5f2de3eb507087edc"],
  "src/pages/about.ts": ["f1e5c8c7c6584e0dcf0946ef473af7c1a7089239a9cc90b5e416e4e119ee1986", "7748c53d480e8a79ca22ec1e6bcba3519870f49e1a99a94f0dc4c934783214fb"],
  "src/pages/blog.ts": ["cfc851c84205bce97b0f05607b4505d6f0cf9cf6325379a4d23162cef8216014", "2f7df932b836811a18176f3d90253a7bd43be4ebb4da60fa78698394e036f108"],
  "src/pages/branches.ts": ["5e718c20ac864e5b7c060a3239832fb591e7b4b269b8d5c4d5931678b9dd5d2d", "edf9f5345783afca0d343ec04928f5954b0c7baf4a9464e01448bc152f3ddb50"],
  "src/pages/document.ts": ["cddee44e78aae43a67f787b50bd0e30dfa513b347cbe5edc9a3bfbb32841cc74", "bd51ead73f8689ae094a0a441bb9ee902086a12dd6c0fc968406ead358ca36f0"],
  "src/pages/home.ts": ["52c6888a81abc6576667517bf8ea468a9ff60648d4ffd5a07075aa2425b4fa0e", "3447462720bedbd4e4f8173f15acc442db615636478492c32905ec292fef0d1d"],
  "src/pages/routes.ts": ["ca979f84988831fc6ec3f0825d1132305bc11eda5a3a34cc860fa7b1e6f998f8", "4bff68afa1254825bd4bb11f11b050b4a22ee5e35419bd39f64b95cf9de321e8"],
  "src/types/site.ts": ["67351f21d732a93a1151b616626ed9d400a89e474c66f966b343a22ff2b68a0a", "a4e4b97183345c5c5fd1bddb04c0a23c15884601cdd07170b4fec0c703962ffc"],
  "vite.config.ts": ["3ee4198be0c1c182535b5bf15c6dd47255f6d8060fd52b37a20d0d08036c9a66", "ea364526165f64359f5a920dc1eaaac8ce714ade5e08d776acd7883853df41d9"]
};
// END seo-foundation
// BEGIN umm-ali
// Exact reviewed source changes of the approved Umm Ali winter product (feat/winter-umm-ali, 2026-12-31):
// [hash on main c4f90f3 before, hash after]; see docs/menu-technical-guide.md section 25. No wildcard.
// The menu data file of this release (catalog-images.ts) uses the exact
// hashes in approvedMenuDataHashes above.
export const approvedUmmAliTransition = {
  "src/menu/content/product-copy.ts": ["9ee3858e2566016dc76749d6af09de0d16dde99ec5bdf37963fa95b00fdb7e02", "21c9e1708c2c5eafbbf384745d88ec5ffb5986e2e6b73bb6aa23b077cd84dac7"],
  "src/menu/data/winter-products.ts": ["04cfa8d1ae6b2c3dd02d7f2253ea4c7e08aab098c96bf406b38fc5b2ff1a0dba", "1c0f0f78e03c2c2d678d3060ca6ef37e49d1de4ee76110eea45f718118b47c85"],
  "src/seo/product-images.ts": ["9466f6e3913338dcc124723113460f8d5ef567fef5f62c93ce61a0995871aca2", "d856969b55b86a3fc633e883fdbd5897d2b1d86853014452909e5b0c6dae80c5"],
  "src/styles/product-experience.css": ["7a82d9dd70cacf08123869d4faa34187fc26f8c8f1b063862cd92c174d8b0a52", "a29cc16735a02edc9b2010efda4e890419db69d1484e7746373fca3d93590926"]
};
// END umm-ali
// BEGIN umm-ali-photo
// Exact reviewed source changes of the approved Umm Ali photograph (feat/umm-ali-photo, 2027-01-01):
// [hash on main 1b93750 before, hash after]; see docs/menu-technical-guide.md section 26. No wildcard.
// The menu data file of this release (catalog-images.ts) uses the exact
// hashes in approvedMenuDataHashes above.
export const approvedUmmAliPhotoTransition = {
  "scripts/build-global-v1.mjs": ["a02c8ecfcbc0c4a503df7de15b78f7110c1aa18f1a8aa21fa42e4412428fccde", "8bc69c7c9d50eec2ab5ccd7dcf4e4abedc72ab48d64e6a32c0bd023602175555"],
  "scripts/process-menu-product-images.mjs": ["edc8b8a1b13945c2f5e4716ac924d36e83b32ac9bdc83b3d01db163337976ca1", "f390412468ffa3fee60b88ace6b0103b18a3eea53e455ca58cdf9292eeef11f6"],
  "scripts/verify-unified-build.mjs": ["210f0d8e8ced28f5c2987eb003992b3413bcfae22c78cc7bff74e51fab5d43de", "1a40cfaf2a9f05249ec608a57109115aa4524a4c3f9d4711ff98bffd6ca31719"],
  "src/menu/data/product-image-variants.ts": ["0564942c29994e7470e6ea13c6e578b9313dcbf6c77ae8f12726846470328a92", "691ce740ccbe2d31eb4a671723758a9933df7ba46ccccf3091871a742ceaa373"],
  "src/styles/product-experience.css": ["a29cc16735a02edc9b2010efda4e890419db69d1484e7746373fca3d93590926", "240caaee52fed0423be1be02f07cc218a5a9a3f52263e413268f087e8da7f80b"]
};
// END umm-ali-photo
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
  const ipadBuild=approvedIpadBuildTransition[file]; if(ipadBuild){assert.equal(expected,ipadBuild[0],file+": unexpected pre-iPad build source");expected=ipadBuild[1];}
  const repair=approvedMenuRepairTransition[file]; if(repair){assert.equal(expected,repair[0],file+": unexpected pre-repair source");expected=repair[1];}
  const site=approvedSiteConsistencyTransition[file]; if(site){assert.equal(expected,site[0],file+": unexpected pre-site-consistency source");expected=site[1];}
  return ipadRedesignHash(file, expected);
}
export function assertProtectedSource(file, before, after) {
  assert.equal(sourceDigest(after), approvedHaramSourceHash(file, sourceDigest(before)), file);
}
/** Same-file check for suites that compare a baseline digest directly (menu technical repair). */
export function menuRepairHash(file, beforeHash) {
  let expected=beforeHash;
  const repair=approvedMenuRepairTransition[file];
  if(repair){assert.equal(expected,repair[0],file+": unexpected pre-repair source");expected=repair[1];}
  return siteConsistencyHash(file,expected);
}
/** Site consistency release (feat/site-consistency-navigation): exact reviewed transition only. */
export function siteConsistencyHash(file, beforeHash) {
  const site=approvedSiteConsistencyTransition[file];
  if(!site) return ipadRedesignHash(file, beforeHash);
  assert.equal(beforeHash,site[0],file+": unexpected pre-site-consistency source");
  return ipadRedesignHash(file, site[1]);
}
/** iPad redesign and image delivery release (feat/ipad-redesign-image-delivery): exact reviewed transition only. */
export function ipadRedesignHash(file, beforeHash) {
  const change=approvedIpadRedesignTransition[file];
  if(!change) return imageReadinessHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-iPad-redesign source");
  return imageReadinessHash(file, change[1]);
}
/** Product image readiness release (feat/central-image-readiness): exact reviewed transition only. */
export function imageReadinessHash(file, beforeHash) {
  const change=approvedImageReadinessTransition[file];
  if(!change) return photosNamesHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-image-readiness source");
  return photosNamesHash(file, change[1]);
}
/** Approved photographs and Arabic names release (feat/approved-photos-arabic-names): exact reviewed transition only. */
export function photosNamesHash(file, beforeHash) {
  const change=approvedPhotosNamesTransition[file];
  if(!change) return menuRedesignHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-photos-and-names source");
  return menuRedesignHash(file, change[1]);
}
/** Menu redesign release (feat/menu-redesign-descriptions): exact reviewed transition only. */
export function menuRedesignHash(file, beforeHash) {
  const change=approvedMenuRedesignTransition[file];
  if(!change) return branchUpdatesHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-menu-redesign source");
  return branchUpdatesHash(file, change[1]);
}
/** Branch menu updates (2026-12-13, feat/branch-menu-updates): exact reviewed transition only. */
export function branchUpdatesHash(file, beforeHash) {
  const change=approvedBranchUpdatesTransition[file];
  if(!change) return colorSystemHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-branch-updates source");
  return colorSystemHash(file, change[1]);
}
/** Saweeg digital color system (2026-12-13, style/saweeg-digital-color-system): exact reviewed transition only. */
export function colorSystemHash(file, beforeHash) {
  const change=approvedColorSystemTransition[file];
  if(!change) return winterColorsHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-color-system source");
  return winterColorsHash(file, change[1]);
}
/** Saweeg winter color system (2026-12-19, style/saweeg-winter-colors): exact reviewed transition only. */
export function winterColorsHash(file, beforeHash) {
  const change=approvedWinterColorsTransition[file];
  if(!change) return storePricesHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-winter-colors source");
  return storePricesHash(file, change[1]);
}
/** Store/branch two-price presentation (2026-12-20, feat/store-branch-prices): exact reviewed transition only. */
export function storePricesHash(file, beforeHash) {
  const change=approvedStorePricesTransition[file];
  if(!change) return priceLabelsHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-store-prices source");
  return priceLabelsHash(file, change[1]);
}
/** Before/after price labels and strikethrough (2026-12-20, feat/price-before-after): exact reviewed transition only. */
export function priceLabelsHash(file, beforeHash) {
  const change=approvedPriceLabelsTransition[file];
  if(!change) return winterMenuHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-price-labels source");
  return winterMenuHash(file, change[1]);
}
/** Winter product and Al-Haram Turkish coffee price (2026-12-26, feat/winter-hot-chocolate): exact reviewed transition only. */
export function winterMenuHash(file, beforeHash) {
  const change=approvedWinterMenuTransition[file];
  if(!change) return winterCardHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-winter-menu source");
  return winterCardHash(file, change[1]);
}
/** Approved winter card refinements (2026-12-26, feat/winter-card-refine): exact reviewed transition only. */
export function winterCardHash(file, beforeHash) {
  const change=approvedWinterCardTransition[file];
  if(!change) return talbinaFooterHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-winter-card source");
  return talbinaFooterHash(file, change[1]);
}

/** Bilingual Talbina store links, 2026-12-30. Keep the existing navigation checks intact. */
function talbinaFooterHash(file, beforeHash) {
  if (file !== "src/components/footer.ts") return seoFoundationHash(file, beforeHash);
  assert.equal(beforeHash, "b457d70f24a4e9f0b87d39d91b29da63323d8587fd18791e7e069b1419e2fbd6", "unexpected pre-Talbina footer");
  return seoFoundationHash(file, "7ab5ed4084f45f2c42037b081313bf9f3b0549cdd823e24e4f26a6a92117d892");
}
/** SEO and image search foundation (2026-12-30, feat/saweeg-seo-image-foundation): exact reviewed transition only. */
export function seoFoundationHash(file, beforeHash) {
  const change=approvedSeoFoundationTransition[file];
  if(!change) return ummAliHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-seo-foundation source");
  // Chain the bilingual comparison release after the unchanged Phase 1 fingerprints.
  if (file === "public/sitemap.xml") {
    assert.equal(change[1], "a6325d6117a0f8590b6f7c9095f5414ff34213831d3d30de01a932d9f078cf7d");
    return ummAliHash(file, "c9a9765f51e889e0bdeb690c04d9cbad4f2c022848f421fcf52d729d2da2c3a2");
  }
  if (file === "vite.config.ts") {
    assert.equal(change[1], "ea364526165f64359f5a920dc1eaaac8ce714ade5e08d776acd7883853df41d9");
    return ummAliHash(file, "dbbace3a9ba4eef47888e42497ad69a77e7681907362b923a389a7dd4fcd0f11");
  }
  return ummAliHash(file, change[1]);
}
/** Umm Ali with Talbinah winter product (2026-12-31, feat/winter-umm-ali): exact reviewed transition only. */
export function ummAliHash(file, beforeHash) {
  const change=approvedUmmAliTransition[file];
  if(!change) return ummAliPhotoHash(file, beforeHash);
  assert.equal(beforeHash,change[0],file+": unexpected pre-umm-ali source");
  return ummAliPhotoHash(file, change[1]);
}
/** Umm Ali photograph and winter pair balance (2027-01-01, feat/umm-ali-photo): exact reviewed transition only. */
export function ummAliPhotoHash(file, beforeHash) {
  const change=approvedUmmAliPhotoTransition[file];
  if(!change) return beforeHash;
  assert.equal(beforeHash,change[0],file+": unexpected pre-umm-ali-photo source");
  return change[1];
}
