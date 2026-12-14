import type { Metadata } from "next";
import { Archivo_Black, Courier_Prime, Permanent_Marker } from "next/font/google";
import Link from "next/link";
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
        <header className="site-header">
          <div className="wrap">
            <Link href="/" className="brand">
              Unfamous Years
            </Link>
            <nav className="nav" aria-label="Main">
              <Link href="/">Stories</Link>
              <Link href="/submit">Share an attempt</Link>
              <Link href="/about">About</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="wrap">
            Small attempts count, whether or not they lead anywhere.
          </div>
        </footer>
      </body>
    </html>
  );
}
