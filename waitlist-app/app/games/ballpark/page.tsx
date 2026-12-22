import type { Metadata } from "next";
import BallparkGame from "../../components/games/BallparkGame";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/games/ballpark",
  title: "Ballpark: daily medical numbers quiz · MedMaxx Games",
  description:
    "Estimate three key medical numbers a day and see how many times off you were.",
});

export default function Page() {
  return <BallparkGame />;
}
