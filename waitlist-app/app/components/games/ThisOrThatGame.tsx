"use client";

import { useState } from "react";
import { PAIRS, type Pair } from "../../../data/games/thisorthat";
import {
  SHARE_FOOTER,
  mod,
  puzzleNumber,
  recordDaily,
  useStoredJSON,
  useToday,
} from "../../../lib/games/store";
import { cheer } from "../../../lib/games/cheer";
import { GameShell, ShareButton } from "./shared";

const PER_DAY = 5;

type Answered = { pick: string; hint: boolean };
type Saved = { r: Answered[]; hint: boolean };
const EMPTY: Saved = { r: [], hint: false };

/** Points: right without help 2, right after the hint 1, wrong 0. */
const score = (p: Pair, a: Answered) => (a.pick === p.options[p.answer] ? (a.hint ? 1 : 2) : 0);

/** Option order is shuffled per pair so the answer is not always in the same spot. */
function ordered(p: Pair, idx: number): [string, string] {
  return (idx * 7 + 3) % 2 === 0 ? p.options : [p.options[1], p.options[0]];
}

export default function ThisOrThatGame() {
  const today = useToday();
  const [extra, setExtra] = useState(0);
  const number = today === null ? 0 : puzzleNumber(today);

  return (
    <GameShell
      title="This or That"
      kicker="Look-alike diagnoses"
      blurb="The symptoms fit both diseases. Find the one finding that tells them apart."
      streakKeys={["thisorthat"]}
      howTo={[
        "Each round gives findings that fit two different diagnoses. Pick one.",
        "Stuck? Reveal the differentiator, the one finding that separates them. A right answer then scores 1 instead of 2.",
        "There are 5 rounds a day, so the top score is 10.",
        "After each answer you see exactly which finding gave it away.",
      ]}
    >
      {today === null ? (
        <p className="g-muted">Loading today&rsquo;s rounds…</p>
      ) : (
        <Rounds
          key={extra}
          start={(number - 1 + extra) * PER_DAY}
          storageKey={extra === 0 ? `mm:thisorthat:${today}` : null}
          label={extra === 0 ? `Set #${number}` : "Practice set"}
          number={number}
          onDone={() => extra === 0 && recordDaily("thisorthat", today)}
          onNext={() => setExtra((e) => e + 1)}
          onBackToDaily={extra === 0 ? undefined : () => setExtra(0)}
        />
      )}
    </GameShell>
  );
}

function Rounds({
  start,
  storageKey,
  label,
  number,
  onDone,
  onNext,
  onBackToDaily,
}: {
  start: number;
  storageKey: string | null;
  label: string;
  number: number;
  onDone: () => void;
  onNext: () => void;
  onBackToDaily?: () => void;
}) {
  const idxs = Array.from({ length: PER_DAY }, (_, k) => mod(start + k, PAIRS.length));
  const [saved, setSaved] = useStoredJSON<Saved>(storageKey, EMPTY);

  const done = saved.r.length >= PER_DAY;
  const at = saved.r.length;
  const pair = PAIRS[idxs[at]];
  const total = saved.r.reduce((sum, a, i) => sum + score(PAIRS[idxs[i]], a), 0);

  const choose = (pick: string) => {
    const next = { r: [...saved.r, { pick, hint: saved.hint }], hint: false };
    setSaved(next);
    const ok = score(pair, { pick, hint: saved.hint }) > 0;
    cheer(next.r.length >= PER_DAY && ok ? "win" : ok ? "good" : "bad");
    if (next.r.length >= PER_DAY) onDone();
  };

  const shareText = [
    `MedMaxx This or That #${number}`,
    saved.r
      .map((a, i) => {
        const s = score(PAIRS[idxs[i]], a);
        return s === 2 ? "🟩" : s === 1 ? "🟨" : "🟥";
      })
      .join(""),
    `Score ${total}/${PER_DAY * 2}`,
    SHARE_FOOTER,
  ].join("\n");

  return (
    <section className="g-card" aria-live="polite">
      <div className="g-meta">
        <span>{label}</span>
        <span>
          {Math.min(at + 1, PER_DAY)} of {PER_DAY}
        </span>
      </div>

      {saved.r.map((a, i) => {
        const p = PAIRS[idxs[i]];
        const ok = a.pick === p.options[p.answer];
        return (
          <div key={p.options.join("|")} className={`g-tt-done ${ok ? "is-ok" : "is-bad"}`}>
            <p className="g-tt-title">
              <b>{ok ? (a.hint ? "Right, with the hint" : "Right") : "Not this time"}.</b> It was{" "}
              <b>{p.options[p.answer]}</b>, not {p.options[1 - p.answer]}.
            </p>
            <p>
              <span className="g-tt-label">Differentiator</span> {p.differentiator}
            </p>
            <p className="g-muted">{p.why}</p>
          </div>
        );
      })}

      {!done && pair && (
        <div className="g-tt-round">
          <p className="g-tt-sub">{pair.subject}</p>
          <ul className="g-tt-shared">
            {pair.shared.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>

          {saved.hint ? (
            <p className="g-tt-hint">
              <span className="g-tt-label">Differentiator</span> {pair.differentiator}
            </p>
          ) : (
            <button type="button" className="g-btn g-tt-reveal" onClick={() => setSaved({ ...saved, hint: true })}>
              Reveal the differentiator (a right answer scores 1)
            </button>
          )}

          <div className="g-tt-choices">
            {ordered(pair, idxs[at]).map((o) => (
              <button key={o} type="button" className="g-option g-tt-choice" onClick={() => choose(o)}>
                {o}
              </button>
            ))}
          </div>
        </div>
      )}

      {done && (
        <>
          <div className="g-result is-win">
            Score <b>{total}</b> out of {PER_DAY * 2}.
          </div>
          <ShareButton text={shareText} />
          <div className="g-actions">
            <button type="button" className="g-btn" onClick={onNext}>
              Practise another set
            </button>
            {onBackToDaily && (
              <button type="button" className="g-btn" onClick={onBackToDaily}>
                Back to today&rsquo;s set
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
