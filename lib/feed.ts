import "server-only";
import { connection } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { issueNumber, mixPile, type Prompt, type Story, type StoryType } from "@/lib/stories";

export type FeedStory = Story & { prompt: { text: string } | null };

const FEED_COLUMNS = "*, prompt:prompts(text)";
const PAGE_SIZE = 100;

export function isConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

export async function getActivePrompt(): Promise<Prompt | null> {
  // Always read at request time: the prompt changes weekly.
  await connection();
  if (!isConfigured()) return null;
  const { data, error } = await createPublicClient()
    .from("prompts")
    .select("id, text, week_start, active")
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function approved(types: StoryType[], limit: number): Promise<FeedStory[]> {
  // RLS only returns approved rows to anon; the status filter just says so.
  const { data, error } = await createPublicClient()
    .from("stories")
    .select(FEED_COLUMNS)
    .eq("status", "approved")
    .in("type", types)
    .order("approved_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as FeedStory[];
}

export type Feed = {
  stories: FeedStory[];
  /** The "All" feed left some famous stories out. */
  moreFamous: boolean;
  /** The "All" feed has no community or long-view stories: lead with the empty-state strip. */
  empty: boolean;
};

export async function getFeed(filter: StoryType | "all"): Promise<Feed> {
  if (!isConfigured()) return { stories: [], moreFamous: false, empty: false };
  if (filter !== "all") {
    return { stories: await approved([filter], PAGE_SIZE), moreFamous: false, empty: false };
  }
  // The fill-in clippings are picked by the issue week, so read today's date
  // at request time.
  await connection();
  const [others, famous, letters] = await Promise.all([
    approved(["community", "long_view"], PAGE_SIZE),
    approved(["famous"], Math.ceil(PAGE_SIZE / 4)),
    // All of them: the week's one letter is picked from the whole set.
    approved(["letter"], PAGE_SIZE),
  ]);
  return mixPile(others, famous, issueNumber(), letters);
}
