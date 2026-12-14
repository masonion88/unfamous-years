import Link from "next/link";

/**
 * The pile with no community posts this week: one strip, never a blank space
 * or "No results". `week` is the Monday it covers, e.g. "Dec 14".
 */
export function EmptyStrip({ week }: { week: string }) {
  return (
    <article className="strip strip-empty">
      <p className="strip-top strip-meta">Week of {week}</p>
      <p className="strip-story">
        Nobody&apos;s slipped one in this week yet. Yours could be the first small thing.
      </p>
      <Link href="/submit" className="button-primary">
        Slip one in
      </Link>
    </article>
  );
}
