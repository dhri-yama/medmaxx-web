"use client";

import { useState } from "react";
import type { Case } from "../../../lib/games/types";
import { useDailySet, usePools } from "../../../lib/games/content";
import {
  SHARE_FOOTER,
  puzzleNumber,
  recordDaily,
  useStoredJSON,
  useToday,
} from "../../../lib/games/store";
import { cheer } from "../../../lib/games/cheer";
import { GameShell, Picker, ShareButton } from "./shared";

const MAX_GUESSES = 6;

type Round = { g: string[]; f: number[] };
const EMPTY_ROUND: Round = { g: [], f: [] };

const isRight = (c: Case, guess: string) => guess === c.answer || !!c.also?.includes(guess);

export default function CaseGame() {
  const today = useToday();
  // 0 = today's case. n > 0 = a practice case (from n scheduled days earlier) that never touches the streak.
  const [back, setBack] = useState(0);

  const number = today === null ? 0 : puzzleNumber(today);
  const day = useDailySet<Case>("case", today, back);
  const pools = usePools();
  const c = day.items?.[0];

  return (
    <GameShell
      title="Daily Case"
      kicker="Clinical vignettes"
      blurb="Diagnose the patient from the clues, then answer what the examiner would ask next."
      streakKeys={["case"]}
      howTo={[
        "You get one line about a patient. Guess the diagnosis from the list.",
        "Every wrong guess reveals the next clue. You have 6 guesses.",
        "Then answer 3 quick questions on the same case, in NEET PG style.",
        "Everyone gets the same case each day. Your streak counts days you finish.",
      ]}
    >
      {day.error ? (
        <p className="g-muted">Couldn&rsquo;t load today&rsquo;s case. Check your connection and refresh.</p>
      ) : today === null || !c || !pools ? (
        <p className="g-muted">Loading today&rsquo;s case…</p>
      ) : (
        <CaseRound
          key={back}
          c={c}
          diagnoses={pools.diagnoses}
          storageKey={back === 0 ? `mm:case:${today}` : null}
          label={back === 0 ? `Case #${number}` : "Practice case"}
          onDone={() => back === 0 && recordDaily("case", today)}
          onNext={() => setBack((b) => b + 1)}
          onBackToDaily={back === 0 ? undefined : () => setBack(0)}
          number={number}
        />
      )}
    </GameShell>
  );
}

function CaseRound({
  c,
  diagnoses,
  storageKey,
  label,
  number,
  onDone,
  onNext,
  onBackToDaily,
}: {
  c: Case;
  diagnoses: string[];
  storageKey: string | null;
  label: string;
  number: number;
  onDone: () => void;
  onNext: () => void;
  onBackToDaily?: () => void;
}) {
  const [round, setRound] = useStoredJSON<Round>(storageKey, EMPTY_ROUND);

  const solved = round.g.some((g) => isRight(c, g));
  const failed = !solved && round.g.length >= MAX_GUESSES;
  const diagnosed = solved || failed;
  const followupsDone = round.f.length >= c.followups.length;
  const finished = diagnosed && followupsDone;
  const shown = diagnosed ? c.clues.length : Math.min(round.g.length + 1, c.clues.length);
  const nextFollowup = c.followups[round.f.length];

  const guess = (g: string) => {
    if (diagnosed) return;
    setRound({ ...round, g: [...round.g, g] });
    if (isRight(c, g)) cheer("win");
    else cheer(round.g.length + 1 >= MAX_GUESSES ? "lose" : "bad");
  };

  const answerFollowup = (choice: number) => {
    const next = { ...round, f: [...round.f, choice] };
    setRound(next);
    cheer(choice === c.followups[round.f.length].answer ? "good" : "bad");
    if (next.f.length >= c.followups.length) onDone();
  };

  const guessRow = (i: number) => {
    const g = round.g[i];
    if (g === undefined) return "empty";
    return isRight(c, g) ? "right" : "wrong";
  };

  const correctCount = round.f.filter((choice, i) => choice === c.followups[i].answer).length;
  const dxEmoji = Array.from({ length: MAX_GUESSES }, (_, i) =>
    guessRow(i) === "right" ? "🟩" : guessRow(i) === "wrong" ? "🟥" : "⬜",
  ).join("");
  const shareText = [
    `MedMaxx Case #${number} · ${c.subject}`,
    `Diagnosis ${dxEmoji} ${solved ? `${round.g.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`}`,
    `Follow-ups ${round.f.map((ch, i) => (ch === c.followups[i].answer ? "✅" : "❌")).join("")}`,
    SHARE_FOOTER,
  ].join("\n");

  return (
    <section className="g-card" aria-live="polite">
      <div className="g-meta">
        <span>{label}</span>
        <span>{c.subject}</span>
      </div>

      <ol className="g-clues">
        {c.clues.map((clue, i) => (
          <li key={i} className={i < shown ? "is-shown" : "is-hidden"}>
            <span className="g-clue-n">{i + 1}</span>
            <span>{i < shown ? clue : "Hidden until you guess"}</span>
          </li>
        ))}
      </ol>

      <ul className="g-guesses" aria-label="Your guesses">
        {Array.from({ length: MAX_GUESSES }, (_, i) => (
          <li key={i} className={`g-guess is-${guessRow(i)}`}>
            {round.g[i] ?? ""}
            {guessRow(i) === "right" && <span aria-label="correct"> ✓</span>}
          </li>
        ))}
      </ul>

      {!diagnosed && (
        <div className="g-input-row">
          <Picker
            options={diagnoses}
            taken={round.g}
            onPick={guess}
            placeholder={`Guess ${round.g.length + 1} of ${MAX_GUESSES}: type a diagnosis`}
          />
        </div>
      )}

      {diagnosed && (
        <div className={`g-result ${solved ? "is-win" : "is-loss"}`}>
          {solved
            ? `Diagnosed in ${round.g.length} ${round.g.length === 1 ? "guess" : "guesses"}.`
            : "Out of guesses."}{" "}
          The diagnosis is <b>{c.answer}</b>.
        </div>
      )}

      {diagnosed && nextFollowup && (
        <div className="g-followup">
          <h2>
            What would the examiner ask? <small>{round.f.length + 1} of {c.followups.length}</small>
          </h2>
          <p className="g-q">{nextFollowup.q}</p>
          <div className="g-options">
            {nextFollowup.options.map((o, i) => (
              <button key={o} type="button" className="g-option" onClick={() => answerFollowup(i)}>
                {o}
              </button>
            ))}
          </div>
        </div>
      )}

      {diagnosed && round.f.length > 0 && (
        <ul className="g-review">
          {c.followups.slice(0, round.f.length).map((f, i) => {
            const ok = round.f[i] === f.answer;
            return (
              <li key={f.q} className={ok ? "is-ok" : "is-bad"}>
                <b>{ok ? "Correct" : "Not quite"}.</b> {f.q} <span>{f.options[f.answer]}.</span> {f.why}
              </li>
            );
          })}
        </ul>
      )}

      {finished && (
        <>
          <div className="g-facts">
            <h2>High-yield facts: {c.answer}</h2>
            <ul>
              {c.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <p className="g-ref">
              Source: {c.ref} Draft content, pending clinical review.
            </p>
          </div>
          <p className="g-score">
            Follow-ups {correctCount}/{c.followups.length}
          </p>
          <ShareButton text={shareText} />
          <div className="g-actions">
            <button type="button" className="g-btn" onClick={onNext}>
              Practise another case
            </button>
            {onBackToDaily && (
              <button type="button" className="g-btn" onClick={onBackToDaily}>
                Back to today&rsquo;s case
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
