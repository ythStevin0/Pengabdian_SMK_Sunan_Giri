/* =========================================================
   KONFIGURASI FIREBASE — RuangTumbuh
   ---------------------------------------------------------
   Isi nilai di bawah ini dengan konfigurasi proyek Firebase
   milik Anda sendiri (Firebase Console → Project settings →
   Your apps → Web app → SDK setup and configuration).

   Selama nilai masih kosong, tombol "Lanjutkan dengan Google"
   TIDAK akan melakukan login. Website akan menampilkan
   penjelasan konfigurasi, bukan login palsu.

   Langkah singkat:
   1. Buat proyek di https://console.firebase.google.com
   2. Authentication → Sign-in method → aktifkan Google.
   3. Authentication → Settings → Authorized domains →
      tambahkan domain tempat situs dijalankan
      (mis. localhost dan domain hosting Anda).
   4. Buat Cloud Firestore (mode production) dan atur rules
      agar pengguna hanya bisa membaca/menulis dokumennya sendiri.
   5. Salin konfigurasi web app ke objek di bawah ini.

   Contoh aturan Firestore (agar pengguna hanya mengakses
   dokumennya sendiri):
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         match /users/{uid} {
           allow read, write: if request.auth != null
                              && request.auth.uid == uid;
         }
       }
     }
   ========================================================= */

window.FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};
