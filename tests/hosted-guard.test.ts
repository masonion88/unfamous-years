// `npm run test:supabase` writes rows, so it must refuse to run unless
// SUPABASE_TEST_URL names a separate project (tests/helpers/hosted-target.ts).
// Every URL and key here is fake, so nothing real is ever reachable.
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { HostedTargetRefused, hostedTestTarget } from "./helpers/hosted-target";

const LIVE = {
  NEXT_PUBLIC_SUPABASE_URL: "https://liveproject.supabase.invalid",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "fake-live-publishable",
  SUPABASE_SECRET_KEY: "fake-live-secret",
};
const TEST_KEYS = {
  SUPABASE_TEST_PUBLISHABLE_KEY: "fake-test-publishable",
  SUPABASE_TEST_SECRET_KEY: "fake-test-secret",
};
const TEST_URL = "https://testproject.supabase.invalid";

const refusal = (env: Record<string, string | undefined>) => {
  try {
    hostedTestTarget(env);
  } catch (e) {
    expect(e).toBeInstanceOf(HostedTargetRefused);
    return (e as Error).message;
  }
  throw new Error("expected the guard to refuse");
};

describe("hostedTestTarget", () => {
  it("refuses when SUPABASE_TEST_URL is missing or blank", () => {
    for (const SUPABASE_TEST_URL of [undefined, "", "   "]) {
      expect(refusal({ ...LIVE, ...TEST_KEYS, SUPABASE_TEST_URL })).toMatch(/SUPABASE_TEST_URL is not set/);
    }
  });

  it("refuses when SUPABASE_TEST_URL is the site's project, however it's written", () => {
    for (const SUPABASE_TEST_URL of [
      LIVE.NEXT_PUBLIC_SUPABASE_URL,
      `${LIVE.NEXT_PUBLIC_SUPABASE_URL}/`,
      "https://LIVEPROJECT.supabase.invalid",
      `${LIVE.NEXT_PUBLIC_SUPABASE_URL}/rest/v1`,
      ` ${LIVE.NEXT_PUBLIC_SUPABASE_URL} `,
    ]) {
      expect(refusal({ ...LIVE, ...TEST_KEYS, SUPABASE_TEST_URL })).toMatch(/same project as NEXT_PUBLIC_SUPABASE_URL/);
    }
  });

  it("refuses a test URL that isn't a URL", () => {
    expect(refusal({ ...LIVE, ...TEST_KEYS, SUPABASE_TEST_URL: "testproject" })).toMatch(/isn't a valid URL/);
  });

  it("refuses without both test keys, or with the site's own keys", () => {
    const base = { ...LIVE, SUPABASE_TEST_URL: TEST_URL };
    expect(refusal({ ...base, SUPABASE_TEST_PUBLISHABLE_KEY: "x" })).toMatch(/must both be set/);
    expect(refusal({ ...base, ...TEST_KEYS, SUPABASE_TEST_SECRET_KEY: LIVE.SUPABASE_SECRET_KEY })).toMatch(
      /site's own keys/,
    );
    expect(
      refusal({ ...base, ...TEST_KEYS, SUPABASE_TEST_PUBLISHABLE_KEY: LIVE.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY }),
    ).toMatch(/site's own keys/);
  });

  it("says what to do", () => {
    expect(refusal({ ...LIVE })).toMatch(/separate Supabase project.*README/);
  });

  it("allows a different project, and hands back only the test project's values", () => {
    expect(hostedTestTarget({ ...LIVE, ...TEST_KEYS, SUPABASE_TEST_URL: TEST_URL })).toEqual({
      url: TEST_URL,
      publishable: TEST_KEYS.SUPABASE_TEST_PUBLISHABLE_KEY,
      secret: TEST_KEYS.SUPABASE_TEST_SECRET_KEY,
    });
  });
});

describe("npm run test:supabase", () => {
  // The real script, in a child process. Every Supabase variable is set here
  // (blank counts as set), so nothing from .env.local is used.
  const run = (SUPABASE_TEST_URL: string) =>
    spawnSync("npm run test:supabase", {
      env: { ...process.env, ...LIVE, ...TEST_KEYS, SUPABASE_TEST_URL, VITE_CONFIG_NATIVE_IGNORE_WARNING: "true" },
      encoding: "utf8",
      shell: true,
      timeout: 90_000,
    });

  it("fails loudly, before any test runs, without SUPABASE_TEST_URL", () => {
    const result = run("");
    expect(result.status).not.toBe(0);
    expect(result.stdout + result.stderr).toMatch(/refused to run: SUPABASE_TEST_URL is not set/);
    expect(result.stdout + result.stderr).not.toMatch(/Test Files/);
  }, 120_000);

  it("fails loudly when SUPABASE_TEST_URL is the site's project", () => {
    const result = run(`${LIVE.NEXT_PUBLIC_SUPABASE_URL}/`);
    expect(result.status).not.toBe(0);
    expect(result.stdout + result.stderr).toMatch(/refused to run: SUPABASE_TEST_URL is the same project/);
    expect(result.stdout + result.stderr).not.toMatch(/Test Files/);
  }, 120_000);
});
