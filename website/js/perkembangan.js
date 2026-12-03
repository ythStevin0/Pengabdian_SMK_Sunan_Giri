/* =========================================================
   PERKEMBANGAN SAYA — Jurnal, Tujuan, Perjalanan, Riwayat
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var PROMPTS = [
    "Apa hal baru yang kamu pelajari hari ini?",
    "Apa kelebihan yang kamu sadari dari dirimu?",
    "Apa hal yang ingin kamu perbaiki?",
    "Apa satu hal yang ingin kamu capai besok?",
  ];

  var formEl = document.getElementById("growthJournalForm");
  var entriesEl = document.getElementById("growthJournalEntries");
  var goalInput = document.getElementById("goalInput");
  var goalListEl = document.getElementById("goalList");

  if (!formEl || !entriesEl) return;

  initTabs();
  renderLevel();
  renderJournalForm();
  renderJournalEntries();
  renderGoals();
  renderStats();
  renderModules();
  renderAchievements();
  renderTimeline();

  /* ---------- Tabs ---------- */
  function initTabs() {
    var btns = document.querySelectorAll("#growthTabs .tab-btn");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tab = btn.getAttribute("data-tab");
        btns.forEach(function (b) { b.classList.toggle("active", b === btn); });
        document.querySelectorAll(".tab-panel").forEach(function (p) {
          p.classList.toggle("active", p.id === "panel-" + tab);
        });
      });
    });
  }

  /* ---------- Level ---------- */
  function renderLevel() {
    App.renderLevelCard(document.getElementById("growthLevel"), {
      sub: "Terus bertumbuh setiap hari",
    });
  }

  /* ---------- Jurnal ---------- */
  function renderJournalForm() {
    formEl.innerHTML =
      '<h3 style="font-size:1.15rem;margin-bottom:4px">Catatan hari ini</h3>' +
      '<p class="muted" style="font-size:.86rem;margin-bottom:18px">Isi satu atau beberapa pertanyaan berikut. Tidak harus semuanya.</p>' +
      '<div class="journal-form">' +
      PROMPTS.map(function (p, i) {
        return (
          '<div class="journal-field"><label>' + p + "</label>" +
          '<textarea data-gq="' + i + '" placeholder="Tulis jawabanmu…"></textarea></div>'
        );
      }).join("") +
      '<button type="button" class="btn btn-primary btn-block" id="saveGrowthJournal">Simpan Catatan</button></div>';

    document.getElementById("saveGrowthJournal").addEventListener("click", saveJournal);
  }

  function saveJournal() {
    var answers = {};
    PROMPTS.forEach(function (p, i) {
      var ta = document.querySelector('[data-gq="' + i + '"]');
      var v = ta ? ta.value.trim() : "";
      if (v) answers[p] = v;
    });

    if (Object.keys(answers).length === 0) {
      App.Toast.show({
        icon: "✏️",
        title: "Belum ada isian",
        desc: "Tulis minimal satu jawaban sebelum menyimpan.",
        type: "warn",
      });
      return;
    }

    App.Gamification.addJournal({
      id: "j" + Date.now(),
      date: new Date().toISOString(),
      answers: answers,
    });

    document.querySelectorAll('[data-gq]').forEach(function (ta) { ta.value = ""; });
    renderJournalEntries();
    renderStats();
    renderTimeline();
  }

  function renderJournalEntries() {
    var s = App.State.get();
    var entries = s.journal || [];

    if (!entries.length) {
      entriesEl.innerHTML =
        '<div class="empty-state"><div class="es-icon">📖</div>' +
        "<p>Belum ada catatan. Mulai tulis refleksi pertamamu hari ini.</p></div>";
      return;
    }

    entriesEl.innerHTML = entries
      .map(function (e) {
        var body = "";
        if (e.answers) {
          body = Object.keys(e.answers)
            .map(function (q) {
              return (
                '<div class="je-q">' + App.Utils.escape(q) + "</div>" +
                '<div class="je-a">' + App.Utils.escape(e.answers[q]) + "</div>"
              );
            })
            .join("");
        } else if (e.question) {
          body =
            '<div class="je-q">' + App.Utils.escape(e.question) + "</div>" +
            '<div class="je-a">' + App.Utils.escape(e.answer || "") + "</div>";
        }

        var meta =
          App.Utils.formatDateTime(e.date) + (e.module ? " · " + App.Utils.escape(e.module) : "");

        return (
          '<div class="journal-entry">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px">' +
          '<div class="je-date">' + meta + "</div>" +
          '<button type="button" class="goal-del" data-jdel="' + e.id + '">Hapus</button>' +
          "</div>" + body + "</div>"
        );
      })
      .join("");

    entriesEl.querySelectorAll("[data-jdel]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-jdel");
        var st = App.State.get();
        st.journal = st.journal.filter(function (x) { return x.id !== id; });
        App.State.save(st);
        renderJournalEntries();
        renderStats();
        App.Toast.show({ icon: "🗑️", title: "Catatan dihapus", type: "warn" });
      });
    });
  }

  /* ---------- Tujuan ---------- */
  function renderGoals() {
    var s = App.State.get();
    var goals = s.goals || [];

    if (!goals.length) {
      goalListEl.innerHTML =
        '<div class="empty-state" style="padding:26px"><div class="es-icon">🎯</div>' +
        "<p>Belum ada tujuan. Tambahkan satu tujuan kecil di atas.</p></div>";
      return;
    }

    goalListEl.innerHTML = goals
      .map(function (g) {
        return (
          '<div class="goal-item ' + (g.done ? "done" : "") + '">' +
          '<button type="button" class="goal-check" data-toggle="' + g.id + '" aria-label="Tandai tujuan">✓</button>' +
          '<span class="goal-text">' + App.Utils.escape(g.text) + "</span>" +
          '<span class="goal-meta">' + App.Utils.formatDate(g.createdAt) + "</span>" +
          '<button type="button" class="goal-del" data-del="' + g.id + '">Hapus</button>' +
          "</div>"
        );
      })
      .join("");

    goalListEl.querySelectorAll("[data-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-toggle");
        var st = App.State.get();
        var goal = st.goals.find(function (g) { return g.id === id; });
        if (!goal) return;
        goal.done = !goal.done;
        App.State.save(st);
        renderGoals();
        renderStats();
        if (goal.done) {
          App.Toast.show({ icon: "🎉", title: "Tujuan tercapai!", desc: goal.text, type: "success" });
        }
      });
    });

    goalListEl.querySelectorAll("[data-del]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-del");
        var st = App.State.get();
        st.goals = st.goals.filter(function (g) { return g.id !== id; });
        App.State.save(st);
        renderGoals();
        renderStats();
      });
    });
  }

  function addGoal() {
    if (!goalInput) return;
    var text = goalInput.value.trim();
    if (!text) {
      goalInput.focus();
      return;
    }
    var st = App.State.get();
    st.goals = st.goals || [];
    st.goals.unshift({
      id: "g" + Date.now(),
      text: text.slice(0, 120),
      done: false,
      createdAt: new Date().toISOString(),
    });
    App.State.save(st);
    goalInput.value = "";
    renderGoals();
    renderStats();
    App.Toast.show({ icon: "🎯", title: "Tujuan ditambahkan", type: "success" });
  }

  if (document.getElementById("addGoal")) {
    document.getElementById("addGoal").addEventListener("click", addGoal);
  }
  if (goalInput) {
    goalInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") addGoal();
    });
  }

  /* ---------- Ringkasan ---------- */
  function renderStats() {
    var el = document.getElementById("growthStats");
    if (!el) return;
    var s = App.State.get();
    var goals = s.goals || [];
    var goalsDone = goals.filter(function (g) { return g.done; }).length;

    var items = [
      { icon: "📚", value: s.materialsDone.length + "/" + MODULES.length, label: "Materi selesai" },
      { icon: "📝", value: s.journal.length, label: "Catatan jurnal" },
      { icon: "🎯", value: goalsDone + "/" + goals.length, label: "Tujuan selesai" },
      { icon: "🔥", value: s.streak.count, label: "Hari beruntun" },
    ];

    el.innerHTML = items
      .map(function (it) {
        return (
          '<div class="summary-item">' +
          '<div class="si-ico">' + it.icon + "</div>" +
          "<b>" + it.value + "</b><span>" + it.label + "</span></div>"
        );
      })
      .join("");
  }

  /* ---------- Progres tema ---------- */
  function renderModules() {
    var el = document.getElementById("growthModules");
    if (!el) return;
    var s = App.State.get();

    el.innerHTML = MODULES.map(function (m) {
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
        '<span style="font-weight:700;font-size:.9rem">' + m.icon + " " + m.title + "</span>" + chip + "</div>" +
        '<div class="progress-track"><span class="progress-fill" style="width:' + pct + '%"></span></div>' +
        (quiz ? '<div class="muted" style="font-size:.76rem;margin-top:6px">Skor kuis: ' + quiz.score + "/" + quiz.total + "</div>" : "") +
        "</div>"
      );
    }).join("");
  }

  /* ---------- Pencapaian ---------- */
  function renderAchievements() {
    var el = document.getElementById("growthAchievements");
    if (!el) return;
    var s = App.State.get();
    var unlocked = ACHIEVEMENTS.filter(function (a) { return a.test(s); });

    if (!unlocked.length) {
      el.innerHTML =
        '<div class="empty-state" style="padding:24px"><div class="es-icon">🏅</div>' +
        "<p>Belum ada pencapaian. Selesaikan satu aktivitas untuk membuka badge pertamamu.</p></div>";
      return;
    }

    el.innerHTML =
      '<div style="display:flex;gap:12px;flex-wrap:wrap">' +
      unlocked
        .map(function (a) {
          return (
            '<span title="' + App.Utils.escape(a.title) + '" style="width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-size:1.5rem;background:var(--gradient-soft);border:1px solid var(--border)">' +
            a.icon + "</span>"
          );
        })
        .join("") +
      "</div>" +
      '<p class="muted" style="font-size:.84rem;margin-top:12px">' +
      unlocked.length + " dari " + ACHIEVEMENTS.length + " badge terbuka.</p>";
  }

  /* ---------- Riwayat ---------- */
  function renderTimeline() {
    var el = document.getElementById("growthTimeline");
    if (!el) return;
    var s = App.State.get();
    var items = (s.activity || []).slice(0, 40);

    el.innerHTML = items.length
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
