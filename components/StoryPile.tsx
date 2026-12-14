import { MarkerNote } from "./MarkerNote";
import { type PileStory, StoryStrip } from "./StoryStrip";

/**
 * The pile's grid. Stories stay in the order given; this only decides the
 * render-order variants: every 5th community story is inverse, and about 1
 * strip in 4 gets tape. Rotation (1 strip in 3) is done in CSS.
 */
export function StoryGrid({ stories }: { stories: PileStory[] }) {
  let community = 0;
  return (
    <div className="pile-grid">
      {stories.map((story, i) => {
        if (story.type === "community") community++;
        const inverse = story.type === "community" && community % 5 === 0;
        return <StoryStrip key={story.id} story={story} inverse={inverse} tape={i % 4 === 1} />;
      })}
    </div>
  );
}

/** "The pile": boxed section head, one marker note, then the grid. */
export function StoryPile({
  id = "pile",
  title = "The pile",
  note = "unedited. real people.",
  caption,
  stories,
  children,
}: {
  id?: string;
  title?: string;
  note?: string;
  /** A small line under the heading row (used by /design-preview). */
  caption?: string;
  stories?: PileStory[];
  /** Shown instead of the grid, e.g. the empty-state strip. */
  children?: React.ReactNode;
}) {
  return (
    <section className="pile" aria-labelledby={`${id}-heading`}>
      <div className="pile-head">
        <h2 id={`${id}-heading`} className="section-head">
          {title}
        </h2>
        {note && <MarkerNote>{note}</MarkerNote>}
      </div>
      {caption && <p className="pile-caption">{caption}</p>}
      {children ? <div className="pile-grid">{children}</div> : <StoryGrid stories={stories ?? []} />}
    </section>
  );
}
