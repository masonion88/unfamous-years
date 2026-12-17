import { HandNote } from "./HandNote";

/** Under the masthead: one handwritten note saying what the pile is for. */
export function IntroRow() {
  return (
    <div className="intro-row">
      <HandNote note="intro" />
    </div>
  );
}
