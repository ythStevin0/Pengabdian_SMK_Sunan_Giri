/* =========================================================
   HALAMAN KUIS: logika kuis pilihan ganda interaktif
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("quizRoot");
  if (!root || typeof QUIZ === "undefined") return;

  var BEST_KEY = "edutkj_quiz_best";

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  // Siapkan soal + acak urutan opsi, lalu petakan ulang indeks jawaban
  function prepare() {
    return shuffle(QUIZ).map(function (item) {
      var paired = item.options.map(function (text, i) {
        return { text: text, correct: i === item.answer };
      });
      paired = shuffle(paired);
      var answer = paired.findIndex(function (o) { return o.correct; });
      return {
        q: item.q,
        options: paired.map(function (o) { return o.text; }),
        answer: answer,
        explain: item.explain,
      };
    });
  }

  var state = { order: [], idx: 0, score: 0, answered: false, log: [] };

  function start() {
    state = { order: prepare(), idx: 0, score: 0, answered: false, log: [] };
    renderQuestion();
  }

  function renderQuestion() {
    var item = state.order[state.idx];
    var total = state.order.length;
    var pct = Math.round(((state.idx + 1) / total) * 100);

    var optsHtml = item.options.map(function (opt, i) {
      return (
        '<button type="button" class="option" data-i="' + i + '">' +
        '<span class="key">' + String.fromCharCode(65 + i) + "</span>" +
        "<span>" + opt + "</span></button>"
      );
    }).join("");

    root.innerHTML =
      '<div class="quiz-card fade-in">' +
      '<div class="quiz-topbar"><span>Soal ' + (state.idx + 1) + " / " + total +
      "</span><span>Skor: " + state.score + "</span></div>" +
      '<div class="progress"><span style="width:' + pct + '%"></span></div>' +
      '<div class="quiz-question">' + item.q + "</div>" +
      '<div class="options" id="options">' + optsHtml + "</div>" +
      '<div class="feedback" id="feedback"></div>' +
      '<div class="quiz-actions"><button type="button" class="btn btn-primary" id="nextBtn" disabled>' +
      (state.idx === total - 1 ? "Lihat Hasil" : "Soal Berikutnya") +
      "</button></div></div>";

    state.answered = false;

    var optionEls = root.querySelectorAll(".option");
    optionEls.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (state.answered) return;
        state.answered = true;
        var chosen = parseInt(btn.getAttribute("data-i"), 10);
        var isCorrect = chosen === item.answer;

        // Tandai semua opsi
        optionEls.forEach(function (b, i) {
          b.disabled = true;
          if (i === item.answer) b.classList.add("correct");
          if (i === chosen && !isCorrect) b.classList.add("wrong");
        });

        if (isCorrect) state.score++;

        state.log.push({
          q: item.q,
          chosen: item.options[chosen],
          correct: item.options[item.answer],
          isCorrect: isCorrect,
          explain: item.explain,
        });

        // Umpan balik
        var fb = document.getElementById("feedback");
        fb.className = "feedback show " + (isCorrect ? "ok" : "no");
        fb.innerHTML =
          "<strong>" + (isCorrect ? "Benar!" : "Belum tepat") + "</strong>" +
          item.explain;

        // Aktifkan tombol lanjut
        var nextBtn = document.getElementById("nextBtn");
        nextBtn.disabled = false;
        nextBtn.focus();
      });
    });

    document.getElementById("nextBtn").addEventListener("click", function () {
      if (state.idx < state.order.length - 1) {
        state.idx++;
        renderQuestion();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        showResult();
      }
    });
  }

  function showResult() {
    var total = state.order.length;
    var pct = Math.round((state.score / total) * 100);
    var prevBest = getBest(BEST_KEY);
    var newBest = setBest(BEST_KEY, pct);

    var emoji = pct >= 80 ? "\uD83C\uDFC6" : pct >= 60 ? "\uD83D\uDC4D" : "\uD83D\uDCAA";
    var msg =
      pct >= 80
        ? "Luar biasa! Pemahamanmu sangat baik."
        : pct >= 60
        ? "Bagus! Sedikit lagi menuju sempurna."
        : "Terus semangat! Baca ulang materi lalu coba lagi.";

    var reviewHtml = state.log.map(function (l, i) {
      return (
        '<div class="review-item">' +
        '<div class="q">' + (i + 1) + ". " + l.q + "</div>" +
        '<div class="ans">Jawabanmu: <i>' + l.chosen + "</i><br>" +
        "Jawaban benar: <b>" + l.correct + "</b></div>" +
        "</div>"
      );
    }).join("");

    root.innerHTML =
      '<div class="quiz-card fade-in"><div class="quiz-result">' +
      '<div class="result-emoji">' + emoji + "</div>" +
      '<div class="result-score">' + pct + "%</div>" +
      '<div class="result-msg">' + state.score + " dari " + total + " soal benar. " + msg + "</div>" +
      '<div class="result-msg" style="margin-top:-8px">' +
      (newBest
        ? "&#11088; Rekor baru! Skor terbaikmu: " + pct + "%"
        : "Skor terbaikmu: " + prevBest + "%") +
      "</div>" +
      '<div class="result-actions">' +
      '<button type="button" class="btn btn-primary" id="retryBtn">Ulangi Kuis</button>' +
      '<a class="btn btn-ghost" href="materi.html">Baca Materi</a>' +
      '<a class="btn btn-ghost" href="game.html">Main Game</a>' +
      "</div></div>" +
      '<div class="review-list"><h3 style="margin-bottom:14px">Pembahasan</h3>' +
      reviewHtml + "</div></div>";

    document.getElementById("retryBtn").addEventListener("click", function () {
      start();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  start();
});
