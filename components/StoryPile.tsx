import Link from "next/link";
import type { StoryType } from "@/lib/stories";
import { HandNote, type HandNoteName } from "./HandNote";
import { type PileStory, StoryStrip } from "./StoryStrip";

/**
 * The pile's grid. Stories stay in the order given; this only decides the
 * render-order variants: every 5th community story is inverse, and about 1
 * strip in 4 gets tape. Rotation (1 strip in 3) is done in CSS. `lead` is a
 * strip that goes first (the All view's empty-state strip).
 */
export function StoryGrid({ stories, lead }: { stories: PileStory[]; lead?: React.ReactNode }) {
  const offset = lead ? 1 : 0;
  let community = 0;
  return (
    <div className="pile-grid">
      {lead}
      {stories.map((story, i) => {
        if (story.type === "community") community++;
        const inverse = story.type === "community" && community % 5 === 0;
        return (
          <StoryStrip key={story.id} story={story} inverse={inverse} tape={(i + offset) % 4 === 1} />
        );
      })}
    </div>
  );
}

/** The pile's filters: "all", then one per kind of story. */
export type PileFilter = "all" | StoryType;

export const PILE_FILTERS: { key: PileFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "community", label: "Community" },
  { key: "long_view", label: "Long view" },
  { key: "famous", label: "Clippings" },
  { key: "letter", label: "Letters" },
];

/** Which part of the pile to show: tag-chip links, the current one filled. */
export function PileFilters({ current }: { current: PileFilter }) {
  return (
    <nav className="pile-filters" aria-label="Filter the pile">
      {PILE_FILTERS.map((filter) => (
        <Link
          key={filter.key}
          href={filter.key === "all" ? "/" : `/?type=${filter.key}`}
          className="pile-filter"
          aria-current={filter.key === current ? "page" : undefined}
        >
          {filter.label}
        </Link>
      ))}
    </nav>
  );
}

/** A small plain line in the pile: what a filter shows, or a hint. */
export function PileNote({ children }: { children: React.ReactNode }) {
  return <p className="pile-note">{children}</p>;
}

/**
 * A section of the pile: the boxed section head and one hand note, then the
 * caller's contents (filters, notes, the grid), 28px apart. `note={null}`
 * leaves the hand note out.
 */
export function StoryPile({
  id = "pile",
  title = "The pile",
  note = "pile",
  children,
}: {
  id?: string;
  title?: string;
  note?: HandNoteName | null;
  children: React.ReactNode;
}) {
  return (
    <section className="pile" aria-labelledby={`${id}-heading`}>
      <div className="pile-head">
        <h2 id={`${id}-heading`} className="section-head">
          {title}
        </h2>
        {note && <HandNote note={note} />}
      </div>
      {children}
    </section>
  );
}
