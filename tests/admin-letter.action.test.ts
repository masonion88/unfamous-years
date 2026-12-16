// The admin's letter form (createLetter), and updateStory on letters, which
// are never edited. Like admin-long-view.action.test.ts: the real server
// actions and requireAdmin() against the real migrations in PGlite, with only
// the Supabase client and Next's redirect and revalidatePath swapped.
// Nothing here touches a hosted database.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb, MIGRATIONS, seedStory } from "./helpers/db";

const ADMIN_ID = "00000000-0000-0000-0000-00000000a0a0";
const OTHER_USER_ID = "00000000-0000-0000-0000-00000000b0b0";

const state = vi.hoisted(() => ({
  db: null as PGlite | null,
  userId: null as string | null,
  writes: 0,
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`);
  },
}));
vi.mock("@/lib/supabase/server", async () => {
  const { fakeServerClient } = await import("./helpers/fake-supabase");
  return { createClient: async () => fakeServerClient(state) };
});

const { createLetter, deleteStory, updateStory } = await import("@/app/admin/actions");

function form(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

/** The letter form as the admin fills it in, both boxes ticked. */
const FULL = {
  person: "Daniel Gilbert",
  description: "Psychologist at Harvard.",
  what_tried: "Do you ever wonder?",
  what_happened: 'No - I have never wondered.\r\n\r\nPeople ask "What would have happened if…"',
  link: "https://www.danielgilbert.com/",
  permission_month: "2026-12",
  permission: "on",
  publish: "on",
};

const without = (key: keyof typeof FULL) => {
  const fd = form(FULL);
  fd.delete(key);
  return fd;
};

async function rows(): Promise<Record<string, unknown>[]> {
  return (
    await state.db!.query<Record<string, unknown>>(
      `select type, status, person, description, what_tried, what_happened, sources, catalog_no,
              to_char(permission_date, 'YYYY-MM-DD') as permission_date, approved_at is not null as dated
       from public.stories order by created_at`,
    )
  ).rows;
}

async function story(id: string): Promise<Record<string, unknown>> {
  return (await state.db!.query<Record<string, unknown>>(`select * from public.stories where id = $1`, [id])).rows[0];
}

async function withDb(migrations: string[]) {
  state.db = await createTestDb(migrations);
  await state.db.query(`insert into private.admins (user_id) values ($1)`, [ADMIN_ID]);
}

async function reset() {
  await state.db!.query(`delete from public.stories`);
  state.userId = ADMIN_ID;
  state.writes = 0;
}

describe("createLetter", () => {
  beforeAll(() => withDb(MIGRATIONS));
  afterAll(() => state.db?.close());
  beforeEach(reset);

  it("writes nothing for anyone but the admin", async () => {
    for (const userId of [null, OTHER_USER_ID]) {
      state.userId = userId;
      await expect(createLetter({}, form(FULL))).rejects.toThrow("NEXT_REDIRECT /admin/login");
    }
    expect(state.writes).toBe(0);
    expect(await rows()).toEqual([]);
  });

  it("can't save without the written-permission box, even with everything else filled in", async () => {
    expect(await createLetter({}, without("permission"))).toEqual({
      error: "Only add letters you have written permission to publish.",
    });
    expect(state.writes).toBe(0);
  });

  it("publishes a letter, the answer exactly as pasted, with no catalog number", async () => {
    expect(await createLetter({}, form(FULL))).toEqual({ ok: "Published." });
    expect(await rows()).toEqual([
      {
        type: "letter",
        status: "approved",
        person: "Daniel Gilbert",
        description: "Psychologist at Harvard.",
        what_tried: "Do you ever wonder?",
        what_happened: 'No - I have never wondered.\n\nPeople ask "What would have happened if…"',
        sources: ["https://www.danielgilbert.com/"],
        catalog_no: null,
        permission_date: "2026-12-01",
        dated: true,
      },
    ]);
  });

  it("waits in the pending queue when Publish now isn't ticked", async () => {
    expect((await createLetter({}, without("publish"))).ok).toBe("Saved to the pending queue.");
    expect(await rows()).toMatchObject([{ status: "pending", dated: false }]);
  });

  it("needs every field but the link", async () => {
    for (const key of ["person", "description", "what_tried", "what_happened"] as const) {
      expect((await createLetter({}, without(key))).error, key).toMatch(/are required/);
      expect((await createLetter({}, form({ ...FULL, [key]: "  \n " }))).error, key).toMatch(/are required/);
    }
    expect(state.writes).toBe(0);
    expect((await createLetter({}, without("link"))).ok).toBeTruthy();
    expect((await rows())[0].sources).toBeNull();
  });

  it("takes one http(s) link and a real month", async () => {
    for (const link of ["qwantz.com", "javascript:alert(1)", "https://a.example\nhttps://b.example"]) {
      expect((await createLetter({}, form({ ...FULL, link }))).error, link).toMatch(/one http\(s\) address/);
    }
    for (const permission_month of ["", "2026-13", "2026-12-01", "December 2026"]) {
      expect((await createLetter({}, form({ ...FULL, permission_month }))).error, permission_month).toMatch(/month/);
    }
    expect(state.writes).toBe(0);
  });
});

describe("updateStory on a letter", () => {
  beforeAll(() => withDb(MIGRATIONS));
  afterAll(() => state.db?.close());
  beforeEach(reset);

  const REWRITE = { what_tried: "Another question", what_happened: "Words they never wrote", person: "Someone else" };

  it("approves, rejects and unpublishes it, and changes nothing else, whatever the form sends", async () => {
    const id = await seedStory(state.db!, "pending", "letter");
    const before = await story(id);
    expect(await updateStory({}, form({ id, type: "letter", intent: "approve", ...REWRITE }))).toEqual({ ok: "Approved." });
    const approved = await story(id);
    expect(approved).toEqual({ ...before, status: "approved", approved_at: approved.approved_at });
    expect(approved.approved_at).not.toBeNull();

    expect(await updateStory({}, form({ id, type: "letter", intent: "reject", ...REWRITE }))).toEqual({ ok: "Rejected." });
    expect(await story(id)).toEqual({ ...approved, status: "rejected" });
  });

  it("never edits it, even through another type's form", async () => {
    const id = await seedStory(state.db!, "approved", "letter");
    const before = await story(id);
    expect((await updateStory({}, form({ id, type: "letter", intent: "save", ...REWRITE }))).error).toMatch(/can't be edited/);
    for (const type of ["community", "long_view", ""]) {
      for (const intent of ["save", "approve", "reject"]) {
        expect((await updateStory({}, form({ id, type, intent, ...REWRITE }))).error).toMatch(/Nothing was saved/);
      }
    }
    expect(await story(id)).toEqual(before);
  });

  it("still edits, approves and rejects the other kinds", async () => {
    const id = await seedStory(state.db!, "pending", "community");
    const edit = { id, type: "community", what_tried: "Edited", paper: "receipt" };
    expect(await updateStory({}, form({ ...edit, intent: "save" }))).toEqual({ ok: "Saved." });
    expect(await story(id)).toMatchObject({ what_tried: "Edited", paper: "receipt", status: "pending" });
    expect(await updateStory({}, form({ ...edit, intent: "approve" }))).toEqual({ ok: "Approved." });
    expect((await story(id)).catalog_no).not.toBeNull();
    expect(await updateStory({}, form({ ...edit, intent: "reject" }))).toEqual({ ok: "Rejected." });
    expect((await story(id)).status).toBe("rejected");
  });

  it("is the only kind the letter's form touches: a community story stays put", async () => {
    const id = await seedStory(state.db!, "pending", "community");
    expect((await updateStory({}, form({ id, type: "letter", intent: "approve" }))).error).toMatch(/Nothing was saved/);
    expect((await story(id)).status).toBe("pending");
  });

  it("can be deleted for good, in any status, with its stamps", async () => {
    for (const status of ["pending", "approved", "rejected"]) {
      const id = await seedStory(state.db!, status, "letter");
      if (status === "approved") await state.db!.query(`select public.record_tried_too($1, 'hash')`, [id]);
      expect(await deleteStory({}, form({ id }))).toEqual({ ok: "Deleted." });
      expect(await story(id)).toBeUndefined();
      const stamps = await state.db!.query(`select 1 from public.tried_too where story_id = $1`, [id]);
      expect(stamps.rows).toEqual([]);
    }
  });
});

describe("before 0005_letters.sql runs (the live schema)", () => {
  beforeAll(() => withDb(MIGRATIONS.filter((f) => f < "0005")));
  afterAll(() => state.db?.close());
  beforeEach(reset);

  it("the letter form says so and saves nothing", async () => {
    expect((await createLetter({}, form(FULL))).error).toMatch(/migration 0005 hasn't run/);
    expect(await rowCount()).toBe(0);
  });

  it("approving and editing the other kinds still works", async () => {
    const id = await seedStory(state.db!, "pending", "community");
    expect(await updateStory({}, form({ id, type: "community", intent: "approve", what_tried: "Kept" }))).toEqual({
      ok: "Approved.",
    });
  });

  const rowCount = async () =>
    (await state.db!.query<{ n: number }>(`select count(*)::int as n from public.stories`)).rows[0].n;
});
