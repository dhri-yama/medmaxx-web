import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import HeartView from "../../components/heart/HeartView";
import { display, ui } from "../../fonts";

export const metadata: Metadata = {
  title: "Beating heart and ECG · MedMaxx",
  description:
    "A 3D heart that beats to 18 rhythms while lead II sweeps below: follow the impulse from the SA node to the Purkinje fibres, see the valves open and shut, and test yourself on rhythm strips.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function HeartPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  preload("/models/body/manifest.json", { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <HeartView />
    </main>
  );
}
