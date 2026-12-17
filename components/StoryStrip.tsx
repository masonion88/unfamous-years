import { Fragment } from "react";
import type { FeedStory } from "@/lib/feed";
import { catalogLabel, charCount, longViewLabel, permissionLine } from "@/lib/stories";
import { ReadTheRest } from "./ReadTheRest";
import { TriedTooButton } from "./TriedTooButton";

/** Community stories longer than this get a wide strip (DESIGN.md, Broken grid). */
export const WIDE_OVER = 140;

/** A story as the pile shows it. */
export type PileStory = FeedStory;

export type StripOptions = {
  /**
   * Every 5th community story, counted in render order by the caller. A
   * chosen paper overrides it: only plain strips go inverse.
   */
  inverse?: boolean;
  /** About 1 strip in 4 carries decorative tape. */
  tape?: boolean;
  /** Grid spans, from the pile (StoryGrid). */
  className?: string;
};

const withClass = (base: string, extra?: string) => (extra ? `${base} ${extra}` : base);

export function isWide(story: FeedStory): boolean {
  return story.type === "long_view" || (story.type === "community" && charCount(story.what_tried) > WIDE_OVER);
}

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

/** `No. 0412 / creative / answering the prompt`, shown in capitals by CSS. */
function catalogLine(story: PileStory): string {
  return [
    story.catalog_no !== null && catalogLabel(story.catalog_no),
    story.tag,
    story.prompt && "answering the prompt",
  ]
    .filter(Boolean)
    .join(" / ");
}

/** Decoration shared by every strip: tape, and the SAME HERE corner. */
function Decoration({ tape }: { tape?: boolean }) {
  return (
    <>
      {tape && <span className="tape" aria-hidden="true" />}
      {/* Hidden until the strip's stamp button is pressed (app/components.css). */}
      <span className="stamp-mark" aria-hidden="true">
        Same here
      </span>
    </>
  );
}

/**
 * A clipping (DESIGN.md, Components > Story strip > Clipping): a small
 * newsprint insert with a torn top edge. The name, the years and the first 3
 * lines of the story; "Read the rest" opens the story in place, with the
 * sources and the stamp as a small text button. No SAME HERE corner: the
 * pressed stamp says it.
 */
function Clipping({ story, tape, className }: { story: PileStory } & StripOptions) {
  return (
    <article className={withClass("strip strip-clipping", className)}>
      {/* The torn newsprint, drawn behind the text (components.css). */}
      <span className="clipping-paper" aria-hidden="true" />
      {tape && <span className="tape" aria-hidden="true" />}
      <h3 className="clipping-name">{story.person}</h3>
      {/* Labelled so a span like "1918–1938" isn't read as a lifespan. */}
      {story.period && (
        <p className="clipping-meta">
          Years in this story: <Decades text={story.period} />
        </p>
      )}
      <ReadTheRest
        name={story.person ?? "this"}
        story={<Unbroken text={story.what_tried} />}
        // The payoff stays a quiet aside, never the punchline.
        later={
          story.what_happened && (
            <p className="strip-later">
              Later: <Unbroken text={story.what_happened} />
            </p>
          )
        }
      >
        {story.sources && story.sources.length > 0 && <Sources urls={story.sources} />}
        <TriedTooButton storyId={story.id} initialCount={story.tried_too_count} small />
      </ReadTheRest>
    </article>
  );
}

/**
 * A letter (DESIGN.md, Components > Story strip > Letter): the question, their
 * answer exactly as sent, then who wrote it and when they said it could be
 * shared. Two columns wide from 760px, like the long view.
 */
function Letter({ story, tape, className }: { story: PileStory } & StripOptions) {
  const site = story.sources?.[0];
  return (
    <article className={withClass("strip strip-letter", className)}>
      <Decoration tape={tape} />
      <p className="strip-top">
        <span className="letter-chip">Letter</span>
      </p>
      <p className="letter-question">
        <span className="letter-q">Q:</span> <Unbroken text={story.what_tried} />
      </p>
      {/* Their words as sent, never edited: line breaks and blank lines kept. */}
      <p className="strip-story letter-answer">
        <Unbroken text={story.what_happened ?? ""} />
      </p>
      <p className="letter-signature">
        {/* The dash stays with the name. */}
        {"\u2014\u00a0"}
        <strong>
          {site ? (
            <a href={site} target="_blank" rel="noopener noreferrer" title={hostname(site)}>
              {story.person}
            </a>
          ) : (
            story.person
          )}
        </strong>
        {story.description && <>, {story.description}</>}
      </p>
      {story.permission_date && <p className="letter-permission">{permissionLine(story.permission_date)}</p>}
      <TriedTooButton storyId={story.id} initialCount={story.tried_too_count} />
    </article>
  );
}

/**
 * Text that never breaks inside a word: a hyphenated word ("non-fiction")
 * and a word with a spaced dash after it ("it -") each stay on one line, so
 * no line starts with a dash. The characters are exactly the text's.
 */
function Unbroken({ text }: { text: string }) {
  return text.split(/(\S+-\S+|\S+ -(?= ))/).map((piece, i) =>
    i % 2 === 1 ? (
      <span key={i} className="nowrap">
        {piece}
      </span>
    ) : (
      piece
    ),
  );
}

/**
 * One story in the pile (DESIGN.md, Components > Story strip). The variant
 * follows the story: clippings for famous stories, letters for letters, wide
 * for long-view stories and community stories over 140 characters, inverse
 * when the caller says so.
 */
export function StoryStrip({ story, inverse, tape, className }: { story: PileStory } & StripOptions) {
  if (story.type === "famous") return <Clipping story={story} tape={tape} className={className} />;
  if (story.type === "letter") return <Letter story={story} tape={tape} className={className} />;

  const longView = story.type === "long_view";
  // Paper is for community stories only (the database enforces it too).
  const paper = story.type === "community" ? story.paper : null;
  const classes = [
    "strip",
    isWide(story) && "strip-wide",
    longView && "strip-long-view",
    paper && `strip-paper strip-paper-${paper}`,
    inverse && !longView && !paper && "strip-inverse",
    className,
  ].filter(Boolean);

  return (
    <article className={classes.join(" ")}>
      {/* The receipt draws its torn outline in a layer of its own (components.css). */}
      {paper === "receipt" && <span className="receipt-outline" aria-hidden="true" />}
      <Decoration tape={tape} />
      {longView ? (
        <p className="strip-top long-view-label">
          {longViewLabel(story).map((part, i) => (
            <Fragment key={i}>
              {/* The slash stays on the line it ends. */}
              {i > 0 && "\u00a0/ "}
              <Decades text={part} />
            </Fragment>
          ))}
        </p>
      ) : (
        <p className="strip-top strip-meta">{catalogLine(story)}</p>
      )}
      <p className="strip-story">{story.what_tried}</p>
      {story.what_happened && (
        <p className="strip-later">
          <span className="strip-later-label">What happened: </span>
          {story.what_happened}
        </p>
      )}
      <TriedTooButton storyId={story.id} initialCount={story.tried_too_count} />
    </article>
  );
}

/**
 * Every source, numbered in the order given: "Sources: 1 · 2 · 3". Each
 * number is a 44px tap target; its accessible name and tooltip say which site
 * it opens.
 */
function Sources({ urls }: { urls: string[] }) {
  return (
    <p className="clipping-sources">
      <span className="clipping-sources-label">{urls.length === 1 ? "Source:" : "Sources:"}</span>
      {urls.map((url, i) => (
        // The dot stays with the number before it, so a line can end on a
        // dot (like a comma) but never start with one.
        <span key={url} className="source-item">
          <a
            href={url}
            className="source-link"
            target="_blank"
            rel="noopener noreferrer nofollow"
            aria-label={`Source ${i + 1}: ${hostname(url)}`}
            title={hostname(url)}
          >
            {i + 1}
          </a>
          {i < urls.length - 1 && (
            <span className="source-dot" aria-hidden="true">
              ·
            </span>
          )}
        </span>
      ))}
    </p>
  );
}

/**
 * Text for the uppercase long-view label, with a decade's plural "s" kept
 * lowercase: "THE 1970s", not "THE 1970S".
 */
function Decades({ text }: { text: string }) {
  return text.split(/(?<=\d)(s)\b/).map((piece, i) =>
    i % 2 === 1 ? (
      <span key={i} className="long-view-plural">
        {piece}
      </span>
    ) : (
      piece
    ),
  );
}
