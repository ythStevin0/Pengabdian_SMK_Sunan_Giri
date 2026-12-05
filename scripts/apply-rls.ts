import "dotenv/config";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { sql } from "drizzle-orm";

const connectionString =
  process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("MIGRATION_DATABASE_URL atau DATABASE_URL belum diisi.");
}

const pool = new Pool({ connectionString, max: 1 });
const db = drizzle(pool);

const statements = readFileSync(resolve(process.cwd(), "drizzle/rls.sql"), "utf8");

async function main() {
  try {
    await db.execute(sql.raw(statements));
    console.log("RLS berhasil diterapkan.");
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
