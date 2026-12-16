import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// Public pages only. /admin (and its sign-in page) is disallowed; so are the
// stamp API, which only takes POSTs, and /design-preview, a 404 in production.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/design-preview"] },
    sitemap: new URL("/sitemap.xml", siteUrl()).toString(),
  };
}
