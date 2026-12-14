Superseded by DESIGN-BRIEF.md and DESIGN.md. Historical research only; don't follow its recommendation.

# Unfamous Years: Design References

Use this file to choose a visual direction and to write better prompts for Claude Code. Once you've chosen a direction, turn it into a `DESIGN.md` in the repo (see the end of this file).

**About the hex codes.** Most of them come from unofficial community captures of each site. Treat them as approximate values to study, not as official brand colors.

---

## First: what this site needs from its design

The people using this site feel stuck. They post anonymously, and some posts will be raw. That rules out a few styles:

- **No gamification.** Streaks, points or a cheering mascot would turn "small attempts count" into a performance.
- **No dark, slick SaaS look** in the Linear or Stripe style. It reads as a startup selling something.
- **The stories are the hero.** The design should feel like a place where a stranger's sentence is taken seriously.

Three existing sites already run a content model close to yours. Study how they *feel* before thinking about visual style.

| Site | What's similar to Unfamous Years | What to take from it |
|---|---|---|
| **PostSecret** (postsecret.com) | Anonymous submissions with every one curated by a person, which is your moderation model. Under 2% of postcards get posted. | Curation is the product. No commentary on posts. Treat each post like an object on a wall. |
| **Humans of New York** (humansofnewyork.com) | A short first-person story with almost no framing around it. | Short quotes in the person's own voice, plain presentation, no "lesson" added afterward. |
| **StoryCorps** (storycorps.org) | An archive of ordinary people's life stories, including older people. | This is your Long view model: dignity, the archive as a quilt, the feel of listening. |

---

## Direction A: Warm and friendly
**References:** Headspace, Mailchimp

**Hallmarks**
- A cream or off-white background instead of pure white.
- One warm hero color used confidently. Mailchimp's guide anchors on a single color "used with purpose."
- Rounded, friendly type: Mailchimp uses a Cooper-style serif, Headspace a round sans.
- Hand-drawn, slightly imperfect illustration.
- **The most relevant detail:** Headspace's 2024 refresh widened its illustrated faces beyond smiles to include stress, sadness and contentment. It's a mental-health brand that doesn't force positivity, which is close to your tone.

**Borrow:** the warmth, the single-color confidence, and illustration that allows sad or neutral moods.
**Avoid:** a mascot, and the "wellness app" polish.

**Prompt language:** *"Warm cream background, near-black warm ink (not pure black), one warm accent color used only for primary actions, rounded friendly display type, generous padding."*

**Sources**
- https://itsnicethat.com/articles/italic-studio-headspace-graphic-design-project-250424
- https://www.designweek.co.uk/issues/1-7-october-2018/mailchimp-rebrand-aims-to-unify-bran

---

## Direction B: Bright and playful
**Reference:** Duolingo

**Hallmarks**
- A paper-white canvas where only the main button is saturated. Feather Green is about `#58cc02` (unofficial).
- Chunky, rounded buttons that look pressable. They have a darker bottom edge and sink when tapped.
- Body text in dark grey, never pure black. Duolingo's own guidelines avoid `#000` for body copy.
- Big, round, bold headings.

**Borrow:** the tactile button only. It's ideal for "I tried something too", which should feel satisfying to tap.
**Avoid:** the green, the owl and any character. They're Duolingo's trademarks, and copying them makes the site look like a knockoff. Also avoid the gamified energy, which is wrong for this content.

**Prompt language:** *"Make the 'I tried something too' button chunky and tactile: rounded corners, a slightly darker 4px bottom border that collapses when pressed, a small bounce on tap that respects prefers-reduced-motion."*

**Sources**
- https://design.duolingo.com/identity/color
- https://brand-atoms.pages.dev/brands/duolingo

---

## Direction C: Bold and raw (neo-brutalism)
**Reference:** Gumroad, specifically its 2021–2023 era

**Hallmarks**
- A cream canvas around `#f4f4f0`, with one loud accent (hot pink, about `#ff90e8`).
- Thick black borders, hard offset shadows, huge headlines.
- Nielsen Norman Group defines the style as high contrast, blocky layouts, bold colors, thick borders and "unpolished" elements.

**Why it could fit:** "unglamorous" is literally your brand, and this style looks deliberately unpolished.
**Why it might not:** it's loud, and a stuck person may not want to be shouted at.
**Important update:** a September 2026 audit found Gumroad's *current* homepage no longer uses the offset-shadow technique, even though trend lists still cite it. Look at screenshots from that era, not the live site.

**Prompt language:** *"Neo-brutalist but calm: cream background, 2px solid near-black borders on cards, a hard 4px offset shadow only on the main button, one accent color, large confident headlines, no gradients."*

**Sources**
- https://www.nngroup.com/articles/neobrutalism/
- https://theplusaddons.com/blog/neo-brutalism-web-design/

---

## Direction D: Quiet and literary
**References:** Are.na, The Pudding

**Hallmarks (Are.na)**
- A near-white background, hairline borders and a single orange (about `#ff6600`) for every link and action.
- No shadows, gradients or rounded corners.
- An anti-engagement ethos. Its co-founder described it as more like a nice library than a casino. That's the closest match to your values on this list.

**Hallmarks (The Pudding)**
- Bespoke "visual essays."
- Useful later, if you ever turn the famous stories or the "tried too" data into a visual piece.

**Borrow:** the restraint, the single accent color, and story text set like a book: a serif, a comfortable line length, lots of space.
**Avoid:** going so minimal that first-time visitors don't know what to do. A Pratt critique of Are.na's app praises the philosophy but says its navigation is still finding itself.

**Prompt language:** *"Literary and quiet: off-white background, story text in a readable serif at 18–20px with a ~65-character line length, hairline dividers instead of cards, one accent color for links and actions only, no shadows."*

**Sources**
- https://www.brandknewmag.com/?p=11529
- https://ixd.prattsi.org/2026/02/design-critique-are-na-ios-app-2/
- https://pudding.cool/about

---

## Direction E: Sleek (mostly what *not* to do)
**Reference:** Linear

**What it is:** a dark, near-black canvas with glowing gradients and precise type. It became so dominant that many SaaS sites now look the same.

**Borrow:** only its typographic precision, meaning a clear hierarchy and consistent spacing.
**Avoid:** dark mode as the default, glows and gradients. They make the site feel like a product launch instead of a place for stories.

**Source**
- https://blog.logrocket.com/ux-design/linear-design

---

## My recommendation: "warm notebook" (A + D, with one piece of B)

- **Base (D):** off-white or cream paper, a serif for stories, hairline dividers, one accent color. The stories carry the page.
- **Warmth (A):** warm near-black text instead of black, a slightly warm background, friendly rounded UI type.
- **One playful element (B):** the "I tried something too" button is the only thing that bounces.
- **Content model:** PostSecret's curation plus Humans of New York's plain first-person voice.
- **Skip:** mascots, streaks, dark mode as the default, gradients and stock photos.

My hunch is that C is the main alternative worth testing. You could ask Claude Code for both versions of the homepage and compare them on your phone.

---

## Hallmarks of good, understated design
These are general principles that work in any direction.

1. **Use one accent color, with a job.** It marks actions. If everything is colored, nothing stands out.
2. **No pure black on pure white.** Use a warm near-black and an off-white, which is easier on the eyes.
3. **Use at most two typefaces:** one for reading, one for interface elements. Set a type scale and stick to it.
4. **Make reading comfortable.** Stories should be 18px or larger, with line height around 1.5–1.6 and about 60–75 characters per line.
5. **Keep everything consistent:** one corner radius, one border weight, one spacing scale (multiples of 4 or 8).
6. **Design with real content.** Lay out pages with the actual seeded stories, never placeholder text.
7. **Design the empty state.** That's what the first visitors will see.
8. **Treat writing as design.** Button labels and microcopy matter as much as color.
9. **Keep motion small and purposeful,** and respect `prefers-reduced-motion`.
10. **Check contrast and phone width every time.** Use WCAG AA as a minimum and test at 375px.

---

## Where to browse for more

| Site | Best for |
|---|---|
| **Siteinspire** (siteinspire.com) | Minimal, typography-driven sites; filter by style |
| **Land-book** (land-book.com) | Hero sections and page structure |
| **Httpster** (httpster.net) | Bold, unconventional sites |
| **Recent** (recent.design), formerly **Godly** | Striking, animated sites shown as video. I'm only moderately confident about the rename; both URLs may still work. |
| **Awwwards** (awwwards.com) | Ambitious, award-level work. Mostly too flashy for this project. |
| **Typewolf** (typewolf.com) | Choosing and pairing fonts |

---

## How to give a design to Claude Code

**1. Write a `DESIGN.md`.** Google Labs open-sourced the DESIGN.md format in April 2026. It's a single file in the repo root that combines machine-readable tokens (colors, type, spacing, corner radius) with plain-English reasoning about intent. It comes with a CLI:
- `npx @google/design.md lint DESIGN.md` validates the file and checks contrast.
- The CLI can also export the tokens to Tailwind.

Spec: https://github.com/google-labs-code/design.md

**2. Community DESIGN.md files exist for Duolingo, Gumroad, Are.na, Mailchimp and others** (webdesignhot.com, shadcn.io/design). They're unofficial, and the brands' identities are proprietary. Study them; don't ship them.

**3. Name the trait, not just the brand.** "Make it like Duolingo" gets you a green clone. "Chunky rounded buttons with a darker bottom edge that presses down" gets you the part you actually wanted.

**4. Use screenshots.** Claude Code can read images. Put screenshots of the references in a `design-refs/` folder and point to them by filename.

### Prompts you can paste

**Create the design file**
> Read DESIGN-REFERENCES.md. Using the "warm notebook" direction, create a DESIGN.md in the repo root following the Google Labs DESIGN.md format (check github.com/google-labs-code/design.md for the current spec). Include color, typography, spacing, radius and component tokens, plus prose explaining the intent. Run `npx @google/design.md lint DESIGN.md` and fix any errors, including contrast warnings. Don't change any pages yet.

**Apply it**
> Apply DESIGN.md to the feed, submit, about and admin pages. Use only tokens from DESIGN.md — no hard-coded colors or font sizes. Show me the feed at 375px and 1280px when done.

**Compare two directions**
> Make a second version of the feed page on a separate route (/feed-alt) using Direction C from DESIGN-REFERENCES.md, with the same content. Don't touch the main feed. I'll compare them on my phone.
