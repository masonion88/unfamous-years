"use client";

import { IssueBar } from "@/components/IssueBar";
import { issueNumber, weekOf } from "@/lib/stories";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const now = new Date();
  return (
    <>
      <header className="page-header">
        <IssueBar issue={issueNumber(now)} week={weekOf(now.toISOString(), now, true)} />
      </header>
      <main className="page-main">
        <div className="message">
          <h1 className="message-heading">Something went wrong</h1>
          <p className="message-text">That one&apos;s on us, not you.</p>
          <button type="button" className="button-secondary" onClick={reset}>
            Try again
          </button>
        </div>
      </main>
    </>
  );
}
