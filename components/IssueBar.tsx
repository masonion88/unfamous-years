import Link from "next/link";

const LINKS = [
  { href: "/", label: "The pile" },
  { href: "/submit", label: "Slip one in" },
  { href: "/about", label: "About" },
];

/**
 * Top of every page: the issue chip on the left, the nav on the right.
 * `week` is the Monday the issue covers, e.g. "Dec 14, 2026".
 */
export function IssueBar({ issue, week }: { issue: number; week: string }) {
  return (
    <div className="issue-bar">
      <p className="issue-chip">
        No. {String(issue).padStart(2, "0")} / week of {week}
      </p>
      <nav className="issue-nav" aria-label="Main">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className="nav-link">
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
