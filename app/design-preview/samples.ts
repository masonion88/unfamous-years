import type { PileStory } from "@/components/StoryStrip";
import { PAPERS, type Paper } from "@/lib/stories";
import { LETTERS } from "@/scripts/letters.mjs";

/**
 * Sample community and long-view stories for /design-preview. Made up, never
 * stored. Their ids aren't UUIDs, so /api/tried-too rejects a tap on them
 * before touching the database (the button springs back).
 */
const CREATED = "2026-12-14T15:00:00Z";

function sample(
  n: number,
  fields: Partial<PileStory> & Pick<PileStory, "what_tried" | "tried_too_count">,
): PileStory {
  return {
    id: `preview-${n}`,
    catalog_no: n,
    paper: null,
    went_nowhere: null,
    description: null,
    permission_date: null,
    type: "community",
    status: "approved",
    what_happened: null,
    tag: null,
    age_range: null,
    prompt_id: null,
    prompt: null,
    person: null,
    period: null,
    sources: null,
    created_at: CREATED,
    approved_at: CREATED,
    ...fields,
  };
}

export function sampleStories(promptText: string): PileStory[] {
  const prompt = { text: promptText };
  return [
    // Over 140 characters, so it's a wide strip: on notebook paper, with the
    // rules spaced to the big type.
    sample(412, {
      paper: "notebook",
      tag: "creative",
      tried_too_count: 12,
      what_tried:
        "Signed up for the Tuesday open mic at the library. Forgot the second verse halfway through, stood there for what felt like a year, then laughed and started over.",
    }),
    sample(413, {
      paper: "receipt",
      tag: "learning",
      tried_too_count: 7,
      what_tried: "Started learning Korean on the bus. Got as far as the alphabet. I can read menus now, slowly.",
    }),
    // Very short.
    sample(414, { paper: "sticky", tag: "physical", tried_too_count: 0, what_tried: "Tried oysters. No." }),
    // A long top line (tag plus "answering the prompt"), shown pressed, to
    // prove the SAME HERE mark sits beside it and never covers the story. On
    // an index card, so the red line runs under the two-line top row.
    sample(415, {
      paper: "index",
      tag: "learning",
      prompt,
      tried_too_count: 3,
      what_tried: "Emailed a professor whose book I loved. No reply yet. Sent it though.",
    }),
    // The 5th community story, so it's inverse. Shown pressed.
    sample(416, {
      tag: "social",
      tried_too_count: 4,
      what_tried: "Baked bread for my roommates. It came out flat. They ate it anyway.",
    }),
    // Long view: wide, italic. Shown pressed. From an interview, so it has a
    // first name and decade: "The long view / Ruth, age 80+ / the 1970s".
    sample(417, {
      type: "long_view",
      age_range: "80+",
      person: "Ruth",
      period: "1970s",
      tried_too_count: 18,
      what_tried:
        "At 40 I took a pottery class and quit after six weeks. Everything I made leaned. I still drink from the worst one every morning.",
    }),
    sample(418, {
      paper: "notebook",
      tag: "physical",
      tried_too_count: 9,
      what_tried: "Joined a running club, went twice, then winter happened.",
      what_happened: "Nothing happened. I still have the shirt.",
    }),
    sample(419, {
      tag: "creative",
      tried_too_count: 2,
      what_tried: "Wrote one page of a novel in a notebook I bought for it. The notebook is very nice.",
    }),
    sample(420, {
      tag: "social",
      tried_too_count: 1,
      what_tried: "Asked my neighbour if I could help with her garden. She said no. We talk over the fence now, though.",
    }),
    sample(421, {
      type: "long_view",
      age_range: "60+",
      tried_too_count: 6,
      what_tried:
        "Applied to nursing school at 52 and didn't get in. Volunteered at the hospital instead, Thursdays, for eleven years.",
    }),
    sample(422, {
      paper: "receipt",
      tag: "career",
      tried_too_count: 5,
      what_tried: "Made business cards for a dog-walking business. Walked one dog, once. Lovely dog.",
    }),
    // The 10th community story would be inverse, but a chosen paper wins.
    sample(423, {
      paper: "sticky",
      tag: "other",
      tried_too_count: 31,
      what_tried:
        "Called my dad to ask how to change a tire instead of watching a video. We talked for an hour. I still don't know how.",
    }),
  ];
}

/** The same scrap on plain paper and on each of the four papers. */
export function paperSamples(): PileStory[] {
  const papers: (Paper | null)[] = [null, ...PAPERS];
  return papers.map((paper, i) => ({
    ...sample(500 + i, {
      paper,
      tag: "learning",
      tried_too_count: i,
      what_tried: "Took a free evening class in bookkeeping to see if I'd like it. I didn't, but I can read a receipt now.",
      what_happened: "Nothing happened. That was the point.",
    }),
    id: `preview-paper-${paper ?? "plain"}`,
  }));
}

/** Shown already pressed, through the button's own "tapped before" memory. */
export const PRESSED_IDS = [
  "preview-415",
  "preview-416",
  "preview-417",
  "preview-famous-0",
  "preview-paper-receipt",
  "preview-paper-sticky",
];

/** The seeded letters (scripts/letters.mjs) as strips, the way the pile will show them. */
export function seededLetters(): PileStory[] {
  return LETTERS.map((letter, i) => ({
    ...sample(0, { ...letter, type: "letter", tried_too_count: [3, 0, 12][i] ?? 0 }),
    id: `preview-letter-${i}`,
    catalog_no: null,
  }));
}
