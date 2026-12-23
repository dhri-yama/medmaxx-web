import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import SectionView from "../../components/sections/SectionView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/sections",
  title: "Cross-sectional anatomy viewer: axial, sagittal, coronal · MedMaxx",
  description:
    "Cut the 3D body at any level in axial, sagittal or coronal planes. The classic levels (C6, sternal angle, transpyloric plane, aortic bifurcation) are marked, every structure is labelled, and a quiz asks you to name them.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function SectionsPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  for (const f of ["manifest.json", "bone.bin", "muscle.bin", "organ.bin", "artery.bin", "vein.bin", "nerve.bin", "lymph.bin"]) preload(`/models/body/${f}`, { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <SectionView />
    </main>
  );
}
