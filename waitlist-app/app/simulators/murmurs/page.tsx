import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import MurmurView from "../../components/heart/MurmurView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/murmurs",
  title: "Heart murmurs audio and heart sounds simulator · MedMaxx",
  description:
    "Put the stethoscope on the 3D chest and hear aortic stenosis, regurgitation, mitral stenosis, MR, VSD, ASD, PDA and HOCM, with the Wiggers diagram and pressure-volume loop for each, and how breathing, handgrip and Valsalva change them.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function MurmursPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  preload("/models/body/manifest.json", { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <MurmurView />
    </main>
  );
}
