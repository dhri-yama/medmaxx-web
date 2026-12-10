import type { Metadata } from "next";
import HotGame from "../../components/games/HotGame";

export const metadata: Metadata = {
  title: "Hot or Cold · MedMaxx Games",
  description: "Find the mystery drug or bug. Every guess tells you how close you are.",
};

export default function Page() {
  return <HotGame />;
}
