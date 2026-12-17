import Link from "next/link";

/**
 * This week's prompt: a full-width ink band, rotated -0.6deg, with a light
 * halftone behind solid ink text blocks. The wrapper clips the rotated
 * corners so the band never causes sideways scrolling. The line under the
 * button keeps "anonymous" above the fold.
 */
export function PromptBand({ prompt }: { prompt: string }) {
  return (
    <div className="prompt-band-wrap">
      <section className="prompt-band halftone" aria-labelledby="prompt-band-heading">
        <div className="prompt-band-column">
          <p className="prompt-label">This week&apos;s prompt</p>
          <h2 id="prompt-band-heading" className="prompt-text">
            {prompt}
          </h2>
          <p className="prompt-note">Not required. Any attempt counts.</p>
          <Link href="/submit?prompt=1" className="prompt-button">
            Add yours
          </Link>
          <p className="prompt-note">Anonymous. No account. A real person reads every scrap.</p>
        </div>
      </section>
    </div>
  );
}
