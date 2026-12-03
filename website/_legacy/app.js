/* =========================================================
   FUNGSI BERSAMA: navigasi, tahun footer, penyimpanan skor
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  // Toggle menu mobile
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "\u2715" : "\u2630";
    });
  }

  // Tandai link navigasi yang aktif berdasarkan nama file
  var path = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === path) {
      a.classList.add("active");
      a.setAttribute("aria-current", "page");
    }
  });

  // Tahun otomatis di footer
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Widget progres di beranda (bila elemen tersedia)
  renderProgress();
});

/* ---------- Widget progres di beranda ---------- */
function renderProgress() {
  var box = document.getElementById("progressBox");
  if (!box) return;

  var quizBest = Store.get("edutkj_quiz_best", null);
  var gameBest = Store.get("edutkj_game_best", null);

  function fmtTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function card(icon, label, value, href, cta, bg) {
    return (
      '<article class="feature-card">' +
      '<div class="icon-lg" style="background:' + bg + '">' + icon + "</div>" +
      "<h3>" + label + "</h3>" +
      '<p style="font-size:1.6rem;font-weight:800;color:var(--primary-dark);margin-bottom:14px">' +
      value + "</p>" +
      '<a class="text-link" href="' + href + '">' + cta + " &#8594;</a>" +
      "</article>"
    );
  }

  box.innerHTML =
    card(
      "&#127942;",
      "Skor Kuis Terbaik",
      quizBest === null ? "Belum dicoba" : quizBest + "%",
      "kuis.html",
      "Coba Kuis",
      "var(--primary-light)"
    ) +
    card(
      "&#127918;",
      "Waktu Game Terbaik",
      gameBest === null ? "Belum dicoba" : fmtTime(gameBest),
      "game.html",
      "Main Game",
      "#fef3c7"
    );
}

/* ---------- Penyimpanan skor (localStorage) ---------- */
var Store = {
  get: function (key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) {
      return fallback;
    }
  },
  set: function (key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* abaikan bila localStorage tidak tersedia */
    }
  },
};

function getBest(key) {
  return Store.get(key, 0);
}

function setBest(key, value) {
  if (value > getBest(key)) {
    Store.set(key, value);
    return true;
  }
  return false;
}
