import Link from "next/link";

/**
 * Every page's footer: why the site exists (linking to About) on the left;
 * the corrections line and the privacy link on the right. "Why this exists"
 * keeps a visible placeholder until the founder's words are written; the
 * address comes from CORRECTIONS_EMAIL.
 */
export function SiteFooter() {
  const corrections = process.env.CORRECTIONS_EMAIL;
  return (
    <footer className="site-footer">
      <p className="site-footer-why">
        <strong>Why this exists:</strong> <Link href="/about#why">[MASON WRITES THIS]</Link>
      </p>
      <div className="site-footer-meta">
        <p>
          Famous stories are sourced. Corrections:{" "}
          {corrections ? <a href={`mailto:${corrections}`}>{corrections}</a> : "[email]"}.
        </p>
        <p>
          <Link href="/privacy">Privacy</Link>
        </p>
      </div>
    </footer>
  );
}
