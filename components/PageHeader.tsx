import { connection } from "next/server";
import { issueNumber, weekOf } from "@/lib/stories";
import { IssueBar } from "./IssueBar";

/**
 * The top of every page: the issue bar, then whatever the page adds (the feed
 * adds the masthead and intro row), 16px apart.
 */
export async function PageHeader({ children }: { children?: React.ReactNode }) {
  // The issue and week change every Monday, so read the date per request.
  await connection();
  const now = new Date();
  return (
    <header className="page-header">
      <IssueBar issue={issueNumber(now)} week={weekOf(now.toISOString(), now, true)} />
      {children}
    </header>
  );
}
