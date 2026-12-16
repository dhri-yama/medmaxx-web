"use client";

// Quiz panel for the Anatomy tab: "Find it" (tap the named structure on the model) and
// "Name it" (pick the name of the highlighted structure). Talks to the scene through the
// shared store: quizPick (taps), quizTarget (highlight), flash (feedback), announce (live region).

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useStoredJSON } from "../../../lib/games/store";
import {
  BEST_KEY,
  NO_SCORE,
  ROUND_LENGTH,
  bestId,
  formatPoints,
  isCorrect,
  makeRound,
  options as makeOptions,
  pointsFor,
  quickFact,
  scoreAnswer,
  type Bests,
  type QuizMode,
  type Score,
} from "../../../lib/anatomy/quiz";
import { useAnatomy, type ModelName } from "./state";
import "./quiz.css";

type Result = { kind: "right" | "wrong" | "skip"; picked: number | null };

type Round = {
  model: ModelName;
  mode: QuizMode;
  order: number[];
  i: number;
  phase: "ask" | "answered" | "done";
  /** Choices for the current "Name it" question. */
  options: number[];
  hinted: boolean;
  result: Result | null;
  score: Score;
  missed: number[];
  /** Taps on the model up to this time have been dealt with. */
  lastPickAt: number;
  newBest: boolean;
};

const NO_BESTS: Bests = {};
const MODEL_LABEL: Record<ModelName, string> = { body: "the whole body", skull: "the skull" };
const storeMode = (m: QuizMode): "quiz-find" | "quiz-name" => (m === "find" ? "quiz-find" : "quiz-name");
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function typing(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.isContentEditable || el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT";
}

export default function Quiz({ onExit }: { onExit?: () => void }) {
  const { state, dispatch, structures } = useAnatomy();
  const [round, setRound] = useState<Round | null>(null);
  const [bests, setBests] = useStoredJSON<Bests>(BEST_KEY, NO_BESTS);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // A round only counts while the store is still in its mode and model (the shell or a model
  // switch can change either); otherwise we are back at the start screen.
  const active = round && round.model === state.model && state.mode === storeMode(round.mode) ? round : null;
  const target = active ? active.order[active.i] : -1;
  const st = active ? structures[target] : undefined;

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const ask = (r: Round) => {
    const s = structures[r.order[r.i]];
    const n = `Question ${r.i + 1} of ${r.order.length}.`;
    if (r.mode === "name") {
      dispatch({ type: "setQuizTarget", index: r.order[r.i] });
      dispatch({ type: "announce", text: `${n} Which structure is highlighted?` });
    } else {
      dispatch({ type: "announce", text: `${n} Find the ${s.name}${s.paired ? ", either side" : ""}.` });
    }
  };

  const start = (mode: QuizMode) => {
    clearTimer();
    const order = makeRound(structures, { length: ROUND_LENGTH });
    if (!order.length) return;
    if (state.mode !== storeMode(mode)) dispatch({ type: "setMode", mode: storeMode(mode) });
    dispatch({ type: "showAll" });
    dispatch({ type: "select", pick: null });
    const r: Round = {
      model: state.model,
      mode,
      order,
      i: 0,
      phase: "ask",
      options: mode === "name" ? makeOptions(structures, order[0]) : [],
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

  const answer = (picked: number | null, pickAt?: number) => {
    if (!active || active.phase !== "ask") return;
    clearTimer();
    const t = active.order[active.i];
    const name = structures[t].name;
    const skipped = picked == null;
    const right = !skipped && isCorrect(t, picked);
    const score = scoreAnswer(active.score, right, active.hinted);

    if (right) {
      dispatch({ type: "flash", index: t, tone: "right" });
      const pts = pointsFor(active.hinted);
      const streak = score.streak > 1 ? `, ${score.streak} in a row` : "";
      dispatch({ type: "announce", text: `Correct${streak}. Plus ${pts === 1 ? "1 point" : "half a point"}.` });
    } else if (skipped) {
      dispatch({ type: "flash", index: t, tone: "answer" });
      dispatch({ type: "announce", text: `Skipped. It was the ${name}${active.mode === "find" ? ", now highlighted" : ""}.` });
    } else {
      const other = structures[picked].name;
      if (active.mode === "find") {
        dispatch({ type: "flash", index: picked, tone: "wrong" });
        timer.current = setTimeout(() => dispatch({ type: "flash", index: t, tone: "answer" }), 750);
        dispatch({ type: "announce", text: `Not quite, that was the ${other}. The ${name} is highlighted.` });
      } else {
        dispatch({ type: "flash", index: t, tone: "answer" });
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
      const id = bestId(active.model, active.mode);
      const prev = bests[id] ?? 0;
      const newBest = active.score.points > prev;
      if (newBest) setBests({ ...bests, [id]: active.score.points });
      dispatch({ type: "setQuizTarget", index: null });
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
      options: active.mode === "name" ? makeOptions(structures, active.order[i]) : [],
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
    dispatch({ type: "announce", text: `Hint: it's in the ${lower(st.group)}.` });
  };

  const backToExplore = () => {
    clearTimer();
    setRound(null);
    dispatch({ type: "setMode", mode: "explore" });
    onExit?.();
  };

  const learn = (index: number) => {
    clearTimer();
    setRound(null);
    dispatch({ type: "setMode", mode: "explore" });
    dispatch({ type: "select", pick: { index, side: null } });
    onExit?.();
  };

  const quit = () => {
    clearTimer();
    setRound(null);
    dispatch({ type: "setQuizTarget", index: null });
    dispatch({ type: "announce", text: "Round ended" });
  };

  // Taps on the model ("Find it"): the scene sets quizPick; answer each new one once.
  const onPick = useEffectEvent(() => {
    const p = state.quizPick;
    if (!active || active.mode !== "find" || active.phase !== "ask" || !p || p.at <= active.lastPickAt) return;
    answer(p.index, p.at);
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
    e.stopPropagation(); // keep the shell's 1–4 view shortcuts out of it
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
      dispatch({ type: "setQuizTarget", index: null });
    },
    [dispatch],
  );

  /* ---------------- start screen ---------------- */

  if (!active) {
    const bestFind = bests[bestId(state.model, "find")];
    const bestName = bests[bestId(state.model, "name")];
    const len = Math.min(ROUND_LENGTH, structures.length);
    const failed = state.status === "failed";
    return (
      <section className="axq" aria-labelledby="axq-h">
        <p className="axq-kicker">Quiz · {MODEL_LABEL[state.model]}</p>
        <h2 id="axq-h" ref={headingRef} tabIndex={-1} className="axq-title">
          Test yourself
        </h2>
        <p className="axq-lede">{len} questions. Pick how you want to play.</p>

        <div className="axq-modes">
          <button type="button" className="axq-mode" onClick={() => start("find")} disabled={failed}>
            <span className="axq-mode-icon" aria-hidden="true">
              <TapIcon />
            </span>
            <span className="axq-mode-text">
              <span className="axq-mode-name">Find it</span>
              <span className="axq-mode-desc">We name it, you tap it on the model. Best with a mouse or touch.</span>
              <span className="axq-mode-best">{bestFind != null ? `Best ${formatPoints(bestFind)}/${len}` : "Not played yet"}</span>
            </span>
          </button>
          <button type="button" className="axq-mode" onClick={() => start("name")}>
            <span className="axq-mode-icon" aria-hidden="true">
              <ListIcon />
            </span>
            <span className="axq-mode-text">
              <span className="axq-mode-name">Name it</span>
              <span className="axq-mode-desc">
                We highlight it, you pick the name from four. Works with a keyboard and screen reader.
              </span>
              <span className="axq-mode-best">{bestName != null ? `Best ${formatPoints(bestName)}/${len}` : "Not played yet"}</span>
            </span>
          </button>
        </div>
        {failed && <p className="axq-note">The 3D model didn&apos;t load, so Find it is unavailable. Name it still works.</p>}
        <p className="axq-note">Using a keyboard? Choose Name it, then answer with keys 1 to 4.</p>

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
        <span className="axq-label">{done ? "Round complete" : `Question ${active.i + 1} of ${total}`}</span>
        <span className="axq-stats">
          <span className="axq-stat">
            <span className="axq-label">Score</span> <b>{formatPoints(active.score.points)}</b>
          </span>
          <span className={`axq-stat${active.score.streak > 1 ? " axq-hot" : ""}`}>
            <Flame /> <span className="axq-sr">Streak</span> <b>{active.score.streak}</b>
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
    const best = Math.max(bests[bestId(active.model, active.mode)] ?? 0, active.score.points);
    const missed = active.missed.filter((i, k, a) => a.indexOf(i) === k);
    return (
      <section className="axq" aria-labelledby="axq-h">
        {header}
        <h2 id="axq-h" ref={headingRef} tabIndex={-1} className="axq-title">
          {active.score.correct === total ? "Perfect round" : active.score.correct >= total * 0.7 ? "Nicely done" : "Round complete"}
        </h2>
        <div className="axq-final">
          <p className="axq-big">
            {formatPoints(active.score.points)}
            <span>/{total}</span>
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
          {active.newBest && <p className="axq-badge">★ New best</p>}
        </div>

        {missed.length > 0 ? (
          <div className="axq-missed">
            <h3 className="axq-label">To review</h3>
            <ul>
              {missed.map((i) => (
                <li key={i}>
                  <button type="button" className="axq-review" onClick={() => learn(i)}>
                    Review: {structures[i].name} <span aria-hidden="true">→</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="axq-note">Nothing missed. Try the other mode, or switch model.</p>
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

  const s = st!;
  const res = active.result;
  const answered = active.phase === "answered";
  const fact = answered ? quickFact(s) : null;

  return (
    <section className="axq" aria-labelledby="axq-h">
      {header}

      {active.mode === "find" ? (
        <div className="axq-card">
          <span className="axq-label">Find it</span>
          <h2 id="axq-h" ref={headingRef} tabIndex={-1} className="axq-prompt">
            Find the <strong>{s.name}</strong>
            {s.paired && <span className="axq-either"> (either side)</span>}
          </h2>
          {!answered && <p className="axq-sub">Tap it on the model.</p>}
          {!answered &&
            (active.hinted ? (
              <p className="axq-hint">It&apos;s in the {lower(s.group)}.</p>
            ) : (
              <button type="button" className="axq-chip" onClick={takeHint}>
                Hint <span className="axq-chip-cost">costs ½ point</span>
              </button>
            ))}
        </div>
      ) : (
        <div className="axq-card">
          <span className="axq-label">Name it</span>
          <h2 id="axq-h" ref={headingRef} tabIndex={-1} className="axq-prompt">
            Which structure is highlighted?
          </h2>
          <p className="axq-sub">Choose one, or press 1 to 4.</p>
          <div className="axq-options" role="group" aria-labelledby="axq-h">
            {active.options.map((idx, k) => {
              const isTarget = idx === target;
              const chosen = res?.picked === idx;
              const mark = answered ? (isTarget ? "right" : chosen ? "wrong" : "dim") : "";
              return (
                <button
                  key={idx}
                  type="button"
                  className={`axq-opt${mark ? ` axq-opt-${mark}` : ""}`}
                  aria-disabled={answered || undefined}
                  aria-keyshortcuts={String(k + 1)}
                  onClick={() => !answered && answer(idx)}
                >
                  <span className="axq-key" aria-hidden="true">
                    {k + 1}
                  </span>
                  <span className="axq-opt-name">{structures[idx].name}</span>
                  {answered && isTarget && (
                    <span className="axq-tag axq-tag-right">
                      <span aria-hidden="true">✓</span> Correct
                    </span>
                  )}
                  {answered && chosen && !isTarget && (
                    <span className="axq-tag axq-tag-wrong">
                      <span aria-hidden="true">✗</span> Your answer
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
              {res.kind === "right" ? "✓" : res.kind === "wrong" ? "✗" : "→"}
            </span>
            {res.kind === "right" ? (
              <span>
                Correct! <span className="axq-plus">+{formatPoints(pointsFor(active.hinted))}</span>
                {active.score.streak > 1 && <span className="axq-streak-note"> {active.score.streak} in a row</span>}
              </span>
            ) : res.kind === "wrong" ? (
              active.mode === "find" ? (
                <span>
                  Not quite, that was the {structures[res.picked!].name}. The {s.name} is highlighted.
                </span>
              ) : (
                <span>Not quite. It was the {s.name}.</span>
              )
            ) : (
              <span>Skipped. It was the {s.name}.</span>
            )}
          </p>
          {fact && (
            <p className="axq-fact">
              <span className="axq-label">High yield</span>
              {fact}
            </p>
          )}
          <div className="axq-actions">
            <button type="button" className="axq-btn axq-btn-primary" onClick={next} autoFocus>
              {active.i + 1 >= total ? "See results" : "Next"} <span aria-hidden="true">→</span>
            </button>
            <button type="button" className="axq-link" onClick={() => learn(target)}>
              Learn about the {s.name}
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

/* ---------------- icons ---------------- */

function Flame() {
  return (
    <svg className="axq-flame" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path
        d="M8.6 1.2c.3 2.1-.6 3.3-1.6 4.4C6 6.7 5 7.8 5 9.6 5 11.5 6.4 13 8 13s3-1.4 3-3.2c0-1-.4-1.8-.9-2.5.9.2 1.7 1 2 2 .4-.7.6-1.5.6-2.4C12.7 4.4 10.9 2.3 8.6 1.2Z"
        fill="currentColor"
      />
      <path d="M8 14.8c-2.9 0-5.2-2.3-5.2-5.2" stroke="currentColor" strokeOpacity=".35" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function TapIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" strokeOpacity=".4" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="4" width="17" height="4" rx="2" />
      <rect x="3.5" y="10" width="17" height="4" rx="2" strokeOpacity=".45" />
      <rect x="3.5" y="16" width="17" height="4" rx="2" strokeOpacity=".45" />
      <path d="m6 6 1 1 2-2" />
    </svg>
  );
}
