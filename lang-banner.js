(function () {
  "use strict";

  var LANGS = {
    "en": { path: "/", label: "English", match: /^en/i },
    "zh-hans": { path: "/zh-hans/", label: "简体中文", match: /^zh/i },
    "ja": { path: "/ja/", label: "日本語", match: /^ja/i }
  };

  var TEXT = {
    "en": { message: "Looks like you read {lang} — switch?", action: "Switch", dismiss: "Dismiss" },
    "zh-hans": { message: "看起来你使用{lang}——要切换吗？", action: "切换", dismiss: "关闭" },
    "ja": { message: "{lang}をお使いのようです。切り替えますか？", action: "切り替え", dismiss: "閉じる" }
  };

  var STORAGE_KEY = "ear-up-lang-pref";

  function normalize(lang) {
    lang = (lang || "").toLowerCase();
    if (lang.indexOf("zh") === 0) return "zh-hans";
    if (lang.indexOf("ja") === 0) return "ja";
    return "en";
  }

  function setPref(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
  }

  function getPref() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  // Remember explicit choices made via the nav language switcher, so the
  // banner never re-suggests a language the visitor already picked.
  var switchLinks = document.querySelectorAll(".lang-switch a");
  for (var i = 0; i < switchLinks.length; i++) {
    switchLinks[i].addEventListener("click", function (e) {
      var href = e.currentTarget.getAttribute("href");
      var target = "en";
      if (href.indexOf("/zh-hans/") === 0) target = "zh-hans";
      else if (href.indexOf("/ja/") === 0) target = "ja";
      setPref(target);
    });
  }

  if (getPref()) return;

  var current = normalize(document.documentElement.lang);
  // Only the primary language matters here — navigator.languages often lists
  // several "also accepted" languages (e.g. from a browser's translation
  // settings) that don't reflect what the visitor actually wants to read.
  var primaryLang = navigator.language || (navigator.languages && navigator.languages[0]) || "";
  var suggested = null;

  for (var key in LANGS) {
    if (key !== current && LANGS[key].match.test(primaryLang)) {
      suggested = key;
      break;
    }
  }

  if (!suggested) return;

  var t = TEXT[current] || TEXT.en;
  var bar = document.createElement("div");
  bar.className = "lang-banner";
  bar.setAttribute("role", "region");

  var message = document.createElement("span");
  message.textContent = t.message.replace("{lang}", LANGS[suggested].label);

  var actions = document.createElement("span");
  actions.className = "lang-banner-actions";

  var switchLink = document.createElement("a");
  switchLink.className = "lang-banner-switch";
  switchLink.href = LANGS[suggested].path;
  switchLink.textContent = t.action;
  switchLink.addEventListener("click", function () { setPref(suggested); });

  var dismissBtn = document.createElement("button");
  dismissBtn.type = "button";
  dismissBtn.className = "lang-banner-dismiss";
  dismissBtn.setAttribute("aria-label", t.dismiss);
  dismissBtn.textContent = "✕";
  dismissBtn.addEventListener("click", function () {
    setPref(current);
    bar.remove();
  });

  actions.appendChild(switchLink);
  actions.appendChild(dismissBtn);
  bar.appendChild(message);
  bar.appendChild(actions);
  document.body.insertBefore(bar, document.body.firstChild);
})();
