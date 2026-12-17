import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "Privacy · Unfamous Years",
  "What Unfamous Years stores when you add a scrap or stamp a story, what it never stores, and how to have a scrap removed.",
  "/privacy",
);

// Every statement here was checked against the code and the live site in the
// step 5.6 privacy audit. Change it when the behaviour changes:
// - rate limit: take_submission_slot in supabase/migrations/0001_init.sql
// - stamps: record_tried_too there, and components/TriedTooButton.tsx
// - hashing: lib/ip.ts; logging: app/submit/actions.ts, app/api/tried-too/route.ts
export default function PrivacyPage() {
  const email = process.env.CORRECTIONS_EMAIL;
  const mail = email ? <a href={`mailto:${email}`}>{email}</a> : "[email]";

  return (
    <>
      <PageHeader />
      <main className="page-main">
        <div className="privacy-head">
          <h1 className="about-pull">Privacy</h1>
          <p className="muted small">Last updated December 2026</p>
        </div>

        <div className="about-text">
          <p>
            Unfamous Years collects stories, not people. This page explains exactly what the site
            does with your information.
          </p>

          <h2>What you submit</h2>
          <p>
            When you add a scrap, we store the text you wrote, the options you picked (a tag, an
            age range, a paper, and whether you&apos;re answering this week&apos;s prompt), and the
            date and time you sent it. We don&apos;t ask for your name, email, or an account. A
            person reads every scrap before it&apos;s published. We may edit a scrap to remove
            names or identifying details, and we don&apos;t publish anything that could identify
            someone. Scraps we don&apos;t publish aren&apos;t shown anywhere, but they stay in our
            database until we delete them. Scraps that suggest someone may be in danger aren&apos;t
            published. If that&apos;s you, call or text <a href="tel:988">988</a> (US).
          </p>

          <h2>Spam protection</h2>
          <p>
            The submit form uses Cloudflare Turnstile to check for bots. Turnstile processes
            technical information such as your IP address and browser details under{" "}
            <a href="https://www.cloudflare.com/turnstile-privacy-policy/">
              Cloudflare&apos;s Turnstile privacy terms
            </a>
            . To limit submissions to 3 a day, we store a keyed, <span className="nowrap">one-way</span> hash of your IP address,
            never the address itself. Each of those hashes is deleted once it&apos;s more than two
            days old, the next time anyone submits a scrap.
          </p>

          <h2>The &ldquo;same here&rdquo; stamp</h2>
          <p>
            When you stamp a story, your browser remembers it on your device (local storage). To
            prevent repeat stamps, we also store a keyed, <span className="nowrap">one-way</span> hash of your IP address with that
            story, and keep it until the story is deleted. It isn&apos;t the hash the submission
            limit uses: the two are made differently, so even someone with access to our database
            can&apos;t match your stamps to anything you&apos;ve submitted.
          </p>

          <h2>Cookies and tracking</h2>
          <p>
            The public site sets no cookies for visitors, runs no ads, and uses no <span className="nowrap">third-party</span>{" "}
            analytics. Fonts are served from this site, not from Google.
          </p>

          <h2>Service providers</h2>
          <p>
            The site is hosted on Vercel, which keeps standard server logs, including IP addresses,
            for a limited time under its own policy. When something goes wrong, our own code logs
            the error, not your IP address, its hash, or what you wrote. Submissions are stored in a
            Supabase database. Bot checks run through Cloudflare. We don&apos;t sell or share data
            with anyone else.
          </p>

          <h2>The long view</h2>
          <p>
            <span className="nowrap">Long-view</span> stories from interviews are published only with the person&apos;s consent,
            using at most a first name and decade.
          </p>

          <h2>Letters</h2>
          <p>
            Letters are published under the writer&apos;s name, and only with their written
            permission. To have one taken down, email {mail}.
          </p>

          <h2>Removing a scrap</h2>
          <p>
            Email {mail} with the scrap&apos;s catalog number, or its first few words if it
            doesn&apos;t have one. There are no accounts, so we can&apos;t confirm who wrote a
            scrap, but we&apos;ll delete it on request.
          </p>

          <h2>Contact</h2>
          <p>{mail}</p>
        </div>
      </main>
    </>
  );
}
