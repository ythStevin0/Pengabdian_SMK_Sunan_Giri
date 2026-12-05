#!/bin/bash
set -euo pipefail

psql -v ON_ERROR_STOP=1 \
  -v app_pw="$APP_DB_PASSWORD" \
  -v db_name="$POSTGRES_DB" \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" <<'SQL'
CREATE ROLE ruang_app LOGIN PASSWORD :'app_pw' NOSUPERUSER NOCREATEDB NOCREATEROLE;
GRANT CONNECT ON DATABASE :"db_name" TO ruang_app;
GRANT USAGE ON SCHEMA public TO ruang_app;

-- Tabel dan sequence yang dibuat setelah skrip ini berjalan otomatis
-- mendapat hak akses yang diperlukan oleh aplikasi.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ruang_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO ruang_app;
SQL
