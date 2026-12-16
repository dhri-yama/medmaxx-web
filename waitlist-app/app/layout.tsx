import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import NavBar from "./components/NavBar";
import Analytics from "./components/Analytics";

// One display face across the site (nav, analysis, games).
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--g-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MedMaxx waitlist",
  description:
    "Practise PYQs, flashcards and mock tests in one place. Join the MedMaxx waitlist for early access.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={display.variable}>
      <body>
        <Analytics />
        <NavBar />
        {children}
      </body>
    </html>
  );
}
