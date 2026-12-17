import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DESKTOP, type GridLayout, gridPlaces, type Placement, type StripKind, TABLET } from "@/lib/pile-layout";
import { withInserts } from "@/lib/stories";

// The broken grid (DESIGN.md, Layout > Broken grid). The grid places strips
// in order (no dense packing, nothing reordered), so these check the places
// lib/pile-layout.ts picks: rows the browser will build exactly as planned,
// never rows of identical boxes, and CSS for every place it can pick.

const LAYOUTS: [string, GridLayout][] = [
  ["tablet", TABLET],
  ["desktop", DESKTOP],
];

/**
 * Where the browser puts each strip: CSS grid's sparse auto-placement for
 * one-row-tall items. An item with a start column goes there, on the next
 * row if the cursor is already past it; any other item goes at the cursor,
 * or at the start of the next row if it doesn't fit.
 */
function browserRows(places: Placement[], columns: number): number[] {
  let row = -1;
  let col = columns + 1;
  return places.map((place) => {
    if (place.start !== undefined) {
      if (place.start < col) row++;
      col = place.start;
    } else if (col + place.span - 1 > columns) {
      row++;
      col = 1;
    }
    expect(col + place.span - 1).toBeLessThanOrEqual(columns);
    col += place.span;
    return row;
  });
}

/** Piles the All view can make: 0 to 40 scraps, some wide, with the week's clippings and maybe a letter. */
function piles(): StripKind[][] {
  const out: StripKind[][] = [];
  for (let n = 0; n <= 40; n++) {
    for (const wideEvery of [0, 2, 3, 7]) {
      const scraps = Array.from({ length: n }, (_, i): StripKind => (wideEvery && i % wideEvery === 1 ? "wide" : "scrap"));
      const clippings = n >= 10 ? Math.floor(n / 4) : Math.max(8 - n, 2);
      for (const letter of [true, false]) {
        const inserts = [...(letter ? ["letter" as const] : []), ...Array<StripKind>(clippings).fill("clipping")];
        out.push(withInserts(scraps, inserts));
      }
    }
  }
  // Single kinds, and the shapes of /design-preview and the live pile today.
  for (const kind of ["scrap", "wide", "letter", "clipping"] as const) out.push(Array(23).fill(kind));
  out.push(["scrap", "letter", ...Array<StripKind>(7).fill("clipping")]);
  return out;
}

const rowsOf = (places: Placement[]) =>
  places.reduce<Placement[][]>((rows, place) => {
    (rows[place.row] ??= []).push(place);
    return rows;
  }, []);

describe.each(LAYOUTS)("the broken grid, %s", (_, layout) => {
  const all = piles().map((kinds) => ({ kinds, places: gridPlaces(kinds, layout) }));

  it("gives every strip a place, each kind within its own spans", () => {
    for (const { kinds, places } of all) {
      expect(places).toHaveLength(kinds.length);
      places.forEach((place, i) => {
        expect(place.span).toBeGreaterThanOrEqual(layout.kinds[kinds[i]].min);
        expect(place.span).toBeLessThanOrEqual(layout.kinds[kinds[i]].max);
      });
    }
  });

  it("builds exactly the planned rows in the browser: nothing moves up beside a row", () => {
    for (const { places } of all) {
      expect(browserRows(places, layout.columns)).toEqual(places.map((place) => place.row));
    }
  });

  it("never puts strips of all the same width side by side", () => {
    for (const { places } of all) {
      for (const row of rowsOf(places)) {
        if (row.length > 1) expect(new Set(row.map((p) => p.span)).size).toBeGreaterThan(1);
      }
    }
  });

  // On a tablet a lone scrap takes 6 of 8 columns on purpose, left and right
  // by turns, so only the desktop is expected to fill most rows.
  it("fills most desktop rows edge to edge, and starts a short row further right by turns", () => {
    let full = 0;
    let rows = 0;
    const starts = new Set<number | undefined>();
    for (const { places } of all) {
      for (const row of rowsOf(places)) {
        rows++;
        if (row.reduce((sum, p) => sum + p.span, 0) === layout.columns) full++;
        else starts.add(row[0].start);
      }
    }
    if (layout === DESKTOP) expect(full / rows).toBeGreaterThan(0.6);
    expect(starts.has(undefined)).toBe(true);
    expect([...starts].some((s) => s !== undefined && s > 1)).toBe(true);
  });
});

describe("the broken grid's layouts", () => {
  it("never puts two scraps in one row on a tablet", () => {
    for (const kinds of piles()) {
      for (const row of rowsOf(gridPlaces(kinds, TABLET))) {
        expect(row.length).toBeLessThanOrEqual(TABLET.perRow);
      }
      const places = gridPlaces(kinds, TABLET);
      places.forEach((place, i) => {
        const next = places[i + 1];
        if (next?.row === place.row) expect([kinds[i], kinds[i + 1]].filter((k) => k !== "clipping")).not.toHaveLength(2);
      });
    }
  });

  it("puts the live pile's 7 clippings in rows of different widths", () => {
    const places = gridPlaces(["scrap", "letter", ...Array<StripKind>(7).fill("clipping")], DESKTOP);
    const patterns = rowsOf(places).map((row) => row.map((p) => p.span).join(","));
    expect(patterns[0]).toBe("5,7");
    expect(new Set(patterns).size).toBe(patterns.length);
  });

  it("matches DESIGN.md's column counts", () => {
    const design = readFileSync("DESIGN.md", "utf8");
    expect(design).toMatch(new RegExp(`grid-columns-tablet: ${TABLET.columns}\\b`));
    expect(design).toMatch(new RegExp(`grid-columns-desktop: ${DESKTOP.columns}\\b`));
  });

  it("has CSS for every span and start column it can pick", () => {
    const css = readFileSync("app/components.css", "utf8");
    for (const [prefix, layout] of [["t", TABLET], ["d", DESKTOP]] as const) {
      const spans = new Set<number>();
      const starts = new Set<number>();
      for (const kinds of piles()) {
        for (const place of gridPlaces(kinds, layout)) {
          spans.add(place.span);
          if (place.start) starts.add(place.start);
        }
      }
      for (const span of spans) expect(css).toContain(`.span-${prefix}-${span} {\n    grid-column-end: span ${span};`.replace(/\n/g, css.includes("\r\n") ? "\r\n" : "\n"));
      for (const start of starts) expect(css).toContain(`.start-${prefix}-${start} {`);
    }
  });
});
