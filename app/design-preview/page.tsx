import type { Metadata } from "next";
import { EmptyStrip } from "@/components/EmptyStrip";
import { IntroRow } from "@/components/IntroRow";
import { Masthead } from "@/components/Masthead";
import { PageHeader } from "@/components/PageHeader";
import { PromptBand } from "@/components/PromptBand";
import { PileNote, StoryGrid, StoryPile } from "@/components/StoryPile";
import type { PileStory } from "@/components/StoryStrip";
import { SubmitIntro } from "@/components/SubmitIntro";
import { getActivePrompt, getFeed } from "@/lib/feed";
import { mixFeed, weekOf } from "@/lib/stories";
import { DemoSubmitForm } from "./DemoSubmitForm";
import { PressSamples } from "./PressSamples";
import { paperSamples, sampleStories } from "./samples";

// Every component and state on one page, including ones the live site rarely
// shows (pressed, inverse, empty, RECEIVED), without writing anything. Not
// linked from anywhere, and kept out of search engines.
export const metadata: Metadata = {
  title: "Design preview · Unfamous Years",
  robots: { index: false, follow: false },
};

const FALLBACK_PROMPT = "What was the first thing you remember loving to do?";

export default async function DesignPreviewPage() {
  // Read only: the live prompt and the seeded famous stories.
  const [prompt, { stories: famous }] = await Promise.all([getActivePrompt(), getFeed("famous")]);
  const promptText = prompt?.text ?? FALLBACK_PROMPT;

  // Preview ids aren't UUIDs, so a tap here never reaches a real story.
  const clippings = (prefix: string): PileStory[] =>
    famous.map((story, i) => ({ ...story, id: `preview-${prefix}-${i}` }));
  const pile = mixFeed(sampleStories(promptText), clippings("famous").slice(0, 3));

  return (
    <>
      <PressSamples />
      <PageHeader>
        <p className="preview-note">
          Design preview, not linked from the site. Sample community stories are made up; the
          clippings are the seeded famous stories. Taps and the form here never reach the database.
        </p>
        <Masthead />
        <IntroRow />
      </PageHeader>

      <main className="page-main">
        <PromptBand prompt={promptText} />

        <StoryPile>
          <PileNote>
            Samples: wide, very short, a long top line, inverse, long view, clippings, and each
            paper. The 10th community scrap would be inverse, but its sticky note wins.
          </PileNote>
          <StoryGrid stories={pile} />
        </StoryPile>

        <StoryPile id="pile-papers" title="Every paper" note="">
          <PileNote>
            Preview: one scrap on plain paper, then on a receipt, notebook, index card and sticky
            note. Receipt and sticky note are shown pressed.
          </PileNote>
          <StoryGrid stories={paperSamples()} />
        </StoryPile>

        <StoryPile id="pile-empty" note="">
          <PileNote>Preview: the pile with nothing in it this week.</PileNote>
          <EmptyStrip week={weekOf(new Date().toISOString())} />
        </StoryPile>

        <div className="submit-layout">
          <SubmitIntro as="h2" prompt={promptText} />
          <DemoSubmitForm />
        </div>

        <StoryPile id="pile-clippings" title="Every clipping" note="">
          <PileNote>Preview: all {famous.length} seeded famous stories.</PileNote>
          <StoryGrid stories={clippings("clip")} />
        </StoryPile>
      </main>
    </>
  );
}
