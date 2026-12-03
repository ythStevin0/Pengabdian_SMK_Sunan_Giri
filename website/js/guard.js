/* =========================================================
   AUTH GUARD — halaman dashboard & data pribadi
   ---------------------------------------------------------
   Halaman yang memuat skrip ini hanya boleh diakses oleh
   pengguna yang sudah login DAN sudah mengisi nama tampilan.
   Pengguna yang belum lengkap diarahkan ke halaman perkenalan
   /login dengan parameter ?next= halaman asal.
   ========================================================= */
(function () {
  var root = document.documentElement;
  var redirecting = false;

  root.classList.add("auth-checking");

  function currentPage() {
    var page = window.location.pathname.split("/").pop() || "index.html";
    return page + window.location.search + window.location.hash;
  }

  function goLogin() {
    if (redirecting) return;
    redirecting = true;
    var next = encodeURIComponent(currentPage());
    window.location.replace("login.html?next=" + next);
  }

  function check() {
    if (redirecting) return;
    if (!window.Auth) return;

    if (!Auth.isConfigured()) {
      goLogin();
      return;
    }
    if (!Auth.isReady()) return;

    var user = Auth.getUser();
    if (!user) {
      goLogin();
      return;
    }
    if (Auth.needsName && Auth.needsName()) {
      goLogin();
      return;
    }

    root.classList.remove("auth-checking");
  }

  document.addEventListener("DOMContentLoaded", check);
  window.addEventListener("authchange", check);

  // Jaring pengaman bila inisialisasi auth tidak pernah selesai.
  setTimeout(function () {
    if (redirecting || !root.classList.contains("auth-checking")) return;
    if (!window.Auth || !Auth.isReady || !Auth.isReady()) {
      goLogin();
      return;
    }
    check();
  }, 8000);
})();
