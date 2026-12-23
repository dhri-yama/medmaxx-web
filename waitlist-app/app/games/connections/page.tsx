import type { Metadata } from "next";
import ConnectionsGame from "../../components/games/ConnectionsGame";
import { pageMetadata } from "../../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/games/connections",
  title: "MedConnections: daily medical connections puzzle · MedMaxx Games",
  description:
    "Sort sixteen medical terms into four hidden groups.",
});

export default function Page() {
  return <ConnectionsGame />;
}
