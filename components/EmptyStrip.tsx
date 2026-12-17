import Link from "next/link";

type EmptyProps = {
  /** The Monday it covers, e.g. "Dec 14". */
  week: string;
  message?: string;
  /** Show the "Add yours" button. */
  invite?: boolean;
  /** Grid spans, from the pile (StoryGrid). */
  className?: string;
};

/**
 * The empty-state strip on its own, for leading a pile: the All view puts it
 * first when nothing is on the pile yet, with clippings after it.
 */
export function EmptyCard({
  week,
  message = "Nothing on the pile this week yet. Yours could be the first small thing.",
  invite = true,
  className,
}: EmptyProps) {
  return (
    <article className={className ? `strip strip-empty ${className}` : "strip strip-empty"}>
      <p className="strip-top strip-meta">Week of {week}</p>
      <p className="strip-story">{message}</p>
      {invite && (
        <Link href="/submit" className="button-primary">
          Add yours
        </Link>
      )}
    </article>
  );
}

/** A pile with nothing in it: one strip, never a blank space or "No results". */
export function EmptyStrip(props: EmptyProps) {
  return (
    <div className="pile-grid">
      <EmptyCard {...props} className="span-t-6 span-d-6" />
    </div>
  );
}
