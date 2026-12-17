import type { Metadata, Viewport } from "next";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import BurnsView from "../../components/burns/BurnsView";
import { display, ui } from "../../fonts";

export const metadata: Metadata = {
  title: "Burns and trauma simulator · MedMaxx",
  description:
    "Paint burns on a 3D body and get the area by Lund and Browder, the Parkland fluid plan and referral criteria. Pick trauma injuries to see blood loss, shock class, the primary survey and the GCS.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function BurnsPage() {
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <BurnsView />
    </main>
  );
}
