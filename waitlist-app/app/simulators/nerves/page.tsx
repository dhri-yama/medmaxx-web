import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import NervesView from "../../components/nerves/NervesView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/nerves",
  title: "Nerve injuries of the arm and leg in 3D: wrist drop, claw hand, foot drop · MedMaxx",
  description:
    "Cut a nerve on the 3D arm or leg and see what follows: the paralysed muscles, the numb skin and the deformity, from wrist drop and claw hand to foot drop. 18 classic lesions with bedside tests and case questions.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function NervesPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  for (const f of ["manifest.json", "bone.bin", "muscle.bin"]) preload(`/models/body/${f}`, { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <NervesView />
    </main>
  );
}
