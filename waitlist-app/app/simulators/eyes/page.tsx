import type { Metadata, Viewport } from "next";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import EyesView from "../../components/eyes/EyesView";
import { display, ui } from "../../fonts";

export const metadata: Metadata = {
  title: "Eye movements and visual pathway · MedMaxx",
  description:
    "Paralyse the oculomotor, trochlear or abducens nerve and watch both 3D eyes follow a target, with the double vision the patient sees. Cut the visual pathway from optic nerve to cortex and see the field defect and pupil reflexes.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function EyesPage() {
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <EyesView />
    </main>
  );
}
