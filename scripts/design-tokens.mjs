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
// variable (see app/layout.tsx), so map DESIGN.md's family names to those.
const FONT_STACKS = {
  Newsreader: "var(--font-newsreader), Georgia, serif",
  Figtree: "var(--font-figtree), system-ui, sans-serif",
};

const dim = (d) => `${d.value}${d.unit}`;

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

  for (const [name, color] of ds.colors) add(`color-${name}`, color.hex);

  for (const [name, t] of ds.typography) {
    const family = FONT_STACKS[t.fontFamily];
    if (!family) throw new Error(`No font stack for "${t.fontFamily}" (typography.${name}).`);
    const size = dim(t.fontSize);
    const line = t.lineHeight ? dim(t.lineHeight) : "normal";
    add(`type-${name}`, `${t.fontWeight ?? 400} ${size}/${line} ${family}`);
    add(`type-${name}-size`, size);
    add(`type-${name}-line`, line);
    if (t.letterSpacing) add(`type-${name}-tracking`, dim(t.letterSpacing));
  }

  for (const [name, d] of ds.rounded) add(`radius-${name}`, dim(d));
  for (const [name, d] of ds.spacing) add(`space-${name}`, dim(d));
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
