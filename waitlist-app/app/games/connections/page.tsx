import type { Metadata } from "next";
import ConnectionsGame from "../../components/games/ConnectionsGame";

export const metadata: Metadata = {
  title: "MedConnections · MedMaxx Games",
  description: "Sort sixteen medical terms into four hidden groups.",
};

export default function Page() {
  return <ConnectionsGame />;
}
