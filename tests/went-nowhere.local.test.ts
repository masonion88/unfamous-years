// Migration 0003: went_nowhere on famous stories. Runs the real migrations in
// an in-process Postgres (see helpers/db.ts) and checks the rules as each role.
import type { PGlite, Transaction } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration, asRole, createTestDb, MIGRATIONS, seedStory, type Role } from "./helpers/db";

const ADMIN_ID = "00000000-0000-0000-0000-00000000a0a0";

let db: PGlite;

const as = <T,>(role: Role, fn: (tx: Transaction) => Promise<T>, userId?: string) =>
  asRole(db, role, fn, userId);

const asAdmin = <T,>(fn: (tx: Transaction) => Promise<T>) => as("authenticated", fn, ADMIN_ID);

const wentNowhere = async (id: string) =>
  (await db.query<{ went_nowhere: boolean | null }>(`select went_nowhere from public.stories where id = $1`, [id]))
    .rows[0].went_nowhere;

const setWentNowhere = (id: string, value: boolean | null) =>
  asAdmin((tx) => tx.query(`update public.stories set went_nowhere = $2 where id = $1`, [id, value]));

beforeAll(async () => {
  db = await createTestDb();
  await db.query(`insert into private.admins (user_id) values ($1)`, [ADMIN_ID]);
});

afterAll(async () => {
  await db.close();
});

describe("went_nowhere: anonymous visitors", () => {
  it("still submit the live form's insert, which doesn't mention it", async () => {
    await expect(
      as("anon", (tx) =>
        tx.query(`insert into public.stories (type, what_tried) values ('community', 'Tried a thing')`),
      ),
    ).resolves.toBeTruthy();
  });

  it("can't set it, to any value", async () => {
    for (const value of [true, false, null]) {
      await expect(
        as("anon", (tx) =>
          tx.query(
            `insert into public.stories (type, what_tried, went_nowhere) values ('community', 'Sneaky', $1)`,
            [value],
          ),
        ),
      ).rejects.toThrow(/permission denied/);
    }
  });

  it("can read it on approved famous stories", async () => {
    const id = await seedStory(db, "approved", "famous");
    await db.query(`update public.stories set went_nowhere = true where id = $1`, [id]);
    const { rows } = await as("anon", (tx) =>
      tx.query<{ went_nowhere: boolean | null }>(`select went_nowhere from public.stories where id = $1`, [id]),
    );
    expect(rows).toEqual([{ went_nowhere: true }]);
  });
});

describe("went_nowhere: the admin", () => {
  it("can mark a famous story, and clear it", async () => {
    const id = await seedStory(db, "approved", "famous");
    await setWentNowhere(id, true);
    expect(await wentNowhere(id)).toBe(true);
    await setWentNowhere(id, null);
    expect(await wentNowhere(id)).toBeNull();
  });

  it("can't mark a community or long-view story", async () => {
    for (const type of ["community", "long_view"]) {
      const id = await seedStory(db, "approved", type);
      await expect(setWentNowhere(id, true)).rejects.toThrow(/stories_went_nowhere_only_famous/);
      await expect(setWentNowhere(id, false)).rejects.toThrow(/stories_went_nowhere_only_famous/);
    }
  });
});

describe("went_nowhere: the migration on an existing database", () => {
  it("marks Van Gogh, Dickinson and Twain, and nothing else", async () => {
    const before = await createTestDb(MIGRATIONS.filter((f) => f < "0003"));
    const seed = async (type: string, person: string | null) =>
      (
        await before.query<{ id: string }>(
          `insert into public.stories (type, status, what_tried, approved_at, person, sources)
           values ($1, 'approved', 'old', now(), $2, $3) returning id`,
          [type, person, person ? ["https://example.com"] : null],
        )
      ).rows[0].id;
    const marked = [
      await seed("famous", "Vincent van Gogh"),
      await seed("famous", "Emily Dickinson"),
      await seed("famous", "Mark Twain"),
    ];
    const unmarked = [await seed("famous", "Stephen King"), await seed("famous", "Katalin Karikó"), await seed("community", null)];

    await applyMigration(before, "0003_went_nowhere.sql");
    const value = async (id: string) =>
      (await before.query<{ went_nowhere: boolean | null }>(`select went_nowhere from public.stories where id = $1`, [id]))
        .rows[0].went_nowhere;
    for (const id of marked) expect(await value(id)).toBe(true);
    for (const id of unmarked) expect(await value(id)).toBeNull();
    await before.close();
  });
});
