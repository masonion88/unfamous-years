// The plan behind scripts/update-famous.mjs: what it takes to bring the live
// famous stories in line with the seed. Kept apart from the script so tests can
// check it without a database.
import { createHash } from "node:crypto";

/** The columns the update brings in line with the seed. */
export const UPDATED = ["sources", "what_tried"];

/** Compared and reported, never changed. */
export const COMPARED = ["period", "went_nowhere", "tag", "what_happened"];

/** A missing field and a null column mean the same. */
const value = (v) => (v === undefined ? null : v);
const same = (a, b) => JSON.stringify(value(a)) === JSON.stringify(value(b));

/**
 * Matches `rows` (live famous stories) to `stories` (the seed) by person.
 * - changes: one per row whose sources or what_tried differ from the seed,
 *   in seed order: { id, person, from, to }, `to` holding only what changes.
 * - matching: how many seeded people's rows already match.
 * - missing: seeded people with no row (left alone: seed-famous.mjs adds them).
 * - unseeded: rows for people not in the seed (left alone).
 * - other: other differences, { person, column, live, seed }, reported only.
 * - code: names exactly these changes, old values included, so a later run
 *   can tell if anything moved since (planCode).
 * Throws if a person has more than one row, since the match would be a guess.
 */
export function planUpdate(stories, rows) {
  const byPerson = new Map();
  for (const row of rows) {
    if (byPerson.has(row.person)) throw new Error(`More than one famous story for ${row.person}: fix that by hand first.`);
    byPerson.set(row.person, row);
  }

  const changes = [];
  const missing = [];
  const other = [];
  let matching = 0;
  for (const story of stories) {
    const row = byPerson.get(story.person);
    if (!row) {
      missing.push(story.person);
      continue;
    }
    const from = {};
    const to = {};
    for (const column of UPDATED) {
      if (same(row[column], story[column])) continue;
      from[column] = value(row[column]);
      to[column] = value(story[column]);
    }
    if (Object.keys(to).length > 0) changes.push({ id: row.id, person: story.person, from, to });
    else matching++;
    for (const column of COMPARED) {
      if (!same(row[column], story[column])) {
        other.push({ person: story.person, column, live: value(row[column]), seed: value(story[column]) });
      }
    }
  }

  const seeded = new Set(stories.map((s) => s.person));
  const unseeded = rows.filter((r) => !seeded.has(r.person)).map((r) => r.person);
  return { changes, matching, missing, unseeded, other, code: planCode(changes) };
}

/** A short code naming exactly these changes: same changes, same code. */
export function planCode(changes) {
  return createHash("sha256").update(JSON.stringify(changes)).digest("hex").slice(0, 12);
}
