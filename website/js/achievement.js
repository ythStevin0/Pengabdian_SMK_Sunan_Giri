/* =========================================================
   ACHIEVEMENT
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var s = App.State.get();
  var lv = App.computeLevel(s.xp);
  var unlocked = ACHIEVEMENTS.filter(function (a) { return a.test(s); });

  App.renderLevelCard(document.getElementById("achLevel"), {
    sub: "Kumpulkan XP untuk naik level",
  });

  var statsEl = document.getElementById("achStats");
  if (statsEl) {
    var stats = [
      { icon: "🏅", label: "Badge Terbuka", value: unlocked.length + " / " + ACHIEVEMENTS.length, bg: "var(--primary-soft)" },
      { icon: "✨", label: "Total XP", value: s.xp, bg: "var(--warning-soft)" },
      { icon: "⭐", label: "Level", value: lv.level + " · " + lv.name, bg: "var(--secondary-soft)" },
      { icon: "📚", label: "Materi Selesai", value: s.materialsDone.length + " / " + MODULES.length, bg: "var(--success-soft)" },
    ];
    statsEl.innerHTML = stats
      .map(function (c) {
        return (
          '<div class="stat-card"><div class="si" style="background:' + c.bg + '">' + c.icon + "</div>" +
          '<div class="sv">' + c.value + "</div><div class=\"sl\">" + c.label + "</div></div>"
        );
      })
      .join("");
  }

  var grid = document.getElementById("achGrid");
  if (grid) {
    grid.innerHTML = ACHIEVEMENTS.map(function (a) {
      var isUnlocked = a.test(s);
      return (
        '<div class="badge-card ' + (isUnlocked ? "unlocked" : "locked") + '">' +
        '<div class="badge-icon">' + (isUnlocked ? a.icon : "🔒") + "</div>" +
        "<h4>" + a.title + "</h4>" +
        "<p>" + a.desc + "</p>" +
        '<div class="chip ' + (isUnlocked ? "done" : "") + '" style="margin-top:10px">' +
        (isUnlocked ? "Terbuka" : "Terkunci") + "</div></div>"
      );
    }).join("");
  }

  var materiEl = document.getElementById("achMateri");
  if (materiEl) {
    var done = MODULES.filter(function (m) {
      return s.materialsDone.indexOf(m.id) !== -1;
    });
    materiEl.innerHTML =
      '<h3 style="font-size:1.1rem;margin-bottom:14px">Materi yang Telah Diselesaikan</h3>' +
      (done.length
        ? '<div class="aside-list">' +
          done
            .map(function (m) {
              return (
                '<a href="materi-detail.html?id=' + m.id + '"><span class="n">✓</span>' +
                m.icon + " " + m.title + "</a>"
              );
            })
            .join("") +
          "</div>"
        : '<div class="empty-state" style="padding:20px"><div class="es-icon">📚</div><p>Belum ada materi yang diselesaikan. Mulai belajar sekarang!</p></div>');
  }
});
