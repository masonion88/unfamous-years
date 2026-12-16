// Drives the real POST /api/tried-too handler against the real migration.
// Only the edges are swapped: the request IP (next/headers) and the Supabase
// client, which runs the RPC in PGlite as service_role, exactly as the secret
// key would in production.
import { createHmac } from "node:crypto";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { asRole, createTestDb, seedStory } from "./helpers/db";

const state = vi.hoisted(() => ({
  db: null as PGlite | null,
  headers: {} as Record<string, string>,
}));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(state.headers),
}));
vi.mock("@/lib/supabase/service", () => ({
  createServiceClient: () => ({
    rpc: async (fn: string, args: { p_story_id: string; p_ip_hash: string }) => {
      if (fn !== "record_tried_too") throw new Error(`unexpected rpc ${fn}`);
      try {
        const { rows } = await asRole(state.db!, "service_role", (tx) =>
          tx.query<{ n: number }>(`select public.record_tried_too($1, $2) as n`, [
            args.p_story_id,
            args.p_ip_hash,
          ]),
        );
        return { data: rows[0].n, error: null };
      } catch (e) {
        const err = e as { code?: string; message: string };
        return { data: null, error: { code: err.code, message: err.message } };
      }
    },
  }),
}));

process.env.IP_HASH_SECRET = "test-secret";
const { POST } = await import("@/app/api/tried-too/route");

async function tap(
  storyId: unknown,
  ip = "203.0.113.7",
  extraHeaders: Record<string, string> = {},
) {
  // On Vercel, x-forwarded-for is set by the platform from the connection.
  state.headers = { "x-forwarded-for": ip, ...extraHeaders };
  const res = await POST(
    new Request("http://localhost/api/tried-too", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ storyId }),
    }),
  );
  return { status: res.status, body: (await res.json()) as { count?: number } };
}

async function storedCount(id: string) {
  const { rows } = await state.db!.query<{ tried_too_count: number; taps: number }>(
    `select tried_too_count, (select count(*)::int from public.tried_too where story_id = $1) as taps
     from public.stories where id = $1`,
    [id],
  );
  return rows[0];
}

let storyA: string;
let storyB: string;
let pending: string;

beforeAll(async () => {
  state.db = await createTestDb();
  storyA = await seedStory(state.db, "approved");
  storyB = await seedStory(state.db, "approved");
  pending = await seedStory(state.db, "pending");
});

afterAll(async () => {
  await state.db?.close();
});

describe("POST /api/tried-too", () => {
  it("counts the same IP only once per story, however many times it taps", async () => {
    const results = [];
    for (let i = 0; i < 5; i++) results.push(await tap(storyA));
    expect(results.map((r) => r.status)).toEqual([200, 200, 200, 200, 200]);
    expect(results.map((r) => r.body.count)).toEqual([1, 1, 1, 1, 1]);
    expect(await storedCount(storyA)).toEqual({ tried_too_count: 1, taps: 1 });
  });

  it("counts concurrent taps from the same IP only once", async () => {
    const results = await Promise.all(Array.from({ length: 10 }, () => tap(storyB, "198.51.100.9")));
    expect(results.every((r) => r.status === 200)).toBe(true);
    expect(await storedCount(storyB)).toEqual({ tried_too_count: 1, taps: 1 });
  });

  it("counts a different IP separately", async () => {
    expect((await tap(storyA, "192.0.2.44")).body.count).toBe(2);
    expect(await storedCount(storyA)).toEqual({ tried_too_count: 2, taps: 2 });
  });

  it("keeps the cap per story, not per visitor", async () => {
    const before = (await storedCount(storyB)).tried_too_count;
    expect((await tap(storyB)).body.count).toBe(before + 1);
  });

  it("ignores a spoofed x-real-ip header", async () => {
    const story = await seedStory(state.db!, "approved");
    for (let i = 0; i < 5; i++) {
      await tap(story, "203.0.113.50", { "x-real-ip": `10.0.0.${i}` });
    }
    expect(await storedCount(story)).toEqual({ tried_too_count: 1, taps: 1 });
  });

  it("refuses stories that aren't approved", async () => {
    expect((await tap(pending)).status).toBe(404);
    expect(await storedCount(pending)).toEqual({ tried_too_count: 0, taps: 0 });
  });

  it("rejects malformed story ids", async () => {
    for (const bad of ["not-a-uuid", 42, null, "'; drop table stories; --"]) {
      expect((await tap(bad)).status).toBe(400);
    }
  });

  it("stores a keyed hash, never the raw IP", async () => {
    const { rows } = await state.db!.query<{ ip_hash: string }>(`select ip_hash from public.tried_too`);
    expect(rows.length).toBeGreaterThan(0);
    for (const { ip_hash } of rows) {
      expect(ip_hash).toMatch(/^[0-9a-f]{64}$/);
      expect(ip_hash).not.toMatch(/203\.0\.113|198\.51\.100|192\.0\.2/);
    }
  });

  it("stores the stamp hash of the IP, which the submission limit never uses", async () => {
    const story = await seedStory(state.db!, "approved");
    await tap(story, "203.0.113.80");
    const { rows } = await state.db!.query<{ ip_hash: string }>(
      `select ip_hash from public.tried_too where story_id = $1`,
      [story],
    );
    expect(rows).toEqual([{ ip_hash: hmac("stamp:203.0.113.80") }]);
    expect(rows[0].ip_hash).not.toBe(hmac("submit:203.0.113.80"));
  });

  it("lets someone who stamped before the change stamp once more, then caps them again", async () => {
    // A stamp stored before this change: the hash of the bare IP.
    const story = await seedStory(state.db!, "approved");
    await state.db!.query(`insert into public.tried_too (story_id, ip_hash) values ($1, $2)`, [
      story,
      hmac("203.0.113.90"),
    ]);
    await state.db!.query(`update public.stories set tried_too_count = 1 where id = $1`, [story]);

    expect((await tap(story, "203.0.113.90")).body.count).toBe(2);
    expect((await tap(story, "203.0.113.90")).body.count).toBe(2);
    expect(await storedCount(story)).toEqual({ tried_too_count: 2, taps: 2 });
  });
});

function hmac(message: string): string {
  return createHmac("sha256", "test-secret").update(message).digest("hex");
}
