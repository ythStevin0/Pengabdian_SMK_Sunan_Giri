/* =========================================================
   LOGIN / PERKENALAN — Google Sign-In (Firebase)
   RuangTumbuh
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var root = document.getElementById("loginRoot");
  if (!root) return;

  var GOOGLE_ICON =
    '<svg viewBox="0 0 48 48" aria-hidden="true">' +
    '<path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"/>' +
    '<path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>' +
    '<path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.6 39.6 16.2 44 24 44z"/>' +
    '<path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z"/>' +
    "</svg>";

  var pendingError = "";
  var savingName = false;
  var redirecting = false;

  function configured() {
    return !!(window.Auth && Auth.isConfigured());
  }

  function escape(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getNext() {
    var raw = "";
    try {
      raw = new URLSearchParams(window.location.search).get("next") || "";
    } catch (e) {}
    var next = raw;
    try {
      next = decodeURIComponent(raw);
    } catch (e) {
      next = raw;
    }
    if (!next) return "index.html";
    if (/^login\.html/i.test(next)) return "index.html";
    if (!/^[A-Za-z0-9_-]+\.html(\?[^#]*)?(#.*)?$/.test(next)) return "index.html";
    return next;
  }

  function goNext() {
    if (redirecting) return;
    redirecting = true;
    if (window.RuangTumbuhOpening) window.RuangTumbuhOpening.finish(true);
    window.location.replace(getNext());
  }

  function friendlyMessage(reason, error) {
    var code = (error && error.code) || "";

    if (reason === "unconfigured") {
      return "Google Sign-In belum dikonfigurasi. Ikuti petunjuk konfigurasi di bawah ini.";
    }
    if (reason === "cancelled" || code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request" || code === "auth/redirect-cancelled-by-user") {
      return "Login dibatalkan. Kamu bisa mencoba lagi kapan saja.";
    }
    if (reason === "popup-blocked" || code === "auth/popup-blocked") {
      return "Popup login diblokir browser. Izinkan popup untuk situs ini, lalu coba lagi.";
    }
    if (reason === "network" || code === "auth/network-request-failed") {
      return "Tidak dapat terhubung ke Google. Periksa koneksi internetmu lalu coba lagi.";
    }
    if (reason === "unauthorized-domain" || code === "auth/unauthorized-domain") {
      return "Domain situs ini belum diizinkan di Firebase Authentication. Tambahkan domain ke Authorized domains.";
    }
    if (reason === "not-enabled" || code === "auth/operation-not-allowed") {
      return "Penyedia Google belum diaktifkan di Firebase Authentication.";
    }
    if (reason === "account-conflict" || code === "auth/account-exists-with-different-credential") {
      return "Akun ini sudah terdaftar dengan metode login lain.";
    }
    if (reason === "too-many" || code === "auth/too-many-requests") {
      return "Terlalu banyak percobaan. Coba lagi beberapa saat lagi.";
    }
    if (reason === "disabled" || code === "auth/user-disabled") {
      return "Akun ini dinonaktifkan. Hubungi administrator situs.";
    }
    return "Login gagal. Silakan coba lagi.";
  }

  function toast(title, desc, type) {
    if (window.App && App.Toast) {
      App.Toast.show({
        title: title,
        desc: desc,
        type: type || "warn",
        duration: 5200,
      });
    }
  }

  function showError(msg) {
    var el = document.getElementById("loginError");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
  }

  function clearError() {
    var el = document.getElementById("loginError");
    if (!el) return;
    el.textContent = "";
    el.hidden = true;
  }

  function renderLoading() {
    root.innerHTML =
      '<div class="login-logo"><img src="assets/logo.jpeg" alt="RuangTumbuh" width="64" height="64" /></div>' +
      '<div class="login-loading"><span class="login-spinner"></span><span>Memeriksa sesi…</span></div>';
  }

  function renderLogin() {
    var note = configured()
      ? ""
      : '<div class="auth-note">' +
        "<strong>Google Sign-In belum dikonfigurasi</strong>" +
        "Agar tombol di atas benar-benar memproses login, isi <code>js/firebase-config.js</code> " +
        "dengan konfigurasi Firebase Anda, aktifkan penyedia Google, dan tambahkan domain situs " +
        "ke <em>Authorized domains</em>. Petunjuk lengkap ada di komentar file tersebut." +
        "</div>";

    root.innerHTML =
      '<div class="login-logo"><img src="assets/logo.jpeg" alt="RuangTumbuh" width="64" height="64" /></div>' +
      '<span class="eyebrow">Platform Pengembangan Diri</span>' +
      "<h1>RuangTumbuh</h1>" +
      '<p class="login-tagline">Kenali Diri, Tumbuh Lebih Baik.</p>' +
      "<p>Ruang untuk mengenali potensi, mengembangkan kemampuan, dan mengevaluasi perkembangan dirimu melalui pembelajaran singkat yang bermakna.</p>" +
      '<div id="loginError" class="login-error" role="alert" hidden></div>' +
      '<button type="button" class="google-btn" id="googleBtn">' +
      GOOGLE_ICON + "<span>Masuk dengan Google</span></button>" +
      note +
      '<div class="auth-divider">atau</div>' +
      '<a class="btn btn-ghost btn-block" href="materi.html">Jelajahi materi tanpa akun</a>' +
      '<div class="login-foot">Masuk hanya dengan akun Google. Kami tidak meminta kata sandi, NISN, nomor telepon, atau alamat rumah. ' +
      "Progres tersimpan di akun Firebase-mu.</div>";

    document.getElementById("googleBtn").addEventListener("click", onGoogle);

    if (pendingError) {
      showError(pendingError);
      pendingError = "";
    }
  }

  function renderNameForm() {
    if (window.RuangTumbuhOpening) window.RuangTumbuhOpening.finish(true);

    var current = (Auth.displayName && Auth.displayName()) || "";
    root.innerHTML =
      '<div class="login-logo"><img src="assets/logo.jpeg" alt="RuangTumbuh" width="64" height="64" /></div>' +
      "<h1>Satu langkah lagi</h1>" +
      "<p>Nama ini akan ditampilkan di dashboard dan profilmu. Kamu bisa mengubahnya nanti.</p>" +
      '<div class="journal-field" style="text-align:left">' +
      '<label for="nameInput">Nama tampilan</label>' +
      '<input id="nameInput" type="text" maxlength="30" value="' + escape(current) + '" ' +
      'placeholder="Contoh: Rani" autocomplete="nickname" style="width:100%;padding:12px 14px;border:1.5px solid var(--border);' +
      'border-radius:12px;background:var(--surface);color:var(--text);font-family:inherit;font-size:.95rem" />' +
      '<div id="nameError" class="login-error" role="alert" hidden style="margin-top:10px"></div>' +
      "</div>" +
      '<button type="button" class="btn btn-primary btn-block" id="saveNameBtn" style="margin-top:14px">Simpan &amp; Lanjutkan</button>' +
      '<div class="login-foot">Dengan melanjutkan, kamu setuju bahwa data progres disimpan di akun Firebase-mu.</div>';

    var input = document.getElementById("nameInput");
    var btn = document.getElementById("saveNameBtn");
    var errorEl = document.getElementById("nameError");

    function showNameError(msg) {
      errorEl.textContent = msg;
      errorEl.hidden = false;
    }
    function clearNameError() {
      errorEl.textContent = "";
      errorEl.hidden = true;
    }

    input.focus();
    input.select();

    function save() {
      var v = input.value.trim();
      if (!v) {
        showNameError("Nama tidak boleh kosong.");
        input.focus();
        return;
      }
      if (savingName) return;

      savingName = true;
      clearNameError();
      btn.disabled = true;
      btn.textContent = "Menyimpan…";

      var finished = false;
      function done(res) {
        if (finished) return;
        finished = true;
        savingName = false;

        if (res && res.ok === false) {
          btn.disabled = false;
          btn.textContent = "Simpan & Lanjutkan";
          showNameError(
            "Nama tersimpan di perangkat, tetapi gagal disinkronkan ke Firebase. Periksa koneksi lalu coba lagi."
          );
          return;
        }
        goNext();
      }

      Promise.resolve(Auth.saveDisplayName(v)).then(done, function () {
        done({ ok: false });
      });

      setTimeout(function () {
        if (finished) return;
        finished = true;
        savingName = false;
        btn.disabled = false;
        btn.textContent = "Simpan & Lanjutkan";
        showNameError("Penyimpanan memakan waktu terlalu lama. Periksa koneksi lalu coba lagi.");
      }, 12000);
    }

    btn.addEventListener("click", save);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") save();
    });
  }

  function onGoogle() {
    var btn = document.getElementById("googleBtn");
    if (!btn) return;

    clearError();

    if (!configured()) {
      // Jangan berpura-pura login. Arahkan perhatian ke catatan konfigurasi.
      var note = root.querySelector(".auth-note");
      if (note) {
        note.scrollIntoView({ behavior: "smooth", block: "center" });
        note.style.boxShadow = "0 0 0 3px var(--warning-soft)";
      }
      showError("Google Sign-In belum aktif. Isi js/firebase-config.js terlebih dahulu.");
      toast("Google Sign-In belum aktif", "Isi js/firebase-config.js, lalu muat ulang halaman.", "warn");
      return;
    }

    btn.disabled = true;
    btn.innerHTML = GOOGLE_ICON + "<span>Menghubungkan…</span>";

    Auth.signInWithGoogle()
      .then(function (res) {
        if (!res || !res.ok) {
          btn.disabled = false;
          btn.innerHTML = GOOGLE_ICON + "<span>Masuk dengan Google</span>";
          var msg = friendlyMessage(res && res.reason, res && res.error);
          showError(msg);
          toast("Belum berhasil masuk", msg, "warn");
          return;
        }

        if (res.redirect) {
          btn.innerHTML = GOOGLE_ICON + "<span>Mengalihkan ke Google…</span>";
          return;
        }

        btn.innerHTML = GOOGLE_ICON + "<span>Memeriksa profil…</span>";
      })
      .catch(function (err) {
        btn.disabled = false;
        btn.innerHTML = GOOGLE_ICON + "<span>Masuk dengan Google</span>";
        var msg = friendlyMessage("error", err);
        showError(msg);
        toast("Belum berhasil masuk", msg, "warn");
      });
  }

  function sync() {
    if (redirecting) return;

    if (!window.Auth) {
      renderLogin();
      return;
    }
    if (!Auth.isConfigured()) {
      renderLogin();
      return;
    }
    if (!Auth.isReady()) {
      renderLoading();
      return;
    }
    if (savingName) return;

    var redirectErr = Auth.consumeRedirectError ? Auth.consumeRedirectError() : null;
    if (redirectErr) {
      pendingError = friendlyMessage("error", redirectErr);
    }

    if (Auth.getUser()) {
      pendingError = "";
      if (Auth.needsName()) {
        renderNameForm();
      } else {
        goNext();
      }
      return;
    }

    renderLogin();
  }

  // Logo di halaman login mengarah ke halaman perkenalan itu sendiri,
  // agar tidak memicu redirect ke halaman terlindungi.
  var brand = document.querySelector(".brand");
  if (brand) brand.setAttribute("href", "login.html");

  sync();
  window.addEventListener("authchange", sync);
});
