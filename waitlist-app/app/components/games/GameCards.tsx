"use client";

import Link from "next/link";
import { useStreaks, useToday } from "../../../lib/games/store";
import { Cursor, DOODLES, StreakChar } from "./Doodles";

type Game = {
  href: string;
  title: string;
  tagline: string;
  trains: string;
  covers: string;
  time: string;
  keys: string[];
  glyph: string;
  ink: string;
};

const GAMES: Game[] = [
  {
    href: "/games/case",
    title: "Daily Case",
    tagline: "Diagnose the patient from the clues, then answer what the examiner would ask next.",
    trains: "Clinical vignettes",
    covers: "Medicine · Surgery · OBG · Paediatrics",
    time: "About 4 min",
    keys: ["case"],
    glyph: "Dx",
    ink: "var(--accent)",
  },
  {
    href: "/games/connections",
    title: "MedConnections",
    tagline: "Sixteen terms, four hidden groups. Tell look-alike facts apart.",
    trains: "Similar facts",
    covers: "Pharmacology · Pathology · Anatomy",
    time: "About 3 min",
    keys: ["connections"],
    glyph: "4×4",
    ink: "var(--g-yellow)",
  },
  {
    href: "/games/ballpark",
    title: "Ballpark",
    tagline: "Three key numbers a day. Estimate, then see how many times off you were.",
    trains: "Numbers you should know",
    covers: "Anatomy · Physiology · PSM",
    time: "About 2 min",
    keys: ["ballpark"],
    glyph: "≈",
    ink: "var(--g-blue)",
  },
  {
    href: "/games/this-or-that",
    title: "This or That",
    tagline: "The symptoms fit two diseases. Find the one finding that tells them apart.",
    trains: "Look-alike diagnoses",
    covers: "Medicine · Surgery · OBG · Paediatrics",
    time: "About 3 min",
    keys: ["thisorthat"],
    glyph: "A/B",
    ink: "var(--g-purple)",
  },
  {
    href: "/games/hot",
    title: "Hot or Cold",
    tagline: "Find the mystery drug or bug. Every guess tells you how close you are.",
    trains: "Classification",
    covers: "Pharmacology · Microbiology",
    time: "About 3 min",
    keys: ["hot-drug", "hot-bug"],
    glyph: "°",
    ink: "var(--g-red)",
  },
];

type Doodle = keyof typeof DOODLES;
const doodleKey = (href: string) => href.replace("/games/", "") as Doodle;

// Tile colours: [tile background, character body, ink]. Mixed bright and deep, all on the dark page.
const SKIN: Record<string, { cls: string; body: string }> = {
  case: { cls: "is-lavender", body: "#d4e04a" },
  connections: { cls: "is-night", body: "#f3c969" },
  ballpark: { cls: "is-lime", body: "#8fc4ff" },
  "this-or-that": { cls: "is-plum", body: "#ff9d8a" },
  hot: { cls: "is-lavender", body: "#ff9d8a" },
};

function Status({ game, today }: { game: Game; today: number | null }) {
  const { streak, doneToday } = useStreaks(game.keys, today);
  return (
    <span className="h-status">
      <span className={doneToday ? "h-tag is-done" : "h-tag"}>{doneToday ? "Done today" : "New today"}</span>
      {streak > 0 && <span className="h-streaktxt">{streak} day streak</span>}
    </span>
  );
}

function Tile({ game, today, big }: { game: Game; today: number | null; big?: boolean }) {
  const key = doodleKey(game.href);
  const Art = DOODLES[key];
  const skin = SKIN[key];
  return (
    <Link href={game.href} className={`h-tile ${skin.cls}${big ? " is-big" : ""}`}>
      <Status game={game} today={today} />
      <Art className="h-char" body={skin.body} />
      <strong>{game.title}</strong>
      <span className="h-tile-tag">{game.tagline}</span>
      <span className="h-tile-foot">
        <span>{game.time}</span>
        <span className="h-go">
          Play <Cursor className="h-cursor" />
        </span>
      </span>
    </Link>
  );
}

export default function GameCards() {
  const today = useToday();
  const a = useStreaks(GAMES[0].keys, today);
  const b = useStreaks(GAMES[1].keys, today);
  const c = useStreaks(GAMES[2].keys, today);
  const d = useStreaks(GAMES[3].keys, today);
  const e = useStreaks(GAMES[4].keys, today);
  const all = [a, b, c, d, e];
  const done = all.filter((x) => x.doneToday).length;
  const bestStreak = Math.max(...all.map((x) => x.streak));

  return (
    <div className="h-mosaic">
      <div className="h-tile h-title is-lime">
        <span className="h-title-kicker">MedMaxx games</span>
        <h2>
          Five puzzles a day.
          <br />
          One sharper PG.
        </h2>
        <span className="h-title-sub">Short, free, new every midnight.</span>
      </div>

      <Tile game={GAMES[0]} today={today} big />

      <div className="h-tile h-stat is-plum">
        <span className="h-stat-label">Your streak</span>
        <span className="h-stat-num">{bestStreak}</span>
        <span className="h-stat-sub">{bestStreak === 1 ? "day in a row" : "days in a row"}</span>
        <StreakChar className="h-stat-char" />
      </div>

      <Tile game={GAMES[1]} today={today} />

      <div className="h-tile h-stat is-night">
        <span className="h-stat-label">Played today</span>
        <span className="h-stat-num">
          {done}
          <small>/{GAMES.length}</small>
        </span>
        <span className="h-dots" aria-hidden="true">
          {all.map((x, i) => (
            <i key={i} className={x.doneToday ? "is-on" : ""} />
          ))}
        </span>
        <span className="h-stat-sub">{done === GAMES.length ? "All done. See you tomorrow." : "Finish all five for a clean sweep"}</span>
      </div>

      <Tile game={GAMES[2]} today={today} />
      <Tile game={GAMES[3]} today={today} />
      <Tile game={GAMES[4]} today={today} />

      <button
        type="button"
        className="h-tile h-cross is-night"
        onClick={() => window.dispatchEvent(new Event("mm:open-crossword"))}
      >
        <span className="h-stat-label">Warm-up</span>
        <strong>Daily mini crossword</strong>
        <span className="h-tile-tag">Five words, one minute. Open it any time.</span>
        <span className="h-cross-grid" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} className={[0, 2, 4, 6, 8].includes(i) ? "is-on" : ""} />
          ))}
        </span>
      </button>
    </div>
  );
}
