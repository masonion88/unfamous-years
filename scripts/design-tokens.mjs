// Turns the tokens in DESIGN.md into CSS custom properties in app/tokens.css.
//
//   node scripts/design-tokens.mjs           write app/tokens.css
//   node scripts/design-tokens.mjs --check   exit 1 if app/tokens.css is stale
//
// DESIGN.md is the source of truth. Don't edit app/tokens.css by hand.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lint } from "@google/design.md/linter";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DESIGN_PATH = join(root, "DESIGN.md");
export const TOKENS_PATH = join(root, "app", "tokens.css");

// next/font serves each family under a generated name and exposes it as a CSS
// variable (set up in app/layout.tsx), so map DESIGN.md's family names to those.
const FONT_STACKS = {
  "Archivo Black": 'var(--font-archivo-black), "Arial Black", sans-serif',
  "Courier Prime": 'var(--font-courier-prime), "Courier New", monospace',
  "Permanent Marker": "var(--font-permanent-marker), cursive",
};

const dim = (d) => `${d.value}${d.unit}`;
// Grouped tokens arrive as dotted paths (typography.sm.masthead); CSS custom
// property names can't contain dots.
const cssName = (path) => path.replace(/\./g, "-");

export function renderTokensCss(markdown = readFileSync(DESIGN_PATH, "utf8")) {
  const report = lint(markdown, { filePath: DESIGN_PATH });
  const problems = report.findings.filter((f) => f.severity !== "info");
  if (problems.length > 0) {
    const list = problems.map((f) => `  ${f.severity}: ${f.path ?? ""} ${f.message}`).join("\n");
    throw new Error(`DESIGN.md has lint findings; fix them first:\n${list}`);
  }

  const ds = report.designSystem;
  const lines = [];
  const add = (name, value) => lines.push(`  --${name}: ${value};`);

  for (const [name, color] of ds.colors) add(`color-${cssName(name)}`, color.hex);

  for (const [name, t] of ds.typography) {
    const family = FONT_STACKS[t.fontFamily];
    if (!family) throw new Error(`No font stack for "${t.fontFamily}" (typography.${name}).`);
    const size = dim(t.fontSize);
    const line = t.lineHeight ? dim(t.lineHeight) : "normal";
    const id = cssName(name);
    add(`type-${id}`, `${t.fontWeight ?? 400} ${size}/${line} ${family}`);
    add(`type-${id}-size`, size);
    add(`type-${id}-line`, line);
    if (t.letterSpacing) add(`type-${id}-tracking`, dim(t.letterSpacing));
  }

  for (const [name, d] of ds.rounded) add(`radius-${cssName(name)}`, dim(d));

  // Spacing holds dimensions and unitless numbers (columns, tilt in degrees,
  // fluid sizes in vw, texture opacity). The linter's spacing map keeps only
  // the dimensions, so read both kinds from its symbol table, in file order.
  for (const [path, value] of ds.symbolTable) {
    if (!path.startsWith("spacing.")) continue;
    const name = `space-${cssName(path.slice("spacing.".length))}`;
    if (typeof value === "number") add(name, String(value));
    else if (value?.type === "dimension") add(name, dim(value));
    else throw new Error(`Unsupported spacing value at ${path}: ${JSON.stringify(value)}`);
  }

  // Fluid sizes (DESIGN.md, Typography): clamp(phone floor, N vw, maximum).
  // A type token is fluid when it has a typography.sm floor and a
  // spacing.fluid factor; a spacing token when it has a -min and a factor.
  const fluid = (name) => ds.symbolTable.get(`spacing.fluid.${name}`);
  for (const [name, t] of ds.typography) {
    const floor = ds.typography.get(`sm.${name}`);
    if (name.startsWith("sm.") || !floor || typeof fluid(name) !== "number") continue;
    add(`type-${cssName(name)}-fluid`, `clamp(${dim(floor.fontSize)}, ${fluid(name)}vw, ${dim(t.fontSize)})`);
  }
  for (const [name, max] of ds.spacing) {
    const min = ds.spacing.get(`${name}-min`);
    if (!min || typeof fluid(name) !== "number") continue;
    add(`space-${cssName(name)}-fluid`, `clamp(${dim(min)}, ${fluid(name)}vw, ${dim(max)})`);
  }
  for (const [name, m] of ds.motion ?? []) {
    if (m.duration) add(`motion-${name}-duration`, m.duration);
    if (m.timingFunction) add(`motion-${name}-easing`, m.timingFunction);
  }

  return [
    "/* Generated from DESIGN.md by scripts/design-tokens.mjs. Don't edit by hand. */",
    "",
    ":root {",
    ...lines,
    "}",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const css = renderTokensCss();
  if (process.argv.includes("--check")) {
    let current = "";
    try {
      current = readFileSync(TOKENS_PATH, "utf8");
    } catch {}
    if (current.replace(/\r\n/g, "\n") !== css) {
      console.error("app/tokens.css is out of date. Run: npm run design:tokens");
      process.exit(1);
    }
    console.log("app/tokens.css matches DESIGN.md");
  } else {
    writeFileSync(TOKENS_PATH, css);
    console.log(`Wrote ${TOKENS_PATH}`);
  }
}
