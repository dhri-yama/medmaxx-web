import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import UsgView from "../../components/usg/UsgView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/ultrasound",
  title: "Liver and gallbladder ultrasound simulator · MedMaxx",
  description:
    "Put the probe on a real 3D body and scan the liver and gallbladder live: gallstones, cholecystitis, fatty liver, cirrhosis, abscess, hydatid cyst, haemangioma, HCC and metastases, with a quiz.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function UltrasoundPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  preload("/models/body/manifest.json", { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <UsgView />
    </main>
  );
}
