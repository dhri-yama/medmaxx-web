import type { Metadata } from "next";
import HotGame from "../../components/games/HotGame";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/games/hot",
  title: "Hot or Cold: guess the drug or bug · MedMaxx Games",
  description:
    "Find the mystery drug or bug. Every guess tells you how close you are.",
});

export default function Page() {
  return <HotGame />;
}
