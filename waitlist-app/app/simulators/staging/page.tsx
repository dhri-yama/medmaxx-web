import type { Metadata, Viewport } from "next";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import StagingView from "../../components/staging/StagingView";
import { display, ui } from "../../fonts";

export const metadata: Metadata = {
  title: "Cancer staging builder · MedMaxx",
  description: "Build the stage of breast cancer (AJCC 8th TNM) and cervical cancer (FIGO 2018) from the findings, see why, and test yourself on random cases.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function StagingPage() {
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <StagingView />
    </main>
  );
}
