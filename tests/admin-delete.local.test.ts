// Deleting stories, checked in the database itself (PGlite running the real
// migrations): who can delete, and what goes with a deleted story.
import type { PGlite, Transaction } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { asRole, createTestDb, seedStory, type Role } from "./helpers/db";

const ADMIN_ID = "00000000-0000-0000-0000-00000000a0a0";
const OTHER_USER_ID = "00000000-0000-0000-0000-00000000b0b0";

let db: PGlite;

const as = <T,>(role: Role, fn: (tx: Transaction) => Promise<T>, userId?: string) =>
  asRole(db, role, fn, userId);

async function stamp(storyId: string, ipHash: string) {
  await as("service_role", (tx) => tx.query(`select public.record_tried_too($1, $2)`, [storyId, ipHash]));
}

async function stampCount(storyId: string): Promise<number> {
  const { rows } = await db.query<{ n: number }>(
    `select count(*)::int as n from public.tried_too where story_id = $1`,
    [storyId],
  );
  return rows[0].n;
}

async function storyCount(): Promise<number> {
  const { rows } = await db.query<{ n: number }>(`select count(*)::int as n from public.stories`);
  return rows[0].n;
}

beforeAll(async () => {
  db = await createTestDb();
  await db.query(`insert into private.admins (user_id) values ($1)`, [ADMIN_ID]);
});

afterAll(async () => {
  await db.close();
});

describe("who can delete", () => {
  it("an anonymous client cannot delete any row, in any status or type", async () => {
    const ids = [
      await seedStory(db, "pending"),
      await seedStory(db, "rejected"),
      await seedStory(db, "approved"),
      await seedStory(db, "approved", "famous"),
    ];
    await stamp(ids[2], "anon-delete-test");
    const before = await storyCount();

    for (const id of ids) {
      await expect(
        as("anon", (tx) => tx.query(`delete from public.stories where id = $1`, [id])),
      ).rejects.toThrow(/permission denied/);
    }
    await expect(as("anon", (tx) => tx.query(`delete from public.stories`))).rejects.toThrow(
      /permission denied/,
    );
    await expect(as("anon", (tx) => tx.query(`delete from public.tried_too`))).rejects.toThrow(
      /permission denied/,
    );

    expect(await storyCount()).toBe(before);
    expect(await stampCount(ids[2])).toBe(1);
  });

  it("a signed-in user who isn't the admin deletes nothing", async () => {
    const id = await seedStory(db, "rejected");
    const before = await storyCount();

    const { rows } = await as(
      "authenticated",
      (tx) => tx.query(`delete from public.stories returning id`),
      OTHER_USER_ID,
    );
    expect(rows).toEqual([]);
    expect(await storyCount()).toBe(before);
    await expect(
      as("authenticated", (tx) => tx.query(`delete from public.tried_too`), OTHER_USER_ID),
    ).rejects.toThrow(/permission denied/);

    const { rows: still } = await db.query(`select id from public.stories where id = $1`, [id]);
    expect(still).toHaveLength(1);
  });
});

describe("what goes with a deleted story", () => {
  it("its stamps (tried_too rows) go too, and no one else's", async () => {
    const doomed = await seedStory(db, "approved");
    const kept = await seedStory(db, "approved");
    await stamp(doomed, "hash-a");
    await stamp(doomed, "hash-b");
    await stamp(kept, "hash-a");

    const { rows } = await as(
      "authenticated",
      (tx) => tx.query(`delete from public.stories where id = $1 returning id`, [doomed]),
      ADMIN_ID,
    );
    expect(rows).toHaveLength(1);
    expect(await stampCount(doomed)).toBe(0);
    expect(await stampCount(kept)).toBe(1);
  });
});
