import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Not on the pile · Unfamous Years",
  description: "Nothing's filed at this address. Head back to the pile.",
};

export default function NotFound() {
  return (
    <>
      <PageHeader />
      <main className="page-main">
        <div className="message">
          <h1 className="message-heading">Not on the pile</h1>
          <p className="message-text">Nothing&apos;s filed at this address.</p>
          <Link href="/" className="button-secondary">
            Back to the pile
          </Link>
        </div>
      </main>
    </>
  );
}
