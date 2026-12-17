/**
 * The broken grid (DESIGN.md, Layout > Broken grid): where each strip sits in
 * the pile's grid, picked on the server so the pile never looks like rows of
 * identical boxes. Strips are never reordered and nothing back-fills: the
 * grid places them in the order given, so keyboard order is visual order.
 */

/** What decides a strip's width. */
export type StripKind = "scrap" | "wide" | "letter" | "clipping";

type KindSpans = {
  /** Preferred spans: each kind cycles through them, a step further each row. */
  prefs: readonly number[];
  min: number;
  max: number;
};

export type GridLayout = {
  columns: number;
  /** At most this many strips share a row. */
  perRow: number;
  kinds: Record<StripKind, KindSpans>;
};

/** From breakpoint.wide (760px): 8 columns. Two scraps never share a row. */
export const TABLET: GridLayout = {
  columns: 8,
  perRow: 2,
  kinds: {
    scrap: { prefs: [6, 5], min: 5, max: 6 },
    wide: { prefs: [8, 7], min: 7, max: 8 },
    letter: { prefs: [8, 7], min: 7, max: 8 },
    clipping: { prefs: [3, 5], min: 3, max: 5 },
  },
};

/** From breakpoint.desktop (1100px): 12 columns. */
export const DESKTOP: GridLayout = {
  columns: 12,
  perRow: 3,
  kinds: {
    scrap: { prefs: [5, 4, 6], min: 4, max: 7 },
    wide: { prefs: [7, 8], min: 6, max: 9 },
    letter: { prefs: [7, 8], min: 6, max: 9 },
    clipping: { prefs: [3, 4, 5], min: 3, max: 5 },
  },
};

/**
 * A strip's place: which row it's in (counted from 0), how many columns it
 * spans, and the column it starts at when that isn't the next free one.
 */
export type Placement = { row: number; span: number; start?: number };

/** A row may hold strips whose preferred spans add up to this much more than the columns. */
const SLACK = 2;

/** Every way to give `ranges` spans that fit in `columns`. */
function* choices(ranges: { min: number; max: number }[], columns: number, at = 0): Generator<number[]> {
  if (at === ranges.length) {
    yield [];
    return;
  }
  const { min, max } = ranges[at];
  for (let span = min; span <= max && span <= columns; span++) {
    for (const rest of choices(ranges, columns - span, at + 1)) yield [span, ...rest];
  }
}

/**
 * Each strip's place, in order:
 * 1. Strips join a row in order while there's room for their smallest spans
 *    and their preferred spans (give or take `SLACK`), up to `perRow`.
 * 2. Each row takes the spans that fill it best: as few columns left over
 *    and as close to the preferred spans as possible, never all the same
 *    width, and not the same as either of the two rows above if another way
 *    works.
 * 3. A row that can't be filled sits left and right by turns. It stays left
 *    only when the columns after it are too few for the next strip, so the
 *    next strip can't move up beside it and change the order.
 */
export function gridPlaces(kinds: readonly StripKind[], layout: GridLayout): Placement[] {
  const { columns, perRow } = layout;
  const seen: Partial<Record<StripKind, number>> = {};

  // 1. Rows, as indexes into `kinds`, each with its strips' preferred spans.
  const rows: { items: number[]; prefs: number[] }[] = [];
  kinds.forEach((kind, i) => {
    const row = rows.at(-1);
    const n = seen[kind] ?? 0;
    seen[kind] = n + 1;
    const { prefs, min } = layout.kinds[kind];
    const fits = (r: { items: number[]; prefs: number[] }, pref: number) =>
      r.items.length < perRow &&
      r.items.reduce((sum, j) => sum + layout.kinds[kinds[j]].min, 0) + min <= columns &&
      r.prefs.reduce((sum, p) => sum + p, 0) + pref <= columns + SLACK;
    const prefIn = (rowIndex: number) => prefs[(n + rowIndex) % prefs.length];
    if (row && fits(row, prefIn(rows.length - 1))) {
      row.items.push(i);
      row.prefs.push(prefIn(rows.length - 1));
    } else {
      rows.push({ items: [i], prefs: [prefIn(rows.length)] });
    }
  });

  // 2. The best spans for each row.
  const spans: number[][] = [];
  for (const row of rows) {
    const ranges = row.items.map((i) => layout.kinds[kinds[i]]);
    const above = spans.slice(-2).map((s) => s.join(","));
    let best: number[] = [];
    let bestCost = Infinity;
    for (const option of choices(ranges, columns)) {
      const left = columns - option.reduce((sum, s) => sum + s, 0);
      const cost =
        left * 2 +
        option.reduce((sum, s, k) => sum + Math.abs(s - row.prefs[k]), 0) +
        (option.length > 1 && option.every((s) => s === option[0]) ? 10 : 0) +
        (above.includes(option.join(",")) ? 3 : 0);
      if (cost < bestCost) [best, bestCost] = [option, cost];
    }
    spans.push(best);
  }

  // 3. Places, with a start column for rows that aren't full.
  const places: Placement[] = [];
  rows.forEach((row, r) => {
    const left = columns - spans[r].reduce((sum, s) => sum + s, 0);
    const next = spans[r + 1]?.[0];
    // Right-aligned on odd rows, and whenever the next strip would fit after it.
    const right = left > 0 && (r % 2 === 1 || (next !== undefined && left >= next));
    row.items.forEach((_, k) =>
      places.push(k === 0 && right ? { row: r, span: spans[r][k], start: left + 1 } : { row: r, span: spans[r][k] }),
    );
  });
  return places;
}
