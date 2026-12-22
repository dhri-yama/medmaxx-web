import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "./anatomy.css";
import AnatomyView from "../components/anatomy/AnatomyView";
import { display, ui } from "../fonts";
import { pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/anatomy",
  title: "Free 3D anatomy for NEET PG and INI-CET · MedMaxx",
  description:
    "A 3D male and female body with bones, muscles, arteries, veins, nerves and organs. Step through each structure and read what NEET PG and INI-CET ask about it.",
});

// Let the phone layout reach under the notch and home bar; the sheets pad themselves with safe-area insets.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#000000",
};

export default function AnatomyPage() {
  // Start the first view's model files (bones and muscles, about 1.4 MB) while the page's
  // script is still loading.
  for (const f of ["manifest.json", "bone.bin", "muscle.bin"]) preload(`/models/body/${f}`, { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <AnatomyView />
    </main>
  );
}
