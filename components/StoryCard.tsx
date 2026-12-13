import type { FeedStory } from "@/lib/feed";
import { TriedTooButton } from "./TriedTooButton";

const TYPE_LABEL = { community: "Community", long_view: "Long view", famous: "Famous" } as const;

function hostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function StoryCard({ story }: { story: FeedStory }) {
  const attribution =
    story.type === "long_view" ? [story.person, story.period].filter(Boolean).join(", ") : null;

  return (
    <article className="card">
      <div className="card-meta">
        <span className={`pill ${story.type}`}>{TYPE_LABEL[story.type]}</span>
        {story.tag && <span>{story.tag}</span>}
        {story.type === "long_view" && <span>looking back, 60+</span>}
        {attribution && <span>{attribution}</span>}
      </div>

      {story.type === "famous" && (
        <div className="card-person-block">
          <p className="card-person">{story.person}</p>
          {/* Labelled so a span like "1918–1938" isn't read as a lifespan. */}
          {story.period && <p className="card-period">Years in this story: {story.period}</p>}
        </div>
      )}

      {story.prompt && (
        <p className="small muted" style={{ margin: "0 0 6px" }}>
          Answering: “{story.prompt.text}”
        </p>
      )}

      <p className="card-tried">{story.what_tried}</p>

      {story.what_happened &&
        (story.type === "famous" ? (
          // The payoff stays a quiet aside, never the punchline.
          <p className="card-later">Later: {story.what_happened}</p>
        ) : (
          <p className="card-happened">
            <strong>What happened: </strong>
            {story.what_happened}
          </p>
        ))}

      {story.type === "famous" && story.sources && story.sources.length > 0 && (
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
