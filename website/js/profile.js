/* =========================================================
   PROFIL PENGGUNA — RuangTumbuh
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  render();
  window.addEventListener("authchange", render);

  function render() {
    var root = document.getElementById("profileRoot");
    if (!root) return;

    var s = App.State.get();
    var user = window.Auth ? Auth.getUser() : null;
    var profile = window.Auth ? Auth.getProfile() : null;
    var lv = App.computeLevel(s.xp);
    var name = App.getUserName();
    var initial = App.getUserInitial();
    var photo = user ? (profile && profile.photoURL) || user.photoURL || "" : "";
    var email = user ? user.email || "" : "Mode tamu · data tersimpan di perangkat ini";
    var goals = s.goals || [];
    var goalsDone = goals.filter(function (g) { return g.done; }).length;
    var unlocked = ACHIEVEMENTS.filter(function (a) { return a.test(s); }).length;

    var stats = [
      { icon: "⭐", label: lv.name, value: "Level " + lv.level, bg: "var(--secondary-soft)" },
      { icon: "📚", label: "Materi Selesai", value: s.materialsDone.length + " / " + MODULES.length, bg: "var(--primary-soft)" },
      { icon: "📝", label: "Catatan Jurnal", value: s.journal.length, bg: "var(--success-soft)" },
      { icon: "🎯", label: "Tujuan Selesai", value: goalsDone + " / " + goals.length, bg: "var(--warning-soft)" },
      { icon: "🔥", label: "Hari Beruntun", value: s.streak.count, bg: "var(--danger-soft)" },
      { icon: "🏅", label: "Badge", value: unlocked + " / " + ACHIEVEMENTS.length, bg: "var(--primary-soft)" },
    ];

    var avatarHtml = photo
      ? '<img class="avatar" src="' + App.Utils.escape(photo) + '" alt="Foto profil" referrerpolicy="no-referrer" style="object-fit:cover" />'
      : '<div class="avatar">' + App.Utils.escape(initial) + "</div>";

    var actions = user
      ? '<button type="button" class="btn btn-ghost btn-sm" id="editName">Ubah Nama</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="logoutBtn">Keluar</button>'
      : '<a class="btn btn-primary btn-sm" href="login.html">Masuk dengan Google</a>' +
        '<button type="button" class="btn btn-ghost btn-sm" id="editName">Ubah Nama</button>';

    var dataNote = user
      ? "Kamu masuk sebagai <strong>" + App.Utils.escape(email) + "</strong>. Progres disimpan di akun Firebase-mu dan disalin ke perangkat ini agar tetap cepat."
      : "Kamu memakai mode tamu. Semua progres dan catatan jurnal disimpan lokal di browser perangkat ini dan tidak dikirim ke server. Menghapus data browser dapat menghapus progresmu.";

    root.innerHTML =
      '<div class="profile-head" style="margin-bottom:24px">' +
      avatarHtml +
      "<div>" +
      "<h1>" + App.Utils.escape(name) + "</h1>" +
      '<div class="ph-sub">' + App.Utils.escape(email) + "</div>" +
      '<div class="ph-badges">' +
      '<span class="chip">⭐ Level ' + lv.level + "</span>" +
      '<span class="chip">📚 ' + s.materialsDone.length + "/" + MODULES.length + " materi</span>" +
      '<span class="chip done">🏅 ' + unlocked + " badge</span>" +
      '<span class="chip">🔥 ' + s.streak.count + " hari beruntun</span>" +
      "</div></div>" +
      '<div class="profile-actions">' + actions + "</div></div>" +

      '<div class="dashboard-grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:24px">' +
      stats
        .map(function (c) {
          return (
            '<div class="stat-card"><div class="si" style="background:' + c.bg + '">' + c.icon + "</div>" +
            '<div class="sv">' + c.value + "</div><div class=\"sl\">" + c.label + "</div></div>"
          );
        })
        .join("") +
      "</div>" +

      '<div id="profileLevel"></div>' +

      '<div class="card" style="margin-top:24px">' +
      '<h3 style="font-size:1.1rem;margin-bottom:10px">Tentang Data Kamu</h3>' +
      '<p class="muted" style="font-size:.9rem;line-height:1.65">' + dataNote + "</p>" +
      (user
        ? ""
        : '<div style="margin-top:14px"><a class="link-more" href="login.html">Masuk dengan Google untuk menyinkronkan progres &#8594;</a></div>') +
      "</div>";

    App.renderLevelCard(document.getElementById("profileLevel"), {
      sub: "Terus bertumbuh setiap hari",
    });

    document.getElementById("editName").addEventListener("click", editName);
    var logout = document.getElementById("logoutBtn");
    if (logout) logout.addEventListener("click", confirmLogout);
  }

  function editName() {
    var s = App.State.get();
    var user = window.Auth ? Auth.getUser() : null;
    var current = user && window.Auth ? Auth.displayName() : s.name || "";

    App.Modal.open({
      icon: "✏️",
      title: "Ubah Nama Tampilan",
      text:
        '<input id="nameInput" type="text" maxlength="30" value="' +
        App.Utils.escape(current) +
        '" placeholder="Nama panggilanmu" style="width:100%;padding:12px 14px;border:1.5px solid var(--border);border-radius:12px;background:var(--surface);color:var(--text);font-family:inherit;font-size:.95rem" />',
      actions: [
        { label: "Batal" },
        {
          label: "Simpan",
          primary: true,
          onClick: function () {
            var input = document.getElementById("nameInput");
            var v = input ? input.value.trim() : "";
            if (!v) return;
            if (user && window.Auth) {
              Auth.saveDisplayName(v);
            } else {
              var st = App.State.get();
              st.name = v.slice(0, 30);
              App.State.save(st);
            }
            App.Toast.show({ icon: "✅", title: "Nama diperbarui", type: "success" });
            render();
          },
        },
      ],
    });
  }

  function confirmLogout() {
    App.Modal.open({
      icon: "🚪",
      title: "Keluar dari akun?",
      text: "Progres tetap tersimpan di akunmu. Kamu bisa masuk kembali kapan saja.",
      actions: [
        { label: "Batal" },
        {
          label: "Keluar",
          primary: true,
          onClick: function () {
            if (window.Auth) Auth.signOut();
          },
        },
      ],
    });
  }
});
