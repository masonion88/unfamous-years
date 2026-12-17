export const TAGS = ["creative", "social", "physical", "career", "learning", "other"] as const;
export const AGE_RANGES = ["under 25", "25–39", "40–59", "60+"] as const;
/**
 * Age bands for long view interviews, added by the admin. The public form
 * only offers 60+; the strip reads "The long view / age 70+". Bands above
 * 60+ need supabase/migrations/0004_long_view_age_bands.sql.
 */
export const LONG_VIEW_BANDS = ["60+", "70+", "80+", "90+"] as const;
/**
 * Every kind of story. Letters need supabase/migrations/0005_letters.sql.
 * The pile's filters are listed separately (components/StoryPile.tsx).
 */
export const STORY_TYPES = ["community", "long_view", "famous", "letter"] as const;

export type StoryType = (typeof STORY_TYPES)[number];

export type Story = {
  id: string;
  type: StoryType;
  status: "pending" | "approved" | "rejected";
  what_tried: string;
  what_happened: string | null;
  tag: string | null;
  age_range: string | null;
  prompt_id: string | null;
  person: string | null;
  period: string | null;
  sources: string[] | null;
  tried_too_count: number;
  created_at: string;
  approved_at: string | null;
  /** Community stories only: given by the database on first approval, never changed. */
  catalog_no: number | null;
  /** Community stories only. Null is plain paper. */
  paper: Paper | null;
  /** Famous stories only: true when the effort didn't end in success. */
  went_nowhere: boolean | null;
  /**
   * Letters only: one line about the writer. A letter also uses person (the
   * writer's name), what_tried (the question), what_happened (their answer,
   * never edited) and sources (their website, if any).
   */
  description: string | null;
  /** Letters only: when the writer gave written permission (YYYY-MM-DD; only the month and year are shown). */
  permission_date: string | null;
};

/** The papers a community scrap can be on (stories.paper). Null is plain. */
export const PAPERS = ["receipt", "notebook", "index", "sticky"] as const;
export type Paper = (typeof PAPERS)[number];

export const PAPER_LABELS: Record<Paper, string> = {
  receipt: "Receipt",
  notebook: "Notebook",
  index: "Index card",
  sticky: "Sticky note",
};

/** `No. 0412`: a catalog number, padded to four digits. */
export function catalogLabel(catalogNo: number): string {
  return `No. ${String(catalogNo).padStart(4, "0")}`;
}

/**
 * The types the admin can delete for good. Famous clippings aren't here: they
 * can only be unpublished.
 */
export const DELETABLE_TYPES = ["community", "long_view", "letter"] as const satisfies readonly StoryType[];

export function isDeletable(type: StoryType): boolean {
  return (DELETABLE_TYPES as readonly StoryType[]).includes(type);
}

/**
 * What the admin's delete question calls a story: its catalog number if it
 * has one (`No. 0012`), a letter's writer ("the letter from Ryan North"),
 * otherwise its first few words in quotes.
 */
const NBSP = "\u00a0";

/**
 * A long-view strip's label, in parts: "The long view", then who (a first
 * name and the age band) and when (the decade), each only if saved:
 * - ["The long view", "Ruth, age 80+", "the 1970s"]
 * - ["The long view", "age 60+"] with neither saved, as before.
 * "age 80+" and "the 1970s" are joined with no-break spaces, so a line can
 * only break after a name's comma (and between parts, which StoryStrip joins
 * with " / "). A decade like "1970s" or "'70s" gets "the"; anything else
 * ("early 1970s", "1972") is shown as saved.
 */
export function longViewLabel(story: Pick<Story, "person" | "period" | "age_range">): string[] {
  const name = story.person?.trim();
  const age = story.age_range ? `age${NBSP}${story.age_range}` : null;
  const who = [name, age].filter(Boolean).join(", ");
  const period = story.period?.trim().replace(/^the\s+/i, "");
  const when = period ? (/^'?(\d{2}|\d{4})s$/.test(period) ? `the${NBSP}${period}` : period) : null;
  return ["The long view", who, when].filter((part): part is string => Boolean(part));
}

export function storyName(
  story: Pick<Story, "catalog_no" | "what_tried"> & Partial<Pick<Story, "type" | "person">>,
  words = 5,
): string {
  if (story.catalog_no !== null) return catalogLabel(story.catalog_no);
  if (story.type === "letter" && story.person) return `the letter from ${story.person}`;
  const all = story.what_tried.trim().split(/\s+/).filter(Boolean);
  if (all.length <= words) return `“${all.join(" ")}”`;
  // Cut mid-sentence: drop trailing punctuation before the ellipsis.
  return `“${all.slice(0, words).join(" ").replace(/[\s,;:.!?…–—-]+$/u, "")}…”`;
}

/**
 * A letter's last line, from its permission date: "Shared with permission,
 * December 2026". Only the month and year show, read in UTC so a date never
 * slips into the month before.
 */
export function permissionLine(date: string): string {
  const month = new Date(`${date.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return `Shared with permission, ${month}`;
}

export type Prompt = {
  id: string;
  text: string;
  week_start: string;
  active: boolean;
};

// Weeks start on Monday, like the weekly prompt, in US Eastern time.
const WEEK_TIME_ZONE = "America/New_York";

function easternDate(d: Date): { y: number; m: number; d: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: WEEK_TIME_ZONE,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(d);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return { y: get("year"), m: get("month"), d: get("day") };
}

/**
 * The Monday of the week `iso` falls in, e.g. "Dec 7", for a card's
 * "Week of …" stamp. Adds the year when it isn't the current one, or always
 * with `withYear` (the issue chip: "Dec 14, 2026").
 */
export function weekOf(iso: string, now: Date = new Date(), withYear = false): string {
  const { y, m, d } = easternDate(new Date(iso));
  const monday = new Date(Date.UTC(y, m - 1, d));
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const sameYear = !withYear && monday.getUTCFullYear() === easternDate(now).y;
  return monday.toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

/** The Monday of issue No. 1: the week of Dec 14, 2026, when the redesign went live. */
export const FIRST_ISSUE_WEEK = "2026-12-14";

/**
 * The issue chip's number: one issue per week (weeks start on Monday, US
 * Eastern), counting the launch week as No. 1.
 */
export function issueNumber(now: Date = new Date()): number {
  const { y, m, d } = easternDate(now);
  const today = Date.UTC(y, m - 1, d);
  const first = Date.parse(`${FIRST_ISSUE_WEEK}T00:00:00Z`);
  return Math.max(1, Math.floor((today - first) / (7 * 24 * 60 * 60 * 1000)) + 1);
}

/** Counts characters the way Postgres char_length does (code points). */
export function charCount(s: string): number {
  return [...s].length;
}

/** The first insert comes after this many scraps (after the only one, if just one). */
export const INSERT_FIRST_AFTER = 2;
/** After that, never more than this many scraps between inserts while inserts are left. */
export const INSERT_GAP_MAX = 4;

/**
 * Scraps lead; inserts (the week's letter, clippings) sit between them. The
 * first insert goes after the 2nd scrap, then one every `gap` scraps, where
 * `gap` spreads the inserts across the scraps (at least 1, at most
 * `INSERT_GAP_MAX`). Inserts left when the scraps run out follow the last
 * one. Each list keeps its own order, and an insert never comes first.
 */
export function withInserts<T>(scraps: T[], inserts: T[]): T[] {
  if (scraps.length === 0) return [...inserts];
  const first = Math.min(INSERT_FIRST_AFTER, scraps.length);
  const spread = Math.floor((scraps.length - first) / Math.max(inserts.length - 1, 1));
  const gap = Math.min(Math.max(spread, 1), INSERT_GAP_MAX);
  const out: T[] = [];
  let next = 0;
  scraps.forEach((scrap, i) => {
    out.push(scrap);
    const after = i + 1 - first;
    if (next < inserts.length && after >= 0 && after % gap === 0) out.push(inserts[next++]);
  });
  return [...out, ...inserts.slice(next)];
}

/** The All view always holds at least this many strips. */
export const PILE_MIN_STRIPS = 8;
/** With 1 to 9 stories, at least this many clippings fill in. */
export const PILE_MIN_FILL = 2;
/** From this many community and long-view stories, the normal mix applies. */
export const PILE_FULL_AT = 10;
/** Fill-in clippings include at least this many went_nowhere stories… */
export const WENT_NOWHERE_MIN = 2;
/** …and one of them within the first this-many clippings. */
export const WENT_NOWHERE_WITHIN = 3;

/** What the All view's mix needs to know about a story. */
type Mixable = {
  id: string;
  went_nowhere: boolean | null;
  approved_at: string | null;
  created_at: string;
  /** For a clipping, who it's about. */
  person?: string | null;
};

const wentNowhere = (story: Mixable) => story.went_nowhere === true;

/**
 * People whose clippings never share a week's pile. Each week the one that
 * comes first in the week's shuffle shows and the other is left out, so
 * which of them shows changes with the week. Matched by the whole name,
 * ignoring case and outer spaces ("Ang Lee" is not "Harper Lee").
 */
export const KEPT_APART: readonly (readonly [string, string])[] = [["Harper Lee", "Ralph Ellison"]];

const personKey = (story: Mixable) => story.person?.trim().toLowerCase() ?? "";

export type Pile<T> = {
  /** Nothing on the pile yet: lead with the empty-state strip. */
  empty: boolean;
  stories: T[];
  /** Some clippings were left out, so link to the Clippings filter. */
  moreFamous: boolean;
};

/** Newest approval first (never-approved last), then newest created. */
function newestFirst(a: Mixable, b: Mixable): number {
  if (a.approved_at !== b.approved_at) {
    if (a.approved_at === null) return 1;
    if (b.approved_at === null) return -1;
    return a.approved_at < b.approved_at ? 1 : -1;
  }
  return a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0;
}

/**
 * The "All" view, which must never look empty. `others` are the community
 * and long-view stories (the scraps), `famous` the clippings (newest first),
 * `week` the issue number, `letters` every approved letter.
 *
 * Scraps lead, newest first, and the clippings and the letter sit between
 * them as inserts (`withInserts`). How many clippings:
 * - No scraps: the empty-state strip, then 8 clippings.
 * - 1 to 9: clippings up to 8 strips, and always at least 2.
 * - 10 or more: one for every 4 scraps.
 * The clippings are this week's pick, the same all week (`weeklyClippings`,
 * or from 10 the start of the week's shuffle with at least one went_nowhere
 * story among them). Clippings kept apart (`KEPT_APART`) never share the
 * pile. At most one letter joins it, on top of those counts: the first of
 * the letters' weekly shuffle, as the first insert, so it's near the top but
 * never first. The Letters filter lists them all.
 */
export function mixPile<T extends Mixable>(others: T[], famous: T[], week: number, letters: T[] = []): Pile<T> {
  const sorted = [...others].sort(newestFirst);
  const [letter] = weeklyShuffle(letters, week);
  const lead = letter ? [letter] : [];
  if (sorted.length >= PILE_FULL_AT) {
    const pool = weeklyPool(famous, week);
    const shown = Math.min(pool.length, Math.floor(sorted.length / 4));
    const picked = withWentNowhere(pool, shown).slice(0, shown);
    return { empty: false, stories: withInserts(sorted, [...lead, ...picked]), moreFamous: famous.length > shown };
  }
  const count = Math.max(PILE_MIN_STRIPS - sorted.length, PILE_MIN_FILL);
  const fill = weeklyClippings(famous, count, week);
  return {
    empty: sorted.length === 0,
    stories: withInserts(sorted, [...lead, ...fill]),
    moreFamous: famous.length > fill.length,
  };
}

/**
 * `shuffled` (this week's order) as it is, except that if none of the first
 * `shown` went nowhere, the last of them swaps places with the next one that
 * did. Only that one place changes.
 */
function withWentNowhere<T extends Mixable>(shuffled: T[], shown: number): T[] {
  const out = [...shuffled];
  if (shown === 0 || out.slice(0, shown).some(wentNowhere)) return out;
  const later = out.findIndex((story, i) => i >= shown && wentNowhere(story));
  if (later === -1) return out;
  [out[shown - 1], out[later]] = [out[later], out[shown - 1]];
  return out;
}

/**
 * The stories in this week's order: the same all week, different the next.
 * Sorted by id first, because the query's order can tie (the seeded stories
 * share a timestamp) and the order must not depend on how a tie falls.
 */
function weeklyShuffle<T extends Mixable>(stories: T[], week: number): T[] {
  const out = [...stories].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const random = seededRandom(week);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * This week's shuffle, less any clipping kept apart (`KEPT_APART`) from one
 * that comes earlier in it.
 */
function weeklyPool<T extends Mixable>(famous: T[], week: number): T[] {
  const kept = new Set<string>();
  return weeklyShuffle(famous, week).filter((story) => {
    const person = personKey(story);
    const clash = KEPT_APART.some(([a, b]) => {
      const [x, y] = [a.toLowerCase(), b.toLowerCase()];
      return (person === x && kept.has(y)) || (person === y && kept.has(x));
    });
    if (!clash && person) kept.add(person);
    return !clash;
  });
}

/**
 * `count` clippings picked by the issue week: the same all week, different
 * the next, and never two kept apart (`KEPT_APART`). At least 2 are went_nowhere stories, one of them within the first
 * 3 (as far as the pool allows), so the fill never suggests that every story
 * ends in success. Only what's needed for that changes; the rest of the
 * week's pick stays as shuffled.
 */
export function weeklyClippings<T extends Mixable>(famous: T[], count: number, week: number): T[] {
  if (count <= 0) return [];
  const pool = weeklyPool(famous, week);
  const picked = pool.slice(0, count);
  const spares = pool.slice(count).filter(wentNowhere);

  // Too few went nowhere: swap them in for the last picks that didn't.
  for (let i = picked.length - 1; i >= 0 && spares.length > 0; i--) {
    if (picked.filter(wentNowhere).length >= WENT_NOWHERE_MIN) break;
    if (!wentNowhere(picked[i])) picked[i] = spares.shift()!;
  }

  // None near the top: move the first one up to the last early slot.
  const within = Math.min(WENT_NOWHERE_WITHIN, picked.length);
  if (!picked.slice(0, within).some(wentNowhere)) {
    const first = picked.findIndex(wentNowhere);
    if (first !== -1) [picked[within - 1], picked[first]] = [picked[first], picked[within - 1]];
  }
  return picked;
}

/** A small seeded random number generator (mulberry32): same seed, same run. */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
