/* =========================================================
   BRAIN CHALLENGE
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("brainRoot");
  if (!root) return;

  var order = App.Utils.shuffle(
    BRAIN.map(function (_, i) { return i; })
  );
  var pos = 0;
  var score = 0;
  var answered = false;

  function render() {
    var originalIndex = order[pos];
    var q = BRAIN[originalIndex];
    var s = App.State.get();
    var totalCorrect = s.brainCorrect.length;

    var opts = q.options
      .map(function (o, i) {
        return '<button type="button" class="brain-opt" data-i="' + i + '">' + o + "</button>";
      })
      .join("");

    root.innerHTML =
      '<div class="brain-card fade-in">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:6px">' +
      '<span class="brain-type">' + q.type + "</span>" +
      '<span class="brain-score">Soal ' + (pos + 1) + " / " + BRAIN.length + " · Skor sesi: " + score + "</span></div>" +
      '<div class="quiz-progress" style="margin:14px 0 20px"><span style="width:' + ((pos + 1) / BRAIN.length) * 100 + '%"></span></div>' +
      '<div class="brain-q">' + q.q + "</div>" +
      '<div class="brain-desc">Pilih jawaban yang paling tepat.</div>' +
      '<div class="brain-options">' + opts + "</div>" +
      '<div class="q-feedback" id="brainFeedback"></div>' +
      '<div class="brain-foot">' +
      '<span class="brain-score">Total benar (unik): ' + totalCorrect + " / " + BRAIN.length + "</span>" +
      '<button type="button" class="btn btn-primary btn-sm" id="brainNext" disabled>' +
      (pos === BRAIN.length - 1 ? "Lihat Hasil" : "Berikutnya") + "</button></div></div>";

    answered = false;

    root.querySelectorAll(".brain-opt").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (answered) return;
        answered = true;
        var chosen = parseInt(btn.getAttribute("data-i"), 10);
        var correct = chosen === q.answer;

        root.querySelectorAll(".brain-opt").forEach(function (b, i) {
          b.disabled = true;
          if (i === q.answer) b.classList.add("correct");
          if (i === chosen && !correct) b.classList.add("wrong");
        });

        if (correct) {
          score++;
          App.Gamification.brainCorrect(originalIndex);
        }

        var fb = document.getElementById("brainFeedback");
        fb.className = "q-feedback show " + (correct ? "ok" : "no");
        fb.innerHTML = "<strong>" + (correct ? "Benar!" : "Belum tepat") + "</strong>" + q.explain;

        var next = document.getElementById("brainNext");
        next.disabled = false;
        next.focus();
      });
    });

    document.getElementById("brainNext").addEventListener("click", function () {
      if (pos < BRAIN.length - 1) {
        pos++;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        finish();
      }
    });
  }

  function finish() {
    var pct = Math.round((score / BRAIN.length) * 100);
    var s = App.State.get();
    root.innerHTML =
      '<div class="brain-card" style="text-align:center">' +
      '<div class="result-emoji">' + (pct >= 75 ? "🧠✨" : pct >= 50 ? "👍" : "💪") + "</div>" +
      '<div class="result-score">' + pct + "%</div>" +
      '<div class="result-msg">' + score + " dari " + BRAIN.length + " soal benar di sesi ini.</div>" +
      '<div class="brain-score" style="margin-bottom:20px">Total soal unik yang pernah kamu jawab benar: ' +
      s.brainCorrect.length + " / " + BRAIN.length + "</div>" +
      '<div class="result-actions">' +
      '<button type="button" class="btn btn-primary" id="brainRetry">Main Lagi</button>' +
      '<a class="btn btn-ghost" href="perkembangan.html">Lihat Perkembangan</a>' +
      '<a class="btn btn-ghost" href="materi.html">Belajar Materi</a></div></div>';

    document.getElementById("brainRetry").addEventListener("click", function () {
      order = App.Utils.shuffle(BRAIN.map(function (_, i) { return i; }));
      pos = 0;
      score = 0;
      render();
    });
  }

  render();
});
