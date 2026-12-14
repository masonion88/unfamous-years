---
version: alpha
name: Unfamous Years, warm notebook
description: >-
  Cream paper, warm ink, stories set like a book. Community posts are index
  cards with a week stamp. One warm accent marks actions, and the only thing
  that moves is the "I tried something too" button.
colors:
  paper: "#f5eee2"
  surface: "#fffaf1"
  ink: "#2b241d"
  ink-muted: "#665b4e"
  line: "#e2d7c4"
  line-strong: "#c8b9a0"
  rule: "#ede4d4"
  primary: "#b0491f"
  on-primary: "#fffaf1"
  primary-edge: "#7e3214"
  primary-soft: "#f8e4d6"
  error: "#a12a22"
typography:
  display:
    fontFamily: Newsreader
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: -0.01em
  headline:
    fontFamily: Newsreader
    fontSize: 23px
    fontWeight: 500
    lineHeight: 30px
  title:
    fontFamily: Newsreader
    fontSize: 21px
    fontWeight: 500
    lineHeight: 28px
  story:
    fontFamily: Newsreader
    fontSize: 19px
    fontWeight: 400
    lineHeight: 30px
  aside:
    fontFamily: Newsreader
    fontSize: 17px
    fontWeight: 400
    lineHeight: 26px
  body:
    fontFamily: Figtree
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  label:
    fontFamily: Figtree
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
  small:
    fontFamily: Figtree
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  stamp:
    fontFamily: Figtree
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.08em
rounded:
  sm: 4px
  lg: 12px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  4xl: 64px
  edge: 4px
  tap: 44px
  measure: 640px
  wide: 1040px
motion:
  press:
    duration: 90ms
    timingFunction: ease-out
  stamp:
    duration: 280ms
    timingFunction: cubic-bezier(0.3, 1.4, 0.5, 1)
components:
  page:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
  page-muted:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.small}"
  divider:
    backgroundColor: "{colors.line}"
  story-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.story}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xl}"
  story-card-meta:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.small}"
  story-card-ruling:
    backgroundColor: "{colors.rule}"
  week-stamp:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.stamp}"
    rounded: "{rounded.sm}"
    padding: "{spacing.xs}"
  famous-entry:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.story}"
    padding: "{spacing.xl}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "{spacing.xl}"
    height: "{spacing.tap}"
  text-link:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.primary}"
    typography: "{typography.label}"
  tried-too:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
    height: "{spacing.tap}"
  tried-too-lip:
    backgroundColor: "{colors.line-strong}"
    height: "{spacing.edge}"
  tried-too-pressed:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-edge}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
  tried-too-pressed-lip:
    backgroundColor: "{colors.primary-edge}"
    textColor: "{colors.on-primary}"
  tab:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "{spacing.tap}"
  tab-current:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: "{spacing.tap}"
  chip-selected:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-edge}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.story}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  prompt-note:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.sm}"
    padding: "{spacing.lg}"
  crisis-note:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
  notice-error:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.error}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "{spacing.md}"
---

# Unfamous Years: warm notebook

## Overview

People come here feeling stuck, and some of what they post is raw. The page
should feel like a notebook someone keeps on purpose: cream paper, warm ink,
and stories set like a book, so a stranger's sentence is taken seriously.

This combines three directions from `DESIGN-REFERENCES.md`:

- **Quiet and literary** for the base: paper, a reading serif, hairlines, one
  accent. The stories carry the page.
- **Warm and friendly** for the temperature: warm near-black instead of black,
  cream instead of white, a friendly rounded sans for the interface.
- **One tactile element:** the "I tried something too" button is chunky and
  presses down. Nothing else bounces.

The content model is PostSecret's curation plus the plain first-person voice
of Humans of New York. No mascots, streaks, points, confetti, gradients, stock
photos or dark mode as the default.

## Colors

- **paper** is the page and **surface** is an index card on it. Both are
  cream; never pure white.
- **ink** is warm near-black for all reading text (13:1 on paper).
  **ink-muted** is for meta text, hints and stamps (5.7:1 on paper).
- **line** is the hairline for borders and dividers. **line-strong** is the
  lip under the "I tried something too" button. **rule** is the faint ruling
  on index cards.
- **primary** is the one warm accent. It marks actions only: buttons, links,
  selected chips, a pressed "I tried something too", and focus rings. Labels,
  stamps, the prompt and notices never use it. **primary-edge** is its darker
  lip and the text color on **primary-soft**, the pressed tint (7.2:1).
- **error** is only for form errors.

There is one palette. The site does not switch to dark mode with the system.

## Typography

Two typefaces, one job each.

- **Newsreader** (serif) is for reading: stories at 19px on a 30px line
  (`story`), page titles (`display`, `headline`), names and the weekly prompt
  (`title`), and quiet asides such as a famous story's closing line (`aside`).
- **Figtree** (friendly rounded sans) is for the interface: navigation,
  labels, buttons and hints (`body`, `label`, `small`), and the uppercase week
  stamp (`stamp`).

Story text stays between 18 and 20px with about 60 to 75 characters a line.
Every font size on the site comes from this scale.

## Layout

- One reading column, `spacing.measure` (640px) wide, so a story line holds
  about 65 to 70 characters inside a card. Admin uses `spacing.wide`.
- Spacing is a 4px scale: `xs` 4, `sm` 8, `md` 12, `lg` 16, `xl` 24, `2xl` 32,
  `3xl` 48, `4xl` 64.
- Anything tappable is at least `spacing.tap` (44px) tall.
- At 375px the column has 16px margins, the four feed tabs fit on one row,
  and nothing scrolls sideways.

## Elevation & Depth

There are no drop shadows. Depth comes from paper: an index card is a lighter
surface with a hairline border and a 1px line under it, like card stock on a
desk. The only raised thing is the "I tried something too" button, which
sits on a 4px lip (`spacing.edge`) and sinks onto it when pressed.

## Shapes

Two radii with a rule:

- **Paper is nearly square** (`rounded.sm`, 4px): index cards, stamps,
  inputs, the prompt note and notices.
- **Pressable things are soft** (`rounded.lg`, 12px): buttons, chips and tabs.

There's one border weight: a 1px hairline. The lip under "I tried something
too" is the only exception.

## Motion & Micro-interaction

Only one thing moves. When someone taps "I tried something too", the button
presses onto its lip (`motion.press`), stays pressed in, and a check mark
lands like a rubber stamp (`motion.stamp`). With
`prefers-reduced-motion: reduce` the state changes instantly with no
animation. No transitions elsewhere, and no confetti.

## Voice & Content Strategy

Plain, warm and short. Speak to one person. Don't cheer, and don't add a
lesson to someone's story.

- First line on the feed says posts are anonymous and any small attempt
  counts.
- Empty states invite, they don't apologize: "Nobody's posted this week yet.
  Yours could be the first small thing."
- After posting: "Thanks for trying something. A real person reads every post
  before it goes up."
- The consent line stays word for word: "This will be public and anonymous.
  Don't name other people."
- The 988 line is always visible on the submit page.

## Components

- **Index card (`story-card`)**: community and long view posts. Surface,
  hairline border, `rounded.sm`, faint ruling behind the story text. A small
  rotated `week-stamp` in the corner reads "Week of Dec 7" for community
  posts and "Looking back, 60+" for long view.
- **Famous entry (`famous-entry`)**: no card. Open paper between hairlines,
  the person's name in `title`, "Years in this story" in `small`, the story
  in `story`, a closing line in italic `aside`, and source links.
- **I tried something too (`tried-too`)**: surface with a hairline border on a
  `line-strong` lip. Pressed, it turns `primary-soft` with `primary-edge`
  text and lip, and shows a stamped check. The count shows only once it's
  above zero.
- **Primary button (`button-primary`)**: solid `primary`, flat, no lip, at
  least 44px tall.
- **Tabs and chips**: `rounded.lg`, 44px tall. The current tab is a surface
  with a hairline border; a selected chip uses `primary-soft`.
- **Inputs (`input`)**: surface, hairline, `rounded.sm`. Answers are typed in
  the story serif, so writing feels like filling in a card.
- **Prompt note, crisis note, notices**: surface with a hairline border, no
  accent.

## Do's and Don'ts

- Do use the accent for actions only. If everything is colored, nothing
  stands out.
- Do lay out pages with the real seeded stories, never placeholder text.
- Do test at 375px and check contrast (WCAG AA) every time.
- Don't use pure black or pure white.
- Don't add shadows, gradients, glows, mascots, streaks, points or confetti.
- Don't animate anything except "I tried something too", and respect
  `prefers-reduced-motion`.
- Don't hard-code a color or font size in CSS or components. Use a token from
  this file.
