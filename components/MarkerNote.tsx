/**
 * A handwritten aside in Permanent Marker: at most one per section, always
 * lowercase, and never something a reader needs to act on.
 */
export function MarkerNote({ children }: { children: string }) {
  return <p className="marker-note">{children}</p>;
}
