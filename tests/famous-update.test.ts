import { describe, expect, it } from "vitest";
import { FAMOUS_STORIES } from "@/scripts/famous-stories.mjs";
import { planCode, planUpdate, UPDATED } from "@/scripts/famous-update-plan.mjs";

type Row = { id: string; person: string; [column: string]: unknown };

/** Live rows exactly as the seed would insert them. */
const liveRows = (): Row[] =>
  FAMOUS_STORIES.map((s, i) => ({
    id: `row-${String(i).padStart(2, "0")}`,
    person: s.person,
    sources: [...s.sources],
    what_tried: s.what_tried,
    period: s.period ?? null,
    went_nowhere: s.went_nowhere ?? null,
    tag: s.tag ?? null,
    what_happened: s.what_happened ?? null,
  }));

const withRow = (rows: Row[], person: string, change: Partial<Row>) =>
  rows.map((r) => (r.person === person ? { ...r, ...change } : r));

const seeded = (person: string) => FAMOUS_STORIES.find((s) => s.person === person)!;

describe("planUpdate (scripts/update-famous.mjs)", () => {
  it("has nothing to do when the live rows match the seed, with missing fields as nulls", () => {
    const plan = planUpdate(FAMOUS_STORIES, liveRows());
    expect(plan.changes).toEqual([]);
    expect(plan.matching).toBe(FAMOUS_STORIES.length);
    expect(plan).toMatchObject({ missing: [], unseeded: [], other: [] });
  });

  it("changes only the rows whose sources or what_tried differ, old → new", () => {
    const klint = seeded("Hilma af Klint");
    const oldText = klint.what_tried.replace(
      "He didn't understand them, and he said the world wouldn't be ready for them for 50 years.",
      "He told her nobody would understand them for 50 years.",
    );
    expect(oldText).not.toBe(klint.what_tried);
    let rows = liveRows();
    rows = withRow(rows, "Gregor Mendel", { sources: ["https://embryo.asu.edu/pages/johann-gregor-mendel-1822-1884"] });
    rows = withRow(rows, "Hilma af Klint", { sources: [klint.sources[0]], what_tried: oldText });
    const plan = planUpdate(FAMOUS_STORIES, rows);

    expect(plan.changes.map((c) => c.person)).toEqual(["Gregor Mendel", "Hilma af Klint"]);
    const [mendel, afKlint] = plan.changes;
    expect(mendel).toEqual({
      id: rows.find((r) => r.person === "Gregor Mendel")!.id,
      person: "Gregor Mendel",
      from: { sources: ["https://embryo.asu.edu/pages/johann-gregor-mendel-1822-1884"] },
      to: { sources: seeded("Gregor Mendel").sources },
    });
    expect(afKlint.from).toEqual({ sources: [klint.sources[0]], what_tried: oldText });
    expect(afKlint.to).toEqual({ sources: klint.sources, what_tried: klint.what_tried });
    expect(plan.matching).toBe(FAMOUS_STORIES.length - 2);
  });

  it("treats a change of order as a change", () => {
    const sources = [...seeded("Harper Lee").sources].reverse();
    const plan = planUpdate(FAMOUS_STORIES, withRow(liveRows(), "Harper Lee", { sources }));
    expect(plan.changes).toHaveLength(1);
    expect(plan.changes[0].to).toEqual({ sources: seeded("Harper Lee").sources });
  });

  it("only ever sets sources and what_tried; other differences are reported, not changed", () => {
    const rows = withRow(liveRows(), "Mark Twain", { tag: "other", what_happened: "Edited in admin." });
    const plan = planUpdate(FAMOUS_STORIES, rows);
    expect(plan.changes).toEqual([]);
    expect(plan.other.map((d) => [d.person, d.column, d.live])).toEqual([
      ["Mark Twain", "tag", "other"],
      ["Mark Twain", "what_happened", "Edited in admin."],
    ]);
    for (const change of planUpdate(FAMOUS_STORIES, rows.map((r) => ({ ...r, sources: [] }))).changes) {
      expect(Object.keys(change.to).every((c) => UPDATED.includes(c))).toBe(true);
    }
  });

  it("leaves people missing from either side alone", () => {
    const rows = liveRows().filter((r) => r.person !== "Lu Xun");
    rows.push({ id: "row-x", person: "Someone Added In Admin", sources: ["https://example.org"], what_tried: "x" });
    const plan = planUpdate(FAMOUS_STORIES, rows);
    expect(plan.missing).toEqual(["Lu Xun"]);
    expect(plan.unseeded).toEqual(["Someone Added In Admin"]);
    expect(plan.changes).toEqual([]);
  });

  it("refuses to guess when a person has two rows", () => {
    const rows = liveRows();
    rows.push({ ...rows[0], id: "row-dup" });
    expect(() => planUpdate(FAMOUS_STORIES, rows)).toThrow(/More than one famous story for/);
  });

  it("gives the same plan the same code, and any change to it a new one", () => {
    const rows = withRow(liveRows(), "Gregor Mendel", { sources: ["https://embryo.asu.edu/pages/johann-gregor-mendel-1822-1884"] });
    const plan = planUpdate(FAMOUS_STORIES, rows);
    expect(plan.code).toMatch(/^[0-9a-f]{12}$/);
    expect(planUpdate(FAMOUS_STORIES, rows).code).toBe(plan.code);
    expect(planCode(plan.changes)).toBe(plan.code);
    // The live row moved on since the dry run: a different old value.
    const moved = withRow(rows, "Gregor Mendel", { sources: ["https://example.org/other"] });
    expect(planUpdate(FAMOUS_STORIES, moved).code).not.toBe(plan.code);
    // Another row now differs too.
    const more = withRow(rows, "Mark Twain", { what_tried: "Changed." });
    expect(planUpdate(FAMOUS_STORIES, more).code).not.toBe(plan.code);
  });
});
