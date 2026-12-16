// robots.txt, the sitemap, the site URL and the social card's colours.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { OG_COLORS } from "@/lib/og";
import { pageMetadata, siteUrl } from "@/lib/site";

afterEach(() => vi.unstubAllEnvs());

describe("siteUrl", () => {
  it("prefers SITE_URL", () => {
    vi.stubEnv("SITE_URL", "https://example.org");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "something.vercel.app");
    expect(siteUrl().origin).toBe("https://example.org");
  });

  it("falls back to Vercel's production domain, then localhost", () => {
    vi.stubEnv("SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "something.vercel.app");
    expect(siteUrl().origin).toBe("https://something.vercel.app");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    expect(siteUrl().origin).toBe("http://localhost:3000");
  });
});

describe("robots.txt and the sitemap", () => {
  it("keeps crawlers out of /admin and points at the sitemap", () => {
    vi.stubEnv("SITE_URL", "https://example.org");
    const { rules, sitemap: map } = robots();
    expect(rules).toMatchObject({ userAgent: "*", allow: "/" });
    expect([rules].flat()[0].disallow).toContain("/admin");
    expect(map).toBe("https://example.org/sitemap.xml");
  });

  it("lists only public pages, on the configured origin", () => {
    vi.stubEnv("SITE_URL", "https://example.org");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain("https://example.org/");
    expect(urls).toContain("https://example.org/privacy");
    expect(urls).toContain("https://example.org/about");
    for (const url of urls) {
      expect(url.startsWith("https://example.org/")).toBe(true);
      expect(url).not.toMatch(/admin|design-preview|api/);
    }
  });
});

describe("pageMetadata", () => {
  it("puts a page's own title and description on its cards", () => {
    const meta = pageMetadata("Privacy · Unfamous Years", "What we keep.", "/privacy");
    expect(meta.openGraph).toMatchObject({ title: meta.title, description: meta.description, url: "/privacy" });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", title: meta.title, description: meta.description });
  });

  it("gives every page the social card, since a page's openGraph replaces the layout's", () => {
    const meta = pageMetadata("About · Unfamous Years", "Why.", "/about");
    const card = { url: "/opengraph-image", width: 1200, height: 630, type: "image/png" };
    expect(meta.openGraph?.images).toEqual([expect.objectContaining(card)]);
    expect(meta.twitter?.images).toEqual([expect.objectContaining(card)]);
  });
});

describe("the social card", () => {
  it("uses only the site's own colours", () => {
    const tokens = readFileSync(join(__dirname, "..", "app", "tokens.css"), "utf8");
    for (const [name, hex] of Object.entries(OG_COLORS)) {
      expect(tokens).toContain(`--color-${name}: ${hex};`);
    }
  });
});
