/* =========================================================
   WHAT WOULD YOU DO?
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("wwydRoot");
  if (!root) return;

  var state = App.State.get();

  function renderProgress() {
    var s = App.State.get();
    var done = WWYD.filter(function (sc) { return s.wwydDone.indexOf(sc.id) !== -1; }).length;
    var el = document.getElementById("wwydProgress");
    if (!el) return;
    el.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap">' +
      "<div><h3 style=\"font-size:1.05rem\">Skenario diselesaikan</h3>" +
      '<p class="muted" style="font-size:.86rem">Latih pengambilan keputusanmu satu situasi demi satu.</p></div>' +
      '<strong style="font-size:1.4rem;color:var(--primary)">' + done + " / " + WWYD.length + "</strong></div>" +
      '<div class="progress-track" style="margin-top:12px"><span class="progress-fill" style="width:' +
      Math.round((done / WWYD.length) * 100) + '%"></span></div>';
  }

  function render() {
    var s = App.State.get();
    root.innerHTML = WWYD.map(function (sc) {
      var done = s.wwydDone.indexOf(sc.id) !== -1;
      var choices = sc.choices
        .map(function (c, i) {
          return (
            '<button type="button" class="choice-btn" data-id="' + sc.id + '" data-i="' + i + '">' +
            '<span class="ck">' + String.fromCharCode(65 + i) + "</span><span>" + c.text + "</span></button>"
          );
        })
        .join("");

      return (
        '<div class="scenario-card reveal" id="sc-' + sc.id + '">' +
        '<span class="scenario-tag">' + sc.tag + "</span>" +
        (done ? ' <span class="chip done" style="margin-left:6px">✓ Sudah dicoba</span>' : "") +
        "<h3>" + sc.title + "</h3>" +
        "<p>" + sc.situation + "</p>" +
        '<div class="choice-list">' + choices + "</div>" +
        '<div class="consequence" id="cons-' + sc.id + '"></div></div>'
      );
    }).join("");

    root.querySelectorAll(".choice-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        handleChoice(btn.getAttribute("data-id"), parseInt(btn.getAttribute("data-i"), 10));
      });
    });
  }

  function handleChoice(id, choiceIndex) {
    var sc = WWYD.find(function (x) { return x.id === id; });
    if (!sc) return;
    var card = document.getElementById("sc-" + id);
    var choice = sc.choices[choiceIndex];

    card.querySelectorAll(".choice-btn").forEach(function (b, i) {
      b.disabled = true;
      if (i === choiceIndex) b.classList.add("chosen");
    });

    var cons = document.getElementById("cons-" + id);
    var levelClass = choice.level === "good" ? "good" : choice.level === "mid" ? "mid" : "bad";
    var levelLabel =
      choice.level === "good" ? "Pilihan bijak" : choice.level === "mid" ? "Bisa lebih baik" : "Kurang tepat";
    cons.className = "consequence show " + levelClass;
    cons.innerHTML =
      "<strong>" + levelLabel + "</strong>" + choice.result +
      '<p style="margin-top:8px"><strong>Pelajaran:</strong> ' + sc.lesson + "</p>";

    App.Gamification.completeWWYD(id);
    renderProgress();

    // Perbarui chip "sudah dicoba" tanpa render ulang seluruh kartu
    if (!card.querySelector(".chip.done")) {
      var tag = card.querySelector(".scenario-tag");
      var chip = document.createElement("span");
      chip.className = "chip done";
      chip.style.marginLeft = "6px";
      chip.textContent = "✓ Sudah dicoba";
      tag.insertAdjacentElement("afterend", chip);
    }
  }

  renderProgress();
  render();
});
