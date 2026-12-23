import type { Metadata } from "next";
import ThisOrThatGame from "../../components/games/ThisOrThatGame";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/games/this-or-that",
  title: "This or That: tell look-alike diagnoses apart · MedMaxx Games",
  description:
    "Two look-alike diagnoses, one finding that tells them apart. Can you spot it?",
});

export default function Page() {
  return <ThisOrThatGame />;
}
