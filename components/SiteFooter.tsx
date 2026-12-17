import Link from "next/link";
import { MASON_URL } from "@/lib/site";
import { HandNote } from "./HandNote";

/**
 * Every page's footer: why the site exists, linking to About, and the About
 * page's pull line as a hand note, on the left; the corrections line, then Privacy and the
 * maker's credit, on the right. The address comes from CORRECTIONS_EMAIL.
 */
export function SiteFooter() {
  const corrections = process.env.CORRECTIONS_EMAIL;
  return (
    <footer className="site-footer">
      <div className="site-footer-why">
        <p>
          <Link href="/about">
            <strong>Why this exists:</strong>
          </Link>
        </p>
        <HandNote note="footer" />
      </div>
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
