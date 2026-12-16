import type { Metadata } from "next";
import { ActionForm } from "@/components/ActionForm";
import { DeleteStoryButton } from "@/components/DeleteStoryButton";
import { PageHeader } from "@/components/PageHeader";
import { requireAdmin } from "@/lib/admin";
import {
  catalogLabel,
  DELETABLE_TYPES,
  isDeletable,
  permissionLine,
  LONG_VIEW_BANDS,
  PAPER_LABELS,
  PAPERS,
  storyName,
  TAGS,
  type Prompt,
  type Story,
} from "@/lib/stories";
import {
  createFamousStory,
  createLetter,
  createLongViewStory,
  createPrompt,
  deleteStory,
  setActivePrompt,
  signOut,
  updateStory,
} from "./actions";

export const metadata: Metadata = {
  title: "Admin · Unfamous Years",
  description: "The moderation queue for Unfamous Years.",
  robots: { index: false },
};

function nextMonday(): string {
  const d = new Date();
  const day = d.getDay(); // 0 = Sunday
  d.setDate(d.getDate() + (day === 1 ? 0 : (8 - day) % 7));
  return d.toISOString().slice(0, 10);
}

function TagSelect({ value }: { value?: string | null }) {
  return (
    <select
      className="input"
      name="tag"
      defaultValue={value ?? ""}
      aria-label="Tag"
    >
      <option value="">No tag</option>
      {TAGS.map((t) => (
        <option key={t} value={t}>
          {t}
        </option>
      ))}
    </select>
  );
}

/** Community stories only: plain (empty) or one of the four papers. */
function PaperSelect({ value }: { value: string | null }) {
  return (
    <label className="form-field">
      <span className="field-label">Paper</span>
      <select className="input" name="paper" defaultValue={value ?? ""}>
        <option value="">Plain</option>
        {PAPERS.map((paper) => (
          <option key={paper} value={paper}>
            {PAPER_LABELS[paper]}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Famous stories only: marks one whose effort didn't end in success. The All
 * view's fill-in clippings always include some.
 */
function WentNowhereCheckbox({ checked = false }: { checked?: boolean }) {
  return (
    <label className="consent">
      <input type="checkbox" name="went_nowhere" defaultChecked={checked} />
      <span>Went nowhere</span>
    </label>
  );
}

function StoryMeta({ story }: { story: Story }) {
  const community = story.type === "community";
  return (
    <div className="admin-meta">
      <span className="admin-pill">{story.type}</span>
      {community && (
        <span>{story.catalog_no !== null ? catalogLabel(story.catalog_no) : "No number until approved"}</span>
      )}
      {community && <span>· {story.paper ? PAPER_LABELS[story.paper] : "Plain"} paper</span>}
      {story.type === "famous" && story.went_nowhere && <span>· went nowhere</span>}
      {story.age_range && <span>· {story.age_range}</span>}
      <span>{new Date(story.created_at).toLocaleString("en-US")}</span>
      {story.status !== "pending" && <span>· {story.tried_too_count} tried too</span>}
    </div>
  );
}

/** Not for famous clippings, which can only be unpublished. */
function DeleteControl({ story }: { story: Story }) {
  if (!isDeletable(story.type)) return null;
  return <DeleteStoryButton id={story.id} name={storyName(story)} action={deleteStory} />;
}

/** A letter's contents, read-only: it's the writer's own words. */
function LetterText({ story }: { story: Story }) {
  const link = story.sources?.[0];
  return (
    <>
      <p className="admin-text muted">Q: {story.what_tried}</p>
      <p className="admin-text">{story.what_happened}</p>
      <p className="admin-text">
        {"\u2014\u00a0"}
        {story.person}, {story.description}
      </p>
      {link && (
        <p className="admin-text">
          <a href={link} target="_blank" rel="noopener noreferrer">
            {link}
          </a>
        </p>
      )}
      {story.permission_date && <p className="muted small">{permissionLine(story.permission_date)}</p>}
    </>
  );
}

/** A pending or approved letter: it can be published or not, never edited. */
function LetterCard({ story }: { story: Story }) {
  const isPending = story.status === "pending";
  return (
    <li className="admin-card">
      <StoryMeta story={story} />
      <LetterText story={story} />
      <ActionForm action={updateStory}>
        <input type="hidden" name="id" value={story.id} />
        <input type="hidden" name="type" value={story.type} />
        <div className="admin-actions">
          {isPending && (
            <button type="submit" name="intent" value="approve" className="button-primary">
              Approve
            </button>
          )}
          <button type="submit" name="intent" value="reject" className="button-danger">
            {isPending ? "Reject" : "Unpublish"}
          </button>
        </div>
      </ActionForm>
      <DeleteControl story={story} />
    </li>
  );
}

function StoryEditor({ story }: { story: Story }) {
  if (story.type === "letter") return <LetterCard story={story} />;
  const isPending = story.status === "pending";
  const community = story.type === "community";
  return (
    <li className="admin-card">
      <StoryMeta story={story} />
      <ActionForm action={updateStory}>
        <input type="hidden" name="id" value={story.id} />
        <input type="hidden" name="type" value={story.type} />

        {(story.type === "famous" || story.type === "long_view") && (
          <div className="admin-split">
            <input
              className="input"
              type="text"
              name="person"
              defaultValue={story.person ?? ""}
              placeholder={
                story.type === "famous" ? "Person" : "First name (optional)"
              }
              aria-label="Person"
            />
            <input
              className="input"
              type="text"
              name="period"
              defaultValue={story.period ?? ""}
              placeholder={
                story.type === "famous" ? "1993–1999" : "Decade, e.g. 1970s"
              }
              aria-label="Period"
            />
          </div>
        )}

        <textarea
          className="input"
          name="what_tried"
          defaultValue={story.what_tried}
          aria-label="What they tried"
        />
        <textarea
          className="input"
          name="what_happened"
          defaultValue={story.what_happened ?? ""}
          placeholder={
            story.type === "famous"
              ? "Closing line (optional, one short line)"
              : "What happened (optional)"
          }
          aria-label="What happened"
        />
        {story.type === "famous" && (
          <textarea
            className="input"
            name="sources"
            defaultValue={(story.sources ?? []).join("\n")}
            placeholder="Source URLs, one per line"
            aria-label="Sources"
          />
        )}
        <TagSelect value={story.tag} />
        {community && <PaperSelect value={story.paper} />}
        {story.type === "famous" && <WentNowhereCheckbox checked={story.went_nowhere === true} />}

        <div className="admin-actions">
          {isPending ? (
            <>
              <button
                type="submit"
                name="intent"
                value="approve"
                className="button-primary"
              >
                Approve
              </button>
              <button
                type="submit"
                name="intent"
                value="save"
                className="button-secondary"
              >
                Save edits
              </button>
              <button
                type="submit"
                name="intent"
                value="reject"
                className="button-danger"
              >
                Reject
              </button>
            </>
          ) : (
            <>
              <button
                type="submit"
                name="intent"
                value="save"
                className="button-secondary"
              >
                Save edits
              </button>
              <button
                type="submit"
                name="intent"
                value="reject"
                className="button-danger"
              >
                Unpublish
              </button>
            </>
          )}
        </div>
      </ActionForm>
      <DeleteControl story={story} />
    </li>
  );
}

/** A rejected or unpublished story: hidden from the site, kept until deleted. */
function RejectedCard({ story }: { story: Story }) {
  return (
    <li className="admin-card">
      <StoryMeta story={story} />
      {story.type === "letter" ? (
        <LetterText story={story} />
      ) : (
        <>
          <p className="admin-text">{story.what_tried}</p>
          {story.what_happened && <p className="admin-text muted">{story.what_happened}</p>}
        </>
      )}
      <DeleteControl story={story} />
    </li>
  );
}

export default async function AdminPage() {
  const supabase = await requireAdmin();

  const [pendingRes, approvedRes, rejectedRes, promptsRes] = await Promise.all([
    supabase
      .from("stories")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: true }),
    supabase
      .from("stories")
      .select("*")
      .eq("status", "approved")
      .order("approved_at", { ascending: false })
      .limit(30),
    // Famous clippings can't be deleted, so only the types that can are listed.
    supabase
      .from("stories")
      .select("*", { count: "exact" })
      .eq("status", "rejected")
      .in("type", [...DELETABLE_TYPES])
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("prompts")
      .select("*")
      .order("week_start", { ascending: false })
      .limit(20),
  ]);

  const error = pendingRes.error ?? approvedRes.error ?? rejectedRes.error ?? promptsRes.error;
  if (error) throw error;

  const pending = (pendingRes.data ?? []) as Story[];
  const approved = (approvedRes.data ?? []) as Story[];
  const rejected = (rejectedRes.data ?? []) as Story[];
  const rejectedCount = rejectedRes.count ?? rejected.length;
  const prompts = (promptsRes.data ?? []) as Prompt[];

  return (
    <>
      <PageHeader />
      <main className="page-main">
        <div className="admin-head">
          <h1>Admin</h1>
          <form action={signOut}>
            <button type="submit" className="button-secondary">
              Sign out
            </button>
          </form>
        </div>

        <section className="admin-section">
          <h2 className="section-head">Pending ({pending.length})</h2>
          <p className="muted small">
            Reject: names or identifying details (or edit them out), links,
            hate, harassment, sexual content, spam, promotion. Never publish
            suicide or self-harm content. Edit only to remove identifying
            details. Never change what someone meant.
          </p>
          {pending.length === 0 ? (
            <p className="muted">Queue is empty.</p>
          ) : (
            <ul className="admin-list admin-grid">
              {pending.map((s) => (
                <StoryEditor key={s.id} story={s} />
              ))}
            </ul>
          )}
        </section>

        <section className="admin-section">
          <h2 className="section-head">Weekly prompt</h2>
          <div className="admin-grid">
            <div className="admin-card">
              <h3>New prompt</h3>
              <p className="muted small">
                Ask about something people tried, so answers fit the form&apos;s
                “What did you try?” box.
              </p>
              <ActionForm action={createPrompt}>
                <input
                  className="input"
                  type="text"
                  name="text"
                  placeholder="Something you quit."
                  required
                  aria-label="Prompt text"
                />
                <label className="form-field">
                  <span className="field-label">Week starting (Monday)</span>
                  <input
                    className="input"
                    type="date"
                    name="week_start"
                    defaultValue={nextMonday()}
                    required
                  />
                </label>
                <label className="consent">
                  <input type="checkbox" name="make_active" />
                  <span>Make it the active prompt now</span>
                </label>
                <div>
                  <button type="submit" className="button-primary">
                    Add prompt
                  </button>
                </div>
              </ActionForm>
            </div>
            <div className="admin-card">
              <h3>All prompts</h3>
              {prompts.length === 0 ? (
                <p className="muted small">None yet.</p>
              ) : (
                <ul className="admin-list">
                  {prompts.map((p) => (
                    <li key={p.id} className="admin-row">
                      <span>
                        <span className="muted small">{p.week_start}</span>
                        <br />
                        {p.text}
                      </span>
                      {p.active ? (
                        <span className="admin-pill">Active</span>
                      ) : (
                        <ActionForm action={setActivePrompt} className="">
                          <input type="hidden" name="id" value={p.id} />
                          <button type="submit" className="button-secondary">
                            Set active
                          </button>
                        </ActionForm>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        <section className="admin-section">
          <h2 className="section-head">Add a story</h2>
          <div className="admin-grid">
            <div className="admin-card">
              <h3>Famous</h3>
              <p className="muted small">
                Lead with the unglamorous parts. Every claim must trace to a
                listed source, with no unsourced quotes. The breakthrough is
                never the punchline: one short closing line at most.
              </p>
              <ActionForm action={createFamousStory}>
                <input
                  className="input"
                  type="text"
                  name="person"
                  placeholder="Person"
                  required
                  aria-label="Person"
                />
                <input
                  className="input"
                  type="text"
                  name="period"
                  placeholder="Period, e.g. 1993–1999"
                  aria-label="Period"
                />
                <textarea
                  name="what_tried"
                  placeholder="Story"
                  required
                  aria-label="Story"
                  className="input input-tall"
                />
                <input
                  className="input"
                  type="text"
                  name="what_happened"
                  placeholder="Closing line (optional)"
                  aria-label="Closing line"
                />
                <textarea
                  className="input"
                  name="sources"
                  placeholder="Source URLs, one per line"
                  required
                  aria-label="Sources"
                />
                <TagSelect />
                <WentNowhereCheckbox />
                <label className="consent">
                  <input type="checkbox" name="publish" defaultChecked />
                  <span>Publish now</span>
                </label>
                <div>
                  <button type="submit" className="button-primary">
                    Add famous story
                  </button>
                </div>
              </ActionForm>
            </div>

            <div className="admin-card">
              <h3>Long view interview</h3>
              <p className="muted small">
                First name and decade at most, and only if they agree. No last
                names. No location finer than a state or country. It goes to
                the pending queue, like every story.
              </p>
              <ActionForm action={createLongViewStory}>
                {/* One per row, like the famous form: side by side, the
                    placeholders are cut off in this narrow card. */}
                <input
                  className="input"
                  type="text"
                  name="person"
                  placeholder="First name (optional)"
                  aria-label="First name"
                />
                <input
                  className="input"
                  type="text"
                  name="period"
                  placeholder="Decade, e.g. 1970s"
                  aria-label="Decade"
                />
                <textarea
                  className="input"
                  name="what_tried"
                  placeholder="What they tried"
                  required
                  aria-label="What they tried"
                />
                <textarea
                  className="input"
                  name="what_happened"
                  placeholder="What happened, and what it meant anyway"
                  aria-label="What happened"
                />
                <label className="form-field">
                  <span className="field-label">Age band</span>
                  <select className="input" name="age_range" defaultValue={LONG_VIEW_BANDS[0]}>
                    {LONG_VIEW_BANDS.map((band) => (
                      <option key={band} value={band}>
                        {band}
                      </option>
                    ))}
                  </select>
                </label>
                <TagSelect />
                <label className="consent">
                  <input type="checkbox" name="consent" required />
                  <span>I have this person&apos;s consent to publish</span>
                </label>
                <div>
                  <button type="submit" className="button-primary">
                    Add to the pending queue
                  </button>
                </div>
              </ActionForm>
            </div>

            <div className="admin-card">
              <h3>Letter</h3>
              <p className="muted small">
                An answer from someone you emailed one question. Paste it
                exactly as they wrote it: letters can&apos;t be edited after
                this, only unpublished or deleted.
              </p>
              <ActionForm action={createLetter}>
                <input
                  className="input"
                  type="text"
                  name="person"
                  placeholder="Their name"
                  required
                  aria-label="Their name"
                />
                <input
                  className="input"
                  type="text"
                  name="description"
                  placeholder="One line about them"
                  required
                  aria-label="One line about them"
                />
                <textarea
                  className="input"
                  name="what_tried"
                  placeholder="Your question"
                  required
                  aria-label="Your question"
                />
                <textarea
                  className="input input-tall"
                  name="what_happened"
                  placeholder="Their answer, exactly as sent"
                  required
                  aria-label="Their answer"
                />
                <input
                  className="input"
                  type="url"
                  name="link"
                  placeholder="Their website (optional)"
                  aria-label="Their website"
                />
                <label className="form-field">
                  <span className="field-label">Month they gave permission</span>
                  <input
                    className="input"
                    type="month"
                    name="permission_month"
                    placeholder="2026-12"
                    pattern="\d{4}-\d{2}"
                    required
                  />
                </label>
                <label className="consent">
                  <input type="checkbox" name="permission" required />
                  <span>I have their written permission to publish this</span>
                </label>
                <label className="consent">
                  <input type="checkbox" name="publish" defaultChecked />
                  <span>Publish now</span>
                </label>
                <div>
                  <button type="submit" className="button-primary">
                    Add letter
                  </button>
                </div>
              </ActionForm>
            </div>
          </div>
        </section>

        <section className="admin-section">
          <h2 className="section-head">Recently approved</h2>
          {approved.length === 0 ? (
            <p className="muted">Nothing approved yet.</p>
          ) : (
            <ul className="admin-list admin-grid">
              {approved.map((s) => (
                <StoryEditor key={s.id} story={s} />
              ))}
            </ul>
          )}
        </section>

        <section className="admin-section">
          <h2 className="section-head">Rejected ({rejectedCount})</h2>
          <p className="muted small">
            Rejected and unpublished community and long view posts, and letters.
            They stay in the database, hidden from the site, until you delete them.
            {rejectedCount > rejected.length && ` Showing the newest ${rejected.length}.`}
          </p>
          {rejected.length === 0 ? (
            <p className="muted">None.</p>
          ) : (
            <ul className="admin-list admin-grid">
              {rejected.map((s) => (
                <RejectedCard key={s.id} story={s} />
              ))}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
