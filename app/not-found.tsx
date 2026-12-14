import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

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
