export const TAGS = ["creative", "social", "physical", "career", "learning", "other"] as const;
export const AGE_RANGES = ["under 25", "25–39", "40–59", "60+"] as const;
export const STORY_TYPES = ["community", "long_view", "famous"] as const;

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

/** The Monday of the first issue: the week Unfamous Years went live. */
export const FIRST_ISSUE_WEEK = "2026-10-19";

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

/**
 * The "All" feed: newest non-famous stories with famous ones interleaved, one
 * after every `every - 1` others. So any run of `every` cards holds at most
 * one famous story, and a famous story never comes first.
 */
export function mixFeed<T>(others: T[], famous: T[], every = 5): T[] {
  const out: T[] = [];
  let f = 0;
  others.forEach((story, i) => {
    out.push(story);
    if ((i + 1) % (every - 1) === 0 && f < famous.length) out.push(famous[f++]);
  });
  return out;
}

/** The All view always holds at least this many strips. */
export const PILE_MIN_STRIPS = 8;
/** From this many community and long-view stories, the normal mix applies. */
export const PILE_FULL_AT = 10;

/** What the All view's mix needs to know about a story. */
type Mixable = {
  id: string;
  what_happened: string | null;
  approved_at: string | null;
  created_at: string;
};

export type Pile<T> = {
  /** Nobody has slipped one in: lead with the empty-state strip. */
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
 * and long-view stories, `famous` the clippings, `week` the issue number.
 * - None: the empty-state strip, then 8 clippings.
 * - 1 to 9: those stories, newest first, then enough clippings to make 8
 *   strips (none at 8 or 9).
 * - 10 or more: the normal mix (`mixFeed`).
 * Fill-in clippings are this week's pick (`weeklyClippings`).
 */
export function mixPile<T extends Mixable>(others: T[], famous: T[], week: number): Pile<T> {
  const sorted = [...others].sort(newestFirst);
  if (sorted.length >= PILE_FULL_AT) {
    const stories = mixFeed(sorted, famous);
    return { empty: false, stories, moreFamous: famous.length > stories.length - sorted.length };
  }
  const fill = weeklyClippings(famous, PILE_MIN_STRIPS - sorted.length, week);
  return {
    empty: sorted.length === 0,
    stories: [...sorted, ...fill],
    moreFamous: famous.length > fill.length,
  };
}

/**
 * `count` clippings picked by the issue week: the same all week, different
 * the next. At least one has no closing line (when there is one to pick), so
 * the fill never suggests that every story ends in success.
 */
export function weeklyClippings<T extends Mixable>(famous: T[], count: number, week: number): T[] {
  if (count <= 0) return [];
  // Sort by id first: the query's order can tie (the seeded stories share a
  // timestamp), and the pick must not depend on how a tie falls.
  const pool = [...famous].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const random = seededRandom(week);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, count);
  const noClosingLine = (story: T) => !story.what_happened?.trim();
  if (picked.length > 0 && !picked.some(noClosingLine)) {
    const spare = pool.slice(count).find(noClosingLine);
    if (spare) picked[picked.length - 1] = spare;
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
