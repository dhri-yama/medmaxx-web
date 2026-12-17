"use client";

// Beating heart and ECG: pick a rhythm, watch the heart beat to it in 3D while lead II sweeps
// below, slow it down to follow the impulse from the SA node to the Purkinje fibres, and read
// how to recognise and treat it. "Test me" plays an unnamed strip to identify.

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { RHYTHMS, rhythmById, timeline, type Rhythm } from "../../../lib/heart/rhythms";
import HeartScene, { type Clock, type HeartView as View } from "./HeartScene";
import Monitor from "./Monitor";
import TwelveLead from "./TwelveLead";

const GROUPS: Rhythm["group"][] = ["Sinus", "Atrial", "AV block", "Ventricular", "Pattern"];
const QUIZ_POOL = RHYTHMS.filter((r) => !r.noQuiz);
const SPEEDS = [1, 0.5, 0.25] as const;

type Quiz = { options: string[]; answer: string | null; score: number; asked: number };

function shuffle<T>(a: T[], n: number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = (n * 9301 + i * 49297) % (i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export default function HeartView() {
  const [id, setId] = useState("nsr");
  const rhythm = rhythmById(id);
  const tl = useMemo(() => timeline(rhythm), [rhythm]);
  const clock = useRef<Clock>({ t: 0, speed: 1, playing: true });
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [view, setView] = useState<{ kind: View; at: number }>({ kind: "front", at: 0 });
  const [solid, setSolid] = useState(false);
  const [labels, setLabels] = useState(true);
  const [phase, setPhase] = useState("");
  const [ready, setReady] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [twelve, setTwelve] = useState(false);
  const twelveBtn = useRef<HTMLButtonElement>(null);
  const twelveClose = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (twelve) twelveClose.current?.focus();
  }, [twelve]);
  const closeTwelve = () => {
    setTwelve(false);
    requestAnimationFrame(() => twelveBtn.current?.focus());
  };
  const deals = useRef(0);
  const tally = useRef({ score: 0, asked: 0 });
  const onReady = useCallback((ok: boolean) => setReady(ok ? "ready" : "failed"), []);
  const hidden = quiz !== null && quiz.answer === null;

  const choose = (next: string) => {
    setId(next);
    setQuiz(null);
  };
  const togglePlay = () => {
    clock.current.playing = !clock.current.playing;
    setPlaying(clock.current.playing);
  };
  const setRate = (s: (typeof SPEEDS)[number]) => {
    clock.current.speed = s;
    setSpeed(s);
  };
  const deal = () => {
    deals.current += 1;
    const n = deals.current;
    const pool = QUIZ_POOL.filter((r) => r.id !== id);
    const pick = pool[(n * 7 + tally.current.asked * 3) % pool.length];
    const others = shuffle(QUIZ_POOL.filter((r) => r.id !== pick.id), n).slice(0, 3);
    setId(pick.id);
    setQuiz({ options: shuffle([pick, ...others], n + 1).map((r) => r.id), answer: null, score: tally.current.score, asked: tally.current.asked });
  };
  const answer = (pickId: string) => {
    const right = pickId === id;
    tally.current = { score: tally.current.score + (right ? 1 : 0), asked: tally.current.asked + 1 };
    setQuiz((q) => (q ? { ...q, answer: pickId, ...tally.current } : q));
  };

  // Reduced motion: start paused; the strip still draws.
  const start = useEffectEvent(() => {
    const p = new URLSearchParams(window.location.search).get("rhythm");
    if (p && RHYTHMS.some((r) => r.id === p)) setId(p);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      clock.current.playing = false;
      clock.current.t = 2.4;
      setPlaying(false);
    }
  });
  useEffect(() => {
    const raf = requestAnimationFrame(() => start());
    return () => cancelAnimationFrame(raf);
  }, []);

  // Space pauses, when focus is not in a control.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "Escape") {
        setTwelve((open) => {
          if (open) requestAnimationFrame(() => twelveBtn.current?.focus());
          return false;
        });
        return;
      }
      if (e.key !== " " || t.closest("button, input, a, [role=button]")) return;
      e.preventDefault();
      clock.current.playing = !clock.current.playing;
      setPlaying(clock.current.playing);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const name = hidden ? "Which rhythm?" : rhythm.name;
  const description = `A 3D heart beating in ${hidden ? "an unnamed rhythm" : rhythm.name}. ${phase}`;
  const lead = rhythm.strip ?? "II";
  const stripLabel = hidden
    ? `Lead ${lead} rhythm strip of the unnamed rhythm.`
    : `Lead ${lead} rhythm strip: ${rhythm.name}. ${rhythm.features.map((f) => `${f.label}: ${f.value}`).join(". ")}.`;
  const right = quiz?.answer != null && quiz.answer === id;

  return (
    <div className="ax-app ob-app hr-app">
      <a className="ax-skip" href="#hr-notes">
        Skip to the notes
      </a>

      <nav className="ax-browse ob-rail" aria-label="Rhythms">
        <div className="axb">
          {GROUPS.map((g) => (
            <section key={g} className="axb-sec">
              <h2 className="axb-h">{g}</h2>
              <ul className="hr-list" role="list">
                {RHYTHMS.filter((r) => r.group === g).map((r) => (
                  <li key={r.id}>
                    <button type="button" className="axb-item" aria-pressed={!hidden && r.id === id} disabled={hidden} onClick={() => choose(r.id)}>
                      {r.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="ax-foot">
          <p className="ax-credit">Heart from BodyParts3D (DBCLS, CC BY-SA 2.1 JP). The conduction path is drawn in its usual position. Traces are teaching models, not recordings. Notes are drafts pending clinical review.</p>
        </div>
      </nav>

      <section className="ax-feed ob-stage hr-stage" aria-label="Beating heart">
        <HeartScene key={retry} timeline={tl} clock={clock} view={view} solid={solid} labels={labels && !hidden} description={description} onReady={onReady} onPhase={setPhase} />
        {ready === "loading" && (
          <p className="ax-status" role="status">
            <span className="ax-status-bar" aria-hidden="true" />
            Loading the heart
          </p>
        )}
        {ready === "failed" && (
          <p className="ax-status ax-status--err" role="alert">
            The heart did not load.{" "}
            <button
              type="button"
              className="ax-link"
              onClick={() => {
                setReady("loading");
                setRetry((r) => r + 1);
              }}
            >
              Try again
            </button>
          </p>
        )}
        <div className="ax-scrim" aria-hidden="true" />

        <div className="ax-cap ob-cap hr-cap">
          <h1 className="ax-name">{name}</h1>
          <p className="ax-meta">
            {hidden ? `Watch the strip and the heart · score ${quiz.score} of ${quiz.asked}` : `Rate ${rhythm.rate} · lead ${lead}`} · <span className="hr-phase">{phase}</span>
          </p>
          <Monitor timeline={tl} clock={clock} label={stripLabel} />
          {hidden ? (
            <div className="sg-answers" role="group" aria-label="Choose the rhythm">
              {quiz.options.map((o) => (
                <button key={o} type="button" className="ax-btn ax-btn--ghost sg-answer hr-answer" onClick={() => answer(o)}>
                  {rhythmById(o).name}
                </button>
              ))}
            </div>
          ) : (
            <>
              {quiz?.answer != null && (
                <p className={right ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
                  {right ? `Right: ${rhythm.name}.` : `You chose ${rhythmById(quiz.answer).name}; it is ${rhythm.name}.`} Score {quiz.score} of {quiz.asked}.
                </p>
              )}
            </>
          )}
          <div className="ob-controls">
            <button type="button" className="ax-btn ax-btn--ghost" onClick={togglePlay} aria-pressed={!playing}>
              {playing ? "Pause" : "Play"}
            </button>
            <div className="hr-speed" role="group" aria-label="Speed">
              {SPEEDS.map((s) => (
                <button key={s} type="button" className="ax-btn ax-btn--ghost hr-speed-btn" aria-pressed={speed === s} onClick={() => setRate(s)}>
                  {s === 1 ? "1×" : s === 0.5 ? "½×" : "¼×"}
                </button>
              ))}
            </div>
            <button ref={twelveBtn} type="button" className="ax-btn ax-btn--ghost" aria-haspopup="dialog" onClick={() => setTwelve(true)}>
              12-lead
            </button>
            {!hidden && (
              <button type="button" className="ax-btn ax-btn--primary" onClick={deal}>
                {quiz ? "Next strip" : "Test me"}
              </button>
            )}
            {quiz && !hidden && (
              <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setQuiz(null)}>
                Stop test
              </button>
            )}
          </div>
        </div>

        {twelve && (
          <div className="tl-sheet" role="dialog" aria-modal="true" aria-labelledby="tl-title">
            <div className="tl-head">
              <h2 id="tl-title" className="tl-title">
                12-lead ECG{hidden ? "" : ` · ${rhythm.name}`}
              </h2>
              <button ref={twelveClose} type="button" className="ax-btn ax-btn--ghost" onClick={closeTwelve}>
                Close
              </button>
            </div>
            <div className="tl-scroll">
              <TwelveLead timeline={tl} label={hidden ? "12-lead ECG of the unnamed rhythm." : `12-lead ECG: ${rhythm.name}. ${rhythm.features.map((f) => `${f.label}: ${f.value}`).join(". ")}.`} />
            </div>
            <p className="tl-hint">
              {hidden ? "Read every lead, then close this and pick the rhythm." : "Rows: I, aVR, V1, V4 · II, aVL, V2, V5 · III, aVF, V3, V6. The long strip is lead II. Esc closes."}
            </p>
          </div>
        )}

        <div className="ax-rail ob-viewrail" role="group" aria-label="View">
          {(["front", "back", "inside"] as const).map((k) => (
            <button key={k} type="button" className="ax-rail-btn" aria-pressed={view.kind === k} onClick={() => setView((v) => ({ kind: k, at: v.at + 1 }))}>
              {k === "front" ? "Front" : k === "back" ? "Back" : "Angle"}
            </button>
          ))}
          <button type="button" className="ax-rail-btn" aria-pressed={!solid} onClick={() => setSolid((s) => !s)}>
            See-through
          </button>
          <button type="button" className="ax-rail-btn" aria-pressed={labels} onClick={() => setLabels((l) => !l)}>
            Labels
          </button>
        </div>
      </section>

      <aside className="ax-side ob-side" id="hr-notes" tabIndex={-1} aria-label="Rhythm notes">
        <div className="axn ob-notes">
          {hidden ? (
            <header>
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">Read the strip: is it regular? Is there a P before every QRS? How long is the PR? Is the QRS narrow or wide? Then pick the rhythm under the strip. Slow it down to ¼× if you need to.</p>
            </header>
          ) : (
            <>
              <header>
                <h2 className="axn-name">{rhythm.name}</h2>
                <p className="axn-meta">{rhythm.group}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <h3 className="axn-h">On the ECG</h3>
                <dl className="axn-dl">
                  {rhythm.features.map((f) => (
                    <div key={f.label} className="axn-row">
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Causes</h3>
                <ul className="axn-clinical">
                  {rhythm.causes.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Management</h3>
                <ul className="axn-clinical">
                  {rhythm.treatment.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Exam clue</h3>
                <p className="axn-lead">{rhythm.clue}</p>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Reading the 3D heart</h3>
                <ul className="axn-clinical">
                  <li>The conduction path glows as the impulse passes: SA node, across the atria, AV node, bundle of His, bundle branches, Purkinje fibres.</li>
                  <li>Valves turn red when shut and green when open. S1 is the AV valves shutting; S2 is the aortic and pulmonary valves shutting.</li>
                  <li>Press space or Pause to freeze a moment; ¼× speed follows one beat.</li>
                </ul>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
