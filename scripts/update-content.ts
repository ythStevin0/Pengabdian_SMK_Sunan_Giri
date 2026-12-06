import "dotenv/config";
import { notInArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { materials } from "../src/db/schema";
import { LEARNING_THEMES } from "../src/lib/learning-content";

const connectionString =
  process.env.MIGRATION_DATABASE_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Isi MIGRATION_DATABASE_URL di .env sebelum menjalankan skrip.");
}

const pool = new Pool({ connectionString, max: 1 });
const db = drizzle(pool);

async function main() {
  const slugs = LEARNING_THEMES.map((theme) => theme.slug);

  await db
    .update(materials)
    .set({ published: false })
    .where(notInArray(materials.slug, slugs));

  for (const theme of LEARNING_THEMES) {
    await db
      .insert(materials)
      .values({
        slug: theme.slug,
        title: theme.title,
        meetingNumber: theme.order,
        excerpt: theme.excerpt,
        content: theme.content,
        published: true,
      })
      .onConflictDoUpdate({
        target: materials.slug,
        set: {
          title: theme.title,
          meetingNumber: theme.order,
          excerpt: theme.excerpt,
          content: theme.content,
          published: true,
          updatedAt: new Date(),
        },
      });
  }

  console.log(
    `Konten Ruang Belajar diperbarui: ${LEARNING_THEMES.length} tema aktif, materi lama disembunyikan.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
