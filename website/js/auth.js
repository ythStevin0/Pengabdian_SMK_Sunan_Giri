/* =========================================================
   AUTH — Google Sign-In (Firebase Authentication) + Firestore
   RuangTumbuh
   ---------------------------------------------------------
   Prinsip:
   - Tidak ada login palsu. Jika FIREBASE_CONFIG kosong,
     signInWithGoogle() tidak menganggap pengguna login.
   - Password Google tidak pernah disimpan.
   - Progres disimpan di localStorage dan (bila login)
     disinkronkan ke dokumen Firestore milik pengguna.
   ========================================================= */
(function () {
  var FIREBASE_VERSION = "10.12.2";
  var CONFIG = window.FIREBASE_CONFIG || {};

  var _app = null;
  var _auth = null;
  var _db = null;
  var _authMod = null;
  var _fsMod = null;
  var _initPromise = null;
  var _user = null;
  var _profile = null;
  var _isNew = false;
  var _ready = false;
  var _applyingRemote = false;
  var _saveTimer = null;
  var _redirectError = null;

  function isConfigured() {
    return ["apiKey", "authDomain", "projectId", "appId"].every(function (k) {
      return CONFIG[k] && String(CONFIG[k]).indexOf("GANTI") !== 0;
    });
  }

  function escape(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function displayName() {
    if (_profile && _profile.displayName) return _profile.displayName;
    if (_user && _user.displayName) return _user.displayName;
    return "";
  }

  function needsName() {
    return !!_user && (!_profile || _profile.profileComplete !== true);
  }

  function onLoginPage() {
    return /login\.html$/.test(window.location.pathname);
  }

  function emit() {
    window.dispatchEvent(
      new CustomEvent("authchange", {
        detail: {
          user: _user,
          profile: _profile,
          needsName: needsName(),
          configured: isConfigured(),
          ready: _ready,
        },
      })
    );
  }

  /* ---------- Firebase loading ---------- */
  function loadModules() {
    var base = "https://www.gstatic.com/firebasejs/" + FIREBASE_VERSION + "/";
    return Promise.all([
      import(base + "firebase-app.js"),
      import(base + "firebase-auth.js"),
      import(base + "firebase-firestore.js"),
    ]);
  }

  function ensureInit() {
    if (!isConfigured()) {
      return Promise.reject(new Error("FIREBASE_NOT_CONFIGURED"));
    }
    if (_initPromise) return _initPromise;
    _initPromise = loadModules()
      .then(function (mods) {
        var appMod = mods[0];
        var authMod = mods[1];
        var fsMod = mods[2];
        _authMod = authMod;
        _fsMod = fsMod;
        _app = appMod.initializeApp(CONFIG);
        _auth = authMod.getAuth(_app);
        _db = fsMod.getFirestore(_app);
        try {
          authMod
            .setPersistence(_auth, authMod.browserLocalPersistence)
            .catch(function () {});
        } catch (e) {}
        authMod.onAuthStateChanged(_auth, handleAuth);
        try {
          authMod
            .getRedirectResult(_auth)
            .then(function (res) {
              // Hasil sukses ditangani onAuthStateChanged.
              if (res && res.user) return;
            })
            .catch(function (err) {
              _redirectError = err;
              _ready = true;
              emit();
            });
        } catch (e) {}
        return _app;
      })
      .catch(function (err) {
        _initPromise = null;
        throw err;
      });
    return _initPromise;
  }

  /* ---------- Progress merge ---------- */
  function union(a, b) {
    var out = (Array.isArray(a) ? a : []).slice();
    (Array.isArray(b) ? b : []).forEach(function (x) {
      if (out.indexOf(x) === -1) out.push(x);
    });
    return out;
  }

  function mergeById(local, remote) {
    var out = [];
    var seen = {};
    (Array.isArray(remote) ? remote : []).forEach(function (x) {
      if (x && x.id && !seen[x.id]) {
        out.push(x);
        seen[x.id] = true;
      }
    });
    (Array.isArray(local) ? local : []).forEach(function (x) {
      if (x && x.id && !seen[x.id]) {
        out.push(x);
        seen[x.id] = true;
      }
    });
    return out;
  }

  function mergeProgress(local, remote) {
    if (!remote || typeof remote !== "object") return local;
    var out = {};
    Object.keys(local).forEach(function (k) { out[k] = local[k]; });
    Object.keys(remote).forEach(function (k) {
      if (out[k] === undefined) out[k] = remote[k];
    });
    out.xp = Math.max(local.xp || 0, remote.xp || 0);
    out.materialsDone = union(local.materialsDone, remote.materialsDone);
    out.wwydDone = union(local.wwydDone, remote.wwydDone);
    out.brainCorrect = union(local.brainCorrect, remote.brainCorrect);
    out.achievements = union(local.achievements, remote.achievements);
    out.journal = mergeById(local.journal, remote.journal);
    out.goals = mergeById(local.goals, remote.goals);
    out.quizzes = Object.assign({}, remote.quizzes || {}, local.quizzes || {});
    out.dailyDone = Object.assign({}, remote.dailyDone || {}, local.dailyDone || {});
    var lc = (local.streak && local.streak.count) || 0;
    var rc = (remote.streak && remote.streak.count) || 0;
    out.streak = rc > lc ? remote.streak : local.streak;
    out.selfDiscoveryDone = !!(local.selfDiscoveryDone || remote.selfDiscoveryDone);
    out.selfDiscoveryResult = local.selfDiscoveryResult || remote.selfDiscoveryResult || null;
    out.user = local.user || null;
    out.name = local.name || remote.name || "";
    return out;
  }

  /* ---------- Firestore ---------- */
  function userDocRef(uid) {
    return _fsMod.doc(_db, "users", uid);
  }

  function loadRemote(uid) {
    return _fsMod
      .getDoc(userDocRef(uid))
      .then(function (snap) {
        return snap.exists() ? snap.data() : null;
      })
      .catch(function () {
        return null;
      });
  }

  function saveRemote(s) {
    if (!isConfigured() || !_user || _applyingRemote || !_db) return;
    clearTimeout(_saveTimer);
    _saveTimer = setTimeout(function () {
      var payload = {
        email: _user.email || "",
        displayName: displayName() || (_user.displayName || ""),
        profileComplete: !!(_profile && _profile.profileComplete === true),
        photoURL: (_profile && _profile.photoURL) || _user.photoURL || "",
        updatedAt: _fsMod.serverTimestamp(),
        progress: s,
      };
      _fsMod
        .setDoc(userDocRef(_user.uid), payload, { merge: true })
        .catch(function () {});
    }, 900);
  }

  function onStateSaved(s) {
    saveRemote(s);
  }

  /* ---------- Auth state ---------- */
  function handleAuth(fbUser) {
    if (!fbUser) {
      _user = null;
      _profile = null;
      _isNew = false;
      _ready = true;
      var st = window.App.State.get();
      st.user = null;
      window.App.State.save(st);
      renderSlot();
      emit();
      return;
    }

    _user = fbUser;
    var local = window.App.State.get();

    loadRemote(fbUser.uid)
      .then(function (data) {
        _isNew = !data;
        if (!data) {
          _profile = {
            displayName: fbUser.displayName || "",
            email: fbUser.email || "",
            photoURL: fbUser.photoURL || "",
            joinedAt: new Date().toISOString(),
            profileComplete: false,
          };
        } else {
          _profile = data;
          if (
            _profile.profileComplete === undefined &&
            _profile.displayName &&
            String(_profile.displayName).trim()
          ) {
            // Profil lama yang sudah memiliki nama dianggap lengkap.
            _profile.profileComplete = true;
          }
        }

        _applyingRemote = true;
        var merged = mergeProgress(local, data && data.progress ? data.progress : null);
        merged.user = {
          uid: fbUser.uid,
          email: fbUser.email || "",
          displayName: displayName(),
          photoURL: (_profile && _profile.photoURL) || fbUser.photoURL || "",
          joinedAt: (_profile && _profile.joinedAt) || new Date().toISOString(),
        };
        window.App.State.save(merged);
        _applyingRemote = false;

        _ready = true;
        renderSlot();
        emit();

        if (needsName() && !onLoginPage()) {
          promptName();
        }

        // Pastikan hasil merge tersimpan ke Firestore (pengguna baru maupun lama).
        saveRemote(merged);
      })
      .catch(function () {
        _ready = true;
        renderSlot();
        emit();
      });
  }

  /* ---------- Slot rendering ---------- */
  function renderSlot() {
    var slot = document.getElementById("authSlot");
    if (!slot) return;

    if (_user) {
      var name = displayName() || "Pengguna";
      var email = _user.email || "";
      var photo = (_profile && _profile.photoURL) || _user.photoURL || "";
      var initial = (name.trim().charAt(0) || "R").toUpperCase();
      slot.innerHTML =
        '<div class="auth-user" id="authUser">' +
        '<button type="button" class="auth-user-btn" aria-haspopup="true" aria-expanded="false">' +
        (photo
          ? '<img class="auth-avatar" src="' + escape(photo) + '" alt="" referrerpolicy="no-referrer" />'
          : '<span class="auth-initial">' + escape(initial) + "</span>") +
        '<span class="auth-name">' + escape(name) + "</span></button>" +
        '<div class="auth-menu">' +
        '<div class="am-head"><div class="am-name">' + escape(name) + "</div>" +
        '<div class="am-email">' + escape(email) + "</div></div>" +
        '<a href="profile.html">👤 Profil</a>' +
        '<a href="perkembangan.html">📈 Perkembangan Saya</a>' +
        '<button type="button" id="authLogout">🚪 Keluar</button>' +
        "</div></div>";

      var wrap = document.getElementById("authUser");
      var btn = wrap.querySelector(".auth-user-btn");
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        wrap.classList.toggle("open");
        btn.setAttribute("aria-expanded", wrap.classList.contains("open") ? "true" : "false");
      });
      document.addEventListener("click", function () {
        wrap.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      });
      var logout = document.getElementById("authLogout");
      if (logout) {
        logout.addEventListener("click", function (e) {
          e.stopPropagation();
          signOut();
        });
      }
    } else {
      slot.innerHTML = '<a class="auth-btn" href="login.html">Masuk</a>';
    }
  }

  /* ---------- Public API ---------- */
  function promptName() {
    if (document.getElementById("authNameInput")) return;
    window.App.Modal.open({
      icon: "👋",
      title: "Siapa nama yang ingin ditampilkan?",
      text:
        '<input id="authNameInput" type="text" maxlength="30" placeholder="Nama panggilanmu" ' +
        'style="width:100%;padding:12px 14px;border:1.5px solid var(--border);border-radius:12px;background:var(--surface);color:var(--text);font-family:inherit;font-size:.95rem" />',
      actions: [
        { label: "Nanti" },
        {
          label: "Simpan",
          primary: true,
          onClick: function () {
            var input = document.getElementById("authNameInput");
            var v = input ? input.value.trim() : "";
            if (v) saveDisplayName(v);
          },
        },
      ],
    });
  }

  function saveDisplayName(name) {
    var clean = String(name || "").trim().slice(0, 30);
    if (!clean || !_user) return Promise.resolve({ ok: false, reason: "invalid" });

    if (_profile) {
      _profile.displayName = clean;
      _profile.profileComplete = true;
    }

    var s = window.App.State.get();
    s.user = s.user || {};
    s.user.displayName = clean;
    window.App.State.save(s);

    var write = Promise.resolve({ ok: true });
    if (isConfigured() && _db) {
      write = _fsMod
        .setDoc(
          userDocRef(_user.uid),
          {
            displayName: clean,
            profileComplete: true,
            updatedAt: _fsMod.serverTimestamp(),
          },
          { merge: true }
        )
        .then(function () {
          return { ok: true };
        })
        .catch(function (err) {
          return { ok: false, error: err };
        });
    }

    renderSlot();
    emit();
    return write;
  }

  function isMobileDevice() {
    var ua = navigator.userAgent || "";
    return (
      /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
      (window.matchMedia && window.matchMedia("(max-width: 768px)").matches)
    );
  }

  function classifyAuthError(err) {
    var code = (err && err.code) || "";
    if (
      code === "auth/popup-closed-by-user" ||
      code === "auth/cancelled-popup-request" ||
      code === "auth/redirect-cancelled-by-user"
    )
      return "cancelled";
    if (code === "auth/popup-blocked") return "popup-blocked";
    if (code === "auth/network-request-failed") return "network";
    if (code === "auth/unauthorized-domain") return "unauthorized-domain";
    if (code === "auth/operation-not-allowed") return "not-enabled";
    if (code === "auth/account-exists-with-different-credential") return "account-conflict";
    if (code === "auth/too-many-requests") return "too-many";
    if (code === "auth/user-disabled") return "disabled";
    return "error";
  }

  function redirectSignIn(provider) {
    var p = provider || new _authMod.GoogleAuthProvider();
    p.setCustomParameters({ prompt: "select_account" });
    return _authMod
      .signInWithRedirect(_auth, p)
      .then(function () {
        return { ok: true, redirect: true };
      })
      .catch(function (err) {
        return { ok: false, reason: classifyAuthError(err), error: err };
      });
  }

  function signInWithGoogle() {
    if (!isConfigured()) {
      return Promise.resolve({ ok: false, reason: "unconfigured" });
    }
    return ensureInit()
      .then(function () {
        var provider = new _authMod.GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });

        // Mobile: redirect lebih andal daripada popup.
        if (isMobileDevice()) return redirectSignIn(provider);

        return _authMod
          .signInWithPopup(_auth, provider)
          .then(function () {
            return { ok: true };
          })
          .catch(function (err) {
            var code = err && err.code;
            // Popup diblokir / tidak didukung: coba metode redirect.
            if (
              code === "auth/popup-blocked" ||
              code === "auth/operation-not-supported-in-this-environment"
            ) {
              return redirectSignIn(provider);
            }
            return { ok: false, reason: classifyAuthError(err), error: err };
          });
      })
      .catch(function (err) {
        return { ok: false, reason: classifyAuthError(err), error: err };
      });
  }

  function consumeRedirectError() {
    var err = _redirectError;
    _redirectError = null;
    return err;
  }

  function signOut() {
    var done = function () {
      _user = null;
      _profile = null;
      _ready = true;
      var s = window.App.State.get();
      s.user = null;
      window.App.State.save(s);
      renderSlot();
      emit();
      // Kembali ke halaman perkenalan/login setelah keluar.
      window.location.replace("login.html");
    };
    if (_auth && _authMod) {
      _authMod.signOut(_auth).then(done).catch(done);
    } else {
      done();
    }
  }

  function continueAsGuest() {
    // Mode tamu eksplisit: hanya membuka halaman materi publik.
    window.location.href = "materi.html";
  }

  window.Auth = {
    isConfigured: isConfigured,
    init: ensureInit,
    renderSlot: renderSlot,
    onStateSaved: onStateSaved,
    getUser: function () { return _user; },
    getProfile: function () { return _profile; },
    displayName: displayName,
    needsName: needsName,
    isReady: function () { return _ready; },
    signInWithGoogle: signInWithGoogle,
    signOut: signOut,
    consumeRedirectError: consumeRedirectError,
    saveDisplayName: saveDisplayName,
    promptName: promptName,
    continueAsGuest: continueAsGuest,
  };

  document.addEventListener("DOMContentLoaded", function () {
    if (isConfigured()) {
      ensureInit().catch(function () {
        _ready = true;
        emit();
      });
    } else {
      _ready = true;
      renderSlot();
      emit();
    }
  });
})();
