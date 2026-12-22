import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import EyesView from "../../components/eyes/EyesView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/eyes",
  title: "Visual pathway lesions and eye movement nerve palsies · MedMaxx",
  description:
    "Paralyse the oculomotor, trochlear or abducens nerve and watch both 3D eyes follow a target, with the double vision the patient sees. Cut the visual pathway from optic nerve to cortex and see the field defect and pupil reflexes.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function EyesPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  preload("/models/body/manifest.json", { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <EyesView />
    </main>
  );
}
