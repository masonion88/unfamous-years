import Link from "next/link";

/**
 * Every page's footer: why the site exists (linking to About) and the
 * corrections line. Both keep visible placeholders until the real words and
 * address are written in.
 */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="site-footer-why">
        <strong>Why this exists:</strong> <Link href="/about">[MASON WRITES THIS]</Link>
      </p>
      <p>Famous stories are sourced. Corrections: [email].</p>
    </footer>
  );
}
