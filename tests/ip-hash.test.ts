// The submission limit and stamps hash the same IP differently
// ("submit:" + ip vs "stamp:" + ip, same secret), so a stamp can't be matched
// to a submission. The stamp side is also checked end to end in
// tried-too.route.test.ts.
import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ rpc: [] as { fn: string; args: Record<string, unknown> }[] }));

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }),
}));
vi.mock("@/lib/turnstile", () => ({ verifyTurnstile: async () => true }));
vi.mock("@/lib/supabase/public", () => ({
  createPublicClient: () => {
    throw new Error("not reached: the slot is refused first");
  },
}));
vi.mock("@/lib/supabase/service", () => ({
  createServiceClient: () => ({
    rpc: async (fn: string, args: Record<string, unknown>) => {
      calls.rpc.push({ fn, args });
      return { data: false, error: null }; // no slot, so nothing is inserted
    },
  }),
}));

process.env.IP_HASH_SECRET = "test-secret";
const { hashIp } = await import("@/lib/ip");
const { submitStory } = await import("@/app/submit/actions");

const hmac = (message: string) => createHmac("sha256", "test-secret").update(message).digest("hex");
const IP = "203.0.113.7";

describe("hashIp", () => {
  it("is HMAC-SHA256 of purpose:ip with IP_HASH_SECRET", () => {
    expect(hashIp("submit", IP)).toBe(hmac(`submit:${IP}`));
    expect(hashIp("stamp", IP)).toBe(hmac(`stamp:${IP}`));
  });

  it("gives the same IP different hashes for submissions and stamps", () => {
    expect(hashIp("submit", IP)).not.toBe(hashIp("stamp", IP));
  });

  it("matches neither the old bare-IP hash nor the raw IP", () => {
    for (const purpose of ["submit", "stamp"] as const) {
      expect(hashIp(purpose, IP)).not.toBe(hmac(IP));
      expect(hashIp(purpose, IP)).not.toContain(IP);
    }
  });

  it("refuses to hash without the secret", () => {
    const secret = process.env.IP_HASH_SECRET;
    delete process.env.IP_HASH_SECRET;
    try {
      expect(() => hashIp("stamp", IP)).toThrow("IP_HASH_SECRET is not set");
    } finally {
      process.env.IP_HASH_SECRET = secret;
    }
  });
});

describe("the submission limit", () => {
  beforeEach(() => {
    calls.rpc = [];
  });

  it("counts submissions by the submit hash, never the stamp hash", async () => {
    const form = new FormData();
    form.set("consent", "on");
    form.set("what_tried", "Tried juggling three oranges.");
    form.set("cf-turnstile-response", "token");

    const result = await submitStory({ status: "idle" }, form);
    expect(result).toMatchObject({ status: "error", message: expect.stringMatching(/daily limit/) });
    expect(calls.rpc).toEqual([{ fn: "take_submission_slot", args: { p_ip_hash: hmac(`submit:${IP}`) } }]);
  });
});
