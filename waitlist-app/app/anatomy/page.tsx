import type { Metadata, Viewport } from "next";
import "./anatomy.css";
import AnatomyView from "../components/anatomy/AnatomyView";

export const metadata: Metadata = {
  title: "Anatomy · MedMaxx",
  description:
    "Turn a 3D body and skull, tap any bone or organ, and read its landmarks, foramina and clinical points for NEET PG and INI-CET.",
};

// Let the phone layout reach under the notch and home bar; the sheet pads itself with safe-area insets.
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#050505",
};

export default function AnatomyPage() {
  return (
    <main className="ax-page" id="ax-main">
      <AnatomyView />
    </main>
  );
}
