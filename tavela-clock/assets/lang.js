(function () {
  "use strict";

  var STORAGE_KEY = "levita.legal.lang";
  var DEFAULT = "en";

  var supported = [
    "en", "zh-Hans", "zh-Hant", "ja", "ko",
    "fr", "de", "es", "it", "pt", "nl", "pl"
  ];

  function normalize(raw) {
    if (!raw) return null;
    var tag = String(raw).replace(/_/g, "-").toLowerCase();

    if (tag.indexOf("zh") === 0) {
      if (tag.indexOf("hant") !== -1 || tag.indexOf("-tw") !== -1 ||
          tag.indexOf("-hk") !== -1 || tag.indexOf("-mo") !== -1) {
        return "zh-Hant";
      }
      return "zh-Hans";
    }

    var base = tag.split("-")[0];
    if (base === "pt") return "pt";
    if (base === "es") return "es";
    if (supported.indexOf(base) !== -1) return base;
    return null;
  }

  function fromQuery() {
    try {
      var value = new URLSearchParams(window.location.search).get("lang");
      return normalize(value);
    } catch (e) {
      return null;
    }
  }

  function fromStorage() {
    try { return normalize(window.localStorage.getItem(STORAGE_KEY)); }
    catch (e) { return null; }
  }

  function fromBrowser() {
    var list = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var match = normalize(list[i]);
      if (match) return match;
    }
    return null;
  }

  function articles() {
    return Array.prototype.slice.call(document.querySelectorAll("article[data-lang]"));
  }

  function apply(lang, remember) {
    var found = false;
    articles().forEach(function (article) {
      var active = article.getAttribute("data-lang") === lang;
      article.hidden = !active;
      if (active) found = true;
    });
    if (!found) return;

    document.documentElement.lang = lang;
    document.querySelectorAll(".lang-bar button[data-set-lang]").forEach(function (button) {
      var active = button.getAttribute("data-set-lang") === lang;
      if (active) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });

    var title = document.querySelector('article[data-lang="' + lang + '"]').getAttribute("data-title");
    if (title) document.title = title;

    if (remember) {
      try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
      try {
        var url = new URL(window.location.href);
        url.searchParams.set("lang", lang);
        window.history.replaceState(null, "", url.toString());
      } catch (e) {}
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var initial = fromQuery() || fromStorage() || fromBrowser() || DEFAULT;
    apply(initial, false);

    document.querySelectorAll(".lang-bar button[data-set-lang]").forEach(function (button) {
      button.addEventListener("click", function () {
        apply(button.getAttribute("data-set-lang"), true);
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  });
})();
