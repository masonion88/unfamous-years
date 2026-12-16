import type { Metadata } from "next";
import { Archivo_Black, Courier_Prime, Permanent_Marker } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { pageMetadata, siteUrl } from "@/lib/site";
import "./tokens.css";
import "./globals.css";
import "./components.css";

// The three typefaces in DESIGN.md. scripts/design-tokens.mjs maps their
// family names to these variables, so tokens.css can name them.
//
// Only the faces every page sets on its first screen are preloaded: Archivo
// Black and upright Courier Prime. The rest load when a page first uses them,
// so they don't hold up the first paint on pages that never do. Bold italic
// is never used, so it isn't loaded at all.
const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  weight: "400",
  subsets: ["latin"],
});
const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  weight: ["400", "700"],
  subsets: ["latin"],
});
// Long-view stories and clippings' "what came later" lines (components.css).
const courierPrimeItalic = Courier_Prime({
  variable: "--font-courier-prime-italic",
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  preload: false,
});
// The handwritten marker notes on the feed and /submit.
const permanentMarker = Permanent_Marker({
  variable: "--font-permanent-marker",
  weight: "400",
  subsets: ["latin"],
  preload: false,
});

// The defaults; every public page sets its own title, description and cards.
export const metadata: Metadata = {
  metadataBase: siteUrl(),
  ...pageMetadata(
    "Unfamous Years",
    "Small, unglamorous attempts count, whether or not they lead anywhere. Read some, then go try something.",
    "/",
  ),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivoBlack.variable} ${courierPrime.variable} ${courierPrimeItalic.variable} ${permanentMarker.variable}`}
    >
      <body>
        {/* Photocopy grain: a small tiled image under everything (see .grain). */}
        <div className="grain" aria-hidden="true" />
        {/* The page frame from DESIGN.md. Each page brings its own header
            (components/PageHeader: the issue bar, plus the masthead on the
            feed) and its main; the footer is shared. */}
        <div className="page-frame">
          {children}
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
