// The seeded clippings (scripts/famous-stories.mjs). Batch 2 must match
// content/famous-stories-batch-2.md word for word, and every story must pass
// the rules the database checks on insert (supabase/migrations/0001_init.sql
// and 0003_went_nowhere.sql).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TAGS } from "@/lib/stories";
import { BATCH_1, BATCH_2, FAMOUS_STORIES } from "@/scripts/famous-stories.mjs";

/** One story as content/famous-stories-batch-2.md tells it. */
type Written = { heading: string; years: string; paragraph: string; sources: string[] };

/** Listed first in the file, but 404 pages when checked on 2026-12-15. */
const DEAD = [
  "https://www1.villanova.edu/villanova/president/university_events/mendelmedal/aboutmendel.html",
  "https://rubinmuseum.org/?p=36979",
];

function batch2File(): Written[] {
  const md = readFileSync("content/famous-stories-batch-2.md", "utf8").replace(/\r\n/g, "\n");
  return md
    .split(/\n(?=## \d+\. )/)
    .filter((section) => /^## \d+\. /.test(section))
    .map((section) => {
      const [first, ...rest] = section.split("\n");
      const [, heading, years] = first.match(/^## \d+\. (.+?): (.+?) · /)!;
      const sources = section
        .split("**Sources**\n")[1]
        .split("\n")
        .filter((line) => line.startsWith("- https://"))
        .map((line) => line.slice(2).split(" ")[0]);
      return { heading, years, paragraph: rest.find((line) => line.trim())!, sources };
    });
}

/** The heading names a story, not always just a person. */
const SHOWN_AS: Record<string, string> = { "Michael Jordan (baseball)": "Michael Jordan" };

describe("batch 2", () => {
  const written = batch2File();

  it("has all 8 stories from content/famous-stories-batch-2.md, in its order", () => {
    expect(written).toHaveLength(8);
    expect(BATCH_2.map((s) => s.person)).toEqual(written.map((w) => SHOWN_AS[w.heading] ?? w.heading));
  });

  it("uses each story paragraph exactly as written, minus the markdown italics", () => {
    for (const [i, w] of written.entries()) {
      expect(BATCH_2[i].what_tried).toBe(w.paragraph.replace(/\*([^*]+)\*/g, "$1"));
      expect(BATCH_2[i].what_tried).not.toMatch(/[*_`#]|No payoff line|Sources|Accuracy/);
    }
  });

  it("uses the heading's years and only the first source that isn't dead", () => {
    for (const [i, w] of written.entries()) {
      expect(BATCH_2[i].period).toBe(w.years);
      expect(BATCH_2[i].sources).toEqual([w.sources.find((url) => !DEAD.includes(url))]);
    }
  });

  it("swaps only Mendel's and Ray's dead first links, for the next one listed", () => {
    const swapped = written.filter((w) => DEAD.includes(w.sources[0]));
    expect(swapped.map((w) => w.heading)).toEqual(["Gregor Mendel", "Satyajit Ray"]);
    for (const w of swapped) {
      expect(BATCH_2.find((s) => s.person === w.heading)!.sources).toEqual([w.sources[1]]);
    }
  });

  it("marks every one went_nowhere, with no payoff", () => {
    for (const s of BATCH_2) {
      expect(s.went_nowhere).toBe(true);
      expect(s.what_happened).toBeNull();
    }
  });
});

describe("all seeded clippings", () => {
  it("come newest first, batch 2 then batch 1: 23, of which 11 went nowhere", () => {
    expect(FAMOUS_STORIES).toEqual([...BATCH_2, ...BATCH_1]);
    expect(FAMOUS_STORIES).toHaveLength(23);
    expect(FAMOUS_STORIES.filter((s) => s.went_nowhere === true).map((s) => s.person)).toEqual([
      ...BATCH_2.map((s) => s.person),
      "Vincent van Gogh",
      "Emily Dickinson",
      "Mark Twain",
    ]);
  });

  it("name each person once, since the seed skips a person who already has one", () => {
    const people = FAMOUS_STORIES.map((s) => s.person);
    expect(new Set(people).size).toBe(people.length);
  });

  it("pass the database's checks for a famous story", () => {
    for (const s of FAMOUS_STORIES) {
      expect(s.person.trim()).not.toBe("");
      expect(s.what_tried.trim()).not.toBe("");
      expect(s.sources.length).toBeGreaterThanOrEqual(1);
      for (const url of s.sources) expect(new URL(url).protocol).toBe("https:");
      expect(TAGS).toContain(s.tag);
      expect([undefined, true]).toContain(s.went_nowhere);
    }
  });
});
