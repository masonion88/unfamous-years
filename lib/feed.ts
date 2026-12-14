import "server-only";
import { connection } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { mixFeed, numberCommunity, type Prompt, type Story, type StoryType } from "@/lib/stories";

/** `number` is a community story's catalog number (see numberCommunity). */
export type FeedStory = Story & { prompt: { text: string } | null; number?: number };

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
  /** The "All" feed left some famous stories out (at most 1 per 5 cards). */
  moreFamous: boolean;
};

/** How many community stories are on the record, for catalog numbers. */
async function approvedCommunityCount(): Promise<number> {
  const { count, error } = await createPublicClient()
    .from("stories")
    .select("id", { count: "exact", head: true })
    .eq("status", "approved")
    .eq("type", "community");
  if (error) throw error;
  return count ?? 0;
}

export async function getFeed(filter: StoryType | "all"): Promise<Feed> {
  if (!isConfigured()) return { stories: [], moreFamous: false };
  if (filter !== "all") {
    const [stories, total] = await Promise.all([approved([filter], PAGE_SIZE), approvedCommunityCount()]);
    return { stories: numberCommunity(stories, total), moreFamous: false };
  }
  const [others, famous, total] = await Promise.all([
    approved(["community", "long_view"], PAGE_SIZE),
    approved(["famous"], Math.ceil(PAGE_SIZE / 4)),
    approvedCommunityCount(),
  ]);
  const stories = mixFeed(numberCommunity(others, total), famous);
  return { stories, moreFamous: famous.length > stories.length - others.length };
}
