import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { MASON_URL, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata(
  "About · Unfamous Years",
  "Why Unfamous Years exists, the four kinds of stories on the pile, and how a real person moderates it.",
  "/about",
);

export default function AboutPage() {
  const corrections = process.env.CORRECTIONS_EMAIL;
  const mail = corrections ? <a href={`mailto:${corrections}`}>{corrections}</a> : "[email]";

  return (
    <>
      <PageHeader />
      <main className="page-main">
        <h1 className="about-pull">There&apos;s no score.</h1>

        {/* Mason's own words, exactly as written. The footer links here. */}
        <div className="about-text" id="why">
          <p>
            I made Unfamous Years because I felt stuck. I didn&apos;t know what I was doing, and I
            felt like I had to keep moving forward. Always. Toward the next big thing. My dad told
            me once that some people have just been taught to achieve. That&apos;s me. But
            that&apos;s not what life is about. There&apos;s no score.
          </p>
          <p>
            I know this. I even wrote an essay about it. But knowing something and feeling it are
            different, and when I don&apos;t believe something all the way, I go collect evidence.
            So this is the evidence.
          </p>
          <p>
            It&apos;s a pile of small, unglamorous attempts. Whatever they are. They all count,
            whether or not they lead anywhere. Honestly, I think things are more connected than
            they look. But that&apos;s not why they count. Trying something isn&apos;t worth it
            because it might turn into success. It&apos;s worth it because you tried. Pretty much
            the opposite of what every movie montage tells you. (Taoism, absurdism, whimsy,
            funmaxxing. It&apos;s all in here somewhere.)
          </p>
          <p>So read a few. Then close the tab and go try something.</p>

          <p>There are four kinds of stories in the pile.</p>
          <p>
            <strong className="about-label">Scraps.</strong> Anonymous attempts from anyone. Tiny
            counts. Nothing happening counts.
          </p>
          <p>
            <strong className="about-label">The long view.</strong> People over 60 looking back on
            things that went nowhere, and what those things meant anyway. These are the ones
            I&apos;m most excited about. Imagine your grandpa telling you about the band he quit in
            1974. That kind of thing.
          </p>
          <p>
            <strong className="about-label">Clippings.</strong> Famous people, told through the
            years nobody saw. Sometimes the attempt went nowhere even after they were famous.
            They&apos;re here for context, not proof.
          </p>
          <p>
            <strong className="about-label">Letters.</strong> I email people I admire one question
            about the years before anything worked out. Some write back, and some let me share what
            they said.
          </p>
          <p>
            And no, this isn&apos;t a wall of success stories in disguise. Some of the clippings
            are attempts that never went anywhere. That&apos;s on purpose.
          </p>

          <p>
            I check every source, but if I got something wrong, email {mail} and I&apos;ll fix it.
          </p>
          <p>
            Scraps are anonymous. No accounts, no names, no emails. I read every scrap before it
            goes on the pile and take out anything that could point to someone. The full details
            are on the <Link href="/privacy">privacy page</Link>.
          </p>
          <p>
            I&apos;m Mason Lai. The rest of my stuff is at <a href={MASON_URL}>masonlai.com</a>.
          </p>
        </div>

        {/* The moderation rules DESIGN.md asks for on this page. */}
        <div className="about-text">
          <h2>How the pile works</h2>
          <p>A person reads every scrap before it goes on the pile. We don&apos;t publish scraps that:</p>
          <ul>
            <li>name or identify a real person (we may remove the detail instead)</li>
            <li>include links</li>
            <li>contain hate, harassment, sexual content or spam</li>
            <li>promote something</li>
          </ul>
          <p>
            We never publish posts about suicide or self-harm. If you&apos;re struggling or thinking
            about ending your life, call or text <a href="tel:988">988</a> (US).
          </p>
          <p>We only edit to remove identifying details. We never rewrite what you meant.</p>
        </div>
      </main>
    </>
  );
}
