// Inserts the letters in scripts/letters.mjs as approved, using the secret key
// in .env.local. Needs supabase/migrations/0005_letters.sql first. Safe to
// re-run: a letter is skipped if a letter from the same writer already exists
// (any status).
//
//   node scripts/seed-letters.mjs            insert
//   node scripts/seed-letters.mjs --dry-run  print the rows it would send, without connecting
//
// This writes to whatever project .env.local points at, which is the live site.
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { LETTERS, letterRow } from "./letters.mjs";

config({ path: ".env.local", quiet: true });

const dryRun = process.argv.includes("--dry-run");

for (const l of LETTERS) {
  if (!l.person || !l.description || !l.what_tried || !l.what_happened || !l.permission_date) {
    throw new Error(`Incomplete letter: ${l.person}`);
  }
  for (const u of l.sources ?? []) {
    if (new URL(u).protocol !== "https:") throw new Error(`Non-https link for ${l.person}: ${u}`);
  }
}

if (dryRun) {
  const now = Date.now();
  console.log(JSON.stringify(LETTERS.map((l, i) => letterRow(l, i, now)), null, 2));
  console.log(
    `\n${LETTERS.length} rows (dry run, nothing sent). approved_at is the time of the real run. ` +
      "A real run skips any writer who already has a letter.",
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

const { data: existing, error: readError } = await supabase
  .from("stories")
  .select("person, permission_date")
  .eq("type", "letter");
if (readError) {
  console.error(
    `Could not read existing letters: ${readError.message}` +
      (readError.message.includes("permission_date") ? " (has 0005_letters.sql run?)" : ""),
  );
  process.exit(1);
}
const have = new Set(existing.map((r) => r.person));

const now = Date.now();
const rows = LETTERS.map((l, i) => letterRow(l, i, now)).filter((r) => !have.has(r.person));

const skipped = LETTERS.length - rows.length;
if (rows.length === 0) {
  console.log(`Nothing to insert: all ${LETTERS.length} letters already exist.`);
  process.exit(0);
}

const { error } = await supabase.from("stories").insert(rows);
if (error) {
  console.error(`Insert failed: ${error.message}`);
  process.exit(1);
}
console.log(`Inserted ${rows.length} letters${skipped ? `, skipped ${skipped} that already existed` : ""}.`);
