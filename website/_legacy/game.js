/* =========================================================
   HALAMAN GAME: mencocokkan istilah & definisi
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var termsCol = document.getElementById("termsCol");
  var defsCol = document.getElementById("defsCol");
  if (!termsCol || !defsCol || typeof GAME_PAIRS === "undefined") return;

  var BEST_KEY = "edutkj_game_best"; // dalam detik (kecil = lebih baik)
  var total = GAME_PAIRS.length;

  var state = {};
  var selected = null;
  var timerId = null;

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

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function makeTile(text, key, side) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tile";
    btn.textContent = text;
    btn.setAttribute("data-key", key);
    btn.setAttribute("data-side", side);
    btn.addEventListener("click", function () { onTile(btn); });
    return btn;
  }

  function updateStats() {
    document.getElementById("statMatched").textContent = state.matched + "/" + total;
    document.getElementById("statTries").textContent = state.tries;
    document.getElementById("statTime").textContent = formatTime(state.elapsed);
  }

  function startTimer() {
    if (timerId) return;
    timerId = setInterval(function () {
      state.elapsed++;
      document.getElementById("statTime").textContent = formatTime(state.elapsed);
    }, 1000);
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function select(el, key, side) {
    selected = { el: el, key: key, side: side };
    el.classList.add("selected");
  }

  function deselect() {
    if (selected && selected.el) selected.el.classList.remove("selected");
    selected = null;
  }

  function onTile(el) {
    if (el.classList.contains("matched")) return;
    startTimer();

    var key = el.getAttribute("data-key");
    var side = el.getAttribute("data-side");

    if (!selected) {
      select(el, key, side);
      return;
    }

    if (selected.el === el) {
      deselect();
      return;
    }

    // Klik pada kolom yang sama -> pindahkan pilihan
    if (selected.side === side) {
      deselect();
      select(el, key, side);
      return;
    }

    // Percobaan mencocokkan
    state.tries++;

    if (selected.key === key) {
      selected.el.classList.remove("selected");
      selected.el.classList.add("matched");
      el.classList.add("matched");
      selected = null;
      state.matched++;
      updateStats();
      if (state.matched === total) finish();
    } else {
      var a = selected.el;
      var b = el;
      a.classList.remove("selected");
      a.classList.add("shake");
      b.classList.add("shake");
      selected = null;
      updateStats();
      setTimeout(function () {
        a.classList.remove("shake");
        b.classList.remove("shake");
      }, 420);
    }
  }

  function finish() {
    stopTimer();

    var prevBest = Store.get(BEST_KEY, null);
    var isNewBest = prevBest === null || state.elapsed < prevBest;
    if (isNewBest) Store.set(BEST_KEY, state.elapsed);

    var done = document.getElementById("gameDone");
    done.innerHTML =
      '<div class="game-done fade-in">' +
      '<div class="result-emoji">&#127942;</div>' +
      "<h2>Selamat, semua cocok!</h2>" +
      "<p>Waktu: <strong>" + formatTime(state.elapsed) + "</strong> &middot; " +
      "Percobaan: <strong>" + state.tries + "</strong></p>" +
      '<p style="margin-top:-6px">' +
      (isNewBest
        ? "&#11088; Rekor baru!"
        : "Rekor terbaikmu: " + formatTime(prevBest)) +
      "</p>" +
      '<div class="result-actions">' +
      '<button type="button" class="btn btn-primary" id="playAgain">Main Lagi</button>' +
      '<a class="btn btn-ghost" href="kuis.html">Coba Kuis</a>' +
      "</div></div>";

    document.getElementById("playAgain").addEventListener("click", restart);
  }

  function restart() {
    stopTimer();
    deselect();
    state = { matched: 0, tries: 0, elapsed: 0 };
    document.getElementById("gameDone").innerHTML = "";
    termsCol.innerHTML = "";
    defsCol.innerHTML = "";

    var terms = shuffle(GAME_PAIRS);
    var defs = shuffle(GAME_PAIRS);

    terms.forEach(function (p) {
      var original = GAME_PAIRS.indexOf(p);
      termsCol.appendChild(makeTile(p.term, "p" + original, "term"));
    });
    defs.forEach(function (p) {
      // key mengikuti pasangan aslinya, bukan urutan tampil
      var original = GAME_PAIRS.indexOf(p);
      defsCol.appendChild(makeTile(p.def, "p" + original, "def"));
    });

    updateStats();
  }

  document.getElementById("restartBtn").addEventListener("click", restart);
  restart();
});
