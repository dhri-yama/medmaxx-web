import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import ObstetricsView from "../../components/obstetrics/ObstetricsView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/obstetrics",
  title: "Mechanism of labour and partograph simulator · MedMaxx",
  description:
    "Watch the mechanism of labour on a 3D pelvis with the partograph and vaginal examination view, and follow pregnancy week by week: fundal height, the baby, antenatal care and what to watch for.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function ObstetricsPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  preload("/models/body/manifest.json", { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <ObstetricsView />
    </main>
  );
}
