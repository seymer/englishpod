/* Six-step view switcher: 双 -> 英 -> 中blur -> 双 -> 英blur -> 中 -> 双.
 * 双语看懂 -> 只看英文测试 -> 中文模糊当提示 -> 退回双语 -> 英blur 跟读 -> 仅中打印翻译.
 * 双 appears twice as a neutral reset / fallback between the two practice directions.
 * Masked states (blur) use a solid red background with white glyph.
 * Normal states use white background with red border and red glyph. Choice is remembered locally.
 */
(function () {
  "use strict";

  var KEY = "ep2_zh_mode";
  var POS_KEY = "ep2_zh_pos";
  var ORDER_KEY = "ep2_zh_order";
  var STATES = ["both", "en", "zhBlur", "both", "enBlur", "zh"];
  var GLYPHS = { both: "双", zh: "中", en: "英", zhBlur: "中", enBlur: "英" };
  var TITLES = {
    both: "中英同时显示",
    zh: "仅中文（隐藏英文）",
    en: "仅英文（隐藏中文）",
    zhBlur: "中文模糊，英文可读（悬停看清中文）",
    enBlur: "英文模糊，中文可读（悬停看清英文）"
  };

  var pos = 0;
  var storedPos = null;
  var order = null;
  try {
    storedPos = localStorage.getItem(POS_KEY);
    order = localStorage.getItem(ORDER_KEY);
  } catch (e) {}
  if (order === "2" && storedPos !== null && /^\d+$/.test(storedPos) &&
      +storedPos >= 0 && +storedPos < STATES.length) {
    pos = +storedPos;
  } else {
    var stored = null;
    try { stored = localStorage.getItem(KEY); } catch (e) {}
    if (stored === "en") pos = 1;
    else if (stored === "blur" || stored === "zhBlur") pos = 2;
    else if (stored === "enBlur") pos = 4;
    else if (stored === "zh") pos = 5;
    else {
      var z1 = null, z2 = null;
      try { z1 = localStorage.getItem("ep2_zh_lang_zh"); z2 = localStorage.getItem("ep2_zh_lang_en"); } catch (e) {}
      if (z1 === "hide") pos = 1;
      else if (z2 === "hide") pos = 5;
    }
  }
  var state = STATES[pos];

  function wrapEnglishText() {
    var cells = document.querySelectorAll("td");
    for (var i = 0; i < cells.length; i++) {
      var child = cells[i].firstChild;
      while (child) {
        var next = child.nextSibling;
        if (child.nodeType === 3 && child.nodeValue.trim()) {
          var span = document.createElement("span");
          span.className = "en-text";
          span.textContent = child.nodeValue;
          cells[i].replaceChild(span, child);
        }
        child = next;
      }
    }
  }
  wrapEnglishText();

  var style = document.createElement("style");
  style.textContent =
    ".zh-blur .zh,.zh-blur .zh-name,.zh-blur .zh-def,.zh-blur .zh-title{" +
    "filter:blur(4px);opacity:.55;cursor:help}" +
    ".zh-blur .zh:hover,.zh-blur .zh-name:hover,.zh-blur .zh-def:hover,.zh-blur .zh-title:hover{" +
    "filter:none;opacity:1}" +
    ".en-blur .kw,.en-blur .en-text{filter:blur(3px);opacity:.55;cursor:help}" +
    ".en-blur .kw:hover,.en-blur .en-text:hover{filter:none;opacity:1}" +
    ".en-blur .kw.on{filter:none;opacity:1}" +
    ".en-blur .player + table td:first-child .en-text{filter:none;opacity:1;visibility:visible}" +
    ".zh-hide .zh,.zh-hide .zh-name,.zh-hide .zh-def,.zh-hide .zh-title{visibility:hidden}" +
    ".en-hide .kw{visibility:hidden}" +
    ".en-hide td{color:transparent}" +
    ".en-hide .player + table td:first-child{color:#555}" +
    ".en-hide .zh,.en-hide .zh-name,.en-hide .zh-def{color:#888}" +
    "body{position:relative}" +
    ".zh-toggle{position:absolute;top:8px;right:8px;width:24px;height:24px;padding:0;" +
    "border:1px solid #990000;border-radius:50%;background:#fff;color:#990000;" +
    "font-family:inherit;font-size:12px;line-height:1;cursor:pointer;opacity:.85;" +
    "display:inline-flex;align-items:center;justify-content:center}" +
    ".zh-toggle:hover{opacity:1}" +
    ".zh-toggle .glyph{display:block}" +
    ".zh-toggle.masked{background:#990000;color:#fff}" +
    "@media print{" +
    ".zh-toggle{display:none!important}" +
    ".zh-blur .zh,.zh-blur .zh-name,.zh-blur .zh-def,.zh-blur .zh-title{visibility:hidden}" +
    ".en-blur .kw,.en-blur .en-text{visibility:hidden}" +
    ".en-blur td{color:transparent}" +
    ".en-blur .player + table td:first-child{color:#555}" +
    ".en-blur .player + table td:first-child .en-text{visibility:visible}" +
    ".en-blur .zh,.en-blur .zh-name,.en-blur .zh-def{color:#888}" +
    "}";
  document.head.appendChild(style);

  var button = document.createElement("button");
  button.type = "button";
  button.className = "zh-toggle";
  var glyph = document.createElement("span");
  glyph.className = "glyph";
  button.appendChild(glyph);

  function apply() {
    document.body.classList.remove("zh-blur", "en-blur", "zh-hide", "en-hide");
    if (state === "zhBlur") document.body.classList.add("zh-blur");
    else if (state === "enBlur") document.body.classList.add("en-blur");
    else if (state === "zh") document.body.classList.add("en-hide");
    else if (state === "en") document.body.classList.add("zh-hide");

    var masked = state === "zhBlur" || state === "enBlur";
    button.classList.toggle("masked", masked);
    glyph.textContent = GLYPHS[state];
    button.title = TITLES[state];
    try {
      localStorage.setItem(KEY, state);
      localStorage.setItem(POS_KEY, String(pos));
      localStorage.setItem(ORDER_KEY, "2");
      localStorage.removeItem("ep2_zh_lang_zh");
      localStorage.removeItem("ep2_zh_lang_en");
    } catch (e) {}
  }

  button.addEventListener("click", function () {
    pos = (pos + 1) % STATES.length;
    state = STATES[pos];
    apply();
  });

  document.body.appendChild(button);
  apply();
})();
