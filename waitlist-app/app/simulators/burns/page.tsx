import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import BurnsView from "../../components/burns/BurnsView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/burns",
  title: "Burns calculator: Lund and Browder, rule of nines, Parkland · MedMaxx",
  description:
    "Paint burns on a 3D body and get the area by Lund and Browder, the Parkland fluid plan and referral criteria. Pick trauma injuries to see blood loss, shock class, the primary survey and the GCS.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function BurnsPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  for (const f of ["manifest.json", "bone.bin", "muscle.bin"]) preload(`/models/body/${f}`, { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <BurnsView />
    </main>
  );
}
