import type { FeedStory } from "@/lib/feed";
import { weekOf } from "@/lib/stories";
import { TriedTooButton } from "./TriedTooButton";

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function Kicker({ label, tag }: { label: string; tag: string | null }) {
  return (
    <p className="eyebrow">
      {label}
      {tag && <> · {tag}</>}
    </p>
  );
}

/** Famous stories are open paper between hairlines, not cards. */
function FamousEntry({ story }: { story: FeedStory }) {
  return (
    <article className="famous-entry">
      <Kicker label="Famous" tag={story.tag} />
      <p className="famous-person">{story.person}</p>
      {/* Labelled so a span like "1918–1938" isn't read as a lifespan. */}
      {story.period && <p className="famous-period">Years in this story: {story.period}</p>}

      <p className="card-story">{story.what_tried}</p>

      {/* The payoff stays a quiet aside, never the punchline. */}
      {story.what_happened && <p className="famous-later">Later: {story.what_happened}</p>}

      {story.sources && story.sources.length > 0 && (
        <p className="card-sources">
          Sources:{" "}
          {story.sources.map((url, i) => (
            <span key={url}>
              {i > 0 && " · "}
              <a href={url} target="_blank" rel="noopener noreferrer nofollow">
                {hostname(url)}
              </a>
            </span>
          ))}
        </p>
      )}

      <TriedTooButton storyId={story.id} initialCount={story.tried_too_count} />
    </article>
  );
}

/** Community and long view posts: an index card with a stamp in the corner. */
export function StoryCard({ story }: { story: FeedStory }) {
  if (story.type === "famous") return <FamousEntry story={story} />;

  const longView = story.type === "long_view";
  const attribution = longView ? [story.person, story.period].filter(Boolean).join(", ") : "";

  return (
    <article className="index-card">
      <header className="index-card-head">
        <Kicker label={longView ? "Long view" : "Community"} tag={story.tag} />
        <p className="stamp">{longView ? "Looking back, 60+" : `Week of ${weekOf(story.created_at)}`}</p>
      </header>

      {story.prompt && <p className="card-answering">Answering “{story.prompt.text}”</p>}

      <p className="card-story">{story.what_tried}</p>
      {story.what_happened && (
        <p className="card-story">
          <span className="card-label">What happened: </span>
          {story.what_happened}
        </p>
      )}

      {attribution && <p className="card-attribution">{attribution}</p>}

      <TriedTooButton storyId={story.id} initialCount={story.tried_too_count} />
    </article>
  );
}
