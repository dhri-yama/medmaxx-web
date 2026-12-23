import type { Metadata, Viewport } from "next";
import "../anatomy/anatomy.css";
import "./simulators.css";
import { display, ui } from "../fonts";
import SimHub from "../components/SimHub";
import { pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators",
  title: "Free medical simulators for NEET PG and INI-CET · MedMaxx",
  description:
    "Hands-on 3D tools for NEET PG, sorted by subject: medicine, obstetrics, surgery, anatomy, radiology, ophthalmology and biochemistry.",
});

export const viewport: Viewport = { themeColor: "#000000" };

export default function SimulatorsPage() {
  return (
    <main className={`ax-page sim-hub ${display.variable} ${ui.variable}`} id="ax-main">
      <header className="sim-head">
        <p className="sim-kicker">Simulators</p>
        <h1 className="sim-title">Learn it by moving it</h1>
        <p className="sim-lede">
          The subjects that carry the most marks, turned into things you can play with. Pick a subject to narrow the list.
        </p>
      </header>
      <SimHub />
      <p className="sim-foot">Clinical notes on every simulator are drafts, pending review by a doctor.</p>
    </main>
  );
}
