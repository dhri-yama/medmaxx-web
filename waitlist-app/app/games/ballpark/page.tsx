import type { Metadata } from "next";
import BallparkGame from "../../components/games/BallparkGame";

export const metadata: Metadata = {
  title: "Ballpark · MedMaxx Games",
  description: "Estimate three key medical numbers a day and see how many times off you were.",
};

export default function Page() {
  return <BallparkGame />;
}
