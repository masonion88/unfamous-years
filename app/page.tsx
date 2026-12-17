import type { Metadata } from "next";
import Link from "next/link";
import { EmptyCard, EmptyStrip } from "@/components/EmptyStrip";
import { HandNote } from "@/components/HandNote";
import { IntroRow } from "@/components/IntroRow";
import { Masthead } from "@/components/Masthead";
import { PageHeader } from "@/components/PageHeader";
import { PromptBand } from "@/components/PromptBand";
import { PILE_FILTERS, type PileFilter, PileFilters, PileNote, StoryGrid, StoryPile } from "@/components/StoryPile";
import { getActivePrompt, getFeed, isConfigured } from "@/lib/feed";
import { weekOf } from "@/lib/stories";
import { pageMetadata } from "@/lib/site";

const SAME_HERE_HINT = "Tried something like it? Tap “same here.”";

/** What each filter shows, under the filters. */
const NOTES: Record<PileFilter, string> = {
  all: SAME_HERE_HINT,
  community: "Anonymous scraps from anyone.",
  long_view: "People over 60 looking back on things they tried.",
  famous: "The unglamorous years of well-known people, with sources. Context, not proof.",
  letter: "I emailed them one question. This is what they wrote back, shared with permission.",
};

/** What an empty pile says, per filter. */
const EMPTY: Record<PileFilter, { message: string; invite: boolean }> = {
  all: {
    message: "Nothing on the pile this week yet. Yours could be the first small thing.",
    invite: true,
  },
  community: {
    message: "Nothing on the pile this week yet. Yours could be the first small thing.",
    invite: true,
  },
  long_view: {
    message:
      "Nothing from anyone over 60 yet. If that's you, yours could be the first. Pick 60+ as your age range.",
    invite: true,
  },
  famous: { message: "No clippings yet.", invite: false },
  letter: { message: "No letters yet.", invite: false },
};

const MORE_FAMOUS = "Read the unglamorous years of well-known people →";

/** Each filter's tab title and one-line description. */
const META: Record<PileFilter, { title: string; description: string }> = {
  all: {
    title: "Unfamous Years",
    description:
      "Small, unglamorous attempts count, whether or not they lead anywhere. Read some, then go try something.",
  },
  community: {
    title: "Community · Unfamous Years",
    description: "Anonymous scraps from anyone about something new they tried. Most went nowhere.",
  },
  long_view: {
    title: "Long view · Unfamous Years",
    description: "People over 60 looking back on things they tried, and what those things meant anyway.",
  },
  famous: {
    title: "Clippings · Unfamous Years",
    description: "The unglamorous years of well-known people, with sources. Context, not proof.",
  },
  letter: {
    title: "Letters · Unfamous Years",
    description: "One emailed question about the years before anything worked out, and what people wrote back.",
  },
};

/** The filter a ?type= asks for, if the pile offers it; otherwise All. */
function toFilter(type: string | string[] | undefined): PileFilter {
  return PILE_FILTERS.find((filter) => filter.key !== "all" && filter.key === type)?.key ?? "all";
}

export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const filter = toFilter((await searchParams).type);
  const { title, description } = META[filter];
  return pageMetadata(title, description, filter === "all" ? "/" : `/?type=${filter}`);
}

export default async function FeedPage({ searchParams }: PageProps<"/">) {
  const filter = toFilter((await searchParams).type);

  const [prompt, { stories, moreFamous, empty }] = await Promise.all([
    getActivePrompt(),
    getFeed(filter),
  ]);
  const week = weekOf(new Date().toISOString());
  // The same-here hint only makes sense once there's something to tap.
  const note = filter === "all" && stories.length === 0 ? null : NOTES[filter];

  return (
    <>
      <PageHeader>
        <Masthead />
        <IntroRow />
      </PageHeader>

      <main className="page-main">
        {!isConfigured() && (
          <p className="notice notice-error">
            Supabase isn&apos;t configured yet. Copy <code>.env.example</code> to{" "}
            <code>.env.local</code> and fill it in.
          </p>
        )}

        {prompt && <PromptBand prompt={prompt.text} />}

        <StoryPile>
          <div className="pile-controls">
            <PileFilters current={filter} />
            {note && <PileNote>{note}</PileNote>}
          </div>
          {stories.length === 0 ? (
            <EmptyStrip week={week} {...EMPTY[filter]} />
          ) : (
            // The All view never looks empty: with no community stories it
            // leads with the empty-state strip, then this week's clippings.
            <StoryGrid
              stories={stories}
              lead={empty && <EmptyCard week={week} {...EMPTY[filter]} />}
            />
          )}
          {moreFamous && (
            <p className="pile-more">
              <Link href="/?type=famous" className="text-link">
                {MORE_FAMOUS}
              </Link>
            </p>
          )}
          <HandNote note="end" />
        </StoryPile>
      </main>
    </>
  );
}
