import { CrisisBox } from "./CrisisBox";
import { MarkerNote } from "./MarkerNote";

/**
 * The submit page's left column: "Slip one in." with "in." on the page's one
 * red box, the promise, one marker note and the 988 line.
 */
export function SubmitIntro({ as: Heading = "h1", prompt }: { as?: "h1" | "h2"; prompt?: string }) {
  return (
    <div className="submit-intro">
      <Heading className="submit-heading">
        Slip one <span className="submit-heading-box">in.</span>
      </Heading>
      <p className="submit-promise">
        Anonymous. No account. A real person reads every scrap before it goes on the pile.
      </p>
      {prompt && (
        <p className="submit-prompt">
          <span className="submit-prompt-label">This week&apos;s prompt</span>
          <q>{prompt}</q>
          Optional. Answer it, or slip in anything else you tried.
        </p>
      )}
      <MarkerNote>tiny counts. nothing happening counts.</MarkerNote>
      <CrisisBox />
    </div>
  );
}
