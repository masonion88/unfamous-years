import type { Metadata } from "next";
import { Archivo_Black, Courier_Prime, Permanent_Marker } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import "./tokens.css";
import "./globals.css";
import "./components.css";

// The three typefaces in DESIGN.md. scripts/design-tokens.mjs maps their
// family names to these variables, so tokens.css can name them.
const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  weight: "400",
  subsets: ["latin"],
});
const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  weight: ["400", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});
const permanentMarker = Permanent_Marker({
  variable: "--font-permanent-marker",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Unfamous Years",
  description:
    "Small, unglamorous attempts count, whether or not they lead anywhere. Read some, then go try something.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${archivoBlack.variable} ${courierPrime.variable} ${permanentMarker.variable}`}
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
