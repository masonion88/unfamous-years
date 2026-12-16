import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LETTERS, letterRow } from "@/scripts/letters.mjs";

type FileLetter = {
  name: string;
  description: string;
  link: string;
  permission: string;
  question: string;
  answer: string;
};

/** content/letters.md, read the way it's written: "LETTER n", then fields; the answer runs to the next letter. */
function lettersInFile(): FileLetter[] {
  const text = readFileSync("content/letters.md", "utf8").replace(/\r\n?/g, "\n").replace(/<!--[\s\S]*?-->/, "");
  return text
    .split(/^LETTER \d+\n/m)
    .slice(1)
    .map((block) => {
      const field = (name: string) => block.match(new RegExp(`^${name}: (.*)$`, "m"))?.[1] ?? "";
      const answer = block.slice(block.indexOf("Answer: ") + "Answer: ".length).replace(/\s+$/, "");
      return {
        name: field("Name"),
        description: field("Description"),
        link: field("Link"),
        permission: field("Permission"),
        question: field("Question"),
        answer,
      };
    });
}

/** "2026-12-01" as the strip and the file show it: "December 2026". */
const monthYear = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

describe("the seeded letters (scripts/letters.mjs)", () => {
  const file = lettersInFile();

  it("are the file's three, in its order", () => {
    expect(file.map((l) => l.name)).toEqual(["Ryan North", "Ethan Zuckerman", "Daniel Gilbert"]);
    expect(LETTERS.map((l) => l.person)).toEqual(file.map((l) => l.name));
  });

  it("match the file character for character: name, description, link, permission, question and answer", () => {
    LETTERS.forEach((letter, i) => {
      const expected = file[i];
      expect(letter.person).toBe(expected.name);
      expect(letter.description).toBe(expected.description);
      expect(letter.sources).toEqual([expected.link]);
      expect(monthYear(letter.permission_date)).toBe(expected.permission);
      expect(letter.what_tried).toBe(expected.question);
      expect(letter.what_happened).toBe(expected.answer);
    });
  });

  it("keep each answer's paragraphs, quotes and punctuation as written", () => {
    const gilbert = LETTERS.find((l) => l.person === "Daniel Gilbert")!;
    expect(gilbert.what_happened.split("\n\n")).toHaveLength(2);
    expect(gilbert.what_happened).toContain('"What would have happened if…"');
    expect(LETTERS[0].what_happened).toContain("Now I have no goals for it - I simply enjoy");
    for (const letter of LETTERS) {
      expect(letter.what_happened).not.toMatch(/^\s|\s$/);
      expect(letter.what_happened).not.toMatch(/[‘’“”]/); // as sent: straight quotes
    }
  });

  it("are complete, with one https link each and a permission date", () => {
    for (const letter of LETTERS) {
      expect(letter.person && letter.description && letter.what_tried && letter.what_happened).toBeTruthy();
      expect(letter.sources).toHaveLength(1);
      expect(new URL(letter.sources[0]).protocol).toBe("https:");
      expect(letter.permission_date).toMatch(/^\d{4}-\d{2}-01$/);
    }
  });
});

describe("letterRow (scripts/seed-letters.mjs)", () => {
  it("sends each letter approved, a minute apart, newest first, with only the letter's own columns", () => {
    const now = Date.UTC(2026, 11, 15, 12);
    const rows = LETTERS.map((l, i) => letterRow(l, i, now));
    expect(rows.map((r) => r.approved_at)).toEqual([
      "2026-12-15T12:00:00.000Z",
      "2026-12-15T11:59:00.000Z",
      "2026-12-15T11:58:00.000Z",
    ]);
    for (const [i, row] of rows.entries()) {
      expect(row).toEqual({ type: "letter", status: "approved", approved_at: row.approved_at, ...LETTERS[i] });
      expect(Object.keys(row).sort()).toEqual(
        [
          "approved_at",
          "description",
          "permission_date",
          "person",
          "sources",
          "status",
          "type",
          "what_happened",
          "what_tried",
        ].sort(),
      );
    }
  });
});
