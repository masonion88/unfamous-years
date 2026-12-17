import { describe, expect, it } from "vitest";
import {
  catalogLabel,
  FIRST_ISSUE_WEEK,
  INSERT_GAP_MAX,
  issueNumber,
  KEPT_APART,
  mixPile,
  PILE_MIN_STRIPS,
  weeklyClippings,
  withInserts,
} from "@/lib/stories";
import { BATCH_2, FAMOUS_STORIES } from "@/scripts/famous-stories.mjs";

const others = (n: number) => Array.from({ length: n }, (_, i) => `o${i}`);
const famous = (n: number) => Array.from({ length: n }, (_, i) => `F${i}`);

/** A pile as letters: o for a scrap, F for an insert. */
const shape = (cards: string[]) => cards.map((c) => c[0]).join("");

describe("withInserts (scraps lead, inserts between)", () => {
  it("puts the first insert after the 2nd scrap, then spreads the rest across the scraps", () => {
    expect(shape(withInserts(others(9), famous(3)))).toBe("ooFoooFoooFo");
    expect(shape(withInserts(others(10), famous(3)))).toBe("ooFooooFooooF");
    expect(shape(withInserts(others(5), famous(4)))).toBe("ooFoFoFoF");
  });

  it("after the only scrap when there's one, with the rest following it", () => {
    expect(shape(withInserts(others(1), famous(3)))).toBe("oFFF");
  });

  it("puts inserts left over after the last scrap", () => {
    expect(shape(withInserts(others(3), famous(6)))).toBe("ooFoFFFFF");
  });

  it("keeps both lists in order and drops nothing", () => {
    const pile = withInserts(others(13), famous(4));
    expect(pile.filter((c) => c.startsWith("o"))).toEqual(others(13));
    expect(pile.filter((c) => c.startsWith("F"))).toEqual(famous(4));
  });

  it("never puts an insert first, or two in a row while scraps are left, at any size", () => {
    for (let n = 1; n <= 60; n++) {
      for (let m = 0; m <= 20; m++) {
        const pile = shape(withInserts(others(n), famous(m)));
        expect(pile[0]).toBe("o");
        const lastScrap = pile.lastIndexOf("o");
        expect(pile.slice(0, lastScrap)).not.toContain("FF");
        // While inserts are left, no more than INSERT_GAP_MAX scraps between them.
        const lastInsert = pile.lastIndexOf("F");
        if (lastInsert > 0) expect(pile.slice(0, lastInsert)).not.toContain("o".repeat(INSERT_GAP_MAX + 2));
      }
    }
  });

  it("is just the inserts with no scraps, and just the scraps with no inserts", () => {
    expect(withInserts([], famous(3))).toEqual(famous(3));
    expect(withInserts(others(3), [])).toEqual(others(3));
  });
});

type Card = {
  id: string;
  went_nowhere: boolean | null;
  approved_at: string | null;
  created_at: string;
  person?: string | null;
};

const HOUR = 60 * 60 * 1000;
const at = (hoursAgo: number) => new Date(Date.UTC(2026, 11, 14, 12) - hoursAgo * HOUR).toISOString();

/** `n` community or long-view stories, s0 the newest. */
const scraps = (n: number): Card[] =>
  Array.from({ length: n }, (_, i) => ({ id: `s${i}`, went_nowhere: null, approved_at: at(i), created_at: at(i + 1) }));

const fid = (i: number) => `F${String(i).padStart(2, "0")}`;

/** The seeded clippings that went nowhere: F00–F07 (batch 2), F08, F11, F17. */
const SEEDED_WENT_NOWHERE = FAMOUS_STORIES.flatMap((s, i) => (s.went_nowhere === true ? [fid(i)] : []));

/**
 * Clippings, newest first (F00 the newest), each about the seed's person in
 * the same place (F04 Harper Lee, F05 Ralph Ellison). By default, the seed in
 * scripts/famous-stories.mjs: 23, of which 11 went nowhere. Pass a count and
 * the ids that went nowhere to try other piles.
 */
const clippings = (n = FAMOUS_STORIES.length, wentNowhere = SEEDED_WENT_NOWHERE): Card[] =>
  Array.from({ length: n }, (_, i) => {
    const id = fid(i);
    return {
      id,
      went_nowhere: wentNowhere.includes(id) ? true : null,
      approved_at: at(500 + i),
      created_at: at(500 + i),
      person: FAMOUS_STORIES[i]?.person ?? null,
    };
  });

/** A week's pile holds at most 22 of the 23: Lee's and Ellison's never share one. */
const MOST_SHOWN = FAMOUS_STORIES.length - KEPT_APART.length;

/** The seed under its own ids and four others: live ids are random UUIDs, and the weekly shuffle starts from id order. */
const seededPools = (): Card[][] => [
  clippings(),
  ...[1, 2, 3, 4].map((k) => clippings().map((c, i) => ({ ...c, id: fid((i * 7 + k * 5) % 23) }))),
];

/** 23 clippings whose 11 oldest went nowhere, so newest-first never reaches them. */
const OLDEST_11 = Array.from({ length: 11 }, (_, i) => fid(12 + i));

const ids = (cards: Card[]) => cards.map((c) => c.id);
const isClipping = (c: Card) => c.id.startsWith("F");
/** A pile as letters: s for a scrap, F for a clipping, L for a letter. */
const shapeOf = (cards: Card[]) => cards.map((c) => c.id[0]).join("");
const wentNowhere = (c: Card) => c.went_nowhere === true;
const WEEK = 9;
const WEEKS = Array.from({ length: 60 }, (_, i) => i + 1);

/** The week's shuffle of `pool`, as ids, before any went-nowhere swap. */
const weeksShuffle = (pool: Card[], week: number) =>
  ids(weeklyClippings(pool.map((c) => ({ ...c, went_nowhere: true })), pool.length, week));

/** The ids of the clippings mixed into a pile of `n` stories. */
const shownAt = (n: number, pool: Card[], week: number) => ids(mixPile(scraps(n), pool, week).stories.filter(isClipping));

/** The fill-in clippings: at least 2 went nowhere, one within the first 3. */
function expectFillGuarantee(fill: Card[]) {
  expect(fill.every(isClipping)).toBe(true);
  expect(new Set(ids(fill)).size).toBe(fill.length);
  expect(fill.filter(wentNowhere).length).toBeGreaterThanOrEqual(2);
  expect(fill.slice(0, 3).some(wentNowhere)).toBe(true);
}

describe("mixPile (the All view)", () => {
  it("0 stories: the empty-state strip, then 8 clippings", () => {
    const pile = mixPile([], clippings(), WEEK);
    expect(pile.empty).toBe(true);
    expect(pile.stories).toHaveLength(PILE_MIN_STRIPS);
    expectFillGuarantee(pile.stories);
    expect(pile.moreFamous).toBe(true);
  });

  it("3 stories: those lead, newest first, with 5 clippings between and after them to make 8", () => {
    // Given oldest first, to prove the pile sorts them.
    const pile = mixPile(scraps(3).reverse(), clippings(), WEEK);
    expect(pile.empty).toBe(false);
    expect(shapeOf(pile.stories)).toBe("ssFsFFFF");
    expect(ids(pile.stories.filter((c) => !isClipping(c)))).toEqual(["s0", "s1", "s2"]);
    expectFillGuarantee(pile.stories.filter(isClipping));
  });

  it("9 stories: all of them, newest first, with at least 2 clippings between them", () => {
    const pile = mixPile(scraps(9).reverse(), clippings(), WEEK);
    expect(pile.empty).toBe(false);
    expect(shapeOf(pile.stories)).toBe("ssFssssFsss");
    expect(ids(pile.stories.filter((c) => !isClipping(c)))).toEqual(ids(scraps(9)));
    expectFillGuarantee(pile.stories.filter(isClipping));
  });

  it("1 or more stories: a scrap always comes first, every week", () => {
    for (let n = 1; n <= 40; n++) {
      for (const week of [1, 2, 3, WEEK]) expect(isClipping(mixPile(scraps(n), clippings(), week).stories[0])).toBe(false);
    }
  });

  it("1 to 9 stories: clippings up to 8 strips, and never fewer than 2", () => {
    const strips = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => mixPile(scraps(n), clippings(), WEEK).stories.length);
    expect(strips).toEqual([8, 8, 8, 8, 8, 8, 9, 10, 11]);
  });

  it("0, 3 and 9 stories: the guarantee holds every week for 60 weeks", () => {
    for (const n of [0, 3, 9]) {
      for (const week of WEEKS) {
        expectFillGuarantee(mixPile(scraps(n), clippings(), week).stories.filter(isClipping));
      }
    }
  });

  it("10 stories: one clipping for every 4 stories, between them", () => {
    const pile = mixPile(scraps(10), clippings(), WEEK);
    expect(pile.empty).toBe(false);
    expect(shapeOf(pile.stories)).toBe("ssFssssFssss");
    expect(ids(pile.stories.filter((c) => !isClipping(c)))).toEqual(ids(scraps(10)));
    expect(pile.moreFamous).toBe(true);
  });

  it("25 stories: at most 1 clipping in any 5 cards, never first", () => {
    const pile = mixPile(scraps(25), clippings(), WEEK);
    expect(pile.stories).toHaveLength(25 + 6);
    expect(isClipping(pile.stories[0])).toBe(false);
    for (let i = 0; i + 5 <= pile.stories.length; i++) {
      expect(pile.stories.slice(i, i + 5).filter(isClipping).length).toBeLessThanOrEqual(1);
    }
    expect(ids(pile.stories.filter((c) => !isClipping(c)))).toEqual(ids(scraps(25)));
  });

  it("10 or more: whenever clippings show, at least one went nowhere", () => {
    const pool = clippings(23, OLDEST_11);
    for (let n = 10; n <= 100; n++) {
      const shown = mixPile(scraps(n), pool, WEEK).stories.filter(isClipping);
      expect(shown).toHaveLength(Math.min(MOST_SHOWN, Math.floor(n / 4)));
      expect(shown.some(wentNowhere)).toBe(true);
      expect(new Set(ids(shown)).size).toBe(shown.length);
    }
  });

  it("10 or more: the clippings shown are the start of the week's shuffle, not the newest", () => {
    // Every clipping went nowhere, so nothing needs swapping.
    const pool = clippings().map((c) => ({ ...c, went_nowhere: true }));
    for (const n of [10, 12, 20, 32, 40, 100]) {
      const count = Math.min(23, Math.floor(n / 4));
      const newest = ids(pool).slice(0, count);
      for (const week of WEEKS) {
        expect(shownAt(n, pool, week)).toEqual(weeksShuffle(pool, week).slice(0, count));
        // The same all week, whatever order the query returns them in.
        expect(shownAt(n, [...pool].reverse(), week)).toEqual(shownAt(n, pool, week));
        if (count < 23) expect(shownAt(n, pool, week)).not.toEqual(newest);
      }
    }
  });

  it("10 or more: when none of those went nowhere, swaps only the last for the shuffle's next one that did", () => {
    let swapped = 0;
    for (const marked of [["F14"], ["F03", "F19"], OLDEST_11]) {
      const pool = clippings(23, marked);
      for (const week of WEEKS) {
        const order = weeksShuffle(pool, week);
        for (const n of [10, 12, 20, 32]) {
          const count = Math.floor(n / 4);
          const start = order.slice(0, count);
          if (start.some((id) => marked.includes(id))) {
            expect(shownAt(n, pool, week)).toEqual(start);
          } else {
            const next = order.find((id, i) => i >= count && marked.includes(id));
            expect(shownAt(n, pool, week)).toEqual([...start.slice(0, -1), next]);
            swapped++;
          }
        }
      }
    }
    expect(swapped).toBeGreaterThan(0);
  });

  it("10 or more: the went-nowhere clippings shown rotate through all 11 by the week", () => {
    const pool = clippings(23, OLDEST_11);
    expect(shownAt(12, pool, WEEK)).toEqual(shownAt(12, pool, WEEK));
    const seen = new Set(WEEKS.flatMap((week) => shownAt(12, pool, week).filter((id) => OLDEST_11.includes(id))));
    expect([...seen].sort()).toEqual(OLDEST_11);
  });

  it("with no clippings at all, 0 stories is just the empty-state strip", () => {
    expect(mixPile([], [], WEEK)).toEqual({ empty: true, stories: [], moreFamous: false });
  });

  it("uses every clipping when there are fewer than the fill needs", () => {
    const pile = mixPile(scraps(2), clippings(3), WEEK);
    expect(pile.stories).toHaveLength(5);
    expect(pile.moreFamous).toBe(false);
  });
});

describe("the seeded clippings' weekly rotation", () => {
  const YEAR = WEEKS.slice(0, 52);
  const pools = seededPools();
  const shownWentNowhere = (stories: number, pool: Card[], weeks: number[]) =>
    new Set(weeks.flatMap((week) => ids(mixPile(scraps(stories), pool, week).stories.filter((c) => isClipping(c) && wentNowhere(c)))));

  it("has 11 went-nowhere clippings out of 23", () => {
    for (const pool of pools) {
      expect(pool).toHaveLength(23);
      expect(new Set(ids(pool)).size).toBe(23);
      expect(pool.filter(wentNowhere)).toHaveLength(11);
    }
  });

  it("0 stories: the 8 fill-in clippings show all 11 that went nowhere within a year, whatever the ids", () => {
    for (const pool of pools) {
      expect([...shownWentNowhere(0, pool, YEAR)].sort()).toEqual(ids(pool.filter(wentNowhere)).sort());
    }
  });

  it("9 stories: so do the 2 fill-in clippings, which both went nowhere", () => {
    for (const pool of pools) {
      for (const week of YEAR) expect(mixPile(scraps(9), pool, week).stories.filter(isClipping).every(wentNowhere)).toBe(true);
      expect([...shownWentNowhere(9, pool, YEAR)].sort()).toEqual(ids(pool.filter(wentNowhere)).sort());
    }
  });

  // Batch 2 is the newest 8. Newest first, as before step 6.1, piles of 10
  // to 35 stories showed only batch 2.
  it("10 or more: batch 1 and batch 2 both appear, whatever the ids", () => {
    for (const pool of pools) {
      const batch2 = ids(pool.slice(0, BATCH_2.length));
      for (const n of [10, 12, 20, 32, 40, 100]) {
        const weekly = YEAR.map((week) => shownAt(n, pool, week));
        const mixed = weekly.filter((shown) => shown.some((id) => batch2.includes(id)) && shown.some((id) => !batch2.includes(id)));
        // Most weeks, a single pile holds both.
        expect(mixed.length).toBeGreaterThan(YEAR.length / 2);
        // From 12 stories (3 clippings) up, every clipping shows within a year.
        if (n >= 12) expect(new Set(weekly.flat()).size).toBe(23);
      }
    }
  });
});

describe("Harper Lee and Ralph Ellison", () => {
  const LEE = "Harper Lee";
  const ELLISON = "Ralph Ellison";
  // One size for each way the pile is built: the fill of 8, 5 and 2
  // clippings, then 2, 3, 5, 10, 15 and 22 mixed in.
  const SIZES = [0, 3, 9, 10, 12, 20, 40, 60, 92];
  const TEN_YEARS = Array.from({ length: 520 }, (_, i) => i + 1);
  const persons = (n: number, pool: Card[], week: number) =>
    mixPile(scraps(n), pool, week).stories.filter(isClipping).map((c) => c.person);

  it("are kept apart, and both are seeded", () => {
    expect(KEPT_APART).toContainEqual([LEE, ELLISON]);
    const seeded = FAMOUS_STORIES.map((s) => s.person);
    expect(seeded).toContain(LEE);
    expect(seeded).toContain(ELLISON);
  });

  it("never share a week's pile, at any size, for ten years, whatever the ids", () => {
    const together: string[] = [];
    for (const [k, pool] of seededPools().entries()) {
      for (const week of TEN_YEARS) {
        for (const n of SIZES) {
          const shown = persons(n, pool, week);
          if (shown.includes(LEE) && shown.includes(ELLISON)) together.push(`ids ${k}, week ${week}, ${n} stories`);
        }
      }
    }
    expect(together).toEqual([]);
  });

  it("each week one of them is left out, and which one changes with the week", () => {
    for (const pool of seededPools()) {
      // 100 stories shows as many clippings as the week allows.
      const weekly = TEN_YEARS.map((week) => persons(100, pool, week));
      for (const shown of weekly) {
        expect(shown).toHaveLength(MOST_SHOWN);
        expect(shown.filter((p) => p === LEE || p === ELLISON)).toHaveLength(1);
        expect(shown).toContain("Ang Lee");
      }
      const leeWeeks = weekly.filter((shown) => shown.includes(LEE)).length;
      expect(leeWeeks).toBeGreaterThan(TEN_YEARS.length / 4);
      expect(leeWeeks).toBeLessThan((TEN_YEARS.length * 3) / 4);
    }
  });

  it("are matched whatever the case or outer spaces", () => {
    const pool = clippings().map((c) =>
      c.person === LEE ? { ...c, person: " harper lee " } : c.person === ELLISON ? { ...c, person: "RALPH ELLISON" } : c,
    );
    for (const week of WEEKS) {
      for (const n of SIZES) {
        const shown = persons(n, pool, week).map((p) => p?.trim().toLowerCase());
        expect(shown.includes("harper lee") && shown.includes("ralph ellison")).toBe(false);
      }
    }
  });
});

describe("letters in the All view", () => {
  const letters = (n: number): Card[] =>
    Array.from({ length: n }, (_, i) => ({
      id: `L${i}`,
      went_nowhere: null,
      approved_at: at(i),
      created_at: at(i),
      person: `Writer ${i}`,
    }));
  const lettersIn = (pile: { stories: Card[] }) => pile.stories.filter((s) => s.id.startsWith("L")).map((s) => s.id);
  const SIZES = [0, 1, 3, 9, 10, 25, 100];
  const WEEKS = Array.from({ length: 60 }, (_, i) => i + 1);

  it("shows exactly one when there are any, as the first insert, at every size, for 60 weeks", () => {
    // Third after 2 or more scraps, second after 1, and first in the stories
    // (right after the empty-state strip) with none. Never the pile's first card.
    const expected = (size: number) => Math.min(size, 2);
    for (const size of SIZES) {
      for (const n of [1, 3, 12]) {
        for (const week of WEEKS) {
          const pile = mixPile(scraps(size), clippings(), week, letters(n));
          expect(lettersIn(pile)).toHaveLength(1);
          expect(pile.stories.findIndex((s) => s.id.startsWith("L"))).toBe(expected(size));
        }
      }
    }
  });

  it("changes nothing else: the same scraps and clippings, in the same order", () => {
    for (const size of SIZES) {
      const without = mixPile(scraps(size), clippings(), 7);
      const pile = mixPile(scraps(size), clippings(), 7, letters(3));
      for (const kind of [isClipping, (c: Card) => c.id.startsWith("s")]) {
        expect(pile.stories.filter(kind)).toEqual(without.stories.filter(kind));
      }
      expect(pile.stories).toHaveLength(without.stories.length + 1);
      expect(pile.empty).toBe(without.empty);
      expect(pile.moreFamous).toBe(without.moreFamous);
    }
  });

  it("is the same pile as before when there are no letters", () => {
    for (const size of SIZES) {
      expect(mixPile(scraps(size), clippings(), 7, [])).toEqual(mixPile(scraps(size), clippings(), 7));
    }
  });

  it("keeps one letter all week, whatever order they arrive in, and gets to every letter over the weeks", () => {
    const pick = (week: number, set: Card[]) => lettersIn(mixPile(scraps(3), clippings(), week, set))[0];
    for (const week of WEEKS) expect(pick(week, letters(3))).toBe(pick(week, letters(3).reverse()));
    expect(new Set(WEEKS.slice(0, 20).map((week) => pick(week, letters(3)))).size).toBe(3);
  });

  it("follows the only scrap in a pile with one", () => {
    const pile = mixPile(scraps(1), [], 1, letters(2));
    expect(pile.stories).toHaveLength(2);
    expect(lettersIn(pile)).toEqual([pile.stories[1].id]);
  });
});

describe("weeklyClippings", () => {
  it("picks the same clippings all week, whatever order they arrive in", () => {
    const pick = ids(weeklyClippings(clippings(), 8, WEEK));
    expect(ids(weeklyClippings(clippings(), 8, WEEK))).toEqual(pick);
    expect(ids(weeklyClippings(clippings().reverse(), 8, WEEK))).toEqual(pick);
  });

  it("changes the pick from one week to the next", () => {
    for (const week of WEEKS) {
      expect(ids(weeklyClippings(clippings(), 8, week + 1))).not.toEqual(ids(weeklyClippings(clippings(), 8, week)));
    }
  });

  it("changes at most 2 clippings of the week's shuffle to meet the guarantee", () => {
    // With every clipping marked, the guarantee already holds, so nothing is
    // swapped: that's the week's plain shuffle.
    const all = clippings().map((c) => ({ ...c, went_nowhere: true }));
    for (const week of WEEKS) {
      for (const count of [2, 5, 8]) {
        const plain = ids(weeklyClippings(all, count, week));
        const pick = ids(weeklyClippings(clippings(), count, week));
        expect(pick.filter((id) => !plain.includes(id)).length).toBeLessThanOrEqual(2);
      }
    }
  });

  it("puts the only went-nowhere clipping within the first 3 when there's just one", () => {
    for (const week of WEEKS) {
      const pick = weeklyClippings(clippings(15, ["F14"]), 8, week);
      expect(ids(pick).indexOf("F14")).toBeGreaterThanOrEqual(0);
      expect(ids(pick).indexOf("F14")).toBeLessThan(3);
    }
  });

  it("still picks when no clipping went nowhere", () => {
    expect(weeklyClippings(clippings(15, []), 8, WEEK)).toHaveLength(8);
  });

  it("picks nothing when no clippings are needed", () => {
    expect(weeklyClippings(clippings(), 0, WEEK)).toEqual([]);
    expect(weeklyClippings(clippings(), -1, WEEK)).toEqual([]);
  });
});

describe("catalogLabel", () => {
  it("pads catalog numbers to four digits", () => {
    expect(catalogLabel(1)).toBe("No. 0001");
    expect(catalogLabel(412)).toBe("No. 0412");
    expect(catalogLabel(12345)).toBe("No. 12345");
  });
});

describe("issueNumber", () => {
  it("counts the week of Dec 14, 2026 as No. 1", () => {
    expect(FIRST_ISSUE_WEEK).toBe("2026-12-14");
    expect(issueNumber(new Date("2026-12-14T16:00:00Z"))).toBe(1);
    expect(issueNumber(new Date("2026-12-20T16:00:00Z"))).toBe(1);
  });

  it("goes up each Monday, US Eastern", () => {
    expect(issueNumber(new Date("2026-12-21T16:00:00Z"))).toBe(2);
    // 03:00 UTC Monday is still Sunday evening in New York.
    expect(issueNumber(new Date("2026-12-21T03:00:00Z"))).toBe(1);
    expect(issueNumber(new Date("2027-01-04T16:00:00Z"))).toBe(4);
  });

  it("never goes below No. 1", () => {
    expect(issueNumber(new Date("2026-12-01T16:00:00Z"))).toBe(1);
  });
});
