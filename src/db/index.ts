import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const connectionString =
  process.env.DATABASE_URL ??
  "postgresql://ruang_app:ruang_app@localhost:5432/ruangtumbuh";

const globalForDb = globalThis as unknown as { ruangPool?: Pool };

export const pool =
  globalForDb.ruangPool ??
  new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.ruangPool = pool;
}

export const db = drizzle(pool, { schema });

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Menjalankan kueri di dalam transaksi dengan identitas pengguna yang
 * diverifikasi server. Dipakai tabel yang dilindungi Row Level Security.
 *
 * `set_config(..., true)` bersifat lokal transaksi sehingga identitas tidak
 * terbawa ke permintaan lain pada connection pool.
 */
export async function withRlsContext<T>(
  context: { userId: string; role?: string },
  run: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.user_id', ${context.userId}, true)`);
    await tx.execute(sql`select set_config('app.role', ${context.role ?? "siswa"}, true)`);
    return run(tx);
  });
}
