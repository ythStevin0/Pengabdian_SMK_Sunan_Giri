/* =========================================================
   MY GROWTH JOURNEY
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var s = App.State.get();
  var lv = App.computeLevel(s.xp);
  var unlocked = ACHIEVEMENTS.filter(function (a) { return a.test(s); });

  App.renderLevelCard(document.getElementById("journeyLevel"), {
    sub: "Terus bertumbuh setiap hari",
  });

  var stats = [
    { icon: "📚", label: "Materi Selesai", value: s.materialsDone.length + " / " + MODULES.length, bg: "var(--primary-soft)" },
    { icon: "✅", label: "Kuis Selesai", value: Object.keys(s.quizzes).length + " / " + MODULES.length, bg: "var(--success-soft)" },
    { icon: "✨", label: "Total XP", value: s.xp, bg: "var(--warning-soft)" },
    { icon: "⭐", label: "Level", value: lv.level + " · " + lv.name, bg: "var(--secondary-soft)" },
    { icon: "🔥", label: "Hari Beruntun", value: s.streak.count, bg: "var(--danger-soft)" },
    { icon: "🏅", label: "Badge", value: unlocked.length + " / " + ACHIEVEMENTS.length, bg: "var(--primary-soft)" },
  ];

  var statsEl = document.getElementById("journeyStats");
  if (statsEl) {
    statsEl.innerHTML = stats
      .map(function (c) {
        return (
          '<div class="stat-card"><div class="si" style="background:' + c.bg + '">' + c.icon + "</div>" +
          '<div class="sv">' + c.value + "</div>" +
          '<div class="sl">' + c.label + "</div></div>"
        );
      })
      .join("");
  }

  var modulesEl = document.getElementById("journeyModules");
  if (modulesEl) {
    modulesEl.innerHTML = MODULES.map(function (m) {
      var done = s.materialsDone.indexOf(m.id) !== -1;
      var quiz = s.quizzes[m.id];
      var pct = done ? 100 : quiz ? 50 : 0;
      var chip = done
        ? '<span class="chip done">✓ Selesai</span>'
        : quiz
        ? '<span class="chip doing">Sedang dipelajari</span>'
        : '<span class="chip">Belum dimulai</span>';
      return (
        '<div style="padding:12px 0;border-bottom:1px solid var(--border)">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px">' +
        "<span style=\"font-weight:700;font-size:.9rem\">" + m.icon + " " + m.title + "</span>" + chip + "</div>" +
        '<div class="progress-track"><span class="progress-fill" style="width:' + pct + '%"></span></div>' +
        (quiz ? '<div class="muted" style="font-size:.76rem;margin-top:6px">Skor kuis: ' + quiz.score + "/" + quiz.total + "</div>" : "") +
        "</div>"
      );
    }).join("");
  }

  var tlEl = document.getElementById("journeyTimeline");
  if (tlEl) {
    var items = s.activity.slice(0, 30);
    tlEl.innerHTML = items.length
      ? '<div class="timeline">' +
        items
          .map(function (a) {
            return (
              '<div class="tl-item"><div class="tl-title">' + App.Utils.escape(a.label) + "</div>" +
              '<div class="tl-meta">' + App.Utils.formatDateTime(a.date) + "</div>" +
              (a.xp ? '<span class="tl-xp">+' + a.xp + " XP</span>" : "") +
              "</div>"
            );
          })
          .join("") +
        "</div>"
      : '<div class="empty-state"><div class="es-icon">🌱</div><p>Belum ada aktivitas. Mulai belajar untuk mengisi perjalananmu.</p></div>';
  }
});
