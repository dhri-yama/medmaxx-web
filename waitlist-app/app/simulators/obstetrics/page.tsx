import type { Metadata, Viewport } from "next";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import ObstetricsView from "../../components/obstetrics/ObstetricsView";
import { display, ui } from "../../fonts";

export const metadata: Metadata = {
  title: "Labour and pregnancy simulator · MedMaxx",
  description:
    "Watch the mechanism of labour on a 3D pelvis with the partograph and vaginal examination view, and follow pregnancy week by week: fundal height, the baby, antenatal care and what to watch for.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function ObstetricsPage() {
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <ObstetricsView />
    </main>
  );
}
