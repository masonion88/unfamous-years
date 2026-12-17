/**
 * Every handwritten note on the site, by name. They're set in Permanent Marker
 * for now; a later step swaps the font for photos of the real handwriting, one
 * image per name, with this text as its alt text. Always lowercase, and never
 * something a reader needs to act on.
 */
export const HAND_NOTES = {
  intro: "most went nowhere. they all count.",
  pile: "loving the ordinary.",
  end: "ok. that's the pile for now. close the tab. go try something.",
  submit: "tiny counts. nothing happening counts.",
  footer: "there's no score.",
} as const;

export type HandNoteName = keyof typeof HAND_NOTES;

/** One handwritten note. The only place the site renders one. */
export function HandNote({ note }: { note: HandNoteName }) {
  return <p className="hand-note">{HAND_NOTES[note]}</p>;
}
