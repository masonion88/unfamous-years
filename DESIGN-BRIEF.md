# Unfamous Years: Design Brief ("calm xerox")

This is the visual direction for the whole site. Turn it into the repo's `DESIGN.md` and follow it on every page. A reference concept is in `design-refs/xerox-concept.dc.html`. It is the *loud* version: copy its **layout**, not its noise. This brief overrides that file wherever they disagree.

## The idea in one line
A photocopied zine that someone made with care: punk xerox **composition**, calm **surface**. The site keeps small, anonymous attempts "on the record."

## Who it's for (decides every tie)
People who feel stuck, from 18-year-olds to people in their 70s, deciding whether to post something small and a bit vulnerable. The page should feel bold and handmade, **never threatening, never shouty.** When in doubt, choose the calmer option.

---

## Keep from the concept (this is what makes it good)
1. **Extreme scale contrast.** A giant masthead over small, dense story strips.
2. **Broken grid.** Some strips span two columns (rule below).
3. **A full-weight black band** for this week's prompt.
4. **Hard offset shadows** for depth. Never blur.
5. **Cut-out masthead letters**, done calmly (rule below).

## Change from the concept (this is what made it messy)
| Concept did | Do instead |
|---|---|
| 6 typefaces | **3 typefaces** (below) |
| Almost everything rotated | **About 1 in 3 strips** rotated, at most **±1.2°**. Masthead letters at most ±3°. |
| Heavy grain at 30% | **Light grain, 12–15% opacity**, from a small tiled image (not a full-page SVG filter, which is slow on phones) |
| Ransom-note letters in mixed fonts | **One font** (Archivo Black) in alternating boxes, so it reads as collage, not ransom |
| Cold gray paper | **Warm paper** `#EDE9E0` |
| Red everywhere | Red **only** for the stamp button, stamp marks and **one** accent per screen |
| "Y / EARS" broke across lines | Each word stays whole (masthead rule) |

## Borrowed from the archive concept
- **Catalog numbers** on community stories: `No. 0412`.
- **"On the record" wording**: "filed," "the pile," "add yours."

---

## Tokens

### Color
| Token | Hex | Use |
|---|---|---|
| `paper` | `#EDE9E0` | Page background |
| `paper-light` | `#FBFAF6` | Strips, form, boxes on paper |
| `newsprint` | `#F1EEE6` | Famous-story clippings |
| `ink` | `#111111` | Text, borders, shadows, black band |
| `ink-muted` | `#4A4A4A` | Metadata (No., tag). Use only on light paper. |
| `red` | `#B3211A` | Small red text, stamp button text and border |
| `red-bright` | `#D7261E` | **Large** shapes and marks only (stamps, one accent). Never small text on paper. |
| `tape` | `#D9D4C3` | Tape strips (border `#B8B19B`) |
| `paper-rule` | `#C9D6EA` | Faint blue rules on notebook and index-card strips. Lines only. |
| `paper-sticky` | `#FFF3A6` | Sticky-note strips |

Contrast rules:
- `ink` on any paper passes AAA.
- `red` on `paper` or `paper-light` is about 5:1 (passes AA).
- White text on `red-bright` is about 5:1.
- `ink` text on `red-bright` is only about 3.4:1, so use it at **24px or larger** only.
- On the papers, `ink`, `ink-muted` and `red` all pass AA on `paper-sticky` and where they cross a `paper-rule` line (lowest: `red` at 4.54:1).
- **No pure white page background, no gradients.**

### Typography (3 families, all Google Fonts; load them through the framework's font loader)
| Role | Family | Notes |
|---|---|---|
| Display | **Archivo Black** | Masthead, section heads, prompt, wide-strip quotes |
| Body / UI | **Courier Prime** (400, 700, italic) | Story text, forms, nav, buttons, metadata |
| Annotation | **Permanent Marker** | Handwritten notes only, **at most one per section**, never for information someone needs |

Type scale (ratio 1.25): 14 / 16 / 18 / 22 / 28 / 36 / 44 / 56.
- Display sizes use `clamp()`.
- Story body text is **18–19px**, line height 1.5.
- Metadata is 13–14px Courier Prime 700, uppercase, letter-spacing 0.1em.

### Shape and depth
- **Corner radius: 0 everywhere.**
- **Borders:** 3px solid `ink` on strips, form and boxes; 2px for small chips.
- **Shadows:** hard offset only.
  - Strips: `7px 7px 0 ink`.
  - Form box: `10px 10px 0 ink`.
  - Primary button and inverse strip: `6px 6px 0 red-bright`.
- **Spacing:** multiples of 4. Section gap 56px; grid gap 44px rows × 34px columns.
- **Content width:** max 1160px, 20px side padding.

### Rotation rule
- Rotate only 1 in 3 strips (for example, `:nth-child(3n+2)` at `-0.8deg` and `:nth-child(3n)` at `+1deg`).
- The prompt band rotates `-0.6deg`. Nothing else rotates.
- At widths under 480px, cap rotation at ±0.6°.

---

## Components

### Masthead (the "Y / EARS" fix lives here)
- Read as "Unfamous Years," made of cut-out letter boxes in Archivo Black:
  - Alternate `ink` letters on `paper-light` boxes (2px ink border) with `paper-light` letters on `ink` boxes.
  - At most one letter box in `red-bright`.
- Each letter box has 0.12em side padding and a ±3° tilt that varies by letter but is fixed (no randomness on each render).
- **Wrap each word in its own `white-space: nowrap` inline-block**, so a line can only break between "Unfamous" and "Years," never inside a word.
- Font size `clamp(36px, 10.5vw, 120px)`, so "UNFAMOUS" fits in 335px at 375px phone width.
- Put the real text in a visually-hidden span; the letter boxes are `aria-hidden`.

### Issue bar (top nav)
- On the left, an `ink` chip reading "No. 07 / week of Dec 14, 2026."
- On the right, links: The pile · Add yours · About.
- Courier Prime 700, uppercase. Wraps on phones.

### Prompt band
- Full-width `ink` block, `paper-light` text, rotated -0.6°, with a light halftone dot texture.
- A small `red-bright` label reads "This week's prompt" (white text).
- The prompt itself is in Archivo Black at `clamp(36px, 6vw, 72px)`.
- Below it: "Not required. Any attempt counts."
- Then a `paper-light` button linking to the submit form, with a red offset shadow.

### Story strip
- **Base:** `paper-light`, 3px ink border, 7px ink shadow, 22px padding.
- **Top line:** `No. 0412 / CREATIVE`, in the metadata style.
- **Story text:** Courier Prime, 18–19px.
- **Bottom:** the stamp button.

Variants:

| Variant | When | Look |
|---|---|---|
| Wide | Long-view stories, plus community stories over 140 characters (span 2 columns at 760px and wider) | The story is set in Archivo Black at `clamp(24px, 3vw, 36px)` |
| Inverse | Every 5th community story | `ink` background, `paper-light` text, red shadow |
| Clipping | Famous stories | `newsprint` with a light halftone, a black "CLIPPING / SOURCED" chip, name and years, story, and a **visible source link** |
| Long view | Long-view stories | Wide, Courier Prime italic, a red "The long view / age 70+" label |

- **Tape:** a strip of `tape` on about 1 in 4 strips, at the top edge, purely decorative.

**Papers.** A community scrap can be on one of four papers, picked by the poster. Each keeps the 3px ink border and hard shadow; only the surface changes.

| Paper | Look |
|---|---|
| Plain | The base strip (no paper chosen) |
| Receipt | `paper-light` with a torn zigzag bottom edge; the shadow follows the tear |
| Notebook | Faint `paper-rule` lines and a `red` left margin line |
| Index card | A `red` line under the top row, `paper-rule` lines below it |
| Sticky note | `paper-sticky`, no lines |

- Community stories only; long view and clippings keep their own look.
- A chosen paper overrides inverse: only plain strips go inverse. Wide, rotation and tape still apply.
- On ruled papers the text sits on the rules, never crossed by them.
- Lines and the torn edge are tiny tiled shapes tinted with the color tokens, never gradients.

### Stamp button ("I tried something too")
- **Label:** `+ same here (12)`, matching the SAME HERE mark.
- **Style:** Courier Prime 700, uppercase, 3px `red` border, `red` text, square corners, at least 44px tall.
- **Pressed:** `red` fill, `paper-light` text, `aria-pressed="true"`.
- **Stamp mark:** when pressed, the strip also shows a "SAME HERE" mark in the top-right corner:
  - 4px double `red-bright` border, `red` Archivo Black text (red-bright is too faint at 16px on newsprint and the sticky note), rotated -12°, `mix-blend-mode: multiply`.
  - It sits in the strip's top-right padding and never covers story text.
  - Marked `aria-hidden`.
- **Motion:** a 2px press on click, only under `prefers-reduced-motion: no-preference`.

### Submit page ("Add yours")
- **Left column:**
  - The heading "Add yours.", with "yours." on a red box.
  - The line "Anonymous. No account. A real person reads every scrap before it goes on the pile."
  - One marker note: "tiny counts. nothing happening counts."
  - The **988 line in an `ink` box with `paper-light` text**, always visible.
- **Right column:** the form box (3px border, 10px shadow).
  - Labels are Courier Prime 700 uppercase.
  - Inputs have a 3px border, square corners and 16px text.
  - Optional fields are labeled "(optional)."
  - **Pick your paper:** five real radio buttons (Plain, picked to start, then Receipt, Notebook, Index card, Sticky note), each with a small swatch and a 44px tap target.
  - Primary button: `ink` fill, `paper-light` text, red shadow. Label: "Add it to the pile."
- **After submitting:** a big "RECEIVED" stamp (6px double `red-bright` border), then: "Filed. A real person reads it before it goes on the pile."

### Empty states
- **All view with no community posts:** the strip reading "Nothing on the pile this week yet. Yours could be the first small thing.", with the button, then 8 clippings (this week's pick). With 1 to 9 posts, they come first, then clippings up to 8 strips, and at least 2.
- **Not every story ends in success:** at least 2 of those clippings are stories that went nowhere, one within the first 3. Once the pile is full (10+ posts), at least one clipping shown went nowhere.
- **A filter with nothing in it:** just that strip, with the filter's own line.
- **Never** a blank space or "No results."

### About page
- A layout for Mason's own words:
  - One huge Archivo Black pull line.
  - Then his text in Courier Prime at 19px, max 62 characters per line.
  - Then a short "How the pile works" list (moderation rules in plain words).
  - Then "Famous stories are sourced. Corrections: [email]."
- **Do not write the about text.** Leave a clear `[MASON WRITES THIS]` placeholder.

---

## Mobile (375px)
- One column.
- Masthead letters stay whole.
- Wide strips become normal width.
- Shadows shrink to 5px and rotation caps at ±0.6°.
- No horizontal scrolling anywhere.

## Accessibility
- Real `<button>`, `<a>` and `<label>` elements.
- Visible focus: a 3px `red` outline with a 3px offset.
- Tap targets at least 44px.
- Text contrast AA or better (pairs above).
- Respect `prefers-reduced-motion`.
- Decorative tape, marks and grain are `aria-hidden` and ignore pointer events.

## Voice
- Short and plain, in the second person.
- Archive words: filed, the pile, add yours, on the record.
- Marker notes are lowercase.
- No "please," "successfully," "empower," "journey," "unlock," or exclamation marks.

## Banned (these are what made the old site look AI-made)
- Inter, Roboto or a system font as the display face.
- Gradients of any kind, including gradient text.
- Rounded cards (`rounded-xl`, `rounded-2xl`) and soft or blurred shadows.
- Purple or indigo.
- Three equal icon cards in a row.
- Emoji as icons.
- Confetti, streaks or points.
- A dark mode as the default.
- Generic hero copy.
