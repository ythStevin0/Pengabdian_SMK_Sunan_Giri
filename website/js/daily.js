/* =========================================================
   DAILY CHALLENGE
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("dailyRoot");
  if (!root) return;

  function todayIndex() {
    return App.Utils.dayOfYear() % DAILY_POOL.length;
  }

  function render() {
    var s = App.State.get();
    var idx = todayIndex();
    var ch = DAILY_POOL[idx];
    var today = App.Utils.todayKey();
    var done = s.dailyDone[today] !== undefined;

    var history = Object.keys(s.dailyDone)
      .sort()
      .reverse()
      .map(function (date) {
        var i = s.dailyDone[date];
        var c = DAILY_POOL[i];
        return (
          '<div class="tl-item"><div class="tl-title">' + (c ? c.icon + " " + c.title : "Tantangan") + "</div>" +
          '<div class="tl-meta">' + date + "</div></div>"
        );
      })
      .join("");

    var pool = DAILY_POOL.map(function (c, i) {
      var active = i === idx ? " style=\"border-color:var(--primary)\"" : "";
      return (
        '<div class="card"' + active + ">" +
        '<div style="font-size:1.6rem;margin-bottom:8px">' + c.icon + "</div>" +
        "<h4 style=\"font-size:.95rem;margin-bottom:4px\">" + c.title + "</h4>" +
        '<p class="muted" style="font-size:.82rem">' + c.desc + "</p></div>"
      );
    }).join("");

    root.innerHTML =
      '<div class="daily-card reveal" style="margin-bottom:24px">' +
      '<div class="daily-emoji">' + ch.icon + "</div>" +
      '<div class="daily-body"><span class="tag">Tantangan Hari Ini</span>' +
      "<h3>" + ch.title + "</h3><p>" + ch.desc + "</p></div>" +
      '<div class="daily-side">' +
      (done
        ? '<button class="btn btn-ghost btn-sm" disabled>Selesai ✓</button>'
        : '<button class="btn btn-primary btn-sm" id="completeDaily">Selesaikan · +30 XP</button>') +
      "</div></div>" +

      '<div class="dashboard-grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin-bottom:32px">' +
      '<div class="stat-card"><div class="si">🔥</div><div class="sv">' + s.streak.count + "</div><div class=\"sl\">Hari beruntun</div></div>" +
      '<div class="stat-card"><div class="si">✅</div><div class="sv">' + Object.keys(s.dailyDone).length + "</div><div class=\"sl\">Tantangan selesai</div></div>" +
      '<div class="stat-card"><div class="si">✨</div><div class="sv">' + s.xp + "</div><div class=\"sl\">Total XP</div></div>" +
      "</div>" +

      '<div class="journal-layout">' +
      '<div class="card"><h3 style="font-size:1.1rem;margin-bottom:14px">Riwayat Tantangan</h3>' +
      (history
        ? '<div class="timeline">' + history + "</div>"
        : '<div class="empty-state" style="padding:20px"><div class="es-icon">☀️</div><p>Belum ada riwayat. Selesaikan tantangan hari ini!</p></div>') +
      "</div>" +
      '<div><h3 style="font-size:1.1rem;margin-bottom:14px">Ide Tantangan Lain</h3>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' + pool + "</div></div>" +
      "</div>";

    var btn = document.getElementById("completeDaily");
    if (btn) {
      btn.addEventListener("click", function () {
        App.Gamification.completeDaily(idx);
        render();
      });
    }
  }

  render();
});
