import { socialCard } from "@/lib/og";
import { OG_ALT, OG_SIZE } from "@/lib/site";

// The site-wide social card (lib/og.tsx), rendered once at build time. Every
// public page names it in its Open Graph and Twitter tags (lib/site.ts).
export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return socialCard();
}
