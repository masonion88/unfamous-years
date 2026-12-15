import Link from "next/link";
import { EmptyCard, EmptyStrip } from "@/components/EmptyStrip";
import { IntroRow } from "@/components/IntroRow";
import { Masthead } from "@/components/Masthead";
import { PageHeader } from "@/components/PageHeader";
import { PromptBand } from "@/components/PromptBand";
import { type PileFilter, PileFilters, PileNote, StoryGrid, StoryPile } from "@/components/StoryPile";
import { getActivePrompt, getFeed, isConfigured } from "@/lib/feed";
import { STORY_TYPES, type StoryType, weekOf } from "@/lib/stories";

const ME_TOO_HINT = "Tried something like it? Tap “me too.”";

/** What each filter shows, under the filters. */
const NOTES: Record<PileFilter, string> = {
  all: ME_TOO_HINT,
  community: "Anonymous scraps from anyone.",
  long_view: "People over 60 looking back on things they tried.",
  famous: "The unglamorous years of well-known people, with sources. Context, not proof.",
};

/** What an empty pile says, per filter. */
const EMPTY: Record<PileFilter, { message: string; invite: boolean }> = {
  all: {
    message: "Nobody's slipped one in this week yet. Yours could be the first small thing.",
    invite: true,
  },
  community: {
    message: "Nobody's slipped one in this week yet. Yours could be the first small thing.",
    invite: true,
  },
  long_view: {
    message:
      "Nobody over 60 has slipped one in yet. If that's you, yours could be the first. Pick 60+ as your age range.",
    invite: true,
  },
  famous: { message: "No clippings yet.", invite: false },
};

const MORE_FAMOUS = "Read the unglamorous years of well-known people →";

export default async function FeedPage({ searchParams }: PageProps<"/">) {
  const { type } = await searchParams;
  const filter: PileFilter = STORY_TYPES.includes(type as StoryType) ? (type as StoryType) : "all";

  const [prompt, { stories, moreFamous, empty }] = await Promise.all([
    getActivePrompt(),
    getFeed(filter),
  ]);
  const week = weekOf(new Date().toISOString());
  // The me-too hint only makes sense once there's something to tap.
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
        </StoryPile>
      </main>
    </>
  );
}
