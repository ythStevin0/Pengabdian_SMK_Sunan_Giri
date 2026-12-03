/* =========================================================
   THEME ENGINE — terapkan tema sebelum paint (anti-flash)
   RuangTumbuh · migrasi dari kunci tema lama
   ========================================================= */
(function () {
  var KEY = "ruangtumbuh_theme";
  var LEGACY_KEY = "edutkj_theme";
  var saved = null;
  try {
    saved = localStorage.getItem(KEY);
    if (!saved) {
      var legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        saved = legacy;
        localStorage.setItem(KEY, legacy);
      }
    }
  } catch (e) {}

  var prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  var qsTheme = null;
  try {
    qsTheme = new URLSearchParams(window.location.search).get("theme");
  } catch (e) {}

  var theme =
    qsTheme === "dark" || qsTheme === "light"
      ? qsTheme
      : saved || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", theme);

  window.Theme = {
    key: KEY,
    get: function () {
      return document.documentElement.getAttribute("data-theme") || "light";
    },
    set: function (t) {
      document.documentElement.setAttribute("data-theme", t);
      try {
        localStorage.setItem(KEY, t);
      } catch (e) {}
      window.dispatchEvent(new CustomEvent("themechange", { detail: t }));
    },
    toggle: function () {
      this.set(this.get() === "dark" ? "light" : "dark");
    },
  };
})();
