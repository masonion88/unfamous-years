import { ImageResponse } from "next/og";
import { OG_SIZE, TAGLINE } from "@/lib/site";

/**
 * The social card (Open Graph and Twitter, 1200x630): the cut-out masthead
 * and one slip, on paper. Calm xerox: the site's paper, ink and one red, and
 * only its own fonts (Archivo Black for the masthead, Courier Prime for the
 * slip). Served by app/opengraph-image.tsx, and used for the Twitter card too
 * (lib/site.ts, pageMetadata).
 */

/** The DESIGN.md colours used here (tests/og.test.ts checks them against app/tokens.css). */
export const OG_COLORS = {
  paper: "#ede9e0",
  "paper-light": "#fbfaf6",
  ink: "#111111",
  "red-bright": "#d7261e",
} as const;

// The masthead's fixed tilts, in order (app/components.css, DESIGN.md).
const WORDS = [
  { word: "UNFAMOUS", tilts: [-2, 1.5, -1, 2.5, -1.5, 1, -2.5, 2] },
  { word: "YEARS", tilts: [1.5, -2, 2.5, -1, 1.5] },
];

/**
 * A font from Google Fonts, as TrueType (next/og can't read the WOFF2 files
 * next/font serves), cut down to the letters the card uses. The card has no
 * request-time input, so Next renders it once at build time: this runs during
 * the build, the way next/font fetches the site's fonts. Visitors' browsers
 * never contact Google.
 */
async function googleFont(family: string, weight: number, text: string): Promise<ArrayBuffer> {
  const css = await fetch(
    `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`,
  ).then((res) => res.text());
  const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
  if (!src) throw new Error(`Social card: no TrueType ${family} ${weight} from Google Fonts`);
  const font = await fetch(src[1]);
  if (!font.ok) throw new Error(`Social card: ${family} ${weight} returned ${font.status}`);
  return font.arrayBuffer();
}

function Letter({ letter, word, index, tilt }: { letter: string; word: number; index: number; tilt: number }) {
  // Light and ink alternate, restarting light at each word; the Y is red.
  const accent = word === 1 && index === 0;
  const inverse = !accent && index % 2 === 1;
  return (
    <div
      style={{
        display: "flex",
        margin: "0 3px 10px",
        padding: "0 9px",
        fontSize: 116,
        lineHeight: 1,
        color: accent || inverse ? OG_COLORS["paper-light"] : OG_COLORS.ink,
        background: accent ? OG_COLORS["red-bright"] : inverse ? OG_COLORS.ink : OG_COLORS["paper-light"],
        border: `2px solid ${OG_COLORS.ink}`,
        transform: `rotate(${tilt}deg)`,
      }}
    >
      {letter}
    </div>
  );
}

export async function socialCard(): Promise<ImageResponse> {
  const letters = [...new Set(WORDS.map((w) => w.word).join(""))].join("");
  const [archivoBlack, courierBold] = await Promise.all([
    googleFont("Archivo Black", 400, letters),
    googleFont("Courier Prime", 700, TAGLINE),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 64px",
          background: OG_COLORS.paper,
          fontFamily: "Archivo Black",
        }}
      >
        {WORDS.map(({ word, tilts }, w) => (
          <div key={word} style={{ display: "flex" }}>
            {[...word].map((letter, i) => (
              <Letter key={i} letter={letter} word={w} index={i} tilt={tilts[i]} />
            ))}
          </div>
        ))}
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            marginTop: 34,
            padding: "14px 24px",
            fontFamily: "Courier Prime",
            fontSize: 46,
            color: OG_COLORS.ink,
            background: OG_COLORS["paper-light"],
            border: `3px solid ${OG_COLORS.ink}`,
          }}
        >
          {TAGLINE}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Archivo Black", data: archivoBlack, weight: 400, style: "normal" },
        { name: "Courier Prime", data: courierBold, weight: 700, style: "normal" },
      ],
    },
  );
}
