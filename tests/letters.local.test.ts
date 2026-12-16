// Migration 0005: letters. Runs the real migrations in an in-process Postgres
// (see helpers/db.ts) and checks the rules as each role. Nothing here touches
// a hosted database.
import type { PGlite, Transaction } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration, asRole, createTestDb, MIGRATIONS, seedStory, type Role } from "./helpers/db";

const ADMIN_ID = "00000000-0000-0000-0000-00000000a0a0";

let db: PGlite;

const as = <T,>(role: Role, fn: (tx: Transaction) => Promise<T>, userId?: string) =>
  asRole(db, role, fn, userId);

const asAdmin = <T,>(fn: (tx: Transaction) => Promise<T>) => as("authenticated", fn, ADMIN_ID);

/** A complete letter's columns, to leave one out or override. */
const LETTER = {
  type: "letter",
  status: "approved",
  person: "Ryan North",
  description: "Cartoonist, Dinosaur Comics",
  what_tried: "When you posted that first strip, did any part of you think it would still be going?",
  what_happened: "Haha, no, this was not expected.",
  sources: ["https://www.qwantz.com/"],
  permission_date: "2026-12-01",
};

function insert(tx: Pick<Transaction, "query">, row: Record<string, unknown>) {
  const columns = Object.keys(row);
  return tx.query<{ id: string; catalog_no: number | null }>(
    `insert into public.stories (${columns.join(", ")})
     values (${columns.map((_, i) => `$${i + 1}`).join(", ")}) returning id, catalog_no`,
    columns.map((c) => row[c]),
  );
}

beforeAll(async () => {
  db = await createTestDb();
  await db.query(`insert into private.admins (user_id) values ($1)`, [ADMIN_ID]);
});

afterAll(async () => {
  await db.close();
});

describe("letters: anonymous visitors", () => {
  it("still submit the live form's insert, which doesn't mention the new columns", async () => {
    await expect(
      as("anon", (tx) => tx.query(`insert into public.stories (type, what_tried) values ('community', 'Tried a thing')`)),
    ).resolves.toBeTruthy();
    await expect(
      as("anon", (tx) =>
        tx.query(`insert into public.stories (type, what_tried, age_range) values ('long_view', 'Tried', '60+')`),
      ),
    ).resolves.toBeTruthy();
  });

  it("can't add a letter, even a pending one with only the columns they're allowed", async () => {
    await expect(
      as("anon", (tx) => tx.query(`insert into public.stories (type, what_tried) values ('letter', 'Sneaky')`)),
    ).rejects.toThrow(/row-level security/);
  });

  it("can't set a description or permission date on anything", async () => {
    for (const [column, value] of [
      ["description", "Sneaky"],
      ["permission_date", "2026-12-01"],
    ]) {
      await expect(
        as("anon", (tx) =>
          tx.query(`insert into public.stories (type, what_tried, ${column}) values ('community', 'x', $1)`, [value]),
        ),
      ).rejects.toThrow(/permission denied/);
    }
  });

  it("can read approved letters, with every field the strip shows, and nothing else", async () => {
    const approved = await seedStory(db, "approved", "letter");
    const pending = await seedStory(db, "pending", "letter");
    const rejected = await seedStory(db, "rejected", "letter");
    const { rows } = await as("anon", (tx) =>
      tx.query<{ id: string; person: string; description: string; permission_date: string }>(
        `select id, person, description, to_char(permission_date, 'YYYY-MM-DD') as permission_date
         from public.stories where type = 'letter'`,
      ),
    );
    expect(rows.map((r) => r.id)).toContain(approved);
    expect(rows.map((r) => r.id)).not.toContain(pending);
    expect(rows.map((r) => r.id)).not.toContain(rejected);
    expect(rows.find((r) => r.id === approved)).toMatchObject({
      person: "A Writer",
      description: "Writes things",
      permission_date: "2026-12-01",
    });
  });
});

describe("letters: the admin", () => {
  it("can add one, approved straight away, and it gets no catalog number", async () => {
    const { rows } = await asAdmin((tx) => insert(tx, LETTER));
    expect(rows).toHaveLength(1);
    expect(rows[0].catalog_no).toBeNull();
  });

  it("keeps the answer exactly as given, line breaks and all", async () => {
    const answer = "To answer your question, no.\n\nI suspect people ask themselves \"What would have happened if…\"";
    const { rows } = await asAdmin((tx) => insert(tx, { ...LETTER, what_happened: answer }));
    const saved = await db.query<{ what_happened: string }>(`select what_happened from public.stories where id = $1`, [
      rows[0].id,
    ]);
    expect(saved.rows[0].what_happened).toBe(answer);
  });

  it("can leave out the link", async () => {
    await expect(asAdmin((tx) => insert(tx, { ...LETTER, sources: null }))).resolves.toBeTruthy();
  });

  it("can't save a letter without its writer, description, answer or permission date", async () => {
    for (const missing of ["person", "description", "what_happened", "permission_date"]) {
      await expect(asAdmin((tx) => insert(tx, { ...LETTER, [missing]: null })), missing).rejects.toThrow(
        /letter_needs_writer_answer_and_permission/,
      );
    }
    for (const empty of ["description", "what_happened"]) {
      await expect(asAdmin((tx) => insert(tx, { ...LETTER, [empty]: "" })), empty).rejects.toThrow(
        /letter_needs_writer_answer_and_permission/,
      );
    }
  });

  it("can't put a description or permission date on another kind of story", async () => {
    for (const type of ["community", "long_view", "famous"]) {
      const id = await seedStory(db, "approved", type);
      await expect(
        asAdmin((tx) => tx.query(`update public.stories set description = 'x' where id = $1`, [id])),
      ).rejects.toThrow(/stories_letter_fields_only_letters/);
      await expect(
        asAdmin((tx) => tx.query(`update public.stories set permission_date = '2026-12-01' where id = $1`, [id])),
      ).rejects.toThrow(/stories_letter_fields_only_letters/);
    }
  });

  it("can't give a letter a paper or mark it went nowhere", async () => {
    await expect(asAdmin((tx) => insert(tx, { ...LETTER, paper: "receipt" }))).rejects.toThrow(
      /stories_paper_only_community/,
    );
    await expect(asAdmin((tx) => insert(tx, { ...LETTER, went_nowhere: true }))).rejects.toThrow(
      /stories_went_nowhere_only_famous/,
    );
  });

  it("still can't use a type nobody uses", async () => {
    await expect(asAdmin((tx) => insert(tx, { type: "memo", what_tried: "x" }))).rejects.toThrow(/stories_type_check/);
  });
});

describe("letters: the same here stamp", () => {
  it("works on an approved letter, as on any approved story", async () => {
    const id = await seedStory(db, "approved", "letter");
    const { rows } = await as("service_role", (tx) =>
      tx.query<{ count: number }>(`select public.record_tried_too($1, 'hash-1') as count`, [id]),
    );
    expect(rows[0].count).toBe(1);
  });
});

describe("letters: the migration on an existing database", () => {
  it("leaves every existing story as it was, and the live form's insert working", async () => {
    const before = await createTestDb(MIGRATIONS.filter((f) => f < "0005"));
    const seeded = [
      await seedStory(before, "approved", "community"),
      await seedStory(before, "pending", "long_view"),
      await seedStory(before, "approved", "famous"),
    ];
    const snapshot = async () =>
      (await before.query(`select * from public.stories order by id`)).rows.map((row) => JSON.stringify(row));
    const old = await snapshot();

    await applyMigration(before, "0005_letters.sql");

    const after = (await before.query<Record<string, unknown>>(`select * from public.stories order by id`)).rows;
    expect(after.map((r) => r.id)).toEqual([...seeded].sort());
    for (const row of after) {
      expect(row.description).toBeNull();
      expect(row.permission_date).toBeNull();
    }
    // Every old column still holds what it held.
    const withoutNew = after.map(({ description, permission_date, ...rest }) => {
      void description;
      void permission_date;
      return JSON.stringify(rest);
    });
    expect(withoutNew).toEqual(old);

    await expect(
      asRole(before, "anon", (tx) =>
        tx.query(`insert into public.stories (type, what_tried) values ('community', 'After 0005')`),
      ),
    ).resolves.toBeTruthy();
    await before.close();
  });
});
