import { describe, expect, it } from "vitest";
import {
  catalogLabel,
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
  what_happened: string | null;
  approved_at: string | null;
  created_at: string;
};

const HOUR = 60 * 60 * 1000;
const at = (hoursAgo: number) => new Date(Date.UTC(2026, 11, 14, 12) - hoursAgo * HOUR).toISOString();

/** `n` community or long-view stories, s0 the newest. */
const scraps = (n: number): Card[] =>
  Array.from({ length: n }, (_, i) => ({ id: `s${i}`, what_happened: null, approved_at: at(i), created_at: at(i + 1) }));

/** 15 clippings, like the live seed. Only F02, F07 and F11 have no closing line. */
const OPEN = new Set(["F02", "F07", "F11"]);
const clippings = (n = 15): Card[] =>
  Array.from({ length: n }, (_, i) => {
    const id = `F${String(i).padStart(2, "0")}`;
    return { id, what_happened: OPEN.has(id) ? null : "It worked out.", approved_at: at(500), created_at: at(500) };
  });

const ids = (cards: Card[]) => cards.map((c) => c.id);
const isClipping = (c: Card) => c.id.startsWith("F");
const hasOpenEnding = (cards: Card[]) => cards.some((c) => isClipping(c) && !c.what_happened);
const WEEK = 9;

describe("mixPile (the All view)", () => {
  it("0 stories: the empty-state strip, then 8 clippings", () => {
    const pile = mixPile([], clippings(), WEEK);
    expect(pile.empty).toBe(true);
    expect(pile.stories).toHaveLength(PILE_MIN_STRIPS);
    expect(pile.stories.every(isClipping)).toBe(true);
    expect(new Set(ids(pile.stories)).size).toBe(8);
    expect(hasOpenEnding(pile.stories)).toBe(true);
    expect(pile.moreFamous).toBe(true);
  });

  it("3 stories: those first, newest first, then 5 clippings to make 8", () => {
    // Given oldest first, to prove the pile sorts them.
    const pile = mixPile(scraps(3).reverse(), clippings(), WEEK);
    expect(pile.empty).toBe(false);
    expect(ids(pile.stories).slice(0, 3)).toEqual(["s0", "s1", "s2"]);
    expect(pile.stories.slice(3)).toHaveLength(5);
    expect(pile.stories.slice(3).every(isClipping)).toBe(true);
    expect(hasOpenEnding(pile.stories)).toBe(true);
  });

  it("9 stories: all of them, newest first, already 8 or more so no clippings", () => {
    const pile = mixPile(scraps(9).reverse(), clippings(), WEEK);
    expect(pile.empty).toBe(false);
    expect(ids(pile.stories)).toEqual(ids(scraps(9)));
    expect(pile.moreFamous).toBe(true);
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
    for (let week = 1; week < 60; week++) {
      expect(ids(weeklyClippings(clippings(), 5, week + 1))).not.toEqual(
        ids(weeklyClippings(clippings(), 5, week)),
      );
    }
  });

  it("always includes a clipping with no closing line", () => {
    // Only one of 15 has no closing line, so the shuffle alone would often miss it.
    const pool = clippings().map((c) => ({ ...c, what_happened: c.id === "F14" ? "" : "It worked out." }));
    for (let week = 1; week <= 60; week++) {
      for (let count = 1; count <= PILE_MIN_STRIPS; count++) {
        const pick = weeklyClippings(pool, count, week);
        expect(pick).toHaveLength(count);
        expect(ids(pick)).toContain("F14");
        expect(new Set(ids(pick)).size).toBe(count);
      }
    }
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
  it("counts the launch week as No. 1", () => {
    expect(issueNumber(new Date("2026-10-19T16:00:00Z"))).toBe(1);
    expect(issueNumber(new Date("2026-10-25T16:00:00Z"))).toBe(1);
  });

  it("goes up each Monday, US Eastern", () => {
    expect(issueNumber(new Date("2026-12-14T16:00:00Z"))).toBe(9);
    // 03:00 UTC Monday is still Sunday evening in New York.
    expect(issueNumber(new Date("2026-12-14T03:00:00Z"))).toBe(8);
  });
});
