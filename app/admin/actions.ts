"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { DELETABLE_TYPES, LONG_VIEW_BANDS, PAPERS, TAGS } from "@/lib/stories";
import { createClient } from "@/lib/supabase/server";

export type ActionState = { ok?: string; error?: string };

function text(formData: FormData, name: string): string {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim() : "";
}

function optional(formData: FormData, name: string): string | null {
  return text(formData, name) || null;
}

function oneOf(value: string | null, allowed: readonly string[]): string | null {
  return value && allowed.includes(value) ? value : null;
}

/** One URL per line; each must be http(s). Returns null if any line isn't. */
function parseSources(raw: string): string[] | null {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  for (const line of lines) {
    try {
      const url = new URL(line);
      if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    } catch {
      return null;
    }
  }
  return lines;
}

function refresh() {
  revalidatePath("/admin");
  revalidatePath("/");
}

// ---------------------------------------------------------------------------
// Session
// ---------------------------------------------------------------------------

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: text(formData, "email"),
    password: typeof formData.get("password") === "string" ? (formData.get("password") as string) : "",
  });
  if (error?.code === "email_not_confirmed") {
    return { error: "This email isn't confirmed yet. Confirm the user in Supabase → Authentication → Users." };
  }
  if (error) return { error: "That email and password didn't work." };

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { error: "This account isn't the admin." };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------------------------------------------------------------------------
// Moderation
// ---------------------------------------------------------------------------

/** What the edit form changes about a story, by its type, or what's wrong with it. */
function storyEdits(type: string, formData: FormData): { patch: Record<string, unknown> } | { error: string } {
  const whatTried = text(formData, "what_tried");
  if (!whatTried) return { error: "“What did you try” can't be empty." };

  const patch: Record<string, unknown> = {
    what_tried: whatTried,
    what_happened: optional(formData, "what_happened"),
    tag: oneOf(optional(formData, "tag"), TAGS),
  };

  // Paper is for community stories only (the database enforces it too).
  if (type === "community") patch.paper = oneOf(optional(formData, "paper"), PAPERS);

  if (type === "famous" || type === "long_view") {
    patch.person = optional(formData, "person");
    patch.period = optional(formData, "period");
  }
  if (type === "famous") {
    const sources = parseSources(text(formData, "sources"));
    if (!sources || sources.length === 0) {
      return { error: "Famous stories need at least one valid http(s) source URL, one per line." };
    }
    if (!patch.person) return { error: "Famous stories need a person." };
    patch.sources = sources;
    // Famous stories only (the database enforces it too). Unticked is empty.
    patch.went_nowhere = formData.get("went_nowhere") === "on" ? true : null;
  }
  return { patch };
}

/**
 * Approve, reject or save a story. A letter is the writer's own words, so it
 * is never edited: only its status changes, whatever the form sends, and a
 * form for any other type never touches a letter.
 */
export async function updateStory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await requireAdmin();
  const id = text(formData, "id");
  const type = text(formData, "type");
  const intent = text(formData, "intent");
  const letter = type === "letter";

  if (letter && intent !== "approve" && intent !== "reject") return { error: "A letter can't be edited." };
  const edits = letter ? { patch: {} as Record<string, unknown> } : storyEdits(type, formData);
  if ("error" in edits) return edits;
  const { patch } = edits;

  if (intent === "approve") {
    patch.status = "approved";
    patch.approved_at = new Date().toISOString();
  } else if (intent === "reject") {
    patch.status = "rejected";
  }

  const update = supabase.from("stories").update(patch).eq("id", id);
  const { data, error } = await (letter ? update.eq("type", "letter") : update.neq("type", "letter")).select("id");
  if (error) return { error: error.message };
  if (!data || data.length === 0) return { error: "Nothing was saved: that story wasn't found." };

  refresh();
  return {
    ok: intent === "approve" ? "Approved." : intent === "reject" ? "Rejected." : "Saved.",
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Deletes a community or long view story, or a letter, for good, in any
 * status. Checked the same way as approve and reject: requireAdmin() here,
 * then RLS in the database ("Admin can delete stories"), so a forged request
 * from anyone else deletes nothing.
 * - Famous clippings can only be unpublished: the delete is limited to the
 *   other types here, whatever the form sends.
 * - The story's stamps (tried_too rows) go with it: on delete cascade.
 * - Its catalog number came from a sequence, so it is never handed out again.
 */
export async function deleteStory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await requireAdmin();
  const id = text(formData, "id");
  if (!UUID.test(id)) return { error: "That story wasn't found." };

  const { data, error } = await supabase
    .from("stories")
    .delete()
    .eq("id", id)
    .in("type", [...DELETABLE_TYPES])
    .select("id");
  if (error) return { error: error.message };
  if (!data || data.length === 0) {
    return {
      error: "Nothing was deleted. It's already gone, or it's a famous clipping, which can only be unpublished.",
    };
  }

  refresh();
  return { ok: "Deleted." };
}

export async function createFamousStory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await requireAdmin();
  const person = text(formData, "person");
  const body = text(formData, "what_tried");
  const sources = parseSources(text(formData, "sources"));
  const publish = formData.get("publish") === "on";

  if (!person || !body) return { error: "Person and story are required." };
  if (!sources || sources.length === 0) {
    return { error: "Add at least one valid http(s) source URL, one per line." };
  }

  const { error } = await supabase.from("stories").insert({
    type: "famous",
    person,
    period: optional(formData, "period"),
    what_tried: body,
    what_happened: optional(formData, "what_happened"),
    sources,
    tag: oneOf(optional(formData, "tag"), TAGS),
    went_nowhere: formData.get("went_nowhere") === "on" ? true : null,
    status: publish ? "approved" : "pending",
    approved_at: publish ? new Date().toISOString() : null,
  });
  if (error) return { error: error.message };

  refresh();
  return { ok: publish ? "Published." : "Saved to the pending queue." };
}

/**
 * A long view story from an interview: the text, the person's age band, and
 * at most a first name and decade. Only with their consent (the box is
 * required; the consent itself isn't stored). It goes into the pending queue
 * like every other story, and is published from there.
 */
export async function createLongViewStory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await requireAdmin();
  const whatTried = text(formData, "what_tried");
  const ageBand = oneOf(text(formData, "age_range"), LONG_VIEW_BANDS);

  if (formData.get("consent") !== "on") {
    return { error: "Only add interviews the person agreed to publish." };
  }
  if (!whatTried) return { error: "Add what they tried." };
  if (!ageBand) return { error: "Pick their age band." };

  const { error } = await supabase.from("stories").insert({
    type: "long_view",
    what_tried: whatTried,
    what_happened: optional(formData, "what_happened"),
    tag: oneOf(optional(formData, "tag"), TAGS),
    age_range: ageBand,
    person: optional(formData, "person"),
    period: optional(formData, "period"),
    status: "pending",
    approved_at: null,
  });
  // Until 0004_long_view_age_bands.sql runs, the database only knows 60+.
  if (error?.code === "23514" && error.message.includes("stories_age_range_check")) {
    return { error: `The database doesn't take "${ageBand}" yet (migration 0004 hasn't run). Pick 60+ for now.` };
  }
  if (error) return { error: error.message };

  refresh();
  return { ok: "Saved to the pending queue. Approve it there to publish it." };
}

/** "2026-12", from <input type="month"> (or typed, where it's a plain box). */
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * A letter: someone's answer to one emailed question, under their own name.
 * Only with their written permission (the box is required; the month they
 * gave it is stored and shown). The answer is saved as pasted: only the
 * browser's line endings are put back to plain ones, and blank space around
 * the whole thing is dropped.
 */
export async function createLetter(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await requireAdmin();
  const person = text(formData, "person");
  const description = text(formData, "description");
  const question = text(formData, "what_tried").replace(/\r\n?/g, "\n");
  const answer = text(formData, "what_happened").replace(/\r\n?/g, "\n");
  const sources = parseSources(text(formData, "link"));
  const month = text(formData, "permission_month");
  const publish = formData.get("publish") === "on";

  if (formData.get("permission") !== "on") {
    return { error: "Only add letters you have written permission to publish." };
  }
  if (!person || !description || !question || !answer) {
    return { error: "Name, description, question and answer are required." };
  }
  if (!sources || sources.length > 1) return { error: "The link must be one http(s) address, or empty." };
  if (!MONTH.test(month)) return { error: "Add the month they gave permission, like 2026-12." };

  const { error } = await supabase.from("stories").insert({
    type: "letter",
    person,
    description,
    what_tried: question,
    what_happened: answer,
    sources: sources.length > 0 ? sources : null,
    permission_date: `${month}-01`,
    status: publish ? "approved" : "pending",
    approved_at: publish ? new Date().toISOString() : null,
  });
  // Until 0005_letters.sql runs, the database has neither the columns
  // (PGRST204 from the API, 42703 from Postgres) nor the type.
  if (error && (error.code === "PGRST204" || error.code === "42703" || error.message.includes("stories_type_check"))) {
    return { error: "The database doesn't take letters yet (migration 0005 hasn't run)." };
  }
  if (error) return { error: error.message };

  refresh();
  return { ok: publish ? "Published." : "Saved to the pending queue." };
}

// ---------------------------------------------------------------------------
// Weekly prompts
// ---------------------------------------------------------------------------

export async function createPrompt(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await requireAdmin();
  const promptText = text(formData, "text");
  const weekStart = text(formData, "week_start");
  if (!promptText || !weekStart) return { error: "Prompt text and week are required." };

  const { data, error } = await supabase
    .from("prompts")
    .insert({ text: promptText, week_start: weekStart })
    .select("id")
    .single();
  if (error) return { error: error.message };

  if (formData.get("make_active") === "on") {
    const { error: activeError } = await supabase.rpc("set_active_prompt", { p_prompt_id: data.id });
    if (activeError) return { error: activeError.message };
  }

  refresh();
  return { ok: "Prompt added." };
}

export async function setActivePrompt(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const supabase = await requireAdmin();
  const { error } = await supabase.rpc("set_active_prompt", { p_prompt_id: text(formData, "id") });
  if (error) return { error: error.message };
  refresh();
  return { ok: "Active." };
}
