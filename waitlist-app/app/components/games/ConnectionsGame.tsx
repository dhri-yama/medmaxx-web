"use client";

import { useMemo, useState } from "react";
import type { Puzzle } from "../../../lib/games/types";
import { useDailySet } from "../../../lib/games/content";
import {
  SHARE_FOOTER,
  puzzleNumber,
  recordDaily,
  seededShuffle,
  useStoredJSON,
  useToday,
} from "../../../lib/games/store";
import { cheer } from "../../../lib/games/cheer";
import { GameShell, ShareButton } from "./shared";

const MAX_MISTAKES = 4;
const SQUARES = ["🟨", "🟩", "🟦", "🟪"];

type Saved = { guesses: string[][] };
const EMPTY: Saved = { guesses: [] };

/** Which group (index) a guess belongs to if all four match, else -1. */
function groupOf(p: Puzzle, guess: string[]): number {
  const gi = p.groups.findIndex((g) => g.items.includes(guess[0] as never));
  return gi >= 0 && guess.every((it) => p.groups[gi].items.includes(it as never)) ? gi : -1;
}

export default function ConnectionsGame() {
  const today = useToday();
  // 0 = today's puzzle. n > 0 = practice: the puzzle from n scheduled days earlier.
  const [back, setBack] = useState(0);
  const number = today === null ? 0 : puzzleNumber(today);
  const day = useDailySet<Puzzle>("connections", today, back);
  const puzzle = day.items?.[0];

  return (
    <GameShell
      title="MedConnections"
      kicker="Similar facts"
      blurb="Sixteen terms, four hidden groups. Spot what belongs together."
      streakKeys={["connections"]}
      howTo={[
        "Select four terms you think share a link, then press Submit.",
        "Each group has a medical connection, like drugs with the same side effect.",
        "Yellow is the easiest group and purple the hardest.",
        "Four mistakes and the round ends. The same board is shown to everyone each day.",
      ]}
    >
      {day.error ? (
        <p className="g-muted">Couldn&rsquo;t load today&rsquo;s puzzle. Check your connection and refresh.</p>
      ) : today === null || !puzzle ? (
        <p className="g-muted">Loading today&rsquo;s puzzle…</p>
      ) : (
        <Board
          key={back}
          puzzle={puzzle}
          seed={back === 0 ? number : 1000 + back}
          storageKey={back === 0 ? `mm:connections:${today}` : null}
          label={back === 0 ? `Puzzle #${number}` : "Practice puzzle"}
          number={number}
          onDone={() => back === 0 && recordDaily("connections", today)}
          onNext={() => setBack((b) => b + 1)}
          onBackToDaily={back === 0 ? undefined : () => setBack(0)}
        />
      )}
    </GameShell>
  );
}

function Board({
  puzzle,
  seed,
  storageKey,
  label,
  number,
  onDone,
  onNext,
  onBackToDaily,
}: {
  puzzle: Puzzle;
  seed: number;
  storageKey: string | null;
  label: string;
  number: number;
  onDone: () => void;
  onNext: () => void;
  onBackToDaily?: () => void;
}) {
  const [saved, setSaved] = useStoredJSON<Saved>(storageKey, EMPTY);
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [shuffles, setShuffles] = useState(0);

  const solvedIdx = saved.guesses.map((g) => groupOf(puzzle, g)).filter((i) => i >= 0);
  const mistakes = saved.guesses.length - solvedIdx.length;
  const won = solvedIdx.length === 4;
  const lost = !won && mistakes >= MAX_MISTAKES;
  const over = won || lost;

  const allItems = useMemo(
    () => seededShuffle(puzzle.groups.flatMap((g) => g.items), seed),
    [puzzle, seed],
  );
  const solvedItems = new Set(solvedIdx.flatMap((i) => puzzle.groups[i].items as readonly string[]));
  const left = allItems.filter((it) => !solvedItems.has(it));
  const remaining = shuffles === 0 ? left : seededShuffle(left, seed + shuffles * 97);

  // After a loss, show the groups that were never found.
  const revealed = lost
    ? [...solvedIdx, ...[0, 1, 2, 3].filter((i) => !solvedIdx.includes(i))]
    : solvedIdx;

  const toggle = (item: string) => {
    if (over) return;
    setNote("");
    setPicked((p) => (p.includes(item) ? p.filter((x) => x !== item) : p.length < 4 ? [...p, item] : p));
  };

  const submit = () => {
    if (picked.length !== 4 || over) return;
    if (saved.guesses.some((g) => [...g].sort().join("|") === [...picked].sort().join("|"))) {
      setNote("You already tried that set.");
      return;
    }
    const next = { guesses: [...saved.guesses, picked] };
    const hit = groupOf(puzzle, picked) >= 0;
    if (!hit) {
      const counts = puzzle.groups.map((g) => picked.filter((it) => g.items.includes(it as never)).length);
      setNote(Math.max(...counts) === 3 ? "One away." : "Not a group.");
    } else {
      setNote("");
    }
    setSaved(next);
    setPicked([]);
    const solved = next.guesses.filter((g) => groupOf(puzzle, g) >= 0).length;
    const wrong = next.guesses.length - solved;
    cheer(solved === 4 ? "win" : wrong >= MAX_MISTAKES ? "lose" : hit ? "good" : "bad");
    if (solved === 4 || wrong >= MAX_MISTAKES) onDone();
  };

  const shareText = [
    `MedMaxx Connections #${number} · ${puzzle.subject}`,
    ...saved.guesses.map((g) =>
      g.map((it) => SQUARES[puzzle.groups.find((gr) => gr.items.includes(it as never))!.level]).join(""),
    ),
    won ? `Solved with ${mistakes} ${mistakes === 1 ? "mistake" : "mistakes"}` : "Not solved",
    SHARE_FOOTER,
  ].join("\n");

  return (
    <section className="g-card" aria-live="polite">
      <div className="g-meta">
        <span>{label}</span>
        <span>{puzzle.subject}</span>
      </div>

      <div className="g-groups">
        {revealed.map((gi) => {
          const g = puzzle.groups[gi];
          return (
            <div key={g.name} className={`g-group lvl-${g.level}`}>
              <b>{g.name}</b>
              <span>{g.items.join(", ")}</span>
            </div>
          );
        })}
      </div>

      {!lost && (
        <div className="g-tiles" role="group" aria-label="Terms">
          {remaining.map((it) => (
            <button
              key={it}
              type="button"
              className={`g-tile${picked.includes(it) ? " is-picked" : ""}`}
              aria-pressed={picked.includes(it)}
              onClick={() => toggle(it)}
              disabled={won}
            >
              {it}
            </button>
          ))}
        </div>
      )}

      {!over && (
        <>
          <p className="g-note" role="status">
            {note || " "}
          </p>
          <div className="g-lives" aria-label={`${MAX_MISTAKES - mistakes} mistakes left`}>
            Mistakes left
            {Array.from({ length: MAX_MISTAKES }, (_, i) => (
              <i key={i} className={i < MAX_MISTAKES - mistakes ? "on" : ""} />
            ))}
          </div>
          <div className="g-actions">
            <button type="button" className="g-btn" onClick={() => setShuffles((s) => s + 1)}>
              Shuffle
            </button>
            <button type="button" className="g-btn" onClick={() => setPicked([])} disabled={!picked.length}>
              Clear
            </button>
            <button
              type="button"
              className="g-btn g-btn-primary"
              onClick={submit}
              disabled={picked.length !== 4}
            >
              Submit
            </button>
          </div>
        </>
      )}

      {over && (
        <>
          <div className={`g-result ${won ? "is-win" : "is-loss"}`}>
            {won
              ? mistakes === 0
                ? "Perfect. No mistakes."
                : `Solved with ${mistakes} ${mistakes === 1 ? "mistake" : "mistakes"}.`
              : "Out of mistakes. The remaining groups are shown above."}
          </div>
          <ShareButton text={shareText} />
          <div className="g-actions">
            <button type="button" className="g-btn" onClick={onNext}>
              Practise another puzzle
            </button>
            {onBackToDaily && (
              <button type="button" className="g-btn" onClick={onBackToDaily}>
                Back to today&rsquo;s puzzle
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
