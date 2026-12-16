// An in-process Postgres (PGlite) running the real migration, with the parts
// of a Supabase database it relies on stubbed in: the anon / authenticated /
// service_role roles, auth.uid(), and Supabase's permissive default grants
// (so the migration's revokes are actually tested).
import { PGlite, type Transaction } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export type Role = "anon" | "authenticated" | "service_role";

const SUPABASE_STUB = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  grant usage on schema auth, public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;

const MIGRATIONS_DIR = join(__dirname, "..", "..", "supabase", "migrations");

/** Every migration file, in the order they run. */
export const MIGRATIONS = readdirSync(MIGRATIONS_DIR)
  .filter((f) => f.endsWith(".sql"))
  .sort();

export async function applyMigration(db: PGlite, file: string): Promise<void> {
  await db.exec(readFileSync(join(MIGRATIONS_DIR, file), "utf8"));
}

/** A fresh database with the migrations applied, all of them by default. */
export async function createTestDb(migrations: string[] = MIGRATIONS): Promise<PGlite> {
  const db = new PGlite();
  await db.exec(SUPABASE_STUB);
  for (const file of migrations) await applyMigration(db, file);
  return db;
}

/** Runs `fn` in a transaction as `role` (and as `userId`, for authenticated). */
export async function asRole<T>(
  db: PGlite,
  role: Role,
  fn: (tx: Transaction) => Promise<T>,
  userId?: string,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.exec(`set local role ${role}`);
    if (userId) {
      await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId]);
    }
    return fn(tx);
  });
}

/**
 * Inserts a story as the superuser (bypassing RLS) and returns its id. A
 * famous story gets a person and a source; a letter (migration 0005) a
 * writer, description, answer and permission date as well.
 */
export async function seedStory(db: PGlite, status: string, type = "community"): Promise<string> {
  const letter = type === "letter";
  const { rows } = await db.query<{ id: string }>(
    letter
      ? `insert into public.stories (type, status, what_tried, what_happened, person, description, sources, permission_date)
         values ($1, $2, 'seeded ' || $2, 'An answer.', 'A Writer', 'Writes things', array['https://example.com'], '2026-12-01')
         returning id`
      : `insert into public.stories (type, status, what_tried, person, sources)
         values ($1, $2, 'seeded ' || $2, $3, $4) returning id`,
    letter
      ? [type, status]
      : [type, status, type === "famous" ? "Someone" : null, type === "famous" ? ["https://example.com"] : null],
  );
  return rows[0].id;
}
