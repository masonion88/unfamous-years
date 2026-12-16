// The seeded clippings (scripts/famous-stories.mjs) against their .md files.
// Every clipping lists all of its file's sources, in order, minus dead links.
// Batch 2's text matches content/famous-stories-batch-2.md word for word (batch
// 1's was reworded after checking, see the data file). Every story must pass
// the rules the database checks on insert (supabase/migrations/0001_init.sql
// and 0003_went_nowhere.sql).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { TAGS } from "@/lib/stories";
import { BATCH_1, BATCH_2, FAMOUS_STORIES } from "@/scripts/famous-stories.mjs";

const BATCH_1_FILE = "content/famous-stories.md";
const BATCH_2_FILE = "content/famous-stories-batch-2.md";

/** Listed in a file, but dead when checked in a browser on 2026-12-15. */
const DEAD = [
  "https://dbpia.nl.go.kr/jah/article/111/3/497/7921818", // Julia Child: 403
  "https://www.csmonitor.com/Books/Book-Reviews/2022/0106/Vivian-Maier-practiced-street-photography-on-her-own-terms", // 404
  "https://www1.villanova.edu/villanova/president/university_events/mendelmedal/aboutmendel.html", // Mendel: 404
  "https://rubinmuseum.org/?p=36979", // Satyajit Ray: 404
];

/** Listed in batch 1's file at an old address; the card uses where it moved. */
const MOVED: Record<string, string> = {
  "https://www.huntington.org/octavia-butler":
    "https://www.huntington.org/exhibitions/octavia-e-butler-telling-my-stories",
  "https://www.bigissue.com/culture/film-tv-radio/toni-morrisons-remarkable-life-gets-the-film-tribute-it-so-richly-deserves":
    "https://www.bigissue.com/culture/film/toni-morrisons-remarkable-life-gets-the-film-tribute-it-so-richly-deserves/",
  "https://www.washingtontimes.com/news/2006/may/06/20060506-112345-1245r/":
    "https://www.washingtontimes.com/news/2006/may/6/20060506-112345-1245r/",
  "https://vangoghmuseum.nl/en/125-questions/questions-and-answers/question-54-of-125":
    "https://www.vangoghmuseum.nl/en/art-and-stories/vincent-van-gogh-faq/how-many-paintings-did-vincent-sell-during-his-lifetime",
  "https://nga.gov/exhibitions/vgwel.htm": "https://www.nga.gov/exhibitions/van-goghs-van-goghs",
};

/** The heading names a story, not always just a person. */
const SHOWN_AS: Record<string, string> = {
  "Michael Jordan (baseball)": "Michael Jordan",
  "Grandma Moses (Anna Mary Robertson Moses)": "Grandma Moses",
};

/** One story as its .md file tells it. */
type Written = { person: string; years: string; paragraph: string; sources: string[] };

function storiesIn(file: string): Written[] {
  const md = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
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
      const name = heading.normalize("NFC");
      return { person: SHOWN_AS[name] ?? name, years, paragraph: rest.find((line) => line.trim())!, sources };
    });
}

const byPerson = (person: string) => FAMOUS_STORIES.find((s) => s.person.normalize("NFC") === person);

describe("batch 2", () => {
  const written = storiesIn(BATCH_2_FILE);

  it("has all 8 stories from content/famous-stories-batch-2.md, in its order", () => {
    expect(written).toHaveLength(8);
    expect(BATCH_2.map((s) => s.person)).toEqual(written.map((w) => w.person));
  });

  it("uses each story paragraph exactly as written, minus the markdown italics", () => {
    for (const [i, w] of written.entries()) {
      expect(BATCH_2[i].what_tried).toBe(w.paragraph.replace(/\*([^*]+)\*/g, "$1"));
      expect(BATCH_2[i].what_tried).not.toMatch(/[*_`#]|No payoff line|Sources|Accuracy/);
    }
  });

  it("uses the heading's years", () => {
    for (const [i, w] of written.entries()) expect(BATCH_2[i].period).toBe(w.years);
  });

  it("marks every one went_nowhere, with no payoff", () => {
    for (const s of BATCH_2) {
      expect(s.went_nowhere).toBe(true);
      expect(s.what_happened).toBeNull();
    }
  });
});

describe("sources", () => {
  const files = [...storiesIn(BATCH_1_FILE), ...storiesIn(BATCH_2_FILE)];

  it("every clipping has a file entry, and every file entry a clipping", () => {
    expect(files).toHaveLength(FAMOUS_STORIES.length);
    for (const w of files) expect(byPerson(w.person), w.person).toBeDefined();
  });

  it("every clipping lists all its file's sources, in order, minus dead ones", () => {
    for (const w of files) {
      const expected = w.sources.filter((url) => !DEAD.includes(url)).map((url) => MOVED[url] ?? url);
      expect(byPerson(w.person)!.sources, w.person).toEqual(expected);
    }
  });

  it("names only dead and moved links that the files really list", () => {
    const listed = files.flatMap((w) => w.sources);
    for (const url of [...DEAD, ...Object.keys(MOVED)]) expect(listed).toContain(url);
  });

  it("never shows a dead link", () => {
    for (const s of FAMOUS_STORIES) for (const url of s.sources) expect(DEAD).not.toContain(url);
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
      expect(new Set(s.sources).size).toBe(s.sources.length);
      for (const url of s.sources) expect(new URL(url).protocol).toBe("https:");
      expect(TAGS).toContain(s.tag);
      expect([undefined, true]).toContain(s.went_nowhere);
    }
  });
});
