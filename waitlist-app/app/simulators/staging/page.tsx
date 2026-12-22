import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import StagingView from "../../components/staging/StagingView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/staging",
  title: "TNM cancer staging practice: breast and cervical cancer · MedMaxx",
  description:
    "Build the stage of breast cancer (AJCC 8th TNM) and cervical cancer (FIGO 2018) from the findings, see why, and test yourself on random cases.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function StagingPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  preload("/models/body/manifest.json", { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <StagingView />
    </main>
  );
}
