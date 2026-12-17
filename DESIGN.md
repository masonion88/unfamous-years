---
version: alpha
name: Unfamous Years, calm xerox
description: >-
  A photocopied zine made with care: punk xerox composition on a calm, warm
  surface. A giant cut-out masthead over small, dense story strips, a black
  prompt band, hard offset shadows and square corners. Three typefaces, and
  red kept for the stamp. Small anonymous attempts, kept on the record.
colors:
  paper: "#EDE9E0"
  paper-light: "#FBFAF6"
  newsprint: "#F1EEE6"
  ink: "#111111"
  ink-muted: "#4A4A4A"
  red: "#B3211A"
  red-bright: "#D7261E"
  tape: "#D9D4C3"
  tape-dim: "#B8B19B"
  # Papers a community scrap can be on (see Components > Papers).
  paper-rule: "#C9D6EA"
  paper-sticky: "#FFF3A6"
  # The spec's required key color. Ink carries the brand: text, borders,
  # shadows, the prompt band and the primary button.
  primary: "{colors.ink}"
typography:
  masthead:
    fontFamily: Archivo Black
    fontSize: 120px
    fontWeight: 400
    lineHeight: 1
  # The masthead on one row, from breakpoint.desktop (see Masthead).
  masthead-row:
    fontFamily: Archivo Black
    fontSize: 76px
    fontWeight: 400
    lineHeight: 1
  prompt:
    fontFamily: Archivo Black
    fontSize: 72px
    fontWeight: 400
    lineHeight: 1.05
  display:
    fontFamily: Archivo Black
    fontSize: 56px
    fontWeight: 400
    lineHeight: 1.05
  story-wide:
    fontFamily: Archivo Black
    fontSize: 36px
    fontWeight: 400
    lineHeight: 1.2
  stamp-lg:
    fontFamily: Archivo Black
    fontSize: 36px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0.04em
  stamp:
    fontFamily: Archivo Black
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1
    letterSpacing: 0.04em
  clipping-name:
    fontFamily: Archivo Black
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.15
  story-long:
    fontFamily: Courier Prime
    fontSize: 28px
    fontWeight: 400
    lineHeight: 1.35
  title:
    fontFamily: Courier Prime
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.3
  reading:
    fontFamily: Courier Prime
    fontSize: 19px
    fontWeight: 400
    lineHeight: 1.5
  story:
    fontFamily: Courier Prime
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: Courier Prime
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  button-lg:
    fontFamily: Courier Prime
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.06em
  label:
    fontFamily: Courier Prime
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: 0.1em
  small:
    fontFamily: Courier Prime
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  marker:
    fontFamily: Permanent Marker
    fontSize: 22px
    fontWeight: 400
    lineHeight: 1.25
  # Phone floors for the fluid display sizes (see Typography).
  sm:
    masthead:
      fontFamily: Archivo Black
      fontSize: 28px
      fontWeight: 400
      lineHeight: 1
    masthead-row:
      fontFamily: Archivo Black
      fontSize: 28px
      fontWeight: 400
      lineHeight: 1
    prompt:
      fontFamily: Archivo Black
      fontSize: 28px
      fontWeight: 400
      lineHeight: 1.05
    display:
      fontFamily: Archivo Black
      fontSize: 36px
      fontWeight: 400
      lineHeight: 1.05
    story-wide:
      fontFamily: Archivo Black
      fontSize: 24px
      fontWeight: 400
      lineHeight: 1.2
    story-long:
      fontFamily: Courier Prime
      fontSize: 22px
      fontWeight: 400
      lineHeight: 1.4
rounded:
  none: 0px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 44px
  4xl: 56px
  page-padding: 20px
  page-top: 24px
  page-bottom: 96px
  content-max: 1160px
  strip-padding: 24px
  column-min: 300px
  grid-row-gap: 44px
  grid-column-gap: 32px
  # The pile's grid columns (see Layout > Broken grid, lib/pile-layout.ts).
  grid-columns-tablet: 8
  grid-columns-desktop: 12
  section-gap: 56px
  pile-head-gap: 28px
  # Tighter on phones (below breakpoint.phone), so the pile starts sooner.
  section-gap-phone: 32px
  pile-head-gap-phone: 16px
  tap: 44px
  tap-lg: 56px
  reading-measure: 62
  masthead-letter-padding: 0.12em
  masthead-letter-gap: 0.03em
  masthead-line-gap: 0.08em
  masthead-word-gap: 0.3em
  measure:
    band: 820px
    wide: 680px
    footer: 520px
    side: 420px
  band-padding: 60px
  band-padding-min: 20px
  form-padding: 28px
  form-min: 460px
  submit-gap: 40px
  received-min: 320px
  mark-slot: 152px
  tape-width: 88px
  breakpoint:
    phone: 480px
    wide: 760px
    desktop: 1100px
  shadow:
    strip: 7px
    form: 10px
    button: 6px
    phone: 5px
    press: 2px
  border:
    heavy: 3px
    light: 2px
    stamp: 4px
    stamp-lg: 6px
  focus:
    width: 3px
    offset: 3px
  tilt:
    strip-a: -0.8
    strip-b: 1
    band: -0.6
    max: 1.2
    phone-max: 0.6
    clipping: 0.6
    masthead-max: 3
    stamp: -12
  fluid:
    masthead: 8.75
    masthead-row: 6.1
    prompt: 6
    display: 6
    story-wide: 3
    story-long: 2.6
    band-padding: 5
  texture:
    grain: 0.14
    halftone: 0.1
    halftone-edge: 0.22
    tape: 0.9
  paper:
    tear-width: 12px
    tear-depth: 8px
    rule-drop: 0.8
motion:
  press:
    duration: 90ms
    delay: 0ms
    timingFunction: ease-out
components:
  page:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
  issue-chip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "{spacing.sm}"
  nav-link:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    height: "{spacing.tap}"
  masthead:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.masthead}"
  masthead-letter:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "{spacing.masthead-letter-padding}"
  masthead-letter-inverse:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    rounded: "{rounded.none}"
    padding: "{spacing.masthead-letter-padding}"
  masthead-letter-accent:
    backgroundColor: "{colors.red-bright}"
    textColor: "{colors.paper-light}"
    rounded: "{rounded.none}"
    padding: "{spacing.masthead-letter-padding}"
  prompt-band:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.prompt}"
    padding: "{spacing.band-padding}"
  prompt-label:
    backgroundColor: "{colors.red-bright}"
    textColor: "{colors.paper-light}"
    typography: "{typography.label}"
    padding: "{spacing.sm}"
  prompt-note:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.body}"
  prompt-button:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.button-lg}"
    rounded: "{rounded.none}"
    height: "{spacing.tap}"
    padding: "{spacing.lg}"
  section-head:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
    rounded: "{rounded.none}"
    padding: "{spacing.md}"
  strip:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.story}"
    rounded: "{rounded.none}"
    padding: "{spacing.strip-padding}"
  strip-meta:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
  strip-wide:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.story-wide}"
    rounded: "{rounded.none}"
    padding: "{spacing.strip-padding}"
  strip-inverse:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.story}"
    rounded: "{rounded.none}"
    padding: "{spacing.strip-padding}"
  strip-long-view:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.story-long}"
    rounded: "{rounded.none}"
    padding: "{spacing.strip-padding}"
  long-view-label:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.red}"
    typography: "{typography.label}"
  strip-clipping:
    backgroundColor: "{colors.newsprint}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "{spacing.lg}"
  clipping-toggle:
    backgroundColor: "{colors.newsprint}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    height: "{spacing.tap}"
  stamp-link:
    backgroundColor: "{colors.newsprint}"
    textColor: "{colors.red}"
    typography: "{typography.label}"
    height: "{spacing.tap}"
  stamp-link-pressed:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper-light}"
    typography: "{typography.label}"
    padding: "{spacing.sm}"
  strip-paper-receipt:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.story}"
    rounded: "{rounded.none}"
    padding: "{spacing.strip-padding}"
  strip-paper-notebook:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.story}"
    rounded: "{rounded.none}"
    padding: "{spacing.strip-padding}"
  strip-paper-index:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.story}"
    rounded: "{rounded.none}"
    padding: "{spacing.strip-padding}"
  strip-paper-sticky:
    backgroundColor: "{colors.paper-sticky}"
    textColor: "{colors.ink}"
    typography: "{typography.story}"
    rounded: "{rounded.none}"
    padding: "{spacing.strip-padding}"
  strip-paper-sticky-meta:
    backgroundColor: "{colors.paper-sticky}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
  # Text that crosses a blue rule, at its weakest (metadata).
  paper-rule-crossing:
    backgroundColor: "{colors.paper-rule}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
  paper-option:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "{spacing.tap}"
  strip-letter:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.story}"
    rounded: "{rounded.none}"
    padding: "{spacing.strip-padding}"
  letter-chip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "{spacing.sm}"
  letter-question:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
  letter-permission:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
  clipping-name:
    backgroundColor: "{colors.newsprint}"
    textColor: "{colors.ink}"
    typography: "{typography.clipping-name}"
  clipping-meta:
    backgroundColor: "{colors.newsprint}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
  source-link:
    backgroundColor: "{colors.newsprint}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    width: "{spacing.tap}"
    height: "{spacing.tap}"
  tape:
    backgroundColor: "{colors.tape}"
    width: "{spacing.tape-width}"
    height: "{spacing.xl}"
  stamp-button:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.red}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "{spacing.tap}"
    padding: "{spacing.md}"
  stamp-button-pressed:
    backgroundColor: "{colors.red}"
    textColor: "{colors.paper-light}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "{spacing.tap}"
    padding: "{spacing.md}"
  stamp-button-inverse:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "{spacing.tap}"
    padding: "{spacing.md}"
  stamp-mark:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.red}"
    typography: "{typography.stamp}"
    padding: "{spacing.sm}"
  stamp-mark-inverse:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.stamp}"
    padding: "{spacing.sm}"
  received-stamp:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.red-bright}"
    typography: "{typography.stamp-lg}"
    padding: "{spacing.lg}"
  submit-heading:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
  submit-heading-box:
    backgroundColor: "{colors.red-bright}"
    textColor: "{colors.paper-light}"
    typography: "{typography.display}"
    padding: "{spacing.xs}"
  hand-note:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.marker}"
  crisis-box:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "{spacing.lg}"
  form-box:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "{spacing.form-padding}"
  field-label:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  input:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    height: "{spacing.tap}"
    padding: "{spacing.md}"
  tag-chip:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "{spacing.tap}"
    padding: "{spacing.md}"
  tag-chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper-light}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "{spacing.tap}"
    padding: "{spacing.md}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper-light}"
    typography: "{typography.button-lg}"
    rounded: "{rounded.none}"
    height: "{spacing.tap-lg}"
    padding: "{spacing.xl}"
  button-secondary:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "{spacing.tap}"
    padding: "{spacing.md}"
  consent:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    height: "{spacing.tap}"
  notice-error:
    backgroundColor: "{colors.paper-light}"
    textColor: "{colors.red}"
    typography: "{typography.body}"
  about-pull:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
  about-text:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.reading}"
  text-link:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
  site-footer:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    width: "{spacing.measure.footer}"
---

# Unfamous Years: calm xerox

## Overview

A photocopied zine that someone made with care. The **composition** is punk
xerox: a giant cut-out masthead over small, dense story strips, a broken grid,
a full-weight black band for this week's prompt, and hard offset shadows. The
**surface** is calm: warm paper, light grain, few rotations, one red. The site
keeps small, anonymous attempts "on the record."

**Who it's for decides every tie.** People who feel stuck, from 18-year-olds to
people in their 70s, deciding whether to post something small and a bit
vulnerable. The page should feel bold and handmade, never threatening and never
shouty. When in doubt, choose the calmer option.

This file is built from `@DESIGN-BRIEF.md`. The reference concept is the
loud version:

- `@design-refs/xerox-concept.dc.html` is a canvas file that won't render on
  its own. Read it for **layout** only.
- `@design-refs/xerox-desktop.png` (full page) and
  `@design-refs/xerox-detail.png` (close crop) show the look.
- Ignore three rendering glitches in the screenshots:
  - the literal `{{ }}` text in buttons and the paper picker;
  - SAME HERE on every strip (it shows only on a pressed strip);
  - the form and RECEIVED showing together (only one shows at a time).

This file follows the concept's layout and the brief's surface. Where the
concept and the brief disagree, the brief wins. Where this file and the brief
disagree, this file records a deliberate decision:

- **Spacing is on a 4px grid.** The brief asks for multiples of 4, so strip
  padding is 24px (not 22px) and the grid's column gap is 32px (not 34px).
- **One strip in three rotates.** The brief's example selectors would rotate
  two in three, so rotation uses `:nth-child(6n+2)` and `:nth-child(6n+5)`.
- **On ink surfaces the focus ring and the stamp mark turn `paper-light`.** A
  red ring on ink is 2.83:1, under the 3:1 a focus indicator needs, and a
  multiplied red mark disappears on black.
- **On inverse strips the stamp button is outlined in `paper-light`**, as in
  the concept, because red on ink is only 2.83:1.
- **Light text on red uses `paper-light`, not pure white.** It still clears AA
  on `red-bright` (4.80:1) and keeps the palette to paper tones.

Left out of the concept on purpose, because the brief overrides it:
- **Extra typefaces:** Rubik Mono One, Special Elite and IM Fell English.
- **Busier surface:** mixed-case letters, bare letters with no box, and a
  halftone letter box in the masthead.
- **Too much red:** red marker notes and a second red masthead letter.
- **Extra rotation:** on every strip, the intro, section heads, the form box
  and the tape.
- **Different values:** a gray page, 30% grain, a red link hover, and Archivo
  Black on buttons.
- **The "Pick your paper" picker:** a feature, not layout. It would need its
  own data field and a decision about how each paper looks.
- **A single page:** the concept puts the form and the About text on the feed.
  The brief keeps separate submit and About pages, so the feed links to them.

## Colors

Warm photocopy paper, black toner, and one red for stamping things.

- **Paper (`#EDE9E0`):** the page. Warm, never pure white. Grain sits on this
  layer only.
- **Paper light (`#FBFAF6`):** strips, the form box, letter boxes, the stamp
  button and inputs. Anything that holds reading text sits on it or on ink.
- **Newsprint (`#F1EEE6`):** famous-story clippings, with halftone dots round
  the edge.
- **Ink (`#111111`):** text, borders, shadows, the prompt band, inverse strips
  and the primary button. It is also `primary`, the spec's key color.
- **Ink muted (`#4A4A4A`):** metadata such as `No. 0412 / CREATIVE`. Only on
  light paper, never on ink.
- **Red (`#B3211A`):** small red text: the stamp button, the long-view label,
  error notices, and the focus ring on paper.
- **Red bright (`#D7261E`):** large shapes and marks only: stamp marks, the
  "This week's prompt" label, the red offset shadows, the masthead's one red
  box and the red box behind "in." Never small text on paper.
- **Tape (`#D9D4C3`) with a `tape-dim` edge (`#B8B19B`):** decorative tape.
- **Paper rule (`#C9D6EA`):** the faint blue rules on notebook and index-card
  strips. Lines only: never a fill, never text.
- **Paper sticky (`#FFF3A6`):** the sticky-note strip's surface, no lines.

**Where red goes.** The stamp button and stamp marks; the red offset shadows
on the prompt button, the primary button and inverse strips; the prompt label;
the focus ring on paper; the `red` margin line on notebook paper and the
`red` line under an index card's top row; and **one** accent per screen (the masthead's red
letter on the feed, the box behind "in." on the submit page). Nowhere else:
hand notes are ink, and links stay ink on hover.

**Contrast** (WCAG 2.2, checked for every pair this file uses):

| Pair | Ratio | Use |
|---|---|---|
| ink on paper / paper-light / newsprint | 15.59 / 18.08 / 16.29 | AAA everywhere |
| ink-muted on paper-light / newsprint | 8.49 / 7.64 | Metadata |
| ink / ink-muted / red on paper-sticky | 16.75 / 7.86 / 5.91 | Sticky-note strips |
| ink / ink-muted / red on paper-rule | 12.85 / 6.03 / 4.54 | Text where it crosses a blue rule |
| red on paper-light / paper / newsprint | 6.38 / 5.50 / 5.75 | Small red text |
| paper-light on red | 6.38 | Pressed stamp button |
| paper-light on red-bright | 4.80 | Labels and letters on red boxes |
| red-bright on paper-light | 4.80 | The RECEIVED stamp (36px) |
| red on newsprint / paper-sticky / paper-rule | 5.90 / 5.91 / 4.54 | SAME HERE text on every strip |
| paper-light on ink | 18.08 | Band, inverse strips, chips |
| ink on red-bright | 3.76 | Only at 24px and larger |
| red-bright on paper | 4.14 | **Never text.** Shapes only |
| red or red-bright on ink | 2.83 / 3.76 | **Never text, never focus rings** |

No pure white page background. No gradients of any kind.

## Typography

Three families, all from Google Fonts, loaded with `next/font/google` (the
framework's font loader, no external stylesheet):

- **Archivo Black:** masthead, section heads, the prompt, wide-strip quotes,
  stamp marks. Fallback `"Arial Black", sans-serif`.
- **Courier Prime** (400, 700 and italic 400): story text, forms, nav,
  buttons, metadata. Fallback `"Courier New", monospace`.
- **Permanent Marker:** the hand notes only (see Components), never for
  information someone needs to act on. Fallback `cursive`. A later step
  swaps it for photos of the real handwriting.

Only Archivo Black and upright Courier Prime are preloaded, because every page
sets them on its first screen. Courier Prime italic is its own `next/font`
family (`--font-courier-prime-italic`) and Permanent Marker loads on first
use, so neither holds up the first paint (preloading all six files cost about
10 Lighthouse performance points on mobile). Bold italic is never used and
never loaded.

The scale has a 1.25 ratio: **14 / 16 / 18 / 22 / 28 / 36 / 44 / 56**, plus
72 for the prompt, 120 for the masthead (76 on one row on desktop) and 19 for
long-form About text.

| Token | Family | Size / line | Use |
|---|---|---|---|
| `masthead` | Archivo Black | 120 / 1.0 | Cut-out masthead, two rows |
| `masthead-row` | Archivo Black | 76 / 1.0 | Cut-out masthead on one row, from 1100px |
| `prompt` | Archivo Black | 72 / 1.05 | This week's prompt |
| `display` | Archivo Black | 56 / 1.05 | Page and section heads, About pull line |
| `story-wide` | Archivo Black | 36 / 1.2 | Wide-strip story |
| `stamp-lg` / `stamp` | Archivo Black | 36 / 16 | RECEIVED and SAME HERE marks |
| `clipping-name` | Archivo Black | 18 / 1.15 | Name in a clipping |
| `story-long` | Courier Prime | 28 / 1.35 | Long-view story, italic |
| `title` | Courier Prime 700 | 22 / 1.3 | Privacy section heads, the prompt on the submit page |
| `reading` | Courier Prime | 19 / 1.5 | About text |
| `story` | Courier Prime | 18 / 1.5 | Story text in strips |
| `button-lg` | Courier Prime 700 | 18 / 1.2, 0.06em | Prompt button, primary submit |
| `body` | Courier Prime | 16 / 1.5 | Forms, inputs, notes |
| `label` | Courier Prime 700 | 14 / 1.3, 0.1em | Metadata, nav, labels, buttons |
| `small` | Courier Prime | 14 / 1.45 | Counters, consent line, footer |
| `marker` | Permanent Marker | 22 / 1.25 | Hand notes |

**Fluid sizes.** Display sizes use `clamp(floor, Nvw, max)`. The maximum is
the top-level token, the floor is the matching `typography.sm` token, and the
middle term is `spacing.fluid` in `vw`:

- Masthead: `clamp(28px, 8.75vw, 120px)`. Boxed, "UNFAMOUS" is about 8.8em
  plus 32px of borders wide, so this keeps it inside the content width on
  phones: about 322px of 335px at 375px, and 279px of 280px at 320px.
- Masthead on one row, from 1100px (`breakpoint.desktop`):
  `clamp(28px, 6.1vw, 76px)`. On one row "UNFAMOUS YEARS" is about 14.4em
  plus 52px of borders wide, so it fits the content width with room to spare:
  1019px of 1043px at 1100px, 1148px of 1160px from about 1250px.
- Prompt: `clamp(28px, 6vw, 72px)`.
- Wide-strip story: `clamp(24px, 3vw, 36px)`.
- Long-view story: `clamp(22px, 2.6vw, 28px)`.
- `display` uses `clamp(36px, 6vw, 56px)`.
- The prompt band's padding uses the same pattern:
  `clamp(20px, 5vw, 60px)`.

**Case and style.** Write labels, metadata, nav and buttons in sentence case in
the source and set `text-transform: uppercase` in CSS, so screen readers read
words, not letters. Long-view stories are Courier Prime italic. Hand notes
are lowercase. Inputs are 16px so phones don't zoom on focus.

## Layout

**Page frame.**
- Content is at most 1160px wide, with 20px side padding, 24px at the top and
  96px at the bottom.
- The page is one column of sections, 56px apart: header, prompt band, the
  pile, footer.
- Spacing is on a 4px grid (`spacing` xs–4xl).

**Header** (top to bottom, 16px apart):
1. The issue bar.
2. The masthead.
3. The intro row: one hand note, "most went nowhere. they all count."

**Story grid (the pile).**
- **One column below 760px** (`breakpoint.wide`), **8 columns from 760px**
  (`grid-columns-tablet`) and **12 from 1100px** (`breakpoint.desktop`,
  `grid-columns-desktop`). Strips span several columns each (see Broken
  grid).
- **Gaps:** 44px between rows, 32px between columns.
- **`align-items: start`:** each strip keeps its own height, so bottoms don't
  line up. That unevenness is part of the pile.
- **The pile's heading row** sits 28px above the grid: the boxed section head
  "The pile", plus one hand note beside it. It wraps, with gaps of 8px down
  and 20px across.

**Broken grid.** The pile must never look like rows of identical boxes.
- **Varied spans.** `lib/pile-layout.ts` picks each strip's place on the
  server, by kind, and the strip gets classes for it (`span-t-N`,
  `start-t-N` from 760px, `span-d-N`, `start-d-N` from 1100px):

  | Kind | 8 columns | 12 columns |
  |---|---|---|
  | Scrap | 5–6, never two in a row | 4–7 |
  | Wide scrap, long view | 7–8 | 6–9 |
  | Letter | 7–8 | 6–9 |
  | Clipping | 3–5 | 3–5 |

- **Rows.** Strips join a row in order while they fit (at most 2 a row on 8
  columns, 3 on 12). Each row takes the spans that fill it best, close to
  each kind's preferred widths, which shift every row. **Strips side by side
  are never all the same width**, and a row avoids repeating either of the
  two rows above.
- **Short rows** (a lone scrap on 8 columns, the last row) sit left and right
  by turns, so a single column of scraps zigzags.
- **Heights** come from the strips themselves (`align-items: start`), and
  inserts sit a little lower than their neighbours by turns (24px, 0, 12px
  for clippings, 24px for the letter), so tops don't line up across a row.
- **Plus the variants:** tape on about 1 in 4, inverse on every 5th community
  story, rotation on 1 in 3 (and every clipping a little), wide strips.
- **Order.** Strips stay in the pile's order: no `order`, no dense packing,
  nothing back-fills a gap. A short row is placed so the next strip can't
  move up beside it, so **keyboard order is visual order**. Gaps left over
  are part of the broken grid.
- **One column (below 760px):** every strip takes the full width, except
  clippings, which are at most 420px wide, left and right by turns.

**Prompt band.**
- It runs the full width of the content area. Its wrapper sets
  `overflow-x: clip`, so the rotated corners never cause sideways scrolling.
- Inside, one column at most 820px wide, 20px apart: label, prompt, note,
  button, and a second note under the button. The label and the button keep
  their own width.
- Padding is `clamp(20px, 5vw, 60px)`. On phones the column's gaps drop
  from 20px to 12px.

**Submit page.**
- Two columns that wrap: words (at least 300px) and the form box (at least
  460px), 40px apart, aligned to the top.
- They sit side by side once both fit (about 840px of viewport). Below that
  it's one column, words first.
- The left column stacks 16px apart. Its copy and the 988 box are at most
  420px wide.
- Inside the form box, fields stack 20px apart.
- The form and the RECEIVED panel replace each other in the same box. The
  panel is at least 320px tall, so the box doesn't collapse.

**Footer.**
- A 3px ink rule across the top, with 24px above the text.
- Two items, spread to the edges and wrapping: on the left, why the site
  exists (at most 520px), linking to About; on the right, the sources and
  corrections line, with the Privacy link under it.

**Line lengths.**
- About text: at most 62 characters a line (`spacing.reading-measure`, in
  `ch`).
- Wide-strip and long-view stories: at most 680px wide.

**Rotation rule.** Rotation is how the zine feels handmade, so it is rationed:

- About 1 in 3 strips rotates: `:nth-child(6n+2)` at -0.8° and
  `:nth-child(6n+5)` at +1°. Never more than ±1.2°.
- Every clipping tilts a little: ±0.6° (`tilt.clipping`), alternating left
  and right in render order. This replaces the 1-in-3 rule for clippings.
- The prompt band rotates -0.6°. Masthead letters tilt up to ±3°. The SAME
  HERE mark is set at -12° and the RECEIVED stamp at -8°.
- Nothing else rotates: not section heads, hand notes, the form box, the red box behind "in." or tape.
- Below 480px, strip and band rotation caps at ±0.6°.

**Phone (375px).**
- One column, and masthead words stay whole.
- The pile starts sooner: sections 32px apart instead of 56px
  (`section-gap-phone`), the pile's head, filters and grid 16px apart
  instead of 28px (`pile-head-gap-phone`), and a smaller prompt band (the
  prompt at 28px, 20px padding, 12px gaps). At 375 × 812 the first scrap
  starts on the first two screens, with room to spare.
- Wide strips become normal width, and their story drops to `story-wide`'s
  24px floor.
- Shadows shrink to 5px.
- Primary buttons keep 16px sides instead of 24px, so "Add it to the pile."
  stays on one line.
- No horizontal scrolling anywhere.

## Elevation & Depth

Depth comes from **hard offset shadows**, like a cut-out pasted a few
millimetres above the page. Never blur, never spread, never a soft shadow.

| Thing | Shadow |
|---|---|
| Story strip | `7px 7px 0 ink` |
| Clipping | `5px 5px 0 ink`, following its torn top edge |
| Form box | `10px 10px 0 ink` |
| Primary button, prompt button | `6px 6px 0 red-bright` |
| Inverse strip | `6px 6px 0 red-bright` |
| Anything below 480px | offset drops to 5px |

**Texture**, always from a small tiled image (a few KB), never a full-page SVG
filter and never a CSS gradient:

- **Grain** on the page background at 14% opacity (the brief allows 12–15%).
  It sits under the strips, so text contrast is never reduced.
- **Halftone dots** on the prompt band at 10% opacity, and in an 8px band
  round the edge of each clipping at 22% (`texture.halftone-edge`),
  starting under the torn edge.
- **Paper lines and the receipt's torn edge** come from tiny mask shapes in
  `public/shapes` (a one-pixel rule, a 12×8 tooth, a fill), tinted with
  colour tokens. Never a gradient.
- **Halftone never sits under text.** Text blocks on the band get a solid
  ink background, so the dots stop at the words, as in the concept. On
  clippings the dots are masked to the edge band (the whole paper minus the
  rectangle the text sits in, with `mask-composite: exclude`), so no text
  sits on them, closed or open. Without mask support there are no dots.

Texture, tape and stamp marks are decorative: `aria-hidden`, with
`pointer-events: none`.

## Shapes

- **Corner radius is 0 everywhere** (`rounded.none`). No rounded cards,
  buttons, chips or inputs.
- **Borders:** 3px solid ink on strips, the form box, inputs, buttons and
  boxes; 2px on small chips and masthead letter boxes.
- **Stamps** use double borders: 4px double `red-bright` for SAME HERE, 6px
  double `red-bright` for RECEIVED.
- **Tape:** an 88 × 24px strip of `tape` at 90% opacity with a 1px
  `tape-dim` edge, on about 1 strip in 4.
  - It straddles the strip's top edge: 12px above, 12px over the border.
  - It sits off-centre, about a third in from the left, and always left of
    the SAME HERE corner (`min(33%, 100% - mark-slot - tape-width)`).
  - It never covers the top line or the SAME HERE mark's corner.
- **Cut-out letters:** each masthead letter is its own square-cornered box.
  - Padding: 0.12em at the sides.
  - Gaps: 0.03em between letters, 0.08em below each line, 0.3em between the
    two words.
- **Boxed section heads:** "The pile" and other section heads sit in a
  paper-light box with a 3px ink border and 12px padding.

## Motion & Micro-interaction

Almost nothing moves, which is what keeps a loud layout calm.

- **The only motion is the press:** the stamp button, primary, secondary and
  prompt buttons and tag chips move 2px down and right while any shadow
  shrinks by 2px,
  over `motion.press` (90ms, ease-out). Only under
  `prefers-reduced-motion: no-preference`; otherwise the state changes
  instantly.
- **The SAME HERE mark appears without animation** when a strip's button is
  pressed.
- Nothing animates on load or on scroll. Rotations, tape and grain are fixed.
  Masthead tilts are a fixed sequence, never random per render.
- Animate only `transform` and `box-shadow`.

## Voice & Content Strategy

- **Tone of voice:** short, plain and kind, in the second person. Archive
  words give it its character: *filed, the pile, add yours, on the record*.
  No "please", "successfully", "empower", "journey" or "unlock", and no
  exclamation marks.
- **Capitalization:** sentence case in headings and copy. Labels, metadata,
  nav and buttons display in capitals through CSS only. Hand notes are all
  lowercase.
- **Terminology:**
  - The feed is **the pile**. Sharing is **add yours**.
  - A post being written or reviewed is a **scrap**; once published it is
    **filed** and **on the record**.
  - A famous story is a **clipping**, always with its source.
  - Avoid "content", "submission", "user" and "engagement".
- **Button and action labels:**
  - Primary submit: "Add it to the pile."
  - Stamp button: "+ same here (12)", where the number is the count. It
    matches the SAME HERE mark a press shows. The "+" is `aria-hidden`.
  - Prompt band button: "Add yours".
  - After submitting: "Add another".
- **Hand notes, word for word** (`HAND_NOTES` in components/HandNote.tsx):
  - "most went nowhere. they all count." (under the masthead);
  - "loving the ordinary." (beside "The pile");
  - "ok. that's the pile for now. close the tab. go try something." (after
    the pile's last item);
  - "tiny counts. nothing happening counts." (submit page);
  - "there's no score." (footer).
- **Fixed copy, word for word:**
  - The consent line: "This will be public and anonymous. Don't name other
    people."
  - The 988 crisis line stays visible on the submit page on every screen
    size.
- **Empty states:**
  - **Scraps lead.** In the All view the community and long-view stories
    (the scraps) come first, newest first, and the clippings and the week's
    letter sit between them as inserts (`withInserts` in lib/stories.ts):
    the first after the 2nd scrap, the rest spread across the scraps (never
    more than 4 scraps apart while inserts are left, never two in a row
    while scraps are left), and any left over after the last scrap. A
    clipping or a letter is never the first card.
  - The All view never looks empty. With no community or long-view stories it
    shows the empty-state strip first ("Nothing on the pile this week yet. Yours
    could be the first small thing." plus the button), then 8 clippings.
    With 1 to 9 it holds clippings up to 8 strips, and always at least 2;
    from 10, one clipping for every 4 scraps. The fill-in clippings change
    each issue week.
  - The pile never suggests every story ends in success. At least 2 fill-in
    clippings are stories that went nowhere (marked `went_nowhere` in the
    admin), one of them within the first 3. From 10 stories up, the
    clippings mixed in are the week's shuffle too, not the newest, so older
    and newer clippings both show; at least one of them went nowhere (if
    none does, the last is swapped for the next in the shuffle that did).
    Harper Lee's and Ralph Ellison's clippings never share a week's pile
    (`KEPT_APART` in lib/stories.ts): whichever comes first in the week's
    shuffle shows, and the other waits. The Clippings filter still lists
    both.
  - The All view holds at most one letter, on top of the counts above: the
    first of the letters' weekly shuffle, so the same one all week. It is the
    first insert: third after two scraps, second after the only one, and
    right after the empty-state strip when there are none. Near the top but
    never first. The Letters filter lists every letter.
  - A filter with nothing in it (Community, Long view, Clippings, Letters)
    shows just the empty-state strip, with that filter's line.
  - Never a blank space, and never "No results."
- **After submitting:** the RECEIVED stamp, then "Filed. A real person reads
  it before it goes on the pile."
- **Numbers, dates and units:**
  - Catalog numbers are four digits, zero-padded: `No. 0412`.
  - The issue chip reads `No. 01 / week of Dec 14, 2026`: two-digit issue
    number, weeks starting on Monday (US Eastern), short month name.
  - Counts sit in parentheses after the label.

## Components

**Masthead** (feed only).
- Reads "Unfamous Years" in cut-out letter boxes, Archivo Black, uppercase.
- Letters alternate `masthead-letter` (ink on paper-light, 2px ink border) and
  `masthead-letter-inverse` (paper-light on ink), restarting with a light box
  at each word.
- At most one `masthead-letter-accent` box: the Y.
- Fixed tilts in degrees, in order. UNFAMOUS: -2, 1.5, -1, 2.5, -1.5, 1,
  -2.5, 2. YEARS: 1.5, -2, 2.5, -1, 1.5.
- **Each word is its own `white-space: nowrap` inline-block**, so a line can
  only break between "Unfamous" and "Years", never inside a word.
- **Two rows below 1100px, one row from 1100px.** On desktop the masthead
  switches to `masthead-row` (76px at most) and runs across the content
  width as a nameplate, so the header is about 85px of masthead instead of
  250–267px, and the prompt band's button and both its notes sit above an
  800px-tall window (the second note ends about 766px down).
- The `h1` holds the real text in a visually hidden span. The letter boxes
  are `aria-hidden`.

**Issue bar** (top of every page).
- Left: `issue-chip`, reading "No. 01 / week of Dec 14, 2026".
- Right: `nav-link`s for The pile · Add yours · About, 16px apart and
  underlined.
- The two ends spread apart and wrap on phones, with a 12px gap.
- Courier Prime 700, in capitals through CSS. Every link is at least 44px
  tall.

**Intro row** (feed only, under the masthead).
- One hand note: "most went nowhere. they all count." It is the first
  screen's one line saying that any small attempt counts.

**Hand notes** (`hand-note`, the `HandNote` component).
- Every handwritten line on the site, and the only way to render one. Each
  note has a name in `HAND_NOTES`; a later step swaps the marker font for a
  photo of the real handwriting per name, with the text as its alt text.
- `marker` type (Permanent Marker 22px) in ink, lowercase, never rotated,
  never red, never a link and never something a reader needs to act on.
- Five notes, each in its own place (see Voice): under the masthead, beside
  "The pile", after the pile's last item, on the submit page, in the footer.

**Prompt band.**
- Full-width `prompt-band`, rotated -0.6°, with the halftone. Padding
  `clamp(20px, 5vw, 60px)`.
- Inside, a column at most 820px wide, 20px apart:
  - a `prompt-label` box reading "This week's prompt";
  - the prompt in `prompt`, fluid;
  - the `prompt-note`, "Not required. Any attempt counts.";
  - the `prompt-button` "Add yours", with a 3px paper-light border and
    a 6px red offset shadow, linking to the submit page;
  - a second `prompt-note` under the button, "Anonymous. No account. A
    real person reads every scrap.", so "anonymous" is above the fold on
    phones. It takes the band's usual gap and nothing more: two lines at
    375px (three at 320px), one line from 768px.
- The label and the button keep their own width (`align-self: start`).

**The pile's heading row.**
- A `section-head` reading "The pile": Archivo Black `display` (fluid), in a
  paper-light box with a 3px ink border. It doesn't rotate.
- One hand note beside it: "loving the ordinary."
- The grid starts 28px below.
- After the pile's last item (and the link to more clippings), 28px below,
  the hand note "ok. that's the pile for now. close the tab. go try
  something."

**Story strip** (`strip`).
- 3px ink border, 7px ink shadow, 24px padding.
- Top line in `strip-meta`: `No. 0412 / CREATIVE`, 12px above the story.
- The story in `story`, 20px above the button.
- The stamp button at the bottom, keeping its own width.
- **The SAME HERE corner.** The top-right corner of every strip is reserved
  for the mark, whether or not it shows, so pressing never moves the text:
  - The top line stops 152px (`spacing.mark-slot`) short of the right edge
    and wraps before it. The rotated mark is about 140px across, so this
    leaves it clear space.
  - The story starts below the top line.
  - The mark sits in that corner, inside the strip's top-right padding and
    beside the top line. It may overhang the strip's top border, but it
    **never covers story text**.

Strip variants:
- **Wide** (`strip-wide`): long-view stories and community stories over 140
  characters. Wider than a scrap (see Broken grid). The story is set in
  `story-wide`, fluid.
- **Inverse** (`strip-inverse`): every 5th community story, counted in render
  order, not by CSS. Ink background, paper-light text, red-bright shadow.
  Metadata here is paper-light, never `ink-muted`.
- **Clipping** (`strip-clipping`): famous stories, as small newsprint
  inserts. Scraps are the pile; clippings sit between them.
  - Newsprint with an uneven torn top edge, cut with `clip-path` (two tear
    shapes, alternating). No gradient. The 3px ink outline and the 5px hard
    shadow follow the tear. Paper, outline and shadow are layers behind the
    text, so the cut never clips text, tape or a focus ring.
  - Halftone dots only in an 8px band round the edge (see Texture), never
    behind text.
  - A slight tilt (see Rotation rule), and tape on some, as on any strip.
  - Smaller than a scrap: 16px padding (plus the tear), the name in
    `clipping-name` (Archivo Black 18px), the years in `clipping-meta`
    ("Years in this story: 1960s–1975", a decade keeping its lowercase s),
    and the story in `body` (16px).
  - Closed, it shows the name, the years and the **first 3 lines** of the
    story, then "Read the rest" (`clipping-toggle`): a real `<button>` with
    `aria-expanded`, set as small underlined label text, 44px tall. Its
    accessible name adds whose clipping it is.
  - "Read the rest" opens the clipping in place: the whole story and "Later:
    …" above the button (now "Show less"); the sources and the stamp below
    it, so the next Tab reaches them. Screen readers hear the whole story
    either way; the cut is visual only.
  - Open, **every** source on one line: "Sources: 1 · 2 · 3" (or "Source:
    1"), in the order the clipping lists them. Each number is a
    `source-link`, underlined, a 44px square tap target, whose accessible
    name and tooltip give the site ("Source 2: nybooks.com"). The line wraps
    between numbers, never inside one.
  - Open, the stamp as a small text button (`stamp-link`), not the big red
    stamp button. No SAME HERE corner mark on clippings.
- **Long view** (`strip-long-view`): as wide as a wide strip.
  - A `long-view-label` reads "The long view / age 70+", with the poster's
    actual age band. A story from an interview with a first name or decade
    saved adds them: "The long view / Ruth, age 80+ / the 1970s". Lines break
    only after a slash or the name's comma, and a decade keeps its lowercase
    s ("THE 1970s").
  - The story is in Courier Prime **italic**, `story-long` (fluid 22–28px),
    at most 680px wide.
- **Letter** (`strip-letter`): an answer from someone emailed one question,
  under their own name, with their written permission. A typed letter on
  plain `paper-light`, as wide as the long view (see Broken grid).
  - A `letter-chip` reading "Letter".
  - "Q:" and the question in `letter-question` (label type, capitals), over
    a 2px ink rule.
  - Their answer in `story` (Courier Prime, upright), at most 680px wide,
    **exactly as sent**: never edited, line breaks and blank lines kept.
  - "— Name, description", the name in bold and linked to their site if
    they have one, then the `letter-permission` line: "Shared with
    permission, December 2026".
  - No catalog number. The stamp button as on every strip.
  - No line breaks inside a word: a hyphenated word ("non-fiction") and a
    word with a spaced dash after it stay on one line.
- **Tape** (`tape`): on about 1 in 4 strips, purely decorative (see Shapes).

**Papers** (`strip-paper-*`). The poster can pick the paper their scrap is on.
- **Community stories only.** Long view and clippings are always their own
  look, and a 60+ scrap (a long view story) is always plain.
- **Plain** is no paper (`paper` is null): the base strip.
- Every paper keeps the strip's 3px ink border and hard shadow, so the pile
  stays one system. Only the surface changes:
  - **Receipt** (`strip-paper-receipt`): `paper-light` with a torn zigzag
    bottom edge, 12px teeth 8px deep (`spacing.paper.tear-width`,
    `tear-depth`). The ink edge and the shadow follow the tear, so the shadow
    still shows.
  - **Notebook** (`strip-paper-notebook`): `paper-light` with 1px
    `paper-rule` lines and a 2px `red` margin line, 8px left of the text.
  - **Index card** (`strip-paper-index`): `paper-light`, a 2px `red` line
    under the top row, edge to edge, and `paper-rule` lines below it only.
  - **Sticky note** (`strip-paper-sticky`): `paper-sticky`, no lines.
- **Ruled papers put the words on the rules.** Every line of text is one rule
  tall (27px, or the wide story's line height on wide strips), the rule sits
  just under the baseline (`spacing.paper.rule-drop`, 0.8 of a line), and
  the rows start 4px lower than plain text so the story never moves closer to
  the SAME HERE corner.
- **A chosen paper overrides inverse.** The every-5th count doesn't change,
  but only a plain strip goes inverse.
- The wide-strip and rotation rules still apply, and so does tape.
- Story text stays AA on every paper, including where it crosses a rule (see
  Colors).

**Stamp button** ("I tried something too").
- `stamp-button`: paper-light fill, 3px `red` border, `red` text, square, at
  least 44px tall. Label "+ same here (12)".
- Pressed (`stamp-button-pressed`, `aria-pressed="true"`): red fill,
  paper-light text.
- On inverse strips (`stamp-button-inverse`): no fill, a 3px paper-light
  border and paper-light text. Pressed, it fills red with paper-light text.
- When pressed, the strip shows a SAME HERE `stamp-mark` in its reserved
  top-right corner:
  - It sits in the strip's top-right padding and never covers story text.
  - Archivo Black `stamp` (16px) in `red`, 4px double `red-bright` border,
    8px padding, rotated -12°, `mix-blend-mode: multiply`, `aria-hidden`.
    The text is `red` because 16px `red-bright` falls under 4.5:1 on
    newsprint, the sticky note and the blue rules.
  - On inverse strips use `stamp-mark-inverse` (paper-light, no blend mode),
    because multiply makes red vanish on black.
- On clippings the stamp is `stamp-link`: "+ same here (12)" in `red` label
  type, underlined, no box, in a 44px-tall button. Pressed
  (`stamp-link-pressed`), the words sit on a red box in paper-light, which is
  how a clipping shows it was stamped (it has no SAME HERE mark).

**Submit page** ("Add yours").
- Left column:
  - `submit-heading` "Add yours.", with "yours." on a `submit-heading-box`.
  - The line "Anonymous. No account. A real person reads every scrap before
    it goes on the pile."
  - One hand note: "tiny counts. nothing happening counts."
  - The 988 line in a `crisis-box`, always visible.
- Right column: the `form-box`, with a 3px border, a 10px shadow and 28px
  padding. It doesn't rotate. Inside, top to bottom, 20px apart:
  - each `field-label` above its field;
  - `input`s and text areas with 3px borders and 16px text (text areas
    resize vertically only);
  - "(optional)" after an optional field's label, in normal weight and case;
  - tag choices as `tag-chip`s with a 2px border (selected is
    `tag-chip-selected`);
  - "Pick your paper": a fieldset of five real radio inputs (Plain, picked to
    start, then Receipt, Notebook, Index card, Sticky note). Each is a
    `paper-option` at least 44px tall with a 32×24px swatch of the paper; the
    picked one gets a 2px ink outline. A hint says a 60+ scrap goes in the long
    view, on plain paper;
  - the `consent` line, a checkbox with the fixed consent sentence beside it,
    at least 44px tall;
  - the `button-primary` "Add it to the pile.": `button-lg` type, at least 56px
    tall, a 6px red offset shadow, keeping its own width;
  - errors in `notice-error`.
- After submitting, the form is replaced in the same box by the RECEIVED
  panel, never shown together. The panel is at least 320px tall, with its
  content stacked 16px apart, left-aligned and centred vertically:
  - a `received-stamp` reading RECEIVED: 6px double `red-bright` border,
    rotated -8°, `mix-blend-mode: multiply`;
  - the confirmation line from Voice, in `story` type;
  - a `button-secondary` "Add another", which brings the empty form back.

**About page.**
- One huge `about-pull` line.
- The pull line is Mason's "There's no score."
- Mason's own words in `about-text`, 19px, at most 62 characters a line,
  exactly as he wrote them (this file doesn't edit them). "Scraps.", "The long
  view." and "Clippings." start their paragraphs as run-in labels: `label`
  type, paper-light on an ink box, like "This week's prompt". The text names
  the corrections email and links to /privacy and masonlai.com.
- After it, a short "How the pile works" list of the moderation rules in plain
  words, with the 988 line.

**Site footer** (`site-footer`, every page).
- Left: "Why this exists:", linking to About, then the About page's pull
  line as a hand note, "there's no score."
- Right: "Famous stories are sourced. Corrections: [email].", then, 8px
  below, "Privacy · Made by Mason Lai" (to /privacy and masonlai.com).
- Uses `small` type, above a 3px ink rule.

**Privacy page.** The About page's styles: "Privacy" as the `about-pull`
line with "Last updated …" in `small` muted type 12px under it, then the
text in `about-text` with a `title` heading per section. The email is
CORRECTIONS_EMAIL, as in the footer.

**Social card** (`/opengraph-image`, 1200x630, every page's Open Graph and
Twitter image). The masthead's cut-out letters at 116px, with their fixed
tilts and the red Y, over a paper-light slip with a 3px ink border reading
"Small attempts. They all count." in Courier Prime bold 46px. On `paper`,
nothing else: no texture, tape or photo. Only Archivo Black and Courier Prime.

**Links** (`text-link`) are ink and underlined. Red is not a link colour: on
hover the underline thickens instead.

**Secondary button** (`button-secondary`): paper-light fill, 3px ink border,
ink `label` text, at least 44px tall. Used for "Add another".

**Focus.**
- Every interactive element shows a 3px `red` outline with a 3px offset.
- Inside ink surfaces (the prompt band, inverse strips, the crisis box) the
  outline is `paper-light` instead.

**Accessibility.**
- Real `<button>`, `<a>` and `<label>` elements.
- Tap targets of at least 44px.
- Text contrast AA or better, using only the pairs in Colors.
- `prefers-reduced-motion` respected.
- Decoration is `aria-hidden` and ignores the pointer.

## Do's and Don'ts

- Do keep scale contrast extreme: a giant masthead, small dense strips.
- Do keep rotation rationed: 1 strip in 3, at most ±1.2°, ±0.6° on phones.
- Do use hard offset shadows only, and square corners everywhere.
- Do keep red for the stamp system, the listed shadows and one accent per
  screen.
- Do keep every word of the masthead whole on every screen size.
- Do keep the SAME HERE mark in the strip's top-right padding. It never
  covers story text.
- Do copy the concept's layout, not its noise: the brief decides fonts,
  colors, rotation and texture.
- Don't use Inter, Roboto or a system font as the display face.
- Don't use gradients of any kind, including gradient text, or a pure white
  page.
- Don't use rounded cards, soft shadows or blurred shadows.
- Don't use purple or indigo.
- Don't put three equal icon cards in a row, or use emoji as icons.
- Don't add confetti, streaks or points.
- Don't make dark mode the default.
- Don't write generic hero copy. Every line should sound like the pile.
- Don't use a hand note for anything someone needs to act on.
