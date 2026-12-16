// Brings the live famous stories' sources and what_tried in line with
// scripts/famous-stories.mjs, matching approved famous rows by person. Nothing
// else changes: other differences are listed, not touched, and people missing
// from either side are left alone.
//
//   node scripts/update-famous.mjs               dry run: reads the rows with the publishable key
//                                                and prints every change, old → new, and a plan
//                                                code. Writes nothing.
//   node scripts/update-famous.mjs --apply=CODE  makes exactly those changes, with the secret key.
//                                                Writes nothing if the plan is no longer CODE (the
//                                                live rows or the seed changed since the dry run).
//
// This reads, and with --apply writes, whatever project .env.local points at,
// which is the live site.
import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { FAMOUS_STORIES as STORIES } from "./famous-stories.mjs";
import { planUpdate } from "./famous-update-plan.mjs";

config({ path: ".env.local", quiet: true });

const applyArg = process.argv.find((a) => a.startsWith("--apply"));
const approvedCode = applyArg?.split("=")[1];
if (applyArg && !approvedCode) {
  console.error("--apply needs the plan code a dry run printed: --apply=CODE");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const keyName = applyArg ? "SUPABASE_SECRET_KEY" : "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY";
const key = process.env[keyName];
if (!url || !key) {
  console.error(`NEXT_PUBLIC_SUPABASE_URL and ${keyName} must be set in .env.local.`);
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

/** The approved famous rows, read the same way in both modes so the plans compare. */
async function readRows() {
  const { data, error } = await supabase
    .from("stories")
    .select("id, person, sources, what_tried, period, went_nowhere, tag, what_happened")
    .eq("type", "famous")
    .eq("status", "approved");
  if (error) {
    console.error(`Could not read the famous stories: ${error.message}`);
    process.exit(1);
  }
  return data;
}

const plan = planUpdate(STORIES, await readRows());

if (!applyArg) {
  printPlan(plan);
  process.exit(0);
}

if (plan.code !== approvedCode) {
  console.error(
    `The plan is now ${plan.code}, not ${approvedCode}: the live rows or the seed changed since the dry run. ` +
      "Nothing written. Run the dry run again and check its changes.",
  );
  process.exit(1);
}

let written = 0;
for (const change of plan.changes) {
  const { data, error } = await supabase
    .from("stories")
    .update(change.to)
    .eq("id", change.id)
    .eq("type", "famous")
    .select("id");
  if (error || data.length !== 1) {
    console.error(
      `Update failed for ${change.person}: ${error?.message ?? `${data.length} rows matched`}. ` +
        `${written} of ${plan.changes.length} rows were written before this; run the dry run to see what's left.`,
    );
    process.exit(1);
  }
  written++;
  console.log(`Updated ${change.person} (${Object.keys(change.to).join(", ")}).`);
}

const after = planUpdate(STORIES, await readRows());
console.log(
  after.changes.length === 0
    ? `Done: ${written} rows updated, and all ${after.matching} seeded famous stories now match the seed.`
    : `${written} rows updated, but ${after.changes.length} still differ from the seed: run the dry run to see them.`,
);

function printPlan({ changes, matching, missing, unseeded, other, code }) {
  for (const change of changes) {
    console.log(`\n${change.person}  (row ${change.id.slice(0, 8)})`);
    if (change.to.sources) printSources(change.from.sources ?? [], change.to.sources);
    if (change.to.what_tried) printText(change.from.what_tried ?? "", change.to.what_tried);
  }
  const sourceRows = changes.filter((c) => c.to.sources).length;
  const textRows = changes.filter((c) => c.to.what_tried).length;
  console.log(
    `\n${changes.length} rows would change (sources in ${sourceRows}, what_tried in ${textRows}); ` +
      `${matching} already match the seed.`,
  );
  if (missing.length) console.log(`In the seed but not live (left alone): ${missing.join(", ")}.`);
  if (unseeded.length) console.log(`Live but not in the seed (left alone): ${unseeded.join(", ")}.`);
  for (const d of other) {
    console.log(`Other difference, not changed: ${d.person} ${d.column}: live ${JSON.stringify(d.live)}, seed ${JSON.stringify(d.seed)}.`);
  }
  if (changes.length === 0) {
    console.log("Nothing to do.");
    return;
  }
  console.log(`\nDry run: nothing written. Plan code ${code}. To make exactly these changes:`);
  console.log(`  node scripts/update-famous.mjs --apply=${code}`);
}

function printSources(from, to) {
  console.log(`  sources, ${from.length} → ${to.length}:`);
  from.forEach((u, i) => console.log(`    old ${i + 1}. ${u}`));
  to.forEach((u, i) => console.log(`    new ${i + 1}. ${u}${from.includes(u) ? "" : "   (added)"}`));
  for (const u of from) if (!to.includes(u)) console.log(`    removed: ${u}`);
}

/** Shows the sentences that change, old and new. */
function printText(from, to) {
  let start = 0;
  while (start < from.length && from[start] === to[start]) start++;
  let end = 0;
  while (end < from.length - start && end < to.length - start && from.at(-1 - end) === to.at(-1 - end)) end++;
  // Widen to whole sentences. The prefix and suffix are the same in both.
  const sentenceStart = from.lastIndexOf(". ", start - 1);
  start = sentenceStart === -1 ? 0 : sentenceStart + 2;
  const suffix = from.slice(from.length - end);
  const sentenceEnd = suffix.search(/\.(\s|$)/);
  end = sentenceEnd === -1 ? 0 : end - (sentenceEnd + 1);
  const lead = start > 0 ? "… " : "";
  const tail = end > 0 ? " …" : "";
  console.log("  what_tried:");
  console.log(`    old: ${lead}${from.slice(start, from.length - end)}${tail}`);
  console.log(`    new: ${lead}${to.slice(start, to.length - end)}${tail}`);
}
