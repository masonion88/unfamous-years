import { describe, expect, it } from "vitest";
import {
  catalogLabel,
  FIRST_ISSUE_WEEK,
  issueNumber,
  mixFeed,
  mixPile,
  PILE_MIN_STRIPS,
  weeklyClippings,
} from "@/lib/stories";

const others = (n: number) => Array.from({ length: n }, (_, i) => `o${i}`);
const famous = (n: number) => Array.from({ length: n }, (_, i) => `F${i}`);

describe("mixFeed", () => {
  it("never puts a famous story first", () => {
    expect(mixFeed(others(10), famous(5))[0]).toBe("o0");
  });

  it("puts one famous story after every four others", () => {
    expect(mixFeed(others(8), famous(5))).toEqual([
      "o0", "o1", "o2", "o3", "F0",
      "o4", "o5", "o6", "o7", "F1",
    ]);
  });

  it("has at most one famous story in any five consecutive cards", () => {
    const feed = mixFeed(others(37), famous(20));
    for (let i = 0; i + 5 <= feed.length; i++) {
      expect(feed.slice(i, i + 5).filter((s) => s.startsWith("F")).length).toBeLessThanOrEqual(1);
    }
  });

  it("drops famous stories rather than stacking them when others run out", () => {
    expect(mixFeed(others(3), famous(5))).toEqual(["o0", "o1", "o2"]);
  });
});

type Card = {
  id: string;
  went_nowhere: boolean | null;
  approved_at: string | null;
  created_at: string;
};

const HOUR = 60 * 60 * 1000;
const at = (hoursAgo: number) => new Date(Date.UTC(2026, 11, 14, 12) - hoursAgo * HOUR).toISOString();

/** `n` community or long-view stories, s0 the newest. */
const scraps = (n: number): Card[] =>
  Array.from({ length: n }, (_, i) => ({ id: `s${i}`, went_nowhere: null, approved_at: at(i), created_at: at(i + 1) }));

/**
 * 15 clippings, like the live seed, newest first. Three went nowhere: F02,
 * F07 and F11 by default (pass others to move them).
 */
const clippings = (n = 15, wentNowhere = ["F02", "F07", "F11"]): Card[] =>
  Array.from({ length: n }, (_, i) => {
    const id = `F${String(i).padStart(2, "0")}`;
    return { id, went_nowhere: wentNowhere.includes(id) ? true : null, approved_at: at(500 + i), created_at: at(500 + i) };
  });

const ids = (cards: Card[]) => cards.map((c) => c.id);
const isClipping = (c: Card) => c.id.startsWith("F");
const wentNowhere = (c: Card) => c.went_nowhere === true;
const WEEK = 9;
const WEEKS = Array.from({ length: 60 }, (_, i) => i + 1);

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

  it("3 stories: those first, newest first, then 5 clippings to make 8", () => {
    // Given oldest first, to prove the pile sorts them.
    const pile = mixPile(scraps(3).reverse(), clippings(), WEEK);
    expect(pile.empty).toBe(false);
    expect(ids(pile.stories).slice(0, 3)).toEqual(["s0", "s1", "s2"]);
    expect(pile.stories.slice(3)).toHaveLength(5);
    expectFillGuarantee(pile.stories.slice(3));
  });

  it("9 stories: all of them, newest first, then at least 2 clippings", () => {
    const pile = mixPile(scraps(9).reverse(), clippings(), WEEK);
    expect(pile.empty).toBe(false);
    expect(ids(pile.stories).slice(0, 9)).toEqual(ids(scraps(9)));
    expect(pile.stories.slice(9)).toHaveLength(2);
    expectFillGuarantee(pile.stories.slice(9));
  });

  it("1 to 9 stories: clippings up to 8 strips, and never fewer than 2", () => {
    const strips = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => mixPile(scraps(n), clippings(), WEEK).stories.length);
    expect(strips).toEqual([8, 8, 8, 8, 8, 8, 9, 10, 11]);
  });

  it("0, 3 and 9 stories: the guarantee holds every week for 60 weeks", () => {
    for (const n of [0, 3, 9]) {
      for (const week of WEEKS) {
        expectFillGuarantee(mixPile(scraps(n), clippings(), week).stories.slice(n));
      }
    }
  });

  it("10 stories: the normal mix, one clipping after every 4 stories", () => {
    const pile = mixPile(scraps(10), clippings(), WEEK);
    expect(pile.empty).toBe(false);
    expect(pile.stories.map((c) => (isClipping(c) ? "F" : "s")).join("")).toBe("ssssFssssFss");
    expect(ids(pile.stories.filter((c) => !isClipping(c)))).toEqual(ids(scraps(10)));
    expect(pile.moreFamous).toBe(true);
  });

  it("25 stories: the normal mix, at most 1 clipping in any 5 cards, never first", () => {
    const pile = mixPile(scraps(25), clippings(), WEEK);
    expect(pile.stories).toHaveLength(25 + 6);
    expect(isClipping(pile.stories[0])).toBe(false);
    for (let i = 0; i + 5 <= pile.stories.length; i++) {
      expect(pile.stories.slice(i, i + 5).filter(isClipping).length).toBeLessThanOrEqual(1);
    }
    expect(ids(pile.stories.filter((c) => !isClipping(c)))).toEqual(ids(scraps(25)));
  });

  it("10 or more: whenever clippings show, at least one went nowhere", () => {
    // The went-nowhere stories are the oldest, so newest-first never reaches them.
    const pool = clippings(15, ["F12", "F13", "F14"]);
    for (let n = 10; n <= 80; n++) {
      const shown = mixPile(scraps(n), pool, WEEK).stories.filter(isClipping);
      expect(shown).toHaveLength(Math.min(15, Math.floor(n / 4)));
      expect(shown.some(wentNowhere)).toBe(true);
      expect(new Set(ids(shown)).size).toBe(shown.length);
    }
  });

  it("10 or more: keeps the newest clippings when one already went nowhere", () => {
    const shown = mixPile(scraps(12), clippings(15, ["F01"]), WEEK).stories.filter(isClipping);
    expect(ids(shown)).toEqual(["F00", "F01", "F02"]);
  });

  it("10 or more: swaps only the last clipping shown when none went nowhere", () => {
    const shown = mixPile(scraps(12), clippings(15, ["F09"]), WEEK).stories.filter(isClipping);
    expect(ids(shown)).toEqual(["F00", "F01", "F09"]);
  });

  it("10 or more: picks the swapped-in clipping by the week, so it rotates", () => {
    const pool = clippings(15, ["F12", "F13", "F14"]);
    const swappedIn = (week: number) => {
      const shown = mixPile(scraps(12), pool, week).stories.filter(isClipping);
      expect(ids(shown).slice(0, 2)).toEqual(["F00", "F01"]);
      return shown[2].id;
    };
    expect(swappedIn(WEEK)).toBe(swappedIn(WEEK));
    const seen = new Set(WEEKS.map(swappedIn));
    expect([...seen].sort()).toEqual(["F12", "F13", "F14"]);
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
