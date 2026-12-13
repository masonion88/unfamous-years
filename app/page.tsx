import Link from "next/link";
import { StoryCard } from "@/components/StoryCard";
import { getActivePrompt, getFeed, isConfigured } from "@/lib/feed";
import { STORY_TYPES, type StoryType } from "@/lib/stories";

type Filter = StoryType | "all";

const TABS: { key: Filter; label: string; note?: string }[] = [
  { key: "all", label: "All" },
  { key: "community", label: "Community", note: "Anonymous posts from anyone." },
  { key: "long_view", label: "Long view", note: "People over 60 looking back on things they tried." },
  {
    key: "famous",
    label: "Famous",
    note: "The unglamorous years of well-known people, with sources. Context, not proof.",
  },
];

const FAMOUS_LINK = "Read the unglamorous years of well-known people →";

function EmptyState({ filter, moreFamous }: { filter: Filter; moreFamous: boolean }) {
  if (filter === "famous") {
    return <p className="empty-state">No famous stories yet.</p>;
  }

  const copy =
    filter === "long_view"
      ? {
          title: "Nothing from people over 60 yet.",
          body: "If you're 60 or older, share something you tried and pick 60+ as your age.",
        }
      : {
          title: filter === "community" ? "No posts yet." : "No posts from visitors yet.",
          body: "Yours could be the first. Tiny is fine: a class you went to once, a song nobody heard, a thing you started and quit.",
        };

  return (
    <div className="empty-state">
      <p className="empty-title">{copy.title}</p>
      <p>{copy.body}</p>
      <Link href="/submit" className="button">
        Share something you tried
      </Link>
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

  return (
    <main className="wrap">
      <section className="intro">
        <h1>Small attempts count, even the ones that went nowhere.</h1>
        <p>
          Anonymous stories of things people tried.
          {stories.length > 0 && <> Tried something yourself? Tap “I tried something too.”</>}
        </p>
      </section>

      {prompt && (
        <section className="prompt" aria-label="This week's prompt">
          <div className="prompt-label">This week&apos;s prompt</div>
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
      {note && <p className="tab-note">{note}</p>}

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
