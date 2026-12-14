import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { weekOf } from "@/lib/stories";
import { renderTokensCss, TOKENS_PATH } from "../scripts/design-tokens.mjs";

describe("weekOf", () => {
  const now = new Date("2026-12-13T12:00:00Z");

  it("labels a story with the Monday of its week", () => {
    expect(weekOf("2026-12-10T15:00:00Z", now)).toBe("Dec 7"); // Thursday
    expect(weekOf("2026-12-14T15:00:00Z", now)).toBe("Dec 14"); // Monday
  });

  it("counts Sunday as the end of the week, in US Eastern time", () => {
    expect(weekOf("2026-12-13T20:00:00Z", now)).toBe("Dec 7");
    // 03:00 UTC Monday is still Sunday evening in New York.
    expect(weekOf("2026-12-14T03:00:00Z", now)).toBe("Dec 7");
  });

  it("adds the year when asked, for the issue chip", () => {
    expect(weekOf("2026-12-14T15:00:00Z", now, true)).toBe("Dec 14, 2026");
  });

  it("adds the year when it isn't this year", () => {
    // Jan 1, 2026 was a Thursday, so its week began in 2025.
    expect(weekOf("2026-01-01T15:00:00Z", now)).toBe("Dec 29, 2025");
  });
});

describe("design tokens", () => {
  it("app/tokens.css matches DESIGN.md (run npm run design:tokens)", () => {
    expect(readFileSync(TOKENS_PATH, "utf8").replace(/\r\n/g, "\n")).toBe(renderTokensCss());
  });

  const LITERAL_COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color-mix)\(|\b(?:white|black)\b/i;
  const TYPE_PROPS = /^(?:font|font-size|font-family|line-height|letter-spacing)$/;

  // Every stylesheet except the generated tokens.
  const STYLESHEETS = ["globals.css", "components.css"];
  const readCss = (file: string) =>
    readFileSync(join("app", file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

  it("lists every stylesheet in app/", () => {
    const found = readdirSync("app").filter((f) => f.endsWith(".css") && f !== "tokens.css");
    expect(found.sort()).toEqual([...STYLESHEETS].sort());
  });

  it.each(STYLESHEETS)("%s takes every color and type value from a token", (file) => {
    const css = readCss(file);
    const declarations = css
      .split(/[;{}]/)
      .map((chunk) => chunk.trim())
      .filter((chunk) => /^[a-z-]+\s*:/.test(chunk));
    // Only proves the file was parsed; globals.css is the small foundation.
    expect(declarations.length).toBeGreaterThan(30);
    for (const declaration of declarations) {
      const [prop, ...rest] = declaration.split(":");
      const value = rest.join(":").trim();
      expect(value, declaration).not.toMatch(LITERAL_COLOR);
      if (TYPE_PROPS.test(prop.trim())) expect(value, declaration).toMatch(/^(?:var\(--|inherit$)/);
    }
  });

  // DESIGN-BRIEF.md, "Banned": what made the old site look AI-made.
  it.each(STYLESHEETS)("%s has none of the brief's banned styles", (file) => {
    const css = readCss(file);
    expect(css).not.toMatch(/gradient\(/i);
    expect(css).not.toMatch(/blur\(/i);
    expect(css).not.toMatch(/prefers-color-scheme/i);
    for (const [, value] of css.matchAll(/border-radius\s*:\s*([^;}]+)/g)) {
      expect(value.trim()).toMatch(/^(?:0|var\(--radius-none\))$/);
    }
    // Hard offset shadows only: x, y, a zero blur, then a token color.
    for (const [, value] of css.matchAll(/box-shadow\s*:\s*([^;}]+)/g)) {
      expect(value.trim()).toMatch(/^(?:none|\S+ \S+ 0 var\(--color-[a-z-]+\))$/);
    }
  });

  it("loads only the three DESIGN.md typefaces", () => {
    const layout = readFileSync(join("app", "layout.tsx"), "utf8");
    const fonts = layout.match(/import \{([^}]+)\} from "next\/font\/google"/)?.[1].split(",").map((f) => f.trim());
    expect(fonts?.sort()).toEqual(["Archivo_Black", "Courier_Prime", "Permanent_Marker"]);
  });

  it("components don't use emoji as icons", () => {
    const files = ["app", "components"].flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((f) => f.endsWith(".tsx"))
        .map((f) => join(dir, f)),
    );
    for (const file of files) expect(readFileSync(file, "utf8"), file).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it("components don't use inline styles", () => {
    const files = ["app", "components"].flatMap((dir) =>
      readdirSync(dir, { recursive: true, encoding: "utf8" })
        .filter((f) => f.endsWith(".tsx"))
        .map((f) => join(dir, f)),
    );
    expect(files.length).toBeGreaterThan(5);
    for (const file of files) expect(readFileSync(file, "utf8"), file).not.toMatch(/style=\{/);
  });
});
