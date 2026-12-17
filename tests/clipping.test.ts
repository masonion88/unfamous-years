import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { type PileStory, StoryStrip } from "@/components/StoryStrip";

// A clipping as the pile first renders it (DESIGN.md, Clipping): small and
// closed, with "Read the rest" as a real button. Opening it is checked in the
// browser; here, what the closed clipping holds and leaves out.

const clipping: PileStory = {
  id: "00000000-0000-4000-8000-000000000001",
  catalog_no: null,
  paper: null,
  went_nowhere: false,
  description: null,
  permission_date: null,
  type: "famous",
  status: "approved",
  what_tried: "Took a job at a newspaper. Wrote at night. Nobody read it.",
  what_happened: "The night writing became the first book.",
  tag: null,
  age_range: null,
  prompt_id: null,
  prompt: null,
  person: "Ada Example",
  period: "1960s–1975",
  sources: ["https://example.org/one", "https://www.example.com/two"],
  tried_too_count: 4,
  created_at: "2026-12-14T15:00:00Z",
  approved_at: "2026-12-14T15:00:00Z",
};

const render = (story: PileStory, tape = false) => renderToStaticMarkup(createElement(StoryStrip, { story, tape }));

describe("a clipping, closed", () => {
  const html = render(clipping);

  it("shows the name, the years and the story, cut to 3 lines", () => {
    expect(html).toContain('<h3 class="clipping-name">Ada Example</h3>');
    expect(html).toMatch(/Years in this story: 1960<span class="long-view-plural">s<\/span>–1975/);
    expect(html).toMatch(/<p class="strip-story clipping-story clipping-story-cut">Took a job/);
  });

  it("has a real Read the rest button that controls ids on the page", () => {
    const button = html.match(/<button[^>]*class="clipping-toggle"[^>]*>/)?.[0] ?? "";
    expect(button).toContain('type="button"');
    expect(button).toContain('aria-expanded="false"');
    const ids = button.match(/aria-controls="([^"]+)"/)?.[1].split(" ") ?? [];
    expect(ids).toHaveLength(2);
    for (const id of ids) expect(html).toContain(`id="${id}"`);
    expect(html).toContain("Read the rest<span class=\"visually-hidden\"> of Ada Example&#x27;s clipping</span>");
  });

  it("keeps Later, the sources and the stamp until it's opened", () => {
    expect(html).not.toContain("Later:");
    expect(html).not.toContain("source-link");
    expect(html).not.toContain("stamp-link");
    expect(html).not.toContain("stamp-button");
  });

  it("has no SAME HERE corner mark and no chip", () => {
    expect(html).not.toContain("stamp-mark");
    expect(html).not.toContain("clipping-chip");
  });

  it("draws its torn paper as a hidden layer, and takes tape when given", () => {
    expect(html).toContain('<span class="clipping-paper" aria-hidden="true"></span>');
    expect(html).not.toContain('class="tape"');
    expect(render(clipping, true)).toContain('<span class="tape" aria-hidden="true"></span>');
  });
});

describe("a scrap", () => {
  it("keeps the big stamp button and the SAME HERE corner", () => {
    const html = render({ ...clipping, type: "community", person: null, period: null, sources: null, catalog_no: 7 });
    expect(html).toContain('class="stamp-button"');
    expect(html).toContain('class="stamp-mark"');
    expect(html).not.toContain("clipping-toggle");
  });
});
