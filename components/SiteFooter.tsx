import Link from "next/link";
import { MASON_URL } from "@/lib/site";

/**
 * Every page's footer: why the site exists (the About page's pull line,
 * linking to it) on the left; the corrections line, then Privacy and the
 * maker's credit, on the right. The address comes from CORRECTIONS_EMAIL.
 */
export function SiteFooter() {
  const corrections = process.env.CORRECTIONS_EMAIL;
  return (
    <footer className="site-footer">
      <p className="site-footer-why">
        <strong>Why this exists:</strong> <Link href="/about">There&apos;s no score.</Link>
      </p>
      <div className="site-footer-meta">
        <p>
          Famous stories are sourced. Corrections:{" "}
          {corrections ? <a href={`mailto:${corrections}`}>{corrections}</a> : "[email]"}.
        </p>
        <p>
          <Link href="/privacy">Privacy</Link> · <a href={MASON_URL}>Made by Mason Lai</a>
        </p>
      </div>
    </footer>
  );
}
