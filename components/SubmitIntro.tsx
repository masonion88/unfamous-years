import { CrisisBox } from "./CrisisBox";
import { HandNote } from "./HandNote";

/**
 * The submit page's left column: "Add yours." with "yours." on the page's one
 * red box, the promise, one hand note and the 988 line.
 */
export function SubmitIntro({ as: Heading = "h1", prompt }: { as?: "h1" | "h2"; prompt?: string }) {
  return (
    <div className="submit-intro">
      <Heading className="submit-heading">
        Add <span className="submit-heading-box">yours.</span>
      </Heading>
      <p className="submit-promise">
        Anonymous. No account. A real person reads every scrap before it goes on the pile.
      </p>
      {prompt && (
        <p className="submit-prompt">
          <span className="submit-prompt-label">This week&apos;s prompt</span>
          <q>{prompt}</q>
          Optional. Answer it, or add anything else you tried.
        </p>
      )}
      <HandNote note="submit" />
      <CrisisBox />
    </div>
  );
}
