/* =========================================================
   CORE — State, Gamifikasi, Layout, Toast, Modal
   RuangTumbuh · Kenali Diri, Tumbuh Lebih Baik.
   ========================================================= */

var STATE_KEY = "ruangtumbuh_state_v1";
var LEGACY_STATE_KEY = "edutkj_state_v2";

function defaultState() {
  return {
    xp: 0,
    materialsDone: [],
    quizzes: {},
    selfDiscoveryDone: false,
    selfDiscoveryResult: null,
    wwydDone: [],
    brainCorrect: [],
    journal: [],
    goals: [],
    dailyDone: {},
    streak: { count: 0, lastDate: null },
    activity: [],
    achievements: [],
    user: null,
  };
}

/* ---------- Utils ---------- */
var Utils = {
  todayKey: function () {
    var d = new Date();
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  },
  yesterdayKey: function () {
    var d = new Date();
    d.setDate(d.getDate() - 1);
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  },
  formatDate: function (iso) {
    try {
      var d = new Date(iso);
      var bulan = [
        "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
        "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
      ];
      return d.getDate() + " " + bulan[d.getMonth()] + " " + d.getFullYear();
    } catch (e) {
      return "-";
    }
  },
  formatDateTime: function (iso) {
    try {
      var d = new Date(iso);
      return (
        Utils.formatDate(iso) +
        " " +
        String(d.getHours()).padStart(2, "0") +
        ":" +
        String(d.getMinutes()).padStart(2, "0")
      );
    } catch (e) {
      return "-";
    }
  },
  qs: function (name) {
    return new URLSearchParams(window.location.search).get(name);
  },
  escape: function (str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  },
  shuffle: function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  },
  dayOfYear: function () {
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / 86400000);
  },
};

/* ---------- State ---------- */
var State = {
  get: function () {
    var raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(STATE_KEY));
    } catch (e) {
      raw = null;
    }
    // Migrasi progres dari versi lama (EduTKJ) bila ada.
    if (!raw || typeof raw !== "object") {
      try {
        var legacy = JSON.parse(localStorage.getItem(LEGACY_STATE_KEY));
        if (legacy && typeof legacy === "object") {
          raw = legacy;
          localStorage.setItem(STATE_KEY, JSON.stringify(raw));
        }
      } catch (e) {}
    }
    var d = defaultState();
    if (!raw || typeof raw !== "object") return d;
    for (var k in d) {
      if (!(k in raw)) raw[k] = d[k];
    }
    if (!raw.streak || typeof raw.streak !== "object") raw.streak = d.streak;
    if (!Array.isArray(raw.goals)) raw.goals = [];
    return raw;
  },
  save: function (s) {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(s));
    } catch (e) {}
    if (window.Auth && typeof Auth.onStateSaved === "function") {
      Auth.onStateSaved(s);
    }
  },
  reset: function () {
    try {
      localStorage.removeItem(STATE_KEY);
    } catch (e) {}
  },
};

/* ---------- Level & Gamifikasi ---------- */
function computeLevel(xp) {
  var cur = LEVELS[0];
  var next = null;
  for (var i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].min) cur = LEVELS[i];
  }
  for (var j = 0; j < LEVELS.length; j++) {
    if (LEVELS[j].min > xp) {
      next = LEVELS[j];
      break;
    }
  }
  var span = next ? next.min - cur.min : 1;
  var into = xp - cur.min;
  var pct = next ? Math.min(100, Math.round((into / span) * 100)) : 100;
  return {
    level: cur.level,
    name: cur.name,
    min: cur.min,
    next: next ? next.min : null,
    nextName: next ? next.name : null,
    into: into,
    span: span,
    pct: pct,
  };
}

function bumpStreak(s) {
  var today = Utils.todayKey();
  if (s.streak.lastDate === today) return;
  if (s.streak.lastDate === Utils.yesterdayKey()) {
    s.streak.count += 1;
  } else {
    s.streak.count = 1;
  }
  s.streak.lastDate = today;
}

function checkAchievements(s) {
  var unlocked = [];
  ACHIEVEMENTS.forEach(function (a) {
    if (a.test(s)) unlocked.push(a.id);
  });
  var baru = unlocked.filter(function (id) {
    return s.achievements.indexOf(id) === -1;
  });
  if (baru.length) {
    s.achievements = s.achievements.concat(baru);
    State.save(s);
    baru.forEach(function (id) {
      var a = ACHIEVEMENTS.find(function (x) { return x.id === id; });
      if (a) {
        Toast.show({
          icon: "🏅",
          title: "Pencapaian Baru!",
          desc: a.title + " — " + a.desc,
          type: "success",
          duration: 5200,
        });
      }
    });
  }
}

var Gamification = {
  addXP: function (amount, label, type) {
    var s = State.get();
    var before = computeLevel(s.xp);
    s.xp += amount;
    bumpStreak(s);
    s.activity.unshift({
      type: type || "xp",
      label: label,
      xp: amount,
      date: new Date().toISOString(),
    });
    if (s.activity.length > 120) s.activity.length = 120;
    State.save(s);

    Toast.show({
      icon: "✨",
      title: "+" + amount + " XP",
      desc: label,
      type: "success",
      duration: 3200,
    });

    var after = computeLevel(s.xp);
    if (after.level > before.level) {
      setTimeout(function () {
        Toast.show({
          icon: "🎉",
          title: "Naik ke Level " + after.level,
          desc: after.name,
          type: "success",
          duration: 5200,
        });
      }, 450);
    }
    checkAchievements(s);
    return s;
  },

  completeMaterial: function (id) {
    var s = State.get();
    if (s.materialsDone.indexOf(id) !== -1) return false;
    s.materialsDone.push(id);
    State.save(s);
    var mod = MODULES.find(function (m) { return m.id === id; });
    this.addXP(40, "Menyelesaikan modul: " + (mod ? mod.title : id), "material");
    return true;
  },

  saveQuiz: function (moduleId, score, total) {
    var s = State.get();
    var first = !s.quizzes[moduleId];
    var prev = s.quizzes[moduleId] ? s.quizzes[moduleId].score : -1;
    if (score > prev) {
      s.quizzes[moduleId] = { score: score, total: total };
    }
    State.save(s);
    if (first) {
      this.addXP(20, "Menyelesaikan kuis modul", "quiz");
    }
    return s;
  },

  completeSelfDiscovery: function (result) {
    var s = State.get();
    var first = !s.selfDiscoveryDone;
    s.selfDiscoveryDone = true;
    s.selfDiscoveryResult = result;
    State.save(s);
    if (first) {
      this.addXP(50, "Menyelesaikan Kenali Diri", "discovery");
    }
    return s;
  },

  completeWWYD: function (id) {
    var s = State.get();
    if (s.wwydDone.indexOf(id) !== -1) return false;
    s.wwydDone.push(id);
    State.save(s);
    this.addXP(25, "Menyelesaikan skenario keputusan", "wwyd");
    return true;
  },

  brainCorrect: function (index) {
    var s = State.get();
    var key = "b" + index;
    if (s.brainCorrect.indexOf(key) !== -1) return false;
    s.brainCorrect.push(key);
    State.save(s);
    this.addXP(10, "Menjawab Brain Challenge dengan benar", "brain");
    if (s.brainCorrect.length === BRAIN.length) {
      this.addXP(30, "Menuntaskan semua Brain Challenge", "brain");
    }
    return true;
  },

  addJournal: function (entry) {
    var s = State.get();
    s.journal.unshift(entry);
    State.save(s);
    this.addXP(15, "Menulis catatan refleksi", "journal");
    return s;
  },

  completeDaily: function (index) {
    var s = State.get();
    var today = Utils.todayKey();
    if (s.dailyDone[today] !== undefined) return false;
    s.dailyDone[today] = index;
    State.save(s);
    this.addXP(30, "Menyelesaikan Daily Challenge", "daily");
    return true;
  },

  sync: function () {
    var s = State.get();
    checkAchievements(s);
    return s;
  },
};

/* ---------- Toast ---------- */
var Toast = {
  _container: null,
  ensure: function () {
    if (!this._container) {
      this._container = document.createElement("div");
      this._container.className = "toast-wrap";
      this._container.setAttribute("aria-live", "polite");
      document.body.appendChild(this._container);
    }
    return this._container;
  },
  show: function (opts) {
    var wrap = this.ensure();
    var el = document.createElement("div");
    el.className = "toast " + (opts.type || "");
    el.innerHTML =
      '<div class="ti">' + (opts.icon || "🔔") + "</div>" +
      '<div><div class="tt">' + Utils.escape(opts.title || "") + "</div>" +
      (opts.desc ? '<div class="td">' + Utils.escape(opts.desc) + "</div>" : "") +
      "</div>";
    wrap.appendChild(el);
    var dur = opts.duration || 3600;
    var timer = setTimeout(function () { dismiss(); }, dur);
    function dismiss() {
      clearTimeout(timer);
      el.classList.add("hide");
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 300);
    }
    el.addEventListener("click", dismiss);
  },
};

/* ---------- Modal ---------- */
var Modal = {
  _root: null,
  open: function (opts) {
    this.close();
    var backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    var actions = (opts.actions || [{ label: "Tutup", primary: true }])
      .map(function (a, i) {
        return (
          '<button class="btn ' +
          (a.primary ? "btn-primary" : "btn-ghost") +
          '" data-action="' + i + '">' +
          Utils.escape(a.label) +
          "</button>"
        );
      })
      .join("");
    backdrop.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true">' +
      (opts.icon ? '<div class="m-icon">' + opts.icon + "</div>" : "") +
      "<h3>" + Utils.escape(opts.title || "") + "</h3>" +
      "<p>" + (opts.text || "") + "</p>" +
      '<div class="modal-actions">' + actions + "</div></div>";
    document.body.appendChild(backdrop);
    this._root = backdrop;

    var self = this;
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) self.close();
    });
    backdrop.querySelectorAll("[data-action]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = parseInt(btn.getAttribute("data-action"), 10);
        var act = (opts.actions || [])[i];
        if (act && typeof act.onClick === "function") act.onClick();
        self.close();
      });
    });
    document.addEventListener("keydown", this._esc);
  },
  _esc: function (e) {
    if (e.key === "Escape") Modal.close();
  },
  close: function () {
    if (this._root && this._root.parentNode) {
      this._root.parentNode.removeChild(this._root);
    }
    this._root = null;
    document.removeEventListener("keydown", this._esc);
  },
};

/* ---------- Layout: header & footer ---------- */
var LOGO_IMG =
  '<img src="assets/logo.jpeg" alt="" width="40" height="40" decoding="async" />';

var SUN_SVG =
  '<svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';

var MOON_SVG =
  '<svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';

function buildHeader() {
  var page = window.location.pathname.split("/").pop() || "index.html";

  function isActive(href) {
    if (href === page) return true;
    if (href === "materi.html" && page === "materi-detail.html") return true;
    if (
      href === "aktivitas.html" &&
      ["brain-challenge.html", "what-would-you-do.html", "daily-challenge.html"].indexOf(page) !== -1
    )
      return true;
    if (
      href === "perkembangan.html" &&
      ["journal.html", "growth-journey.html", "achievement.html"].indexOf(page) !== -1
    )
      return true;
    return false;
  }

  function link(href, label) {
    var active = isActive(href) ? " active" : "";
    return '<li class="nav-item"><a class="nav-link' + active + '" href="' + href + '">' + label + "</a></li>";
  }

  var navItems =
    link("index.html", "Beranda") +
    link("self-discovery.html", "Kenali Diri") +
    link("materi.html", "Materi") +
    link("aktivitas.html", "Aktivitas") +
    link("perkembangan.html", "Perkembangan Saya");

  var mobileItems = [
    { href: "index.html", icon: "🏠", label: "Beranda" },
    { href: "self-discovery.html", icon: "🌱", label: "Kenali Diri" },
    { href: "materi.html", icon: "📚", label: "Materi" },
    { href: "aktivitas.html", icon: "🎯", label: "Aktivitas" },
    { href: "perkembangan.html", icon: "📈", label: "Perkembangan Saya" },
    { href: "profile.html", icon: "👤", label: "Profil / Masuk" },
  ];

  var mobile =
    '<div class="mobile-menu" id="mobileMenu"><div class="mobile-group"><span>Jelajahi</span>' +
    mobileItems
      .map(function (it) {
        var active = isActive(it.href) || (it.href === "profile.html" && page === "profile.html") ? " active" : "";
        return (
          '<a class="' + active + '" href="' + it.href + '">' +
          '<span class="di">' + it.icon + "</span>" + it.label + "</a>"
        );
      })
      .join("") +
    "</div></div>";

  return (
    '<header class="site-header"><div class="container navbar">' +
    '<a class="brand" href="index.html"><span class="brand-mark">' + LOGO_IMG + "</span>" +
    "<span>RuangTumbuh<small>Kenali Diri, Tumbuh Lebih Baik.</small></span></a>" +
    '<nav aria-label="Navigasi utama"><ul class="nav-menu">' + navItems + "</ul></nav>" +
    '<div class="nav-actions">' +
    '<button class="theme-toggle" type="button" aria-label="Ganti tema" title="Ganti tema">' + SUN_SVG + MOON_SVG + "</button>" +
    (page === "login.html" ? "" : '<div class="auth-slot" id="authSlot"></div>') +
    '<button class="nav-toggle" type="button" aria-label="Buka menu" aria-expanded="false">☰</button>' +
    "</div></div>" + mobile + "</header>"
  );
}

function buildFooter() {
  return (
    '<footer class="site-footer"><div class="container">' +
    '<div class="footer-grid">' +
    '<div class="footer-brand"><a class="brand" href="index.html"><span class="brand-mark">' + LOGO_IMG + "</span>" +
    "<span>RuangTumbuh<small>Kenali Diri, Tumbuh Lebih Baik.</small></span></a>" +
    "<p>Platform pengembangan diri yang membantu kamu mengenali potensi, mengembangkan kemampuan, dan mengevaluasi perkembangan melalui pembelajaran interaktif yang sederhana.</p></div>" +
    '<div class="footer-col"><h4>Jelajahi</h4><a href="index.html">Beranda</a><a href="self-discovery.html">Kenali Diri</a><a href="materi.html">Materi</a><a href="aktivitas.html">Aktivitas</a><a href="perkembangan.html">Perkembangan Saya</a></div>' +
    '<div class="footer-col"><h4>Aktivitas</h4><a href="what-would-you-do.html">What Would You Do?</a><a href="brain-challenge.html">Brain Challenge</a><a href="daily-challenge.html">Daily Challenge</a></div>' +
    '<div class="footer-col"><h4>Akun</h4><a href="perkembangan.html">Jurnal &amp; Tujuan</a><a href="achievement.html">Pencapaian</a><a href="profile.html">Profil</a></div>' +
    "</div>" +
    '<div class="footer-bottom"><span>&copy; <span data-year></span> RuangTumbuh · Kenali Diri, Tumbuh Lebih Baik.</span><span>Dibuat untuk siapa saja yang ingin bertumbuh.</span></div>' +
    "</div></footer>"
  );
}

function initLayout() {
  var header = document.getElementById("app-header");
  var footer = document.getElementById("app-footer");
  if (header) header.innerHTML = buildHeader();
  if (footer) footer.innerHTML = buildFooter();

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Theme toggle
  document.querySelectorAll(".theme-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      Theme.toggle();
    });
  });

  // Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var mobileMenu = document.getElementById("mobileMenu");
  if (toggle && mobileMenu) {
    toggle.addEventListener("click", function () {
      var open = mobileMenu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "✕" : "☰";
      document.body.style.overflow = open ? "hidden" : "";
    });
    mobileMenu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        mobileMenu.classList.remove("open");
        toggle.textContent = "☰";
        document.body.style.overflow = "";
      });
    });
  }

  // Animasi reveal saat scroll (termasuk konten yang dirender dinamis)
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    function observe(el) {
      if (el && !el.classList.contains("in")) io.observe(el);
    }
    function scan(node) {
      if (!node || node.nodeType !== 1) return;
      if (node.classList && node.classList.contains("reveal")) observe(node);
      if (node.querySelectorAll) {
        node.querySelectorAll(".reveal").forEach(observe);
      }
    }

    document.querySelectorAll(".reveal").forEach(observe);

    if ("MutationObserver" in window) {
      var mo = new MutationObserver(function (muts) {
        muts.forEach(function (m) {
          m.addedNodes.forEach(scan);
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    // Jaring pengaman: pastikan konten yang sudah terlihat tetap tampil
    // meskipun observer belum sempat berjalan (mis. font/aset lambat).
    setTimeout(function () {
      document.querySelectorAll(".reveal:not(.in)").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
      });
    }, 900);
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }
}

/* ---------- Helper render umum ---------- */
function renderLevelCard(target, opts) {
  if (!target) return;
  var s = State.get();
  var lv = computeLevel(s.xp);
  var o = opts || {};
  target.innerHTML =
    '<div class="level-card">' +
    '<div class="lv-top"><div>' +
    '<div class="lv-sub">Level ' + lv.level + "</div>" +
    '<div class="lv-name">' + lv.name + "</div>" +
    (o.sub ? '<div class="lv-sub">' + o.sub + "</div>" : "") +
    "</div>" +
    '<div class="lv-xp"><b>' + s.xp + "</b><div class=\"lv-sub\">Total XP</div></div>" +
    "</div>" +
    '<div class="lv-bar"><span style="width:' + lv.pct + '%"></span></div>' +
    '<div class="lv-hint">' +
    (lv.next
      ? "Menuju " + lv.nextName + " · " + lv.into + "/" + lv.span + " XP"
      : "Level tertinggi tercapai. Terus kembangkan dirimu!") +
    "</div></div>";
}

function getUserName() {
  var s = State.get();
  if (s.user && s.user.displayName) return s.user.displayName;
  if (s.name) return s.name;
  return "Sahabat Tumbuh";
}

function getUserInitial() {
  var n = getUserName().trim();
  return n.charAt(0).toUpperCase() || "R";
}

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", function () {
  initLayout();
  Gamification.sync();

  if (window.Auth && typeof Auth.renderSlot === "function") {
    Auth.renderSlot();
  }

  var main = document.querySelector("main");
  if (main) main.classList.add("fade-in");
});

/* Ekspor global */
window.App = {
  State: State,
  Gamification: Gamification,
  Toast: Toast,
  Modal: Modal,
  Utils: Utils,
  computeLevel: computeLevel,
  renderLevelCard: renderLevelCard,
  getUserName: getUserName,
  getUserInitial: getUserInitial,
};
