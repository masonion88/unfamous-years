import Link from "next/link";
import { cloneElement, isValidElement } from "react";
import { DESKTOP, gridPlaces, type Placement, type StripKind, TABLET } from "@/lib/pile-layout";
import type { StoryType } from "@/lib/stories";
import { HandNote, type HandNoteName } from "./HandNote";
import { isWide, type PileStory, StoryStrip } from "./StoryStrip";

function stripKind(story: PileStory): StripKind {
  if (story.type === "famous") return "clipping";
  if (story.type === "letter") return "letter";
  return isWide(story) ? "wide" : "scrap";
}

/** The grid classes for a strip's place (lib/pile-layout.ts, app/components.css). */
export function placeClasses(tablet: Placement, desktop: Placement): string {
  return [
    `span-t-${tablet.span}`,
    tablet.start && `start-t-${tablet.start}`,
    `span-d-${desktop.span}`,
    desktop.start && `start-d-${desktop.start}`,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * The pile's grid. Stories stay in the order given; this decides the
 * render-order variants: where each strip sits in the broken grid,
 * every 5th community story inverse, and tape on about 1 strip in 4.
 * Rotation (1 strip in 3, and every clipping a little) is done in CSS.
 * `lead` is a strip that goes first (the All view's empty-state strip); it
 * takes a `className` for its place.
 */
export function StoryGrid({
  stories,
  lead,
}: {
  stories: PileStory[];
  lead?: React.ReactElement<{ className?: string }> | false | null;
}) {
  const offset = lead ? 1 : 0;
  const kinds: StripKind[] = [...(lead ? ["scrap" as const] : []), ...stories.map(stripKind)];
  const tablet = gridPlaces(kinds, TABLET);
  const desktop = gridPlaces(kinds, DESKTOP);
  const spans = (i: number) => placeClasses(tablet[i], desktop[i]);
  let community = 0;
  return (
    <div className="pile-grid">
      {isValidElement(lead) && cloneElement(lead, { className: spans(0) })}
      {stories.map((story, i) => {
        if (story.type === "community") community++;
        const inverse = story.type === "community" && community % 5 === 0;
        return (
          <StoryStrip
            key={story.id}
            story={story}
            inverse={inverse}
            tape={(i + offset) % 4 === 1}
            className={spans(i + offset)}
          />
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
