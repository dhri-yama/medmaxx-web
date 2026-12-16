"use client";

import { useState } from "react";
import { pointsFor, timesOff, type Question } from "../../../lib/games/types";
import { useDailySet } from "../../../lib/games/content";
import {
  SHARE_FOOTER,
  puzzleNumber,
  recordDaily,
  useStoredJSON,
  useToday,
} from "../../../lib/games/store";
import { cheer } from "../../../lib/games/cheer";
import { GameShell, ShareButton } from "./shared";

const PER_DAY = 3;
type Saved = { g: number[] };
const EMPTY: Saved = { g: [] };

const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const offLabel = (r: number) => (r < 1.005 ? "Spot on" : `${r < 10 ? r.toFixed(2) : r.toFixed(1)}× off`);
const square = (r: number) => (r <= 1.25 ? "🟩" : r <= 2 ? "🟨" : r <= 5 ? "🟧" : "🟥");

export default function BallparkGame() {
  const today = useToday();
  // 0 = today's set. n > 0 = practice: the set from n scheduled days earlier.
  const [extra, setExtra] = useState(0);
  const number = today === null ? 0 : puzzleNumber(today);
  const day = useDailySet<Question>("ballpark", today, extra);

  return (
    <GameShell
      title="Ballpark"
      kicker="Key numbers"
      blurb="Three numbers a day. Make your best estimate and see how many times off you were."
      streakKeys={["ballpark"]}
      howTo={[
        "Each question asks for a number you should know as a doctor.",
        "Type your best estimate. You get one try per question.",
        "You score 100 for an exact answer, falling to 0 once you are 5 times off or more.",
        "Being off by a factor counts the same whether you guess too high or too low.",
      ]}
    >
      {day.error ? (
        <p className="g-muted">Couldn&rsquo;t load today&rsquo;s questions. Check your connection and refresh.</p>
      ) : today === null || !day.items ? (
        <p className="g-muted">Loading today&rsquo;s questions…</p>
      ) : (
        <Round
          key={extra}
          qs={day.items}
          storageKey={extra === 0 ? `mm:ballpark:${today}` : null}
          label={extra === 0 ? `Set #${number}` : "Practice set"}
          number={number}
          onDone={() => extra === 0 && recordDaily("ballpark", today)}
          onNext={() => setExtra((e) => e + 1)}
          onBackToDaily={extra === 0 ? undefined : () => setExtra(0)}
        />
      )}
    </GameShell>
  );
}

function Round({
  qs,
  storageKey,
  label,
  number,
  onDone,
  onNext,
  onBackToDaily,
}: {
  qs: Question[];
  storageKey: string | null;
  label: string;
  number: number;
  onDone: () => void;
  onNext: () => void;
  onBackToDaily?: () => void;
}) {
  const [saved, setSaved] = useStoredJSON<Saved>(storageKey, EMPTY);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");

  const done = saved.g.length >= PER_DAY;
  const current = qs[saved.g.length];
  const points = saved.g.map((g, i) => pointsFor(g, qs[i].answer));
  const total = points.reduce((a, b) => a + b, 0);

  const submit = () => {
    const n = Number(text.replace(/,/g, "").trim());
    if (!text.trim() || !Number.isFinite(n) || n <= 0) {
      setErr("Enter a number above zero.");
      return;
    }
    setErr("");
    const next = { g: [...saved.g, n] };
    setSaved(next);
    setText("");
    const pts = pointsFor(n, qs[saved.g.length].answer);
    cheer(next.g.length >= PER_DAY && pts >= 50 ? "win" : pts >= 50 ? "good" : "bad");
    if (next.g.length >= PER_DAY) onDone();
  };

  const shareText = [
    `MedMaxx Ballpark #${number}`,
    saved.g.map((g, i) => `${square(timesOff(g, qs[i].answer))} ${offLabel(timesOff(g, qs[i].answer))}`).join("\n"),
    `Score ${total}/${PER_DAY * 100}`,
    SHARE_FOOTER,
  ].join("\n");

  return (
    <section className="g-card" aria-live="polite">
      <div className="g-meta">
        <span>{label}</span>
        <span>
          {Math.min(saved.g.length + 1, PER_DAY)} of {PER_DAY}
        </span>
      </div>

      {saved.g.map((g, i) => {
        const q = qs[i];
        const r = timesOff(g, q.answer);
        // Log scale: the answer sits in the middle, each end is 10x away.
        const pos = Math.min(98, Math.max(2, 50 + 50 * Math.log10(g / q.answer)));
        return (
          <div key={q.q} className="g-bp-done">
            <p className="g-q">{q.q}</p>
            <div className="g-bp-line" aria-hidden="true">
              <span className="g-bp-answer" />
              <span className="g-bp-guess" style={{ left: `${pos}%` }} />
            </div>
            <p>
              You said <b>{fmt(g)}</b>. The answer is <b>{fmt(q.answer)}</b> {q.unit}.{" "}
              <span className="g-bp-off">
                {offLabel(r)} · {points[i]} points
              </span>
            </p>
            <p className="g-muted">{q.note}</p>
          </div>
        );
      })}

      {!done && current && (
        <form
          className="g-bp-form"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <p className="g-q">{current.q}</p>
          <div className="g-bp-input">
            <input
              inputMode="decimal"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Your estimate"
              aria-label="Your estimate"
              autoFocus
            />
            <span>{current.unit}</span>
          </div>
          {err && <p className="g-note">{err}</p>}
          <div className="g-actions">
            <button type="submit" className="g-btn g-btn-primary">
              Lock in
            </button>
          </div>
        </form>
      )}

      {done && (
        <>
          <div className="g-result is-win">
            Score <b>{total}</b> out of {PER_DAY * 100}.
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
