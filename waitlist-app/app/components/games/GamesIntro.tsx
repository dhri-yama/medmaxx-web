"use client";

import { useEffect, useRef, useState } from "react";
import type { Crossword } from "../../../lib/games/types";
import { useDailySet } from "../../../lib/games/content";
import { puzzleNumber, useStoredJSON, useToday } from "../../../lib/games/store";
import { cheer } from "../../../lib/games/cheer";
import { track } from "../../../lib/analytics";
import { GridChar } from "./Doodles";

const N = 5;
type Dir = "A" | "D";
type Sel = { r: number; c: number; dir: Dir };
type Saved = { e: string };
const EMPTY: Saved = { e: " ".repeat(N * N) };

/** Cells exist in rows 0, 2, 4 and in the first and last column of every row. */
const exists = (r: number, c: number) => r % 2 === 0 || c === 0 || c === N - 1;
const canAcross = (r: number) => r % 2 === 0;
const canDown = (c: number) => c === 0 || c === N - 1;

function solutionAt(p: Crossword, r: number, c: number): string {
  if (r % 2 === 0) return p.across[r / 2][c];
  return p.down[c === 0 ? 0 : 1][r];
}

function wordCells(sel: Sel): [number, number][] {
  return Array.from({ length: N }, (_, i) => (sel.dir === "A" ? [sel.r, i] : [i, sel.c]) as [number, number]);
}

type Clue = { n: number; dir: Dir; r: number; c: number; word: string };

/** Numbers follow the usual rule: scan row by row, number every cell that starts a word. */
function buildClues(p: Crossword): Clue[] {
  const out: Clue[] = [];
  let n = 0;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (!exists(r, c)) continue;
      const startsA = canAcross(r) && c === 0;
      const startsD = canDown(c) && r === 0;
      if (!startsA && !startsD) continue;
      n++;
      if (startsA) out.push({ n, dir: "A", r, c, word: p.across[r / 2] });
      if (startsD) out.push({ n, dir: "D", r, c, word: p.down[c === 0 ? 0 : 1] });
    }
  }
  return out;
}

export default function GamesIntro() {
  const today = useToday();
  const [status, setStatus] = useStoredJSON<string>(today === null ? null : `mm:intro:${today}`, "");
  const [manual, setManual] = useState<boolean | null>(null);
  // Only auto-open when the visitor just came from Home or Past year analysis via the nav.
  const [fromNav] = useState(() => {
    try {
      const t = Number(sessionStorage.getItem("mm:intro-from"));
      return t > 0 && Date.now() - t < 5000;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const openIt = () => setManual(true);
    window.addEventListener("mm:open-crossword", openIt);
    return () => window.removeEventListener("mm:open-crossword", openIt);
  }, []);

  const day = useDailySet<Crossword>("crossword", today);
  const puzzle = day.items?.[0];

  if (today === null) return null;

  // Auto-opens when arriving from Home or Past year analysis, until today's puzzle is solved.
  const open = manual ?? (fromNav && status !== "done");
  const close = () => setManual(false);

  return (
    <>
      {open && puzzle && <CrosswordModal puzzle={puzzle} today={today} onClose={close} onSolved={() => {
            // Keep the popup open so the player sees the solved message.
            setManual(true);
            setStatus("done");
          }}
        />}
    </>
  );
}

function CrosswordModal({
  puzzle,
  today,
  onClose,
  onSolved,
}: {
  puzzle: Crossword;
  today: number;
  onClose: () => void;
  onSolved: () => void;
}) {
  const number = puzzleNumber(today);
  useEffect(() => {
    track("crossword_open");
  }, []);
  const clues = buildClues(puzzle);
  const [saved, setSaved] = useStoredJSON<Saved>(`mm:cross:${today}`, EMPTY);
  const [sel, setSel] = useState<Sel>({ r: 0, c: 0, dir: "A" });
  const [showWrong, setShowWrong] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Fast typing fires several input events before React re-renders, so the
  // handlers read the latest selection and letters from refs, not from render state.
  const selRef = useRef<Sel>(sel);
  const eRef = useRef(saved.e);
  const setSelNow = (s: Sel) => {
    selRef.current = s;
    setSel(s);
  };
  useEffect(() => {
    eRef.current = saved.e;
  }, [saved.e]);

  const at = (r: number, c: number) => saved.e[r * N + c];
  const wrongAt = (r: number, c: number) => at(r, c) !== " " && at(r, c) !== solutionAt(puzzle, r, c);
  const solved = Array.from({ length: N * N }, (_, i) => {
    const r = Math.floor(i / N);
    const c = i % N;
    return !exists(r, c) || at(r, c) === solutionAt(puzzle, r, c);
  }).every(Boolean);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const write = (r: number, c: number, ch: string) => {
    const e = eRef.current.split("");
    e[r * N + c] = ch;
    const next = e.join("");
    eRef.current = next;
    setSaved({ e: next });
    setShowWrong(false);
    const done = Array.from({ length: N * N }, (_, i) => {
      const rr = Math.floor(i / N);
      const cc = i % N;
      return !exists(rr, cc) || next[i] === solutionAt(puzzle, rr, cc);
    }).every(Boolean);
    if (done) {
      cheer("win");
      track("crossword_solved");
      onSolved();
    }
  };

  const select = (r: number, c: number) => {
    if (!exists(r, c)) return;
    const cur = selRef.current;
    let dir = cur.dir;
    if (cur.r === r && cur.c === c) {
      // Tapping the selected cell flips direction where both are possible.
      if (canAcross(r) && canDown(c)) dir = cur.dir === "A" ? "D" : "A";
    } else if (dir === "A" && !canAcross(r)) dir = "D";
    else if (dir === "D" && !canDown(c)) dir = "A";
    setSelNow({ r, c, dir });
    inputRef.current?.focus();
  };

  const step = (from: Sel, delta: 1 | -1): Sel => {
    const r = from.dir === "D" ? from.r + delta : from.r;
    const c = from.dir === "A" ? from.c + delta : from.c;
    return r < 0 || c < 0 || r >= N || c >= N ? from : { ...from, r, c };
  };

  const move = (dr: number, dc: number) => {
    const cur = selRef.current;
    let r = cur.r + dr;
    let c = cur.c + dc;
    while (r >= 0 && c >= 0 && r < N && c < N && !exists(r, c)) {
      r += dr;
      c += dc;
    }
    if (r >= 0 && c >= 0 && r < N && c < N) {
      const dir: Dir = dr !== 0 ? "D" : "A";
      const ok = dir === "A" ? canAcross(r) : canDown(c);
      setSelNow({ r, c, dir: ok ? dir : cur.dir === "A" ? "D" : "A" });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const cur = selRef.current;
    if (e.key === "Backspace") {
      e.preventDefault();
      if (eRef.current[cur.r * N + cur.c] !== " ") write(cur.r, cur.c, " ");
      else {
        const back = step(cur, -1);
        write(back.r, back.c, " ");
        setSelNow(back);
      }
    } else if (e.key === "ArrowLeft") move(0, -1);
    else if (e.key === "ArrowRight") move(0, 1);
    else if (e.key === "ArrowUp") move(-1, 0);
    else if (e.key === "ArrowDown") move(1, 0);
    else if (e.key === " " || e.key === "Tab") {
      e.preventDefault();
      if (canAcross(cur.r) && canDown(cur.c)) setSelNow({ ...cur, dir: cur.dir === "A" ? "D" : "A" });
    }
  };

  const onInput = (e: React.FormEvent<HTMLInputElement>) => {
    const letters = e.currentTarget.value.replace(/[^a-zA-Z]/g, "");
    e.currentTarget.value = "";
    if (!letters) return;
    // Take every letter, so autocorrect or a fast burst of keys is not dropped.
    for (const ch of letters) {
      const cur = selRef.current;
      write(cur.r, cur.c, ch.toUpperCase());
      setSelNow(step(cur, 1));
    }
  };

  const activeCells = new Set(wordCells(sel).map(([r, c]) => `${r},${c}`));
  const numberAt = new Map<string, number>();
  clues.forEach((cl) => numberAt.set(`${cl.r},${cl.c}`, cl.n));
  const isActiveClue = (cl: Clue) => cl.dir === sel.dir && (cl.dir === "A" ? cl.r === sel.r : cl.c === sel.c);

  return (
    <div
      className="x-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Daily mini crossword"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="x-modal">
        <div className="x-top">
          <GridChar className="x-char" body="#d4e04a" />
          <div className="x-title">
            <h2>Daily mini crossword</h2>
            <span>Puzzle #{number} · five words</span>
          </div>
          <button type="button" className="x-close" onClick={onClose} aria-label="Close crossword">
            ✕
          </button>
        </div>

        <div className="x-body">
          <div className="x-gridwrap">
            <div className="x-grid" role="grid" aria-label="Crossword grid">
              {Array.from({ length: N * N }, (_, i) => {
                const r = Math.floor(i / N);
                const c = i % N;
                if (!exists(r, c)) return <span key={i} className="x-block" aria-hidden="true" />;
                const isSel = sel.r === r && sel.c === c;
                const cls = [
                  "x-cell",
                  activeCells.has(`${r},${c}`) ? "is-word" : "",
                  isSel ? "is-sel" : "",
                  showWrong && wrongAt(r, c) ? "is-wrong" : "",
                  solved ? "is-done" : "",
                ].join(" ");
                return (
                  <button
                    key={i}
                    type="button"
                    className={cls}
                    onClick={() => select(r, c)}
                    aria-label={`Row ${r + 1}, column ${c + 1}${at(r, c) !== " " ? `, ${at(r, c)}` : ", empty"}`}
                  >
                    {numberAt.has(`${r},${c}`) && <small>{numberAt.get(`${r},${c}`)}</small>}
                    {at(r, c)}
                  </button>
                );
              })}
            </div>
            <input
              ref={inputRef}
              className="x-input"
              aria-label="Type a letter"
              autoCapitalize="characters"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              onInput={onInput}
              onKeyDown={onKeyDown}
            />
          </div>

          <div className="x-clues">
            {(["A", "D"] as const).map((d) => (
              <div key={d}>
                <h3>{d === "A" ? "Across" : "Down"}</h3>
                <ul>
                  {clues
                    .filter((cl) => cl.dir === d)
                    .map((cl) => (
                      <li key={`${d}${cl.n}`}>
                        <button
                          type="button"
                          className={isActiveClue(cl) ? "is-on" : ""}
                          onClick={() => {
                            setSelNow({ r: cl.r, c: cl.c, dir: cl.dir });
                            inputRef.current?.focus();
                          }}
                        >
                          <b>{cl.n}</b> {puzzle.clues[cl.word]}
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {solved ? (
          <div className="x-foot">
            <p className="x-solved">Solved. Nice start.</p>
            <button type="button" className="g-btn g-btn-primary" onClick={onClose}>
              Play the games
            </button>
          </div>
        ) : (
          <div className="x-foot">
            <button type="button" className="g-btn" onClick={() => {
                setShowWrong(true);
                if (Array.from({ length: N * N }, (_, i) => wrongAt(Math.floor(i / N), i % N)).some(Boolean)) cheer("bad");
              }}>
              Check
            </button>
            <button type="button" className="x-skip" onClick={onClose}>
              Skip to the games →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
