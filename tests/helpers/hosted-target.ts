// Where `npm run test:supabase` may run: a separate Supabase project, never the
// one the site uses. The hosted tests insert and delete rows and use up a
// catalog number, so pointing them at the live project changes live data.
//
// vitest.supabase.config.ts (the only config that includes the hosted tests)
// calls this before any test file loads, and tests/rls.supabase.test.ts calls
// it again before it connects, so neither the npm script nor running the file
// some other way can reach the live project.

type Env = Record<string, string | undefined>;

export type HostedTarget = { url: string; publishable: string; secret: string };

const HOW =
  "It writes test rows, so it only runs against a separate Supabase project: " +
  "set SUPABASE_TEST_URL, SUPABASE_TEST_PUBLISHABLE_KEY and SUPABASE_TEST_SECRET_KEY " +
  "to that project's values (README, Tests).";

/** Thrown when the hosted tests must not run. The message says why. */
export class HostedTargetRefused extends Error {
  constructor(reason: string) {
    super(`npm run test:supabase refused to run: ${reason} ${HOW}`);
    this.name = "HostedTargetRefused";
  }
}

const value = (v: string | undefined) => v?.trim() || undefined;

function origin(raw: string, name: string): string {
  try {
    return new URL(raw).origin.toLowerCase();
  } catch {
    throw new HostedTargetRefused(`${name} isn't a valid URL.`);
  }
}

/**
 * The test project's URL and keys, or a HostedTargetRefused error when
 * SUPABASE_TEST_URL is missing, names the same project as
 * NEXT_PUBLIC_SUPABASE_URL, or comes with missing or live keys.
 */
export function hostedTestTarget(env: Env): HostedTarget {
  const url = value(env.SUPABASE_TEST_URL);
  if (!url) throw new HostedTargetRefused("SUPABASE_TEST_URL is not set.");

  const live = value(env.NEXT_PUBLIC_SUPABASE_URL);
  if (live && origin(url, "SUPABASE_TEST_URL") === origin(live, "NEXT_PUBLIC_SUPABASE_URL")) {
    throw new HostedTargetRefused(
      "SUPABASE_TEST_URL is the same project as NEXT_PUBLIC_SUPABASE_URL, the one the site uses.",
    );
  }
  origin(url, "SUPABASE_TEST_URL");

  const publishable = value(env.SUPABASE_TEST_PUBLISHABLE_KEY);
  const secret = value(env.SUPABASE_TEST_SECRET_KEY);
  if (!publishable || !secret) {
    throw new HostedTargetRefused("SUPABASE_TEST_PUBLISHABLE_KEY and SUPABASE_TEST_SECRET_KEY must both be set.");
  }
  if (secret === value(env.SUPABASE_SECRET_KEY) || publishable === value(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)) {
    throw new HostedTargetRefused("the SUPABASE_TEST_ keys are the site's own keys.");
  }
  return { url, publishable, secret };
}
