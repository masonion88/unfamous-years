import Link from "next/link";
import { StoryCard } from "@/components/StoryCard";
import { getActivePrompt, getFeed, isConfigured } from "@/lib/feed";
import { STORY_TYPES, type StoryType, weekOf } from "@/lib/stories";

type Filter = StoryType | "all";

const TRIED_TOO_HINT = "Tried something like it? Tap “I tried something too.”";

const TABS: { key: Filter; label: string; note: string }[] = [
  { key: "all", label: "All", note: TRIED_TOO_HINT },
  { key: "community", label: "Community", note: "Anonymous posts from anyone." },
  { key: "long_view", label: "Long view", note: "People over 60 looking back on things they tried." },
  {
    key: "famous",
    label: "Famous",
    note: "The unglamorous years of well-known people, with sources. Context, not proof.",
  },
];

const FAMOUS_LINK = "Read the unglamorous years of well-known people →";

/** A blank index card, stamped with this week, waiting to be filled in. */
function EmptyState({ filter, moreFamous }: { filter: Filter; moreFamous: boolean }) {
  const copy =
    filter === "famous"
      ? { title: "No famous stories yet.", body: null }
      : filter === "long_view"
        ? {
            title: "Nobody over 60 has shared yet.",
            body: "If that's you, yours could be the first here. Share something you tried and pick 60+ as your age.",
          }
        : {
            title: "Nobody's posted this week yet.",
            body: "Yours could be the first small thing: a class you went to once, a song nobody heard, a thing you started and quit.",
          };

  return (
    <div className="index-card empty-state">
      <div className="index-card-head">
        <p className="eyebrow">{TABS.find((tab) => tab.key === filter && filter !== "all")?.label ?? "Community"}</p>
        <p className="stamp">Week of {weekOf(new Date().toISOString())}</p>
      </div>
      <p className="empty-title">{copy.title}</p>
      {copy.body && (
        <>
          <p className="card-story empty-body">{copy.body}</p>
          <Link href="/submit" className="button">
            Share something you tried
          </Link>
        </>
      )}
      {moreFamous && (
        <p className="empty-more">
          <Link href="/?type=famous" className="text-link">
            {FAMOUS_LINK}
          </Link>
        </p>
      )}
    </div>
  );
}

export default async function FeedPage({ searchParams }: PageProps<"/">) {
  const { type } = await searchParams;
  const filter: Filter = STORY_TYPES.includes(type as StoryType) ? (type as StoryType) : "all";

  const [prompt, { stories, moreFamous }] = await Promise.all([getActivePrompt(), getFeed(filter)]);
  const note = TABS.find((tab) => tab.key === filter)?.note;
  // The tried-too hint only makes sense once there's something to tap.
  const showNote = note && !(note === TRIED_TOO_HINT && stories.length === 0);

  return (
    <main className="wrap">
      <section className="intro">
        <h1>
          Anonymous stories of small attempts. <span className="nowrap">Every one counts.</span>
        </h1>
      </section>

      {prompt && (
        <section className="prompt" aria-label="This week's prompt">
          <p className="eyebrow">This week&apos;s prompt</p>
          <p className="prompt-text">{prompt.text}</p>
          <Link href="/submit?prompt=1" className="text-link">
            Answer it →
          </Link>
        </section>
      )}

      <nav className="tabs" aria-label="Filter stories">
        {TABS.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key === "all" ? "/" : `/?type=${tab.key}`}
            className="tab"
            aria-current={tab.key === filter ? "page" : undefined}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      {showNote && <p className="tab-note">{note}</p>}

      {!isConfigured() && (
        <p className="notice error">
          Supabase isn&apos;t configured yet. Copy <code>.env.example</code> to{" "}
          <code>.env.local</code> and fill it in.
        </p>
      )}

      {stories.length === 0 ? (
        <EmptyState filter={filter} moreFamous={moreFamous} />
      ) : (
        <>
          <ul className="feed">
            {stories.map((story) => (
              <li key={story.id}>
                <StoryCard story={story} />
              </li>
            ))}
          </ul>
          {moreFamous && (
            <p className="feed-more">
              <Link href="/?type=famous" className="text-link">
                {FAMOUS_LINK}
              </Link>
            </p>
          )}
        </>
      )}
    </main>
  );
}
