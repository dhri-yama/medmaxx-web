import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import NavBar from "./components/NavBar";
import Analytics from "./components/Analytics";
import { INSTAGRAM_URL, SITE_NAME, SITE_SUMMARY, SITE_URL, SHARE_IMAGE, jsonLd } from "../lib/seo";

// One display face across the site (nav, analysis, games).
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--g-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "MedMaxx: NEET PG and INI-CET prep with PYQs, flashcards and mock tests",
  description:
    "Practise PYQs, flashcards and mock tests in one place. Free NEET PG and INI-CET tools: past year question analysis, 3D anatomy, simulators and daily medical games.",
  applicationName: SITE_NAME,
  openGraph: { siteName: SITE_NAME, locale: "en_IN", type: "website", images: [SHARE_IMAGE] },
  twitter: { card: "summary_large_image", images: [SHARE_IMAGE] },
};

// Who MedMaxx is, for search engines and AI assistants. Same on every page.
const organization = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/icon.svg`,
      description: SITE_SUMMARY,
      sameAs: [INSTAGRAM_URL],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      inLanguage: "en-IN",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={display.variable}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(organization)} />
        <Analytics />
        <NavBar />
        {children}
      </body>
    </html>
  );
}
