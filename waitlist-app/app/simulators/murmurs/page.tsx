import type { Metadata, Viewport } from "next";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import MurmurView from "../../components/heart/MurmurView";
import { display, ui } from "../../fonts";

export const metadata: Metadata = {
  title: "Heart sounds and murmurs · MedMaxx",
  description:
    "Put the stethoscope on the 3D chest and hear aortic stenosis, regurgitation, mitral stenosis, MR, VSD, ASD, PDA and HOCM, with the Wiggers diagram and pressure-volume loop for each, and how breathing, handgrip and Valsalva change them.",
};

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function MurmursPage() {
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <MurmurView />
    </main>
  );
}
