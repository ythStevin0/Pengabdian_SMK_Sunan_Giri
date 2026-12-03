/* =========================================================
   HALAMAN DETAIL MATERI
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var id = App.Utils.qs("id") || MODULES[0].id;
  var mod = MODULES.find(function (m) { return m.id === id; });
  if (!mod) mod = MODULES[0];

  document.title = mod.title + " — RuangTumbuh";
  document.getElementById("detailEyebrow").textContent = "📖 " + mod.title;
  document.getElementById("detailTitle").textContent = mod.title;
  document.getElementById("detailTagline").textContent = mod.description;

  renderMain(mod);
  renderAside(mod);
  initMiniQuiz(mod);
  initReflection(mod);

  function renderMain(mod) {
    var main = document.getElementById("detailMain");
    var objectives = mod.objectives.map(function (o) { return "<li>" + o + "</li>"; }).join("");

    main.innerHTML =
      '<div style="display:flex;align-items:center;gap:14px;margin-bottom:6px">' +
      '<div class="module-icon" style="background:' + mod.tint + ';margin:0">' + mod.icon + "</div>" +
      '<div><h2 style="margin:0;font-size:1.45rem">' + mod.title + "</h2>" +
      '<p class="muted" style="margin:0;font-size:.86rem">' + mod.duration + " · " + mod.subtopics.length + " subtopik</p></div></div>" +
      '<div class="card" style="margin:22px 0;background:var(--primary-soft);border-color:transparent;box-shadow:none">' +
      '<h3 style="font-size:1rem;margin-bottom:10px;color:var(--primary)">🎯 Tujuan Pembelajaran</h3>' +
      "<ul>" + objectives + "</ul></div>" +
      mod.content +
      '<div class="card" style="margin:26px 0;background:var(--surface-2);box-shadow:none">' +
      '<h3 style="font-size:1.05rem;margin-bottom:6px">🪞 Refleksi</h3>' +
      '<p class="muted" style="font-size:.9rem;margin-bottom:12px">' + mod.reflection + "</p>" +
      '<textarea id="reflectionInput" placeholder="Tulis refleksimu di sini…" style="width:100%;min-height:96px;resize:vertical;background:var(--surface);border:1.5px solid var(--border);border-radius:12px;padding:13px 15px;color:var(--text);font-family:inherit;font-size:.94rem;line-height:1.55"></textarea>' +
      '<div style="display:flex;justify-content:flex-end;margin-top:10px">' +
      '<button class="btn btn-primary btn-sm" id="saveReflection">Simpan ke Jurnal · +15 XP</button></div></div>' +
      '<h2 id="quizHeading">Kuis Singkat</h2>' +
      '<div id="miniQuiz"></div>';
  }

  function renderAside(mod) {
    var aside = document.getElementById("detailAside");
    if (!aside) return;
    var s = App.State.get();
    var done = s.materialsDone.indexOf(mod.id) !== -1;
    var quiz = s.quizzes[mod.id];

    var statusHtml = done
      ? '<span class="chip done">✓ Modul selesai</span>'
      : '<button class="btn btn-primary btn-sm" id="markDone" style="width:100%">Tandai Selesai</button>';

    var list = MODULES.map(function (m, i) {
      var isDone = s.materialsDone.indexOf(m.id) !== -1;
      return (
        '<a class="' + (m.id === mod.id ? "active" : "") + '" href="materi-detail.html?id=' + m.id + '">' +
        '<span class="n">' + (isDone ? "✓" : i + 1) + "</span>" + m.title + "</a>"
      );
    }).join("");

    var subs = mod.subtopics
      .map(function (t) {
        return '<li style="padding:5px 0;color:var(--muted);font-size:.88rem">' + t + "</li>";
      })
      .join("");

    aside.innerHTML =
      '<div class="aside-card"><h4>Status Modul</h4>' + statusHtml +
      (quiz ? '<p class="muted" style="font-size:.8rem;margin-top:10px">Skor kuis terbaik: ' + quiz.score + "/" + quiz.total + "</p>" : "") +
      '<div class="progress-track" style="margin-top:12px"><span class="progress-fill" style="width:' + (done ? 100 : 0) + '%"></span></div></div>' +
      '<div class="aside-card"><h4>Daftar Modul</h4><div class="aside-list">' + list + "</div></div>" +
      '<div class="aside-card"><h4>Subtopik</h4><ul>' + subs + "</ul></div>";

    var md = document.getElementById("markDone");
    if (md) {
      md.addEventListener("click", function () {
        App.Gamification.completeMaterial(mod.id);
        renderAside(mod);
      });
    }
  }

  function initReflection(mod) {
    var btn = document.getElementById("saveReflection");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var ta = document.getElementById("reflectionInput");
      var text = ta.value.trim();
      if (text.length < 5) {
        App.Toast.show({
          icon: "✏️",
          title: "Tulis dulu refleksimu",
          desc: "Minimal beberapa kata agar bermanfaat.",
          type: "warn",
        });
        return;
      }
      App.Gamification.addJournal({
        id: "j" + Date.now(),
        date: new Date().toISOString(),
        module: mod.title,
        question: mod.reflection,
        answer: text,
      });
      ta.value = "";
      App.Toast.show({
        icon: "📖",
        title: "Refleksi tersimpan",
        desc: "Catatanmu tersimpan di Reflection Journal.",
        type: "success",
      });
    });
  }

  function initMiniQuiz(mod) {
    var container = document.getElementById("miniQuiz");
    if (!container) return;
    var qs = mod.quiz;
    var idx = 0;
    var score = 0;
    var answered = false;

    function renderQ() {
      var q = qs[idx];
      var opts = q.options
        .map(function (o, i) {
          return (
            '<button type="button" class="q-option" data-i="' + i + '">' +
            '<span class="k">' + String.fromCharCode(65 + i) + "</span><span>" + o + "</span></button>"
          );
        })
        .join("");

      container.innerHTML =
        '<div class="quiz-topbar"><span>Soal ' + (idx + 1) + " / " + qs.length + "</span><span>Skor: " + score + "</span></div>" +
        '<div class="quiz-progress"><span style="width:' + ((idx + 1) / qs.length) * 100 + '%"></span></div>' +
        '<div class="q-text">' + q.q + "</div>" +
        '<div class="q-options">' + opts + "</div>" +
        '<div class="q-feedback" id="miniFeedback"></div>' +
        '<div class="quiz-actions"><button class="btn btn-primary" id="miniNext" disabled>' +
        (idx === qs.length - 1 ? "Lihat Hasil" : "Berikutnya") + "</button></div>";

      answered = false;

      container.querySelectorAll(".q-option").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (answered) return;
          answered = true;
          var chosen = parseInt(btn.getAttribute("data-i"), 10);
          var correct = chosen === q.answer;

          container.querySelectorAll(".q-option").forEach(function (b, i) {
            b.disabled = true;
            if (i === q.answer) b.classList.add("correct");
            if (i === chosen && !correct) b.classList.add("wrong");
          });
          if (correct) score++;

          var fb = document.getElementById("miniFeedback");
          fb.className = "q-feedback show " + (correct ? "ok" : "no");
          fb.innerHTML = "<strong>" + (correct ? "Benar!" : "Belum tepat") + "</strong>" + q.explain;

          var next = document.getElementById("miniNext");
          next.disabled = false;
          next.focus();
        });
      });

      document.getElementById("miniNext").addEventListener("click", function () {
        if (idx < qs.length - 1) {
          idx++;
          renderQ();
        } else {
          finish();
        }
      });
    }

    function finish() {
      var pct = Math.round((score / qs.length) * 100);
      container.innerHTML =
        '<div class="quiz-result">' +
        '<div class="result-emoji">' + (pct >= 67 ? "🎉" : "💪") + "</div>" +
        '<div class="result-score">' + pct + "%</div>" +
        '<div class="result-msg">' + score + " dari " + qs.length + " soal benar. Modul ditandai selesai.</div>" +
        '<div class="result-actions">' +
        '<button type="button" class="btn btn-ghost" id="retryMini">Ulangi</button>' +
        '<a class="btn btn-primary" href="materi.html">Kembali ke Materi</a></div></div>';

      document.getElementById("retryMini").addEventListener("click", function () {
        idx = 0;
        score = 0;
        renderQ();
      });

      App.Gamification.saveQuiz(mod.id, score, qs.length);
      App.Gamification.completeMaterial(mod.id);
      renderAside(mod);
    }

    renderQ();
  }
});
