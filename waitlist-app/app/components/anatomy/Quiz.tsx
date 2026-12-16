"use client";

// Quiz panel for the Anatomy tab: "Find it" (tap the named structure on the model) and
// "Name it" (pick the name of the highlighted structure). A round is drawn from the feed, so it
// covers the region and systems in view. Talks to the scene through the shared store: quizPick
// (taps), quizTarget (highlight), flash (feedback), announce (live region).
// Direction: .impeccable/surfaces/app-anatomy-page-tsx.md

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useStoredJSON } from "../../../lib/games/store";
import { entryById, type Entry, type Region, type Sex } from "../../../lib/anatomy/catalog";
import {
  BEST_KEY,
  MIN_POOL,
  NO_SCORE,
  ROUND_LENGTH,
  askable,
  bestId,
  coverage,
  formatPoints,
  hintFor,
  isCorrect,
  makeRound,
  noteLine,
  options as makeOptions,
  pointsFor,
  scoreAnswer,
  type Bests,
  type QuizMode,
  type Score,
} from "../../../lib/anatomy/quiz";
import { useAnatomy } from "./state";
import "./quiz.css";

type Result = { kind: "right" | "wrong" | "skip"; picked: string | null };

type Round = {
  sex: Sex;
  region: Region | "all";
  /** What the round covers, as shown on the start screen. */
  label: string;
  mode: QuizMode;
  order: string[];
  /** The structures the round was drawn from (for hints). */
  pool: Entry[];
  i: number;
  phase: "ask" | "answered" | "done";
  /** Choices for the current "Name it" question. */
  options: string[];
  hinted: boolean;
  result: Result | null;
  score: Score;
  missed: string[];
  /** Taps on the model up to this time have been dealt with. */
  lastPickAt: number;
  newBest: boolean;
};

const NO_BESTS: Bests = {};
const storeMode = (m: QuizMode): "quiz-find" | "quiz-name" => (m === "find" ? "quiz-find" : "quiz-name");
const nameOf = (id: string | null | undefined) => (id ? (entryById(id)?.name ?? "structure") : "structure");

function typing(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT";
}

export default function Quiz({ onExit }: { onExit: () => void }) {
  const { state, dispatch, entries, feed } = useAnatomy();
  const [round, setRound] = useState<Round | null>(null);
  const [bests, setBests] = useStoredJSON<Bests>(BEST_KEY, NO_BESTS);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A round only counts while the store is still in its mode and body (the shell or a sex
  // switch can change either); otherwise we are back at the start screen.
  const active = round && round.sex === state.sex && state.mode === storeMode(round.mode) ? round : null;
  const target = active ? active.order[active.i] : null;
  const st = target ? entryById(target) : undefined;

  const pool = askable(feed);
  const organ = state.open ? entryById(state.open) : undefined;
  const label = organ ? `the parts of the ${organ.name.toLowerCase()}` : coverage(state.region, state.systems);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const ask = (r: Round) => {
    const id = r.order[r.i];
    const e = entryById(id);
    const n = `Question ${r.i + 1} of ${r.order.length}.`;
    if (r.mode === "name") {
      dispatch({ type: "setQuizTarget", id });
      dispatch({ type: "announce", text: `${n} Which structure is highlighted?` });
    } else {
      dispatch({ type: "setQuizTarget", id: null });
      dispatch({ type: "announce", text: `${n} Find the ${e?.name ?? "structure"}${e?.paired ? ", either side" : ""}.` });
    }
  };

  const start = (mode: QuizMode) => {
    clearTimer();
    if (pool.length < MIN_POOL) return;
    const order = makeRound(pool, { length: ROUND_LENGTH });
    if (!order.length) return;
    if (state.mode !== storeMode(mode)) dispatch({ type: "setMode", mode: storeMode(mode) });
    if (state.selected) dispatch({ type: "select", pick: null });
    const r: Round = {
      sex: state.sex,
      region: state.region,
      label,
      mode,
      order,
      pool,
      i: 0,
      phase: "ask",
      options: mode === "name" ? makeOptions(entries, order[0]) : [],
      hinted: false,
      result: null,
      score: NO_SCORE,
      missed: [],
      lastPickAt: state.quizPick?.at ?? 0,
      newBest: false,
    };
    setRound(r);
    ask(r);
  };

  const answer = (picked: string | null, pickAt?: number) => {
    if (!active || active.phase !== "ask") return;
    clearTimer();
    const t = active.order[active.i];
    const name = nameOf(t);
    const skipped = picked == null;
    const right = !skipped && isCorrect(t, picked);
    const score = scoreAnswer(active.score, right, active.hinted);

    if (right) {
      dispatch({ type: "flash", id: t, tone: "right" });
      const pts = pointsFor(active.hinted);
      const streak = score.streak > 1 ? `, ${score.streak} in a row` : "";
      dispatch({ type: "announce", text: `Correct${streak}. Plus ${pts === 1 ? "1 point" : "half a point"}.` });
    } else if (skipped) {
      dispatch({ type: "flash", id: t, tone: "answer" });
      dispatch({ type: "announce", text: `Skipped. It was the ${name}${active.mode === "find" ? ", now highlighted" : ""}.` });
    } else {
      const other = nameOf(picked);
      if (active.mode === "find") {
        dispatch({ type: "flash", id: picked, tone: "wrong" });
        timer.current = setTimeout(() => dispatch({ type: "flash", id: t, tone: "answer" }), 750);
        dispatch({ type: "announce", text: `Not quite, that was the ${other}. The ${name} is highlighted.` });
      } else {
        dispatch({ type: "flash", id: t, tone: "answer" });
        dispatch({ type: "announce", text: `Not quite. It was the ${name}, not the ${other}.` });
      }
    }

    setRound({
      ...active,
      phase: "answered",
      score,
      result: { kind: right ? "right" : skipped ? "skip" : "wrong", picked },
      missed: right ? active.missed : [...active.missed, t],
      lastPickAt: pickAt ?? active.lastPickAt,
    });
  };

  const next = () => {
    if (!active) return;
    clearTimer();
    const lastPickAt = Math.max(active.lastPickAt, state.quizPick?.at ?? 0);
    if (active.i + 1 >= active.order.length) {
      const id = bestId(active.region, active.mode);
      const prev = bests[id] ?? 0;
      const newBest = active.score.points > prev;
      if (newBest) setBests({ ...bests, [id]: active.score.points });
      dispatch({ type: "setQuizTarget", id: null });
      dispatch({
        type: "announce",
        text: `Round over. You scored ${formatPoints(active.score.points)} out of ${active.order.length}${newBest ? ", a new best" : ""}.`,
      });
      setRound({ ...active, phase: "done", result: null, lastPickAt, newBest });
      return;
    }
    const i = active.i + 1;
    const r: Round = {
      ...active,
      i,
      phase: "ask",
      options: active.mode === "name" ? makeOptions(entries, active.order[i]) : [],
      hinted: false,
      result: null,
      lastPickAt,
    };
    setRound(r);
    ask(r);
  };

  const takeHint = () => {
    if (!active || active.hinted || active.phase !== "ask" || !st) return;
    setRound({ ...active, hinted: true });
    dispatch({ type: "announce", text: `Hint: ${hintFor(st, active.pool)}` });
  };

  /** Leave the quiz for exploring. */
  const backToExplore = () => {
    clearTimer();
    setRound(null);
    dispatch({ type: "setMode", mode: "explore" });
    onExit();
  };

  /** Leave the quiz and open this structure's notes. */
  const learn = (id: string) => {
    clearTimer();
    setRound(null);
    dispatch({ type: "setMode", mode: "explore" });
    dispatch({ type: "select", pick: { id, side: null } });
    onExit();
  };

  /** End the round but stay on the quiz start screen. */
  const quit = () => {
    clearTimer();
    setRound(null);
    dispatch({ type: "setQuizTarget", id: null });
    dispatch({ type: "announce", text: "Round ended" });
  };

  const wholeBody = () => {
    dispatch({ type: "setRegion", region: "all" });
  };

  // Taps on the model ("Find it"): the scene sets quizPick; answer each new one once.
  const onPick = useEffectEvent(() => {
    const p = state.quizPick;
    if (!active || active.mode !== "find" || active.phase !== "ask" || !p || p.at <= active.lastPickAt) return;
    answer(p.id, p.at);
  });
  useEffect(() => {
    if (!state.quizPick) return;
    // Handled in a task, after the scene's own update has settled.
    const id = setTimeout(onPick, 0);
    return () => clearTimeout(id);
  }, [state.quizPick]);

  // Keys 1–4 answer "Name it" questions, unless the person is typing in a field.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (!active || active.mode !== "name" || active.phase !== "ask") return;
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || typing(document.activeElement)) return;
    const n = Number(e.key);
    if (!Number.isInteger(n) || n < 1 || n > active.options.length) return;
    e.preventDefault();
    e.stopPropagation(); // keep the shell's number-key shortcuts out of it
    answer(active.options[n - 1]);
  });
  const listening = !!active && active.mode === "name" && active.phase === "ask";
  useEffect(() => {
    if (!listening) return;
    const h = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", h, true);
    return () => window.removeEventListener("keydown", h, true);
  }, [listening]);

  // Move focus to the heading of each new question and of the end screen.
  const focusKey = active && active.phase !== "answered" ? `${active.phase}-${active.i}-${active.order.join(".")}` : null;
  useEffect(() => {
    if (focusKey) headingRef.current?.focus({ preventScroll: false });
  }, [focusKey]);

  // Leaving: stop pending feedback and take the highlight off the model.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      dispatch({ type: "setQuizTarget", id: null });
    },
    [dispatch],
  );

  /* ---------------- start screen ---------------- */

  if (!active) {
    const bestFind = bests[bestId(state.region, "find")];
    const bestName = bests[bestId(state.region, "name")];
    const len = Math.min(ROUND_LENGTH, pool.length);
    const statuses = Object.values(state.layers);
    const failed = statuses.length > 0 && statuses.every((s) => s === "failed");
    const tooFew = pool.length < MIN_POOL;
    return (
      <section className="axq" aria-labelledby="axq-h">
        <h2 id="axq-h" ref={headingRef} tabIndex={-1} className="axq-title">
          Test yourself
        </h2>
        {tooFew ? (
          <div className="axq-empty">
            <p className="axq-lede">
              {pool.length === 0 ? "Nothing" : `Only ${pool.length} structure${pool.length === 1 ? "" : "s"}`} in view in{" "}
              {label}. A round needs at least {MIN_POOL}.
            </p>
            {state.region !== "all" ? (
              <button type="button" className="axq-btn axq-btn-primary axq-wide" onClick={wholeBody}>
                Quiz the whole body
              </button>
            ) : (
              <p className="axq-note">Switch on another system in Layers, or show hidden structures, to make a round.</p>
            )}
          </div>
        ) : (
          <>
            <p className="axq-lede">
              {len} questions from <span className="axq-cover">{label}</span>
            </p>
            <div className="axq-modes">
              <button type="button" className="axq-mode" onClick={() => start("find")} disabled={failed}>
                <span className="axq-mode-icon" aria-hidden="true">
                  <TapIcon />
                </span>
                <span className="axq-mode-text">
                  <span className="axq-mode-name">Find it</span>
                  <span className="axq-mode-desc">We name it, you tap it on the model.</span>
                  <span className="axq-mode-best">{bestFind != null ? `Best ${formatPoints(bestFind)} of ${ROUND_LENGTH}` : "Not played yet"}</span>
                </span>
              </button>
              <button type="button" className="axq-mode" onClick={() => start("name")}>
                <span className="axq-mode-icon" aria-hidden="true">
                  <ListIcon />
                </span>
                <span className="axq-mode-text">
                  <span className="axq-mode-name">Name it</span>
                  <span className="axq-mode-desc">We highlight it, you pick the name from four. Keys 1 to 4 answer.</span>
                  <span className="axq-mode-best">{bestName != null ? `Best ${formatPoints(bestName)} of ${ROUND_LENGTH}` : "Not played yet"}</span>
                </span>
              </button>
            </div>
            {failed && <p className="axq-note">The 3D model didn&apos;t load, so Find it is unavailable. Name it still works.</p>}
            <p className="axq-note">Change the region or layers to quiz something else.</p>
          </>
        )}

        <button type="button" className="axq-btn axq-btn-ghost axq-wide" onClick={backToExplore}>
          Back to exploring
        </button>
      </section>
    );
  }

  const total = active.order.length;
  const done = active.phase === "done";
  const answeredCount = active.score.answered;

  const header = (
    <div className="axq-top">
      <div className="axq-meta">
        <span className="axq-count">{done ? `${total} of ${total}` : `${active.i + 1} of ${total}`}</span>
        <span className="axq-stats">
          <span className="axq-stat">
            Score <b>{formatPoints(active.score.points)}</b>
          </span>
          <span className={`axq-stat${active.score.streak > 1 ? " axq-hot" : ""}`}>
            <StreakIcon /> <span className="axq-sr">Streak</span> <b>{active.score.streak}</b>
          </span>
        </span>
      </div>
      <div
        className="axq-bar"
        role="progressbar"
        aria-label="Round progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answeredCount}
        aria-valuetext={`${answeredCount} of ${total} answered`}
      >
        <span style={{ width: `${(answeredCount / total) * 100}%` }} />
      </div>
    </div>
  );

  /* ---------------- end screen ---------------- */

  if (done) {
    const best = Math.max(bests[bestId(active.region, active.mode)] ?? 0, active.score.points);
    const missed = active.missed.filter((id, k, a) => a.indexOf(id) === k);
    return (
      <section className="axq" aria-labelledby="axq-h">
        <h2 id="axq-h" ref={headingRef} tabIndex={-1} className="axq-title">
          {active.score.correct === total ? "Perfect round" : active.score.correct >= total * 0.7 ? "Nicely done" : "Round complete"}
        </h2>
        <p className="axq-lede">{active.label}</p>
        {header}
        <div className="axq-final">
          <p className="axq-big">
            {formatPoints(active.score.points)}
            <span> of {total}</span>
          </p>
          <dl className="axq-sum">
            <div>
              <dt>Best</dt>
              <dd>{formatPoints(best)}</dd>
            </div>
            <div>
              <dt>Longest streak</dt>
              <dd>{active.score.bestStreak}</dd>
            </div>
            <div>
              <dt>Correct</dt>
              <dd>
                {active.score.correct} of {total}
              </dd>
            </div>
          </dl>
          {active.newBest && <p className="axq-badge">New best for this region</p>}
        </div>

        {missed.length > 0 ? (
          <div className="axq-missed">
            <h3 className="axq-sub-h">To review</h3>
            <ul>
              {missed.map((id) => (
                <li key={id}>
                  <button type="button" className="axq-review" onClick={() => learn(id)}>
                    <span className="axq-review-name">{nameOf(id)}</span>
                    <span className="axq-sr">, read notes</span>
                    <ArrowIcon />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="axq-note">Nothing missed. Try the other mode, or another region.</p>
        )}

        <div className="axq-actions">
          <button type="button" className="axq-btn axq-btn-primary" onClick={() => start(active.mode)}>
            Play again
          </button>
          <button type="button" className="axq-btn axq-btn-ghost" onClick={backToExplore}>
            Back to exploring
          </button>
        </div>
      </section>
    );
  }

  /* ---------------- question ---------------- */

  const id = target!;
  const name = st?.name ?? "structure";
  const res = active.result;
  const answered = active.phase === "answered";
  const line = answered ? noteLine(id) : null;

  return (
    <section className="axq" aria-labelledby="axq-h">
      {active.mode === "find" ? (
        <div className="axq-ask">
          <h2 id="axq-h" ref={headingRef} tabIndex={-1} className="axq-prompt">
            <span className="axq-prompt-lead">Find the</span>
            <span className="axq-name">{name}</span>
            {st?.paired && <span className="axq-either">Either side</span>}
          </h2>
          {header}
          {!answered && <p className="axq-sub">Tap it on the model.</p>}
          {!answered &&
            (active.hinted && st ? (
              <p className="axq-hint">{hintFor(st, active.pool)}</p>
            ) : (
              <button type="button" className="axq-btn axq-btn-ghost axq-hint-btn" onClick={takeHint}>
                Hint <span className="axq-cost">half a point</span>
              </button>
            ))}
        </div>
      ) : (
        <div className="axq-ask">
          <h2 id="axq-h" ref={headingRef} tabIndex={-1} className="axq-prompt">
            Which structure is highlighted?
          </h2>
          {header}
          <p className="axq-sub">Choose one, or press 1 to 4.</p>
          <div className="axq-options" role="group" aria-labelledby="axq-h">
            {active.options.map((opt, k) => {
              const isTarget = opt === id;
              const chosen = res?.picked === opt;
              const mark = answered ? (isTarget ? "right" : chosen ? "wrong" : "dim") : "";
              return (
                <button
                  key={opt}
                  type="button"
                  className={`axq-opt${mark ? ` axq-opt-${mark}` : ""}`}
                  aria-disabled={answered || undefined}
                  aria-keyshortcuts={String(k + 1)}
                  onClick={() => !answered && answer(opt)}
                >
                  <span className="axq-key" aria-hidden="true">
                    {k + 1}
                  </span>
                  <span className="axq-opt-name">{nameOf(opt)}</span>
                  {answered && isTarget && (
                    <span className="axq-tag">
                      <CheckIcon /> Correct
                    </span>
                  )}
                  {answered && chosen && !isTarget && (
                    <span className="axq-tag">
                      <CrossIcon /> Your answer
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {answered && res && (
        <div className={`axq-result axq-result-${res.kind}`}>
          <p className="axq-verdict">
            <span className="axq-verdict-icon" aria-hidden="true">
              {res.kind === "right" ? <CheckIcon /> : res.kind === "wrong" ? <CrossIcon /> : <ArrowIcon />}
            </span>
            {res.kind === "right" ? (
              <span>
                Correct. <span className="axq-plus">+{formatPoints(pointsFor(active.hinted))}</span>
                {active.score.streak > 1 && <span className="axq-streak-note"> {active.score.streak} in a row</span>}
              </span>
            ) : res.kind === "wrong" ? (
              active.mode === "find" ? (
                <span>
                  Not quite, that was the {nameOf(res.picked)}. The {name} is highlighted.
                </span>
              ) : (
                <span>Not quite. It was the {name}.</span>
              )
            ) : (
              <span>Skipped. It was the {name}.</span>
            )}
          </p>
          {line && <p className="axq-fact">{line}</p>}
          <div className="axq-actions">
            <button type="button" className="axq-btn axq-btn-primary" onClick={next} autoFocus>
              {active.i + 1 >= total ? "See results" : "Next"}
            </button>
            <button type="button" className="axq-btn axq-btn-ghost" onClick={() => learn(id)}>
              Read notes
            </button>
          </div>
        </div>
      )}

      {!answered && (
        <div className="axq-foot">
          <button type="button" className="axq-btn axq-btn-ghost" onClick={() => answer(null)}>
            Skip
          </button>
          <button type="button" className="axq-btn axq-btn-quiet" onClick={quit}>
            End round
          </button>
        </div>
      )}
    </section>
  );
}

/* ---------------- icons (stroke 1.75, currentColor) ---------------- */

const svg = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

function StreakIcon() {
  return (
    <svg {...svg} className="axq-ico" width="14" height="14">
      <path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg {...svg} className="axq-ico" width="14" height="14">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function CrossIcon() {
  return (
    <svg {...svg} className="axq-ico" width="14" height="14">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg {...svg} className="axq-ico" width="14" height="14">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function TapIcon() {
  return (
    <svg {...svg} width="24" height="24">
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.5" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg {...svg} width="24" height="24">
      <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
    </svg>
  );
}
