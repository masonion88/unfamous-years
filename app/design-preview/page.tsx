import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmptyCard, EmptyStrip } from "@/components/EmptyStrip";
import { HandNote } from "@/components/HandNote";
import { IntroRow } from "@/components/IntroRow";
import { Masthead } from "@/components/Masthead";
import { PageHeader } from "@/components/PageHeader";
import { PromptBand } from "@/components/PromptBand";
import { PileNote, StoryGrid, StoryPile } from "@/components/StoryPile";
import type { PileStory } from "@/components/StoryStrip";
import { SubmitIntro } from "@/components/SubmitIntro";
import { getActivePrompt, getFeed } from "@/lib/feed";
import { issueNumber, mixPile, weekOf, withInserts } from "@/lib/stories";
import { FAMOUS_STORIES } from "@/scripts/famous-stories.mjs";
import { DemoDelete } from "./DemoDelete";
import { DemoSubmitForm } from "./DemoSubmitForm";
import { PressSamples } from "./PressSamples";
import { paperSamples, sampleStories, seededLetters } from "./samples";

// Every component and state on one page, including ones the live site rarely
// shows (pressed, inverse, empty, RECEIVED), without writing anything. Not
// linked from anywhere, and kept out of search engines.
export const metadata: Metadata = {
  title: "Design preview · Unfamous Years",
  description: "Every Unfamous Years component and state, with sample stories. Development only.",
  robots: { index: false, follow: false },
};

const FALLBACK_PROMPT = "What was the first thing you remember loving to do?";

export default async function DesignPreviewPage() {
  // Development only: production builds (Vercel included) answer with the 404.
  if (process.env.NODE_ENV === "production") notFound();

  // Read only: the live prompt and the seeded famous stories.
  const [prompt, { stories: famous }] = await Promise.all([getActivePrompt(), getFeed("famous")]);
  const promptText = prompt?.text ?? FALLBACK_PROMPT;

  // Preview ids aren't UUIDs, so a tap here never reaches a real story.
  const clippings = (prefix: string): PileStory[] =>
    famous.map((story, i) => ({ ...story, id: `preview-${prefix}-${i}` }));
  const pile = withInserts(sampleStories(promptText), clippings("famous").slice(0, 3));

  // The All view with few or no community stories, mixed by the live rule
  // with this week's pick of the real clippings (re-ided after the pick, so
  // it matches the live site's).
  const week = weekOf(new Date().toISOString());
  const preview = (prefix: string, stories: PileStory[]): PileStory[] =>
    stories.map((story, i) => ({ ...story, id: `preview-${prefix}-${i}` }));
  // Letters are the seeded ones; the live pick can differ, because the week's
  // shuffle starts from the database's ids.
  const atZero = mixPile([], famous, issueNumber(), seededLetters());
  const three = sampleStories(promptText)
    .filter((story) => story.type === "community")
    .slice(0, 3);
  const atThree = mixPile(three, famous, issueNumber(), seededLetters());

  // Every clipping's sources as the seed lists them (scripts/famous-stories.mjs),
  // which can be ahead of the live rows until they're updated to match.
  const seededSources = new Map(FAMOUS_STORIES.map((s) => [s.person, s.sources]));
  const withSeedSources = (stories: PileStory[]): PileStory[] =>
    stories.map((story) => ({ ...story, sources: (story.person && seededSources.get(story.person)) || story.sources }));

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
          <HandNote note="end" />
        </StoryPile>

        <StoryPile id="pile-papers" title="Every paper" note={null}>
          <PileNote>
            Preview: one scrap on plain paper, then on a receipt, notebook, index card and sticky
            note. Receipt and sticky note are shown pressed.
          </PileNote>
          <StoryGrid stories={paperSamples()} />
        </StoryPile>

        <StoryPile id="pile-at-zero" title="The pile at 0" note={null}>
          <PileNote>
            Preview: the All view with no community stories. The empty-state strip, then the
            week&apos;s letter, then this week&apos;s 8 clippings: at least 2 went nowhere, one
            of them within the first 3.
          </PileNote>
          <StoryGrid stories={preview("zero", atZero.stories)} lead={<EmptyCard week={week} />} />
        </StoryPile>

        <StoryPile id="pile-at-three" title="The pile at 3" note={null}>
          <PileNote>
            Preview: the All view with 3 community stories. The scraps lead, newest first, and
            the week&apos;s letter and 5 of this week&apos;s clippings (to make 8 strips, at
            least 2 of which went nowhere) sit between them as inserts, the rest after them.
          </PileNote>
          <StoryGrid stories={preview("three", atThree.stories)} />
        </StoryPile>

        <StoryPile id="pile-empty" note={null}>
          <PileNote>Preview: the Community or Long view filter with nothing in it.</PileNote>
          <EmptyStrip week={week} />
        </StoryPile>

        <div className="submit-layout">
          <SubmitIntro as="h2" prompt={promptText} />
          <DemoSubmitForm />
        </div>

        <section className="admin-section" aria-labelledby="admin-delete-head">
          <h2 id="admin-delete-head" className="section-head">
            Admin: delete permanently
          </h2>
          <p className="muted small">
            Preview: the first press asks, with the catalog number or the first few words. Delete
            here sends nothing.
          </p>
          <DemoDelete />
        </section>

        <StoryPile id="pile-letters" title="Every letter" note={null}>
          <PileNote>
            Preview: the {seededLetters().length} seeded letters (scripts/letters.mjs), not yet on the
            live site. Each answer is exactly as sent.
          </PileNote>
          <StoryGrid stories={seededLetters()} />
        </StoryPile>

        <StoryPile id="pile-clippings" title="Every clipping" note={null}>
          <PileNote>
            Preview: all {famous.length} seeded famous stories, with every source the seed lists.
          </PileNote>
          <StoryGrid stories={withSeedSources(clippings("clip"))} />
        </StoryPile>
      </main>
    </>
  );
}
