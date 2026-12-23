import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import LungView from "../../components/lungs/LungView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/lungs",
  title: "Lung sounds audio: crackles, wheeze, stridor and more · MedMaxx",
  description:
    "Put the stethoscope on nine sites of a 3D chest and hear vesicular and bronchial breathing, crackles, wheeze, stridor, rhonchi and a pleural rub, with the full chest signs for 14 conditions.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function LungsPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  preload("/models/body/manifest.json", { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <LungView />
    </main>
  );
}
