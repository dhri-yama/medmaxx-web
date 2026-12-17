import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import InguinalView from "../../components/inguinal/InguinalView";
import { display, ui } from "../../fonts";

export const metadata: Metadata = {
  title: "Inguinal canal and hernias · MedMaxx",
  description:
    "Peel the abdominal wall layer by layer on a real 3D body, watch indirect, direct and femoral hernias form, and see the groin from inside as at laparoscopy, with case questions.",
};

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
