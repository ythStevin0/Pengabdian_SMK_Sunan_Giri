-- Row Level Security untuk data pribadi siswa.
-- Jalankan setelah migrasi Drizzle: npm run db:rls
-- Skrip ini idempoten sehingga aman dijalankan ulang.

ALTER TABLE journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS journals_owner ON journals;
CREATE POLICY journals_owner ON journals
  USING (user_id = current_setting('app.user_id', true))
  WITH CHECK (user_id = current_setting('app.user_id', true));

DROP POLICY IF EXISTS goals_owner ON goals;
CREATE POLICY goals_owner ON goals
  USING (user_id = current_setting('app.user_id', true))
  WITH CHECK (user_id = current_setting('app.user_id', true));

ALTER TABLE activity_attendance ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS activity_attendance_owner ON activity_attendance;
CREATE POLICY activity_attendance_owner ON activity_attendance
  USING (
    user_id = current_setting('app.user_id', true)
    OR current_setting('app.role', true) = 'admin'
  )
  WITH CHECK (user_id = current_setting('app.user_id', true));

ALTER TABLE exploration_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS exploration_entries_owner ON exploration_entries;
CREATE POLICY exploration_entries_owner ON exploration_entries
  USING (user_id = current_setting('app.user_id', true))
  WITH CHECK (user_id = current_setting('app.user_id', true));

ALTER TABLE material_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS material_progress_owner ON material_progress;
CREATE POLICY material_progress_owner ON material_progress
  USING (user_id = current_setting('app.user_id', true))
  WITH CHECK (user_id = current_setting('app.user_id', true));

-- Catatan: RLS tidak dipaksakan untuk pemilik tabel (peran migrasi postgres),
-- sehingga seed dan migrasi tetap berjalan. Peran aplikasi ruang_app bukan
-- pemilik tabel dan selalu tunduk pada kebijakan di atas.
