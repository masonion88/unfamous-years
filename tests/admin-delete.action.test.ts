// Drives the real deleteStory server action, and the real requireAdmin()
// guard in front of it, against the real migrations in PGlite. Only the edges
// are swapped: the Supabase server client (its queries run in PGlite as the
// signed-in user, so RLS applies) and Next's redirect and revalidatePath.
// Nothing here touches a hosted database.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { asRole, createTestDb, seedStory } from "./helpers/db";
import { storyName } from "@/lib/stories";

const ADMIN_ID = "00000000-0000-0000-0000-00000000a0a0";
const OTHER_USER_ID = "00000000-0000-0000-0000-00000000b0b0";

const state = vi.hoisted(() => ({
  db: null as PGlite | null,
  /** The signed-in user, or null when signed out. */
  userId: null as string | null,
  /** How many delete queries reached the database. */
  deletes: 0,
}));

const revalidatePath = vi.hoisted(() => vi.fn());

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`NEXT_REDIRECT ${url}`);
  },
}));

// Just enough of the Supabase client for requireAdmin() and deleteStory().
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => {
    const userId = state.userId;
    const run = <T,>(sql: string, params: unknown[]) =>
      asRole(state.db!, userId ? "authenticated" : "anon", (tx) => tx.query<T>(sql, params), userId ?? undefined);

    return {
      auth: {
        getClaims: async () => ({ data: userId ? { claims: { sub: userId } } : null, error: null }),
      },
      rpc: async (fn: string) => {
        if (fn !== "is_admin") throw new Error(`unexpected rpc ${fn}`);
        const { rows } = await run<{ ok: boolean }>(`select public.is_admin() as ok`, []);
        return { data: rows[0].ok, error: null };
      },
      from: (table: string) => {
        if (table !== "stories") throw new Error(`unexpected table ${table}`);
        const where: string[] = [];
        const params: unknown[] = [];
        const query = {
          delete: () => query,
          eq: (column: string, value: unknown) => {
            params.push(value);
            where.push(`${column} = $${params.length}`);
            return query;
          },
          in: (column: string, values: unknown[]) => {
            params.push(values);
            where.push(`${column} = any($${params.length})`);
            return query;
          },
          select: async (columns: string) => {
            state.deletes++;
            try {
              const { rows } = await run(
                `delete from public.stories where ${where.join(" and ")} returning ${columns}`,
                params,
              );
              return { data: rows, error: null };
            } catch (e) {
              return { data: null, error: { message: (e as Error).message } };
            }
          },
        };
        return query;
      },
    };
  },
}));

const { deleteStory } = await import("@/app/admin/actions");

function form(id: string): FormData {
  const fd = new FormData();
  fd.set("id", id);
  return fd;
}

async function exists(id: string): Promise<boolean> {
  const { rows } = await state.db!.query(`select 1 from public.stories where id = $1`, [id]);
  return rows.length === 1;
}

async function stamp(storyId: string, ipHash: string) {
  await asRole(state.db!, "service_role", (tx) =>
    tx.query(`select public.record_tried_too($1, $2)`, [storyId, ipHash]),
  );
}

async function stampCount(storyId: string): Promise<number> {
  const { rows } = await state.db!.query<{ n: number }>(
    `select count(*)::int as n from public.tried_too where story_id = $1`,
    [storyId],
  );
  return rows[0].n;
}

async function seedLongView(status: string): Promise<string> {
  const { rows } = await state.db!.query<{ id: string }>(
    `insert into public.stories (type, status, what_tried, age_range)
     values ('long_view', $1, 'seeded long view', '60+') returning id`,
    [status],
  );
  return rows[0].id;
}

async function catalogNo(id: string): Promise<number | null> {
  const { rows } = await state.db!.query<{ catalog_no: number | null }>(
    `select catalog_no from public.stories where id = $1`,
    [id],
  );
  return rows[0].catalog_no;
}

beforeAll(async () => {
  state.db = await createTestDb();
  await state.db.query(`insert into private.admins (user_id) values ($1)`, [ADMIN_ID]);
});

afterAll(async () => {
  await state.db!.close();
});

beforeEach(() => {
  state.userId = null;
  state.deletes = 0;
  revalidatePath.mockClear();
});

describe("only a signed-in admin can delete", () => {
  it("signed out: sent to the login page, and no delete runs", async () => {
    const id = await seedStory(state.db!, "pending");
    await expect(deleteStory({}, form(id))).rejects.toThrow("NEXT_REDIRECT /admin/login");
    expect(state.deletes).toBe(0);
    expect(await exists(id)).toBe(true);
  });

  it("signed in but not the admin: refused, and no delete runs", async () => {
    state.userId = OTHER_USER_ID;
    const id = await seedStory(state.db!, "rejected");
    await expect(deleteStory({}, form(id))).rejects.toThrow("NEXT_REDIRECT /admin/login?denied=1");
    expect(state.deletes).toBe(0);
    expect(await exists(id)).toBe(true);
  });

  it("a malformed id is refused before any query", async () => {
    state.userId = ADMIN_ID;
    expect(await deleteStory({}, form("not-a-uuid"))).toEqual({ error: "That story wasn't found." });
    expect(state.deletes).toBe(0);
  });
});

describe("the admin deletes", () => {
  it("community and long view stories in any status", async () => {
    state.userId = ADMIN_ID;
    const ids = [
      await seedStory(state.db!, "pending"),
      await seedStory(state.db!, "approved"),
      await seedStory(state.db!, "rejected"),
      await seedLongView("pending"),
      await seedLongView("approved"),
      await seedLongView("rejected"),
    ];
    for (const id of ids) {
      expect(await deleteStory({}, form(id))).toEqual({ ok: "Deleted." });
      expect(await exists(id)).toBe(false);
    }
    expect(revalidatePath).toHaveBeenCalledWith("/admin");
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("the story's stamps along with it", async () => {
    state.userId = ADMIN_ID;
    const id = await seedStory(state.db!, "approved");
    await stamp(id, "hash-1");
    await stamp(id, "hash-2");
    expect(await stampCount(id)).toBe(2);

    expect(await deleteStory({}, form(id))).toEqual({ ok: "Deleted." });
    expect(await stampCount(id)).toBe(0);
  });

  it("but never a famous clipping, which can only be unpublished", async () => {
    state.userId = ADMIN_ID;
    for (const status of ["approved", "rejected"]) {
      const id = await seedStory(state.db!, status, "famous");
      if (status === "approved") await stamp(id, "hash-famous");
      const result = await deleteStory({}, form(id));
      expect(result.error).toMatch(/famous clipping, which can only be unpublished/);
      expect(await exists(id)).toBe(true);
    }
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("a story that's already gone: nothing to delete", async () => {
    state.userId = ADMIN_ID;
    const id = await seedStory(state.db!, "rejected");
    expect(await deleteStory({}, form(id))).toEqual({ ok: "Deleted." });
    expect((await deleteStory({}, form(id))).error).toMatch(/Nothing was deleted/);
  });
});

describe("catalog numbers stay permanent", () => {
  it("deleting No. 0012 leaves a gap, and 0012 is never handed out again", async () => {
    state.userId = ADMIN_ID;
    const db = state.db!;
    await db.query(`select setval('private.catalog_no_seq', 12, false)`);
    const approve = (id: string) =>
      db.query(`update public.stories set status = 'approved', approved_at = now() where id = $1`, [id]);

    const twelve = await seedStory(db, "pending");
    await approve(twelve);
    expect(await catalogNo(twelve)).toBe(12);
    expect(storyName({ catalog_no: 12, what_tried: "x" })).toBe("No. 0012");

    const thirteen = await seedStory(db, "pending");
    await approve(thirteen);
    expect(await catalogNo(thirteen)).toBe(13);

    expect(await deleteStory({}, form(twelve))).toEqual({ ok: "Deleted." });

    const next = await seedStory(db, "pending");
    await approve(next);
    expect(await catalogNo(next)).toBe(14);

    // Not even the admin can put 12 back.
    await asRole(
      db,
      "authenticated",
      (tx) => tx.query(`update public.stories set catalog_no = 12 where id = $1`, [next]),
      ADMIN_ID,
    );
    expect(await catalogNo(next)).toBe(14);

    const { rows } = await db.query<{ catalog_no: number }>(
      `select catalog_no from public.stories where catalog_no between 12 and 14 order by catalog_no`,
    );
    expect(rows.map((r) => r.catalog_no)).toEqual([13, 14]);
  });
});

describe("the delete question's name for a story", () => {
  it("is the catalog number when there is one", () => {
    expect(storyName({ catalog_no: 7, what_tried: "Anything at all" })).toBe("No. 0007");
  });

  it("is otherwise the first few words, in quotes", () => {
    expect(storyName({ catalog_no: null, what_tried: "Took a pottery class." })).toBe(
      "“Took a pottery class.”",
    );
    expect(
      storyName({ catalog_no: null, what_tried: "Signed up for a pottery, class and went twice." }),
    ).toBe("“Signed up for a pottery…”");
    expect(storyName({ catalog_no: null, what_tried: "I tried, failed, cried, tried, again" })).toBe(
      "“I tried, failed, cried, tried…”",
    );
    expect(storyName({ catalog_no: null, what_tried: "  Spaces\n everywhere  " })).toBe(
      "“Spaces everywhere”",
    );
  });
});
