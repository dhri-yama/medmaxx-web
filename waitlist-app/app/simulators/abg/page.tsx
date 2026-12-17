import type { Metadata, Viewport } from "next";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import AbgView from "../../components/abg/AbgView";
import { display, ui } from "../../fonts";

export const metadata: Metadata = {
  title: "ABG lab · MedMaxx",
  description:
    "Set pCO2, HCO3 and the electrolytes, watch the gas move on an acid–base map, and read it step by step: primary disorder, Winter's formula and compensation, anion gap, delta ratio and osmolar gap, with 12 cases.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function AbgPage() {
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <AbgView />
    </main>
  );
}
