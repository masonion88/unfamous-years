import type { Metadata } from "next";

export const SITE_NAME = "Unfamous Years";

/** Mason's site, linked from the About page and the footer. */
export const MASON_URL = "https://masonlai.com";

/**
 * The site's public origin, for absolute URLs in social cards, robots.txt and
 * the sitemap. Never hardcoded:
 * - SITE_URL, if set (e.g. a custom domain);
 * - else, on Vercel, VERCEL_PROJECT_PRODUCTION_URL, the production domain
 *   Vercel sets on every deployment (previews included);
 * - else the local dev server.
 */
export function siteUrl(): URL {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return new URL(explicit);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return new URL(`https://${vercel}`);
  return new URL("http://localhost:3000");
}

/** The social card, drawn by lib/og.tsx and served by app/opengraph-image.tsx. */
export const OG_SIZE = { width: 1200, height: 630 };
export const TAGLINE = "Small attempts. They all count.";
export const OG_ALT = `Unfamous Years: ${TAGLINE}`;
const CARD = { url: "/opengraph-image", ...OG_SIZE, alt: OG_ALT, type: "image/png" };

/**
 * A page's title and description, repeated in its Open Graph and Twitter
 * cards, with the one social card image. Next replaces a layout's `openGraph`
 * wholesale when a page sets its own, image included, so every public page
 * builds all of it here.
 */
export function pageMetadata(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [CARD],
    },
    twitter: { card: "summary_large_image", title, description, images: [CARD] },
  };
}

/** Every public page, for the sitemap: the pile and its four filters, Add yours, About, Privacy. */
export const PUBLIC_PATHS = [
  "/",
  "/?type=community",
  "/?type=long_view",
  "/?type=famous",
  "/?type=letter",
  "/submit",
  "/about",
  "/privacy",
];
