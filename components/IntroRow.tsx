import { MarkerNote } from "./MarkerNote";

/** Under the masthead: what the site is, in one slip, plus one marker note. */
export function IntroRow() {
  return (
    <div className="intro-row">
      <p className="intro-slip">
        Anonymous scraps about something new someone tried. Most went nowhere. Photocopy freely.
      </p>
      <MarkerNote>nothing has to come of it</MarkerNote>
    </div>
  );
}
