import type { Metadata, Viewport } from "next";
import "../anatomy/anatomy.css";
import "./analysis.css";
import AnalysisView from "../components/AnalysisView";
import { display, ui } from "../fonts";
import { pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/analysis",
  title: "NEET PG and INI-CET past year question analysis: subject and topic weightage · MedMaxx",
  description:
    "Which subjects and topics NEET PG and INI-CET ask the most, and how they move year to year.",
});

export const viewport: Viewport = {
  themeColor: "#000000",
};

// Shares the Anatomy tab's tokens and buttons (ax-page, ax-btn, ax-link, ax-sr); its own layout is pa-.
export default function AnalysisPage() {
  return (
    <main className={`ax-page pa-page ${display.variable} ${ui.variable}`}>
      <AnalysisView />
    </main>
  );
}
