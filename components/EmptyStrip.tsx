import Link from "next/link";

/**
 * A pile with nothing in it: one strip, never a blank space or "No results".
 * `week` is the Monday it covers, e.g. "Dec 14".
 */
export function EmptyStrip({
  week,
  message = "Nobody's slipped one in this week yet. Yours could be the first small thing.",
  invite = true,
}: {
  week: string;
  message?: string;
  /** Show the "Slip one in" button. */
  invite?: boolean;
}) {
  return (
    <div className="pile-grid">
      <article className="strip strip-empty">
        <p className="strip-top strip-meta">Week of {week}</p>
        <p className="strip-story">{message}</p>
        {invite && (
          <Link href="/submit" className="button-primary">
            Slip one in
          </Link>
        )}
      </article>
    </div>
  );
}
