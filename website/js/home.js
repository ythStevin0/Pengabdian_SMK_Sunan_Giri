/* =========================================================
   HOMEPAGE / DASHBOARD — RuangTumbuh
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  refresh();

  function refresh() {
    var s = App.State.get();
    renderWelcome(s);
    renderDash(s);
    renderSummary(s);
  }

  function renderWelcome(s) {
    var el = document.getElementById("welcomeRoot");
    if (!el) return;
    var name = App.getUserName();
    var goals = s.goals || [];
    var goalsDone = goals.filter(function (g) { return g.done; }).length;

    el.innerHTML =
      '<div class="welcome-card reveal">' +
      "<div><h2>Halo, " + App.Utils.escape(name) + "! 👋</h2>" +
      "<p>Setiap langkah kecil adalah bagian dari pertumbuhanmu.</p></div>" +
      '<div class="welcome-side">' +
      '<span class="welcome-chip">📚 <b>' + s.materialsDone.length + "</b>/" + MODULES.length + " materi</span>" +
      '<span class="welcome-chip">📝 <b>' + s.journal.length + "</b> jurnal</span>" +
      '<span class="welcome-chip">🎯 <b>' + goalsDone + "</b> tujuan selesai</span>" +
      (s.user ? "" : '<a class="welcome-chip" href="login.html">Masuk untuk sinkron</a>') +
      "</div></div>";
  }

  function renderDash(s) {
    var el = document.getElementById("dashCols");
    if (!el) return;

    // Rekomendasi aktivitas hari ini
    var idx = App.Utils.dayOfYear() % DAILY_POOL.length;
    var ch = DAILY_POOL[idx];
    var today = App.Utils.todayKey();
    var doneToday = s.dailyDone[today] !== undefined;

    var rec =
      '<div class="dash-card reveal">' +
      '<div class="dash-card-head"><div class="dash-icon" style="background:var(--warning-soft)">' +
      ch.icon + "</div><div><div class=\"dash-kicker\">Rekomendasi hari ini</div>" +
      "<h3>" + ch.title + "</h3></div></div>" +
      "<p>" + ch.desc + "</p>" +
      (doneToday
        ? '<button class="btn btn-ghost btn-sm" disabled>Selesai hari ini ✓</button>'
        : '<button class="btn btn-primary btn-sm" id="recDoneBtn">Tandai selesai</button>') +
      "</div>";

    // Lanjutkan materi
    var inProgress = MODULES.find(function (m) {
      return s.quizzes[m.id] && s.materialsDone.indexOf(m.id) === -1;
    });
    var next = MODULES.find(function (m) {
      return s.materialsDone.indexOf(m.id) === -1;
    });
    var target = inProgress || next || MODULES[0];
    var allDone = s.materialsDone.length >= MODULES.length;
    var kicker = inProgress ? "Lanjutkan materi" : allDone ? "Ulangi materi" : "Mulai materi";
    var desc = inProgress
      ? "Kamu sudah mulai tema ini. Lanjutkan kuis dan refleksinya."
      : allDone
      ? "Semua tema sudah selesai. Ulangi salah satu atau tulis refleksi."
      : target.tagline;
    var cta = inProgress ? "Lanjutkan" : allDone ? "Buka lagi" : "Mulai";

    var cont =
      '<div class="dash-card reveal">' +
      '<div class="dash-card-head"><div class="dash-icon" style="background:var(--primary-soft)">' +
      target.icon + "</div><div><div class=\"dash-kicker\">" + kicker + "</div>" +
      "<h3>" + target.title + "</h3></div></div>" +
      "<p>" + desc + "</p>" +
      '<a class="btn btn-primary btn-sm" href="materi-detail.html?id=' + target.id + '">' + cta + " &#8594;</a>" +
      "</div>";

    el.innerHTML = rec + cont;

    var btn = document.getElementById("recDoneBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        App.Gamification.completeDaily(idx);
        refresh();
      });
    }
  }

  function renderSummary(s) {
    var el = document.getElementById("summaryRoot");
    if (!el) return;
    var goals = s.goals || [];
    var goalsDone = goals.filter(function (g) { return g.done; }).length;
    var lv = App.computeLevel(s.xp);

    var items = [
      { icon: "📚", value: s.materialsDone.length + "/" + MODULES.length, label: "Materi selesai" },
      { icon: "📝", value: s.journal.length, label: "Catatan jurnal" },
      { icon: "🎯", value: goalsDone + "/" + goals.length, label: "Tujuan selesai" },
      { icon: "⭐", value: lv.level, label: "Level · " + lv.name },
    ];

    el.innerHTML =
      '<div class="section-head left reveal" style="margin-bottom:22px">' +
      '<span class="eyebrow">Ringkasan</span><h2>Perkembanganmu sejauh ini</h2>' +
      '<p>Ringkasan sederhana, tanpa angka yang tidak perlu.</p></div>' +
      '<div class="summary-grid">' +
      items
        .map(function (it) {
          return (
            '<div class="summary-item reveal">' +
            '<div class="si-ico">' + it.icon + "</div>" +
            "<b>" + it.value + "</b><span>" + it.label + "</span></div>"
          );
        })
        .join("") +
      "</div>" +
      '<div style="text-align:center;margin-top:24px">' +
      '<a class="link-more" href="perkembangan.html">Lihat Perkembangan Saya &#8594;</a></div>';
  }
});
