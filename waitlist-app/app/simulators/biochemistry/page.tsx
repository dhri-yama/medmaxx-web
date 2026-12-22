import type { Metadata, Viewport } from "next";
import "../../anatomy/anatomy.css";
import "../simulators.css";
import BiochemView from "../../components/biochem/BiochemView";
import { display, ui } from "../../fonts";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/simulators/biochemistry",
  title: "Biochemistry pathway map: glycolysis, TCA, urea cycle · MedMaxx",
  description:
    "One map of glycolysis, gluconeogenesis, glycogen, the HMP shunt, the TCA and urea cycles, ketones and fat. Block an enzyme to see what builds up, what runs short and which disease follows.",
});

export const viewport: Viewport = { viewportFit: "cover", themeColor: "#000000" };

export default function BiochemistryPage() {
  return (
    <main className={`ax-page ${display.variable} ${ui.variable}`} id="ax-main">
      <BiochemView />
    </main>
  );
}
