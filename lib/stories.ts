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
};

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

/**
 * Catalog numbers (`No. 0412`) for community stories: their place in
 * approval order, oldest first. `stories` must run newest-approved first from
 * the top of the pile, and `total` is the count of approved community
 * stories. Other types get no number.
 */
export function numberCommunity<T extends { type: StoryType }>(
  stories: T[],
  total: number,
): (T & { number?: number })[] {
  let seen = 0;
  return stories.map((story) => (story.type === "community" ? { ...story, number: total - seen++ } : story));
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
