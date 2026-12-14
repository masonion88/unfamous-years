import type { Metadata } from "next";
import { EmptyStrip } from "@/components/EmptyStrip";
import { IntroRow } from "@/components/IntroRow";
import { IssueBar } from "@/components/IssueBar";
import { Masthead } from "@/components/Masthead";
import { PromptBand } from "@/components/PromptBand";
import { SiteFooter } from "@/components/SiteFooter";
import { StoryPile } from "@/components/StoryPile";
import type { PileStory } from "@/components/StoryStrip";
import { SubmitIntro } from "@/components/SubmitIntro";
import { getActivePrompt, getFeed } from "@/lib/feed";
import { mixFeed, weekOf } from "@/lib/stories";
import { DemoSubmitForm } from "./DemoSubmitForm";
import { PressSamples } from "./PressSamples";
import { sampleStories } from "./samples";

// Temporary: the calm xerox components before they go into the real pages.
// Not linked from anywhere, and kept out of search engines.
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

  const now = new Date().toISOString();

  return (
    <main className="design-preview page-frame">
      <PressSamples />
      <p className="preview-note">
        Design preview, not linked from the site. Sample community stories are made up; the
        clippings are the seeded famous stories. Taps here never reach the database.
      </p>

      <header className="page-header">
        <IssueBar issue={7} week={weekOf(now, new Date(), true)} />
        <Masthead />
        <IntroRow />
      </header>

      <PromptBand prompt={promptText} />

      <StoryPile stories={pile} />

      <StoryPile id="pile-empty" title="The pile" note="" caption="Preview: the pile with nothing in it this week">
        <EmptyStrip week={weekOf(now)} />
      </StoryPile>

      <section className="submit-layout" aria-label="Slip one in">
        <SubmitIntro as="h2" />
        <DemoSubmitForm />
      </section>

      <StoryPile
        id="pile-clippings"
        title="Every clipping"
        note=""
        caption={`Preview: all ${famous.length} seeded famous stories`}
        stories={clippings("clip")}
      />

      <SiteFooter />
    </main>
  );
}
