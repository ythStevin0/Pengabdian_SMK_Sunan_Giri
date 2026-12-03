/* =========================================================
   HALAMAN DAFTAR MATERI
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var s = App.State.get();
  var done = s.materialsDone.length;
  var pct = Math.round((done / MODULES.length) * 100);

  var summary = document.getElementById("materiSummary");
  if (summary) {
    summary.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">' +
      "<div><h3 style=\"font-size:1.1rem\">Progres belajarmu</h3>" +
      '<p class="muted" style="font-size:.88rem;margin-top:4px">' +
      done + " dari " + MODULES.length + " modul selesai · " + s.xp + " XP terkumpul</p></div>" +
      '<div style="font-size:1.8rem;font-weight:800;color:var(--primary)">' + pct + "%</div>" +
      "</div>" +
      '<div class="progress-track" style="margin-top:14px"><span class="progress-fill" style="width:' + pct + '%"></span></div>';
  }

  var grid = document.getElementById("moduleGrid");
  if (!grid) return;

  grid.innerHTML = MODULES.map(function (m) {
    var isDone = s.materialsDone.indexOf(m.id) !== -1;
    var quiz = s.quizzes[m.id];
    var chip = isDone
      ? '<span class="chip done">✓ Selesai</span>'
      : quiz
      ? '<span class="chip doing">Sedang dipelajari</span>'
      : '<span class="chip">Belum dimulai</span>';
    var cta = isDone ? "Buka lagi" : quiz ? "Lanjutkan" : "Mulai";

    return (
      '<article class="module-card reveal">' +
      '<div class="module-icon" style="background:' + m.tint + '">' + m.icon + "</div>" +
      "<h3>" + m.title + "</h3>" +
      "<p>" + m.description + "</p>" +
      '<div class="module-meta"><span>⏱ ' + m.duration + "</span><span>📑 " + m.subtopics.length + " subtopik</span></div>" +
      '<div class="module-foot">' + chip +
      '<a class="btn btn-primary btn-sm" href="materi-detail.html?id=' + m.id + '">' + cta + " &#8594;</a>" +
      "</div></article>"
    );
  }).join("");
});
