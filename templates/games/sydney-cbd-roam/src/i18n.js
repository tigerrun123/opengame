// Generated from src/i18n.ts (sydney-cbd-roam). Edit freely.
const q = new URLSearchParams(location.search).get("lang");
const LANG = q === "en" || q === "zh" ? q : /^zh/i.test(navigator.language || "") ? "zh" : "en";
const STR = {
  loading: { zh: "\u6B63\u5728\u52A0\u8F7D OpenStreetMap \u57CE\u5E02\u2026", en: "Loading OpenStreetMap city\u2026" },
  loadingChunk: { zh: "\u6B63\u5728\u52A0\u8F7D\u57CE\u5E02\u6570\u636E {d}/{t}\u2026", en: "Loading city data {d}/{t}\u2026" },
  building: { zh: "\u6B63\u5728\u751F\u6210 3D \u8857\u533A\u2026", en: "Building 3D streets\u2026" },
  failed: { zh: "\u52A0\u8F7D\u5931\u8D25\uFF1A", en: "Failed to load: " },
  driving: { zh: "\u9A7E\u9A76\u4E2D", en: "DRIVING" },
  onFoot: { zh: "\u6B65\u884C\u4E2D", en: "ON FOOT" },
  hintDrive: { zh: "WASD / \u65B9\u5411\u952E \u9A7E\u9A76 \xB7 \u7A7A\u683C \u5239\u8F66 \xB7 F \u4E0B\u8F66\u6B65\u884C \xB7 R \u91CD\u65B0\u5F00\u59CB", en: "WASD / arrows drive \xB7 Space brake \xB7 F get out \xB7 R restart" },
  hintWalk: { zh: "WASD \u884C\u8D70 \xB7 \u70B9\u51FB\u753B\u9762\u540E\u9F20\u6807\u8F6C\u89C6\u89D2 \xB7 Shift \u5954\u8DD1 \xB7 F \u9760\u8FD1\u8F66\u8F86\u4E0A\u8F66", en: "WASD walk \xB7 click then mouse to look \xB7 Shift run \xB7 F near the car to drive" },
  tourTitle: { zh: "\u5730\u6807\u5DE1\u6E38", en: "Landmark Tour" },
  tourNext: { zh: "\u4E0B\u4E00\u4E2A\uFF1A{n} \xB7 {d} \u7C73", en: "Next: {n} \xB7 {d} m" },
  tourGot: { zh: "\u5DF2\u6253\u5361\uFF1A{n}", en: "Checked in: {n}" },
  winTitle: { zh: "\u5DE1\u6E38\u5B8C\u6210\uFF01", en: "Tour complete!" },
  winBody: { zh: "{t} \u5185\u6253\u5361\u4E86\u5168\u90E8 {c} \u4E2A\u6089\u5C3C\u5730\u6807\u3002", en: "You visited all {c} Sydney landmarks in {t}." },
  best: { zh: "\u6700\u4F73\uFF1A{t}", en: "Best: {t}" },
  restart: { zh: "\u518D\u73A9\u4E00\u6B21", en: "Play again" },
  keepRoaming: { zh: "\u7EE7\u7EED\u81EA\u7531\u6F2B\u6E38", en: "Keep roaming" },
  attribution: { zh: "\u5730\u56FE\u6570\u636E \xA9 OpenStreetMap contributors\uFF08ODbL\uFF09", en: "Map data \xA9 OpenStreetMap contributors (ODbL)" }
};
function t(key, vars = {}) {
  let s = STR[key][LANG];
  for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}
export {
  LANG,
  t
};
