/* =========================================================
   OPENING ANIMATION — RuangTumbuh
   Ringan, tanpa dependency, menghormati reduced motion.
   ========================================================= */
(function () {
  var KEY = "ruangtumbuh_opening_seen_v1";
  var root = document.documentElement;
  var overlay = document.getElementById("opening");
  var done = false;
  var reduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function remember() {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch (e) {}
  }

  function finish(immediate) {
    if (done) return;
    done = true;
    remember();

    if (!overlay) {
      root.classList.remove("rt-opening");
      return;
    }

    overlay.setAttribute("aria-hidden", "true");

    if (immediate || reduced) {
      overlay.remove();
      root.classList.remove("rt-opening");
      return;
    }

    overlay.classList.add("opening-out");
    setTimeout(function () {
      overlay.remove();
      root.classList.remove("rt-opening");
    }, 480);
  }

  window.RuangTumbuhOpening = {
    finish: finish,
    isActive: function () {
      return !done && !!overlay && root.classList.contains("rt-opening");
    },
  };

  if (!overlay || !root.classList.contains("rt-opening")) return;

  overlay.setAttribute("aria-hidden", "false");

  if (reduced) {
    finish(true);
    return;
  }

  var timer = setTimeout(function () {
    finish(false);
  }, 2600);

  function skip() {
    clearTimeout(timer);
    finish(false);
  }

  var skipBtn = document.getElementById("openingSkip");
  if (skipBtn) skipBtn.addEventListener("click", skip);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") skip();
  });
})();
