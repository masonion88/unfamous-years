// Just enough of the Supabase server client (lib/supabase/server) for the
// admin actions and requireAdmin(), backed by PGlite. Every query runs as the
// signed-in user (or anon), so the real RLS policies decide what happens.
// Nothing here touches a hosted database.
import type { PGlite } from "@electric-sql/pglite";
import { asRole } from "./db";

export type FakeState = {
  db: PGlite | null;
  /** The signed-in user, or null when signed out. */
  userId: string | null;
  /** Writes (insert, update, delete) that reached the database. */
  writes: number;
};

type Result<T> = { data: T | null; error: { code?: string; message: string } | null };

export function fakeServerClient(state: FakeState) {
  const userId = state.userId;
  const run = <T,>(sql: string, params: unknown[]) =>
    asRole(state.db!, userId ? "authenticated" : "anon", (tx) => tx.query<T>(sql, params), userId ?? undefined);

  async function attempt<T>(fn: () => Promise<T>): Promise<Result<T>> {
    try {
      return { data: await fn(), error: null };
    } catch (e) {
      const err = e as { code?: string; message: string };
      return { data: null, error: { code: err.code, message: err.message } };
    }
  }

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
      let write = "delete from public.stories";
      const query = {
        insert: (row: Record<string, unknown>) => {
          state.writes++;
          const columns = Object.keys(row);
          return attempt(() =>
            run(
              `insert into public.stories (${columns.join(", ")})
               values (${columns.map((_, i) => `$${i + 1}`).join(", ")})`,
              columns.map((c) => row[c]),
            ),
          ).then(({ error }) => ({ data: null, error }));
        },
        delete: () => query,
        update: (patch: Record<string, unknown>) => {
          const set = Object.entries(patch).map(([column, value]) => {
            params.push(value);
            return `${column} = $${params.length}`;
          });
          write = `update public.stories set ${set.join(", ")}`;
          return query;
        },
        eq: (column: string, value: unknown) => {
          params.push(value);
          where.push(`${column} = $${params.length}`);
          return query;
        },
        neq: (column: string, value: unknown) => {
          params.push(value);
          where.push(`${column} <> $${params.length}`);
          return query;
        },
        in: (column: string, values: unknown[]) => {
          params.push(values);
          where.push(`${column} = any($${params.length})`);
          return query;
        },
        select: (columns: string) => {
          state.writes++;
          return attempt(async () =>
            (await run(`${write} where ${where.join(" and ")} returning ${columns}`, params)).rows,
          );
        },
      };
      return query;
    },
  };
}
