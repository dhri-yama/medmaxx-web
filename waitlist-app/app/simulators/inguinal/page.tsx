import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import InguinalView from "../../components/inguinal/InguinalView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/inguinal",
  title: "Inguinal canal anatomy in 3D: direct, indirect and femoral hernia · MedMaxx",
  description:
    "Peel the abdominal wall layer by layer on a real 3D body, watch indirect, direct and femoral hernias form, and see the groin from inside as at laparoscopy, with case questions.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function InguinalPage() {
  // Fetch the model index while the page script loads; the parts follow straight after.
  preload("/models/body/manifest.json", { as: "fetch", crossOrigin: "anonymous" });
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <InguinalView />
    </main>
  );
}
