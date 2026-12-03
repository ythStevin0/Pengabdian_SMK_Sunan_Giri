/* =========================================================
   REFLECTION JOURNAL
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var PROMPTS = [
    "Apa hal baru yang kamu pelajari hari ini?",
    "Apa kelebihan yang kamu sadari dari dirimu?",
    "Apa kesalahan yang ingin kamu perbaiki?",
    "Apa satu hal yang ingin kamu capai besok?",
  ];

  var formEl = document.getElementById("journalForm");
  var listEl = document.getElementById("journalEntries");
  if (!formEl || !listEl) return;

  renderForm();
  renderEntries();

  function renderForm() {
    formEl.innerHTML =
      '<h3 style="font-size:1.15rem;margin-bottom:4px">Catatan hari ini</h3>' +
      '<p class="muted" style="font-size:.86rem;margin-bottom:18px">Isi satu atau beberapa pertanyaan berikut. Tidak harus semuanya.</p>' +
      '<div class="journal-form">' +
      PROMPTS.map(function (p, i) {
        return (
          '<div class="journal-field"><label>' + p + "</label>" +
          '<textarea data-q="' + i + '" placeholder="Tulis jawabanmu…"></textarea></div>'
        );
      }).join("") +
      '<button type="button" class="btn btn-primary btn-block" id="saveJournal">Simpan Catatan · +15 XP</button></div>';

    document.getElementById("saveJournal").addEventListener("click", save);
  }

  function save() {
    var answers = {};
    PROMPTS.forEach(function (p, i) {
      var ta = document.querySelector('[data-q="' + i + '"]');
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

    document.querySelectorAll('[data-q]').forEach(function (ta) {
      ta.value = "";
    });

    renderEntries();
  }

  function renderEntries() {
    var s = App.State.get();
    var entries = s.journal;

    if (!entries.length) {
      listEl.innerHTML =
        '<div class="empty-state"><div class="es-icon">📖</div>' +
        "<p>Belum ada catatan. Mulai tulis refleksi pertamamu hari ini.</p></div>";
      return;
    }

    listEl.innerHTML = entries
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
          '<button type="button" class="je-del" data-id="' + e.id + '" title="Hapus catatan" style="background:none;border:none;color:var(--muted);cursor:pointer;font-size:.76rem">Hapus</button>' +
          "</div>" + body + "</div>"
        );
      })
      .join("");

    listEl.querySelectorAll(".je-del").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        var s2 = App.State.get();
        s2.journal = s2.journal.filter(function (x) { return x.id !== id; });
        App.State.save(s2);
        renderEntries();
        App.Toast.show({ icon: "🗑️", title: "Catatan dihapus", type: "warn" });
      });
    });
  }
});
