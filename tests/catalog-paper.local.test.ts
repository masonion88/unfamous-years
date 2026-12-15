// Migration 0002: permanent catalog numbers and paper. Runs the real
// migrations in an in-process Postgres (see helpers/db.ts) and checks the new
// rules as each role.
import type { PGlite, Transaction } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigration, asRole, createTestDb, MIGRATIONS, seedStory, type Role } from "./helpers/db";

const ADMIN_ID = "00000000-0000-0000-0000-00000000a0a0";

let db: PGlite;

const as = <T,>(role: Role, fn: (tx: Transaction) => Promise<T>, userId?: string) =>
  asRole(db, role, fn, userId);

const asAdmin = <T,>(fn: (tx: Transaction) => Promise<T>) => as("authenticated", fn, ADMIN_ID);

/** Inserts as anon, like the submit form, with any extra columns given. */
const submit = (extra: Record<string, unknown> = {}) => {
  const row = { type: "community", what_tried: "Tried a thing", ...extra };
  const cols = Object.keys(row);
  return as("anon", (tx) =>
    tx.query(
      `insert into public.stories (${cols.join(", ")}) values (${cols.map((_, i) => `$${i + 1}`).join(", ")})`,
      Object.values(row),
    ),
  );
};

const story = async (id: string) =>
  (
    await db.query<{ catalog_no: number | null; paper: string | null; status: string }>(
      `select catalog_no, paper, status from public.stories where id = $1`,
      [id],
    )
  ).rows[0];

const setStatus = (id: string, status: string) =>
  asAdmin((tx) => tx.query(`update public.stories set status = $2 where id = $1`, [id, status]));

beforeAll(async () => {
  db = await createTestDb();
  await db.query(`insert into private.admins (user_id) values ($1)`, [ADMIN_ID]);
});

afterAll(async () => {
  await db.close();
});

describe("paper: anonymous inserts", () => {
  it("can submit on each paper, or on none (plain)", async () => {
    for (const paper of ["receipt", "notebook", "index", "sticky", null]) {
      await expect(submit({ what_tried: `On ${paper}`, paper })).resolves.toBeTruthy();
    }
    const { rows } = await db.query<{ paper: string | null }>(
      `select paper from public.stories where what_tried like 'On %' order by what_tried`,
    );
    expect(rows.map((r) => r.paper).sort()).toEqual(["index", "notebook", "receipt", "sticky", null].sort());
  });

  it("still accepts the live form's insert, which has no paper column", async () => {
    await expect(
      as("anon", (tx) =>
        tx.query(
          `insert into public.stories (type, what_tried, what_happened, tag, age_range, prompt_id)
           values ('community', 'Old form', null, 'creative', '25–39', null)`,
        ),
      ),
    ).resolves.toBeTruthy();
  });

  it.each(["plain", "Receipt", "napkin", "index card", "", "sticky "])(
    "cannot use any other paper value: %j",
    async (paper) => {
      await expect(submit({ paper })).rejects.toThrow(/stories_paper_check/);
    },
  );

  it("cannot put paper on a long view story", async () => {
    await expect(submit({ type: "long_view", age_range: "60+", paper: "receipt" })).rejects.toThrow();
  });

  it("still cannot set status, catalog_no or the count", async () => {
    await expect(submit({ status: "approved" })).rejects.toThrow(/permission denied/);
    await expect(submit({ catalog_no: 1 })).rejects.toThrow(/permission denied/);
    await expect(submit({ tried_too_count: 99 })).rejects.toThrow(/permission denied/);
  });

  it("still cannot submit a famous story", async () => {
    await expect(submit({ type: "famous" })).rejects.toThrow(/row-level security/);
    await expect(submit({ type: "famous", paper: "receipt" })).rejects.toThrow();
  });

  it("cannot change paper (or anything) after submitting", async () => {
    const { rows } = await db.query<{ id: string }>(`select id from public.stories limit 1`);
    const { affectedRows } = await as("anon", (tx) =>
      tx.query(`update public.stories set paper = 'sticky' where id = $1`, [rows[0].id]),
    ).catch((e: Error) => ({ affectedRows: e.message.includes("permission denied") ? 0 : -1 }));
    expect(affectedRows).toBe(0);
  });
});

describe("paper: admin", () => {
  it("can change a community story's paper, but only to an allowed one", async () => {
    const id = await seedStory(db, "pending");
    await asAdmin((tx) => tx.query(`update public.stories set paper = 'notebook' where id = $1`, [id]));
    expect((await story(id)).paper).toBe("notebook");
    await asAdmin((tx) => tx.query(`update public.stories set paper = null where id = $1`, [id]));
    expect((await story(id)).paper).toBeNull();
    await expect(
      asAdmin((tx) => tx.query(`update public.stories set paper = 'napkin' where id = $1`, [id])),
    ).rejects.toThrow(/stories_paper_check/);
  });

  it("cannot put paper on a famous or long view story", async () => {
    const famous = await seedStory(db, "approved", "famous");
    await expect(
      asAdmin((tx) => tx.query(`update public.stories set paper = 'sticky' where id = $1`, [famous])),
    ).rejects.toThrow(/stories_paper_only_community/);
  });
});

describe("catalog numbers", () => {
  it("a pending story has none, and approving gives the next one", async () => {
    const a = await seedStory(db, "pending");
    const b = await seedStory(db, "pending");
    expect((await story(a)).catalog_no).toBeNull();

    await setStatus(a, "approved");
    await setStatus(b, "approved");
    const first = (await story(a)).catalog_no!;
    expect(first).toBeGreaterThan(0);
    expect((await story(b)).catalog_no).toBe(first + 1);
  });

  it("unpublishing leaves a gap, and re-approving keeps the same number", async () => {
    const a = await seedStory(db, "pending");
    await setStatus(a, "approved");
    const n = (await story(a)).catalog_no!;

    await setStatus(a, "rejected");
    expect((await story(a)).catalog_no).toBe(n);

    const b = await seedStory(db, "pending");
    await setStatus(b, "approved");
    expect((await story(b)).catalog_no).toBe(n + 1);

    await setStatus(a, "approved");
    expect((await story(a)).catalog_no).toBe(n);
  });

  it("nobody can change or clear a number, the admin included", async () => {
    const a = await seedStory(db, "pending");
    await setStatus(a, "approved");
    const n = (await story(a)).catalog_no!;
    await asAdmin((tx) => tx.query(`update public.stories set catalog_no = 1 where id = $1`, [a]));
    await asAdmin((tx) => tx.query(`update public.stories set catalog_no = null where id = $1`, [a]));
    await db.query(`update public.stories set catalog_no = 12345 where id = $1`, [a]);
    expect((await story(a)).catalog_no).toBe(n);
  });

  it("a number is never handed out twice, even after a delete", async () => {
    const a = await seedStory(db, "pending");
    await setStatus(a, "approved");
    const n = (await story(a)).catalog_no!;
    await asAdmin((tx) => tx.query(`delete from public.stories where id = $1`, [a]));
    const b = await seedStory(db, "pending");
    await setStatus(b, "approved");
    expect((await story(b)).catalog_no).toBe(n + 1);
  });

  it("famous and long view stories don't get one", async () => {
    const famous = await seedStory(db, "approved", "famous");
    const longView = await seedStory(db, "pending", "long_view");
    await setStatus(longView, "approved");
    expect((await story(famous)).catalog_no).toBeNull();
    expect((await story(longView)).catalog_no).toBeNull();
  });

  it("no API role can draw from the sequence", async () => {
    for (const role of ["anon", "authenticated"] as const) {
      await expect(
        as(role, (tx) => tx.query(`select nextval('private.catalog_no_seq')`)),
      ).rejects.toThrow(/permission denied/);
    }
  });
});

describe("catalog numbers: the migration on an existing database", () => {
  it("numbers the approved community stories already there, oldest approval first", async () => {
    const before = await createTestDb(MIGRATIONS.filter((f) => f < "0002"));
    const seed = (approvedAt: string | null, status: string, type = "community") =>
      before.query<{ id: string }>(
        `insert into public.stories (type, status, what_tried, approved_at, person, sources)
         values ($1, $2, 'old', $3, $4, $5) returning id`,
        [type, status, approvedAt, type === "famous" ? "Someone" : null, type === "famous" ? ["https://example.com"] : null],
      );
    const second = (await seed("2026-11-02T00:00:00Z", "approved")).rows[0].id;
    const first = (await seed("2026-11-01T00:00:00Z", "approved")).rows[0].id;
    const pending = (await seed(null, "pending")).rows[0].id;
    const famous = (await seed("2026-10-01T00:00:00Z", "approved", "famous")).rows[0].id;

    await applyMigration(before, "0002_catalog_no_and_paper.sql");
    const no = async (id: string) =>
      (await before.query<{ catalog_no: number | null }>(`select catalog_no from public.stories where id = $1`, [id]))
        .rows[0].catalog_no;
    expect(await no(first)).toBe(1);
    expect(await no(second)).toBe(2);
    expect(await no(pending)).toBeNull();
    expect(await no(famous)).toBeNull();

    // The next approval carries on from the last number.
    await before.query(`update public.stories set status = 'approved' where id = $1`, [pending]);
    expect(await no(pending)).toBe(3);
    await before.close();
  });
});
