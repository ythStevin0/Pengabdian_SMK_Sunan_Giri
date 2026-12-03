/* =========================================================
   SELF DISCOVERY
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("sdRoot");
  if (!root) return;

  var QS = SELF_DISCOVERY.questions;
  var answers = [];
  var idx = 0;

  var s = App.State.get();
  if (s.selfDiscoveryDone && s.selfDiscoveryResult) {
    showResult(s.selfDiscoveryResult, true);
  } else {
    showIntro();
  }

  function showIntro() {
    root.innerHTML =
      '<div class="card" style="text-align:center;padding:40px">' +
      '<div style="font-size:3rem;margin-bottom:10px">🪞</div>' +
      '<h2 style="font-size:1.5rem;margin-bottom:10px">Siap mengenal dirimu?</h2>' +
      '<p class="muted" style="max-width:520px;margin:0 auto 24px">' + SELF_DISCOVERY.intro + "</p>" +
      '<div class="result-actions"><button class="btn btn-primary" id="startBtn">Mulai Sekarang &#8594;</button>' +
      '<a class="btn btn-ghost" href="materi.html">Baca Materi Dulu</a></div></div>';
    document.getElementById("startBtn").addEventListener("click", function () {
      answers = [];
      idx = 0;
      renderQuestion();
    });
  }

  function renderQuestion() {
    var q = QS[idx];
    var pct = Math.round(((idx + 1) / QS.length) * 100);
    var opts = q.options
      .map(function (o, i) {
        return (
          '<button type="button" class="sd-option" data-i="' + i + '">' +
          '<span class="sd-key">' + String.fromCharCode(65 + i) + "</span><span>" + o.t + "</span></button>"
        );
      })
      .join("");

    root.innerHTML =
      '<div class="card">' +
      '<div class="sd-progress-label"><span>Pertanyaan ' + (idx + 1) + " dari " + QS.length + "</span><span>" + pct + "%</span></div>" +
      '<div class="quiz-progress"><span style="width:' + pct + '%"></span></div>' +
      '<div class="sd-question">' + q.q + "</div>" +
      '<div class="sd-options">' + opts + "</div></div>";

    root.querySelectorAll(".sd-option").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = parseInt(btn.getAttribute("data-i"), 10);
        answers.push(q.options[i].tag);
        btn.classList.add("selected");
        root.querySelectorAll(".sd-option").forEach(function (b) { b.disabled = true; });
        setTimeout(function () {
          if (idx < QS.length - 1) {
            idx++;
            renderQuestion();
          } else {
            finish();
          }
        }, 180);
      });
    });
  }

  function finish() {
    var counts = {};
    answers.forEach(function (t) {
      counts[t] = (counts[t] || 0) + 1;
    });
    var sorted = Object.keys(counts).sort(function (a, b) {
      return counts[b] - counts[a];
    });
    var result = {
      primary: sorted[0],
      secondary: sorted[1] || sorted[0],
      counts: counts,
      date: new Date().toISOString(),
    };
    App.Gamification.completeSelfDiscovery(result);
    showResult(result, false);
  }

  function showResult(result, isSaved) {
    var p = SELF_DISCOVERY.traits[result.primary];
    var sec = SELF_DISCOVERY.traits[result.secondary];
    var tips = p.tips.map(function (t) { return "<li>" + t + "</li>"; }).join("");
    var suggested = (p.themes || [])
      .map(function (id) {
        var m = MODULES.find(function (x) { return x.id === id; });
        if (!m) return "";
        return (
          '<a class="chip doing" style="text-decoration:none;padding:8px 13px" href="materi-detail.html?id=' +
          m.id + '">' + m.icon + " " + m.title + " &#8594;</a>"
        );
      })
      .join(" ");

    root.innerHTML =
      '<div class="card sd-result" style="padding:36px">' +
      '<div style="text-align:center;margin-bottom:24px">' +
      '<div style="font-size:3rem;margin-bottom:6px">' + p.emoji + "</div>" +
      '<span class="eyebrow" style="margin:0">Hasil Kenali Diri</span>' +
      '<h2 style="font-size:1.6rem;margin-top:8px">Kecenderungan utama: ' + p.name + "</h2>" +
      '<p class="muted" style="max-width:560px;margin:8px auto 0">' + p.desc + "</p></div>" +

      '<div class="res-block"><h3>Kekuatan yang bisa kamu kembangkan</h3><ul>' + tips + "</ul></div>" +

      '<div class="res-block"><h3>Kecenderungan pendukung</h3>' +
      "<p>" + sec.emoji + " <strong>" + sec.name + "</strong> — " + sec.desc + "</p></div>" +

      (suggested
        ? '<div class="res-block"><h3>Saran area pengembangan</h3>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' + suggested + "</div></div>"
        : "") +

      '<div class="callout"><strong>Ingat:</strong> hasil ini bukan label permanen atau diagnosis. Gunakan sebagai bahan refleksi untuk terus bertumbuh. Kamu bisa mengulang kapan saja.</div>' +

      '<div class="result-actions" style="justify-content:flex-start;margin-top:20px">' +
      '<button class="btn btn-primary" id="retakeBtn">Ulangi Kuis</button>' +
      '<a class="btn btn-ghost" href="journal.html">Tulis Refleksi</a>' +
      '<a class="btn btn-ghost" href="materi.html">Lanjut Belajar</a></div></div>';

    document.getElementById("retakeBtn").addEventListener("click", function () {
      answers = [];
      idx = 0;
      renderQuestion();
    });

    if (!isSaved) {
      App.Toast.show({
        icon: "🌱",
        title: "Kenali Diri selesai!",
        desc: "Hasil refleksimu sudah disimpan.",
        type: "success",
      });
    }
  }
});
