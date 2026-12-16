// Inserts the famous stories in scripts/famous-stories.mjs as approved, using
// the secret key in .env.local. Safe to re-run: a story is skipped if a famous
// story for the same person already exists (any status).
//
//   node scripts/seed-famous.mjs            insert
//   node scripts/seed-famous.mjs --dry-run  print the rows it would send, without connecting
//
// This writes to whatever project .env.local points at, which is the live site.
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { FAMOUS_STORIES as STORIES } from "./famous-stories.mjs";

config({ path: ".env.local", quiet: true });

const dryRun = process.argv.includes("--dry-run");

for (const s of STORIES) {
  if (!s.person || !s.what_tried || !s.sources?.length) throw new Error(`Incomplete story: ${s.person}`);
  for (const u of s.sources) {
    if (new URL(u).protocol !== "https:") throw new Error(`Non-https source for ${s.person}: ${u}`);
  }
}

/**
 * The rows sent for these stories: approved now, a minute apart so the feed
 * order matches STORIES (i is the story's place in STORIES). The database
 * fills in the rest (id, created_at, tried_too_count 0, no catalog number,
 * since only community stories get one).
 */
function row(story, i, now) {
  return { type: "famous", status: "approved", approved_at: new Date(now - i * 60_000).toISOString(), ...story };
}

if (dryRun) {
  const now = Date.now();
  console.log(JSON.stringify(STORIES.map((s, i) => row(s, i, now)), null, 2));
  console.log(
    `\n${STORIES.length} rows (dry run, nothing sent). A real run skips any person who already has a famous story.`,
  );
  process.exit(0);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY must be set in .env.local.");
  process.exit(1);
}
const supabase = createClient(url, secret, { auth: { persistSession: false } });

const { data: existing, error: readError } = await supabase.from("stories").select("person").eq("type", "famous");
if (readError) {
  console.error(`Could not read existing famous stories: ${readError.message}`);
  process.exit(1);
}
const have = new Set(existing.map((r) => r.person));

const now = Date.now();
const rows = STORIES.map((s, i) => row(s, i, now)).filter((r) => !have.has(r.person));

const skipped = STORIES.length - rows.length;
if (rows.length === 0) {
  console.log(`Nothing to insert: all ${STORIES.length} famous stories already exist.`);
  process.exit(0);
}

const { error } = await supabase.from("stories").insert(rows);
if (error) {
  console.error(`Insert failed: ${error.message}`);
  process.exit(1);
}
console.log(`Inserted ${rows.length} famous stories${skipped ? `, skipped ${skipped} that already existed` : ""}.`);
