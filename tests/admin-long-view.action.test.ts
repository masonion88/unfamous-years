// The admin's long view interview form (createLongViewStory), and migration
// 0004's finer age bands. Like admin-delete.action.test.ts: the real server
// action and requireAdmin() against the real migrations in PGlite, with only
// the Supabase client and Next's redirect and revalidatePath swapped.
// Nothing here touches a hosted database.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { asRole, createTestDb, MIGRATIONS } from "./helpers/db";
import { LONG_VIEW_BANDS } from "@/lib/stories";

const ADMIN_ID = "00000000-0000-0000-0000-00000000a0a0";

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

const { createLongViewStory } = await import("@/app/admin/actions");

/** The interview form as the admin fills it in. */
function interview(fields: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}

const FULL = {
  what_tried: "Learned to swim at 71, in the deep end because nobody told me otherwise.",
  what_happened: "Still can't dive. Swim twice a week.",
  person: "Ruth",
  period: "2010s",
  age_range: "60+",
  consent: "on",
};

type Row = {
  type: string;
  status: string;
  age_range: string;
  person: string | null;
  period: string | null;
  approved_at: string | null;
  catalog_no: number | null;
};

async function rows(db: PGlite): Promise<Row[]> {
  return (
    await db.query<Row>(
      `select type, status, age_range, person, period, approved_at, catalog_no from public.stories`,
    )
  ).rows;
}

async function withDb(migrations: string[]) {
  state.db = await createTestDb(migrations);
  await state.db.query(`insert into private.admins (user_id) values ($1)`, [ADMIN_ID]);
}

describe("createLongViewStory, on the live schema (0001 to 0003)", () => {
  beforeAll(() => withDb(MIGRATIONS.filter((f) => f < "0004")));
  afterAll(() => state.db?.close());
  beforeEach(async () => {
    await state.db!.query(`delete from public.stories`);
    state.userId = ADMIN_ID;
    state.writes = 0;
  });

  it("sends a signed-out visitor to the sign-in page and writes nothing", async () => {
    state.userId = null;
    await expect(createLongViewStory({}, interview(FULL))).rejects.toThrow("NEXT_REDIRECT /admin/login");
    expect(state.writes).toBe(0);
    expect(await rows(state.db!)).toEqual([]);
  });

  it("needs the consent box", async () => {
    const noConsent = interview(FULL);
    noConsent.delete("consent");
    const result = await createLongViewStory({}, noConsent);
    expect(result.error).toMatch(/agreed to publish/);
    expect(state.writes).toBe(0);
  });

  it("saves to the pending queue, never straight to the pile", async () => {
    // Even if an old form still sends "publish".
    const result = await createLongViewStory({}, interview({ ...FULL, publish: "on" }));
    expect(result).toEqual({ ok: "Saved to the pending queue. Approve it there to publish it." });
    expect(await rows(state.db!)).toEqual([
      {
        type: "long_view",
        status: "pending",
        age_range: "60+",
        person: "Ruth",
        period: "2010s",
        approved_at: null,
        catalog_no: null,
      },
    ]);
  });

  it("keeps the first name and decade optional", async () => {
    const bare = interview(FULL);
    bare.delete("person");
    bare.delete("period");
    expect((await createLongViewStory({}, bare)).ok).toBeTruthy();
    const [row] = await rows(state.db!);
    expect(row.person).toBeNull();
    expect(row.period).toBeNull();
  });

  it("needs a known age band", async () => {
    for (const age_range of ["", "50+", "40–59"]) {
      const result = await createLongViewStory({}, interview({ ...FULL, age_range }));
      expect(result.error).toBe("Pick their age band.");
    }
    expect(state.writes).toBe(0);
  });

  it("explains a band above 60+ until migration 0004 runs", async () => {
    const result = await createLongViewStory({}, interview({ ...FULL, age_range: "80+" }));
    expect(result.error).toMatch(/migration 0004 hasn't run/);
    expect(await rows(state.db!)).toEqual([]);
  });
});

describe("createLongViewStory, after 0004_long_view_age_bands.sql", () => {
  beforeAll(() => withDb(MIGRATIONS));
  afterAll(() => state.db?.close());
  beforeEach(async () => {
    await state.db!.query(`delete from public.stories`);
    state.userId = ADMIN_ID;
  });

  it("saves every long view band", async () => {
    for (const age_range of LONG_VIEW_BANDS) {
      expect((await createLongViewStory({}, interview({ ...FULL, age_range }))).ok).toBeTruthy();
    }
    expect((await rows(state.db!)).map((r) => r.age_range).sort()).toEqual([...LONG_VIEW_BANDS].sort());
  });

  it("still keeps the public form to its own four bands", async () => {
    const submit = (type: string, ageRange: string) =>
      asRole(state.db!, "anon", (tx) =>
        tx.query(
          `insert into public.stories (type, what_tried, age_range) values ($1, 'anon try', $2)`,
          [type, ageRange],
        ),
      );
    await expect(submit("long_view", "60+")).resolves.toBeTruthy();
    await expect(submit("community", "25–39")).resolves.toBeTruthy();
    for (const band of ["70+", "80+", "90+"]) {
      await expect(submit("long_view", band)).rejects.toThrow(/row-level security/);
      await expect(submit("community", band)).rejects.toThrow(/row-level security/);
    }
  });

  it("still rejects a band nobody uses", async () => {
    await expect(
      state.db!.query(
        `insert into public.stories (type, status, what_tried, age_range) values ('long_view', 'pending', 'x', '100+')`,
      ),
    ).rejects.toThrow(/stories_age_range_check/);
  });
});
