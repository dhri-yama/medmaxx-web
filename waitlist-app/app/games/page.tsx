import type { Metadata } from "next";
import GameCards from "../components/games/GameCards";
import GamesIntro from "../components/games/GamesIntro";
import { pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/games",
  title: "Daily medical games and quizzes for NEET PG · MedMaxx",
  description:
    "Daily medical puzzles for NEET PG and INI-CET prep. New puzzles every day, free to play.",
});

export default function GamesPage() {
  return (
    <main className="g-page g-hub">
      <GamesIntro />
      <GameCards />
      <p className="g-muted g-foot">Your streaks are saved on this device. Draft content, pending clinical review.</p>
    </main>
  );
}
