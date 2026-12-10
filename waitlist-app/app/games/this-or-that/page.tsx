import type { Metadata } from "next";
import ThisOrThatGame from "../../components/games/ThisOrThatGame";

export const metadata: Metadata = {
  title: "This or That · MedMaxx Games",
  description: "Two look-alike diagnoses, one finding that tells them apart. Can you spot it?",
};

export default function Page() {
  return <ThisOrThatGame />;
}
