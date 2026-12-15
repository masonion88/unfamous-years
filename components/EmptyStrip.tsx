import Link from "next/link";

type EmptyProps = {
  /** The Monday it covers, e.g. "Dec 14". */
  week: string;
  message?: string;
  /** Show the "Slip one in" button. */
  invite?: boolean;
};

/**
 * The empty-state strip on its own, for leading a pile: the All view puts it
 * first when nobody has slipped one in, with clippings after it.
 */
export function EmptyCard({
  week,
  message = "Nobody's slipped one in this week yet. Yours could be the first small thing.",
  invite = true,
}: EmptyProps) {
  return (
    <article className="strip strip-empty">
      <p className="strip-top strip-meta">Week of {week}</p>
      <p className="strip-story">{message}</p>
      {invite && (
        <Link href="/submit" className="button-primary">
          Slip one in
        </Link>
      )}
    </article>
  );
}

/** A pile with nothing in it: one strip, never a blank space or "No results". */
export function EmptyStrip(props: EmptyProps) {
  return (
    <div className="pile-grid">
      <EmptyCard {...props} />
    </div>
  );
}
