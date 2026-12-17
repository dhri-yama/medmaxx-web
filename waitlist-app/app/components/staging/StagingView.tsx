"use client";

// Cancer staging builder: set the findings, watch the drawing and the stage change, and read
// why. "Test me" deals a random case and asks for the stage before showing it.

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { cancerById, CANCERS, type Cancer, type Values } from "../../../lib/staging/staging";
import StagingScene, { type StagingView as View } from "./StagingScene";

type Quiz = { answer: string | null; score: number; asked: number };

function Findings({ cancer, values, set, locked }: { cancer: Cancer; values: Values; set: (id: string, v: string) => void; locked: boolean }) {
  return (
    <fieldset className="sg-form" disabled={locked}>
      <legend className="ax-sr">Findings</legend>
      {cancer.fields.map((f) => {
        if (f.kind === "number") {
          if (f.showIf && !f.showIf(values)) return null;
          const v = Number(values[f.id]);
          return (
            <div key={f.id} className="sg-field">
              <label className="axb-h sg-q" htmlFor={`sg-${f.id}`}>
                {f.label} <output className="sg-out">{`${v} ${f.unit}`}</output>
              </label>
              <input
                id={`sg-${f.id}`}
                type="range"
                min={f.min}
                max={f.max}
                step={f.step}
                value={v}
                onChange={(e) => set(f.id, e.target.value)}
                aria-valuetext={`${v} ${f.unit}`}
                className="sg-range"
              />
            </div>
          );
        }
        return (
          <fieldset key={f.id} className="sg-field">
            <legend className="axb-h sg-q">{f.label}</legend>
            <div className="sg-options">
              {f.options.map((o) => (
                <label key={o.value} className="sg-opt">
                  <input type="radio" name={`sg-${cancer.id}-${f.id}`} value={o.value} checked={values[f.id] === o.value} onChange={() => set(f.id, o.value)} />
                  <span>{o.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
    </fieldset>
  );
}

export default function StagingView() {
  const [cancerId, setCancerId] = useState<Cancer["id"]>("breast");
  const cancer = cancerById(cancerId);
  const [valuesBy, setValuesBy] = useState<Record<string, Values>>(() => Object.fromEntries(CANCERS.map((c) => [c.id, { ...c.initial }])));
  const values = valuesBy[cancerId];
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const tally = useRef({ score: 0, asked: 0 });
  const result = cancer.stage(values);
  const [view, setView] = useState<{ kind: View; at: number }>({ kind: "front", at: 0 });
  const [ready, setReady] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const onReady = useCallback((ok: boolean) => setReady(ok ? "ready" : "failed"), []);
  const hidden = quiz !== null && quiz.answer === null;

  const set = (id: string, v: string) => setValuesBy((s) => ({ ...s, [cancerId]: { ...s[cancerId], [id]: v } }));
  const deal = () => {
    setValuesBy((s) => ({ ...s, [cancerId]: cancer.random() }));
    setQuiz({ answer: null, score: tally.current.score, asked: tally.current.asked });
  };
  const answer = (stage: string) => {
    const right = stage === result.stage;
    tally.current = { score: tally.current.score + (right ? 1 : 0), asked: tally.current.asked + 1 };
    setQuiz({ answer: stage, ...tally.current });
  };

  // Deep link: ?cancer=cervix
  const readLink = useEffectEvent(() => {
    const c = new URLSearchParams(window.location.search).get("cancer");
    if (c === "breast" || c === "cervix") setCancerId(c);
  });
  useEffect(() => {
    const id = requestAnimationFrame(() => readLink());
    return () => cancelAnimationFrame(id);
  }, []);

  const tnm = result.parts.map((p) => p.code).join(" ");
  const title = `${cancer.name} cancer on a 3D body. ${hidden ? "Stage hidden for the test." : `Stage ${result.stage}.`}`;
  const right = quiz?.answer != null && quiz.answer === result.stage;

  return (
    <div className="ax-app ob-app sg-app">
      <a className="ax-skip" href="#sg-notes">
        Skip to the stage
      </a>

      <nav className="ax-browse ob-rail sg-rail" aria-label="Findings">
        <div className="axb">
          <div className="axb-sex" role="tablist" aria-label="Cancer">
            {CANCERS.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={c.id === cancerId}
                className="axb-sex-btn"
                onClick={() => {
                  if (c.id !== cancerId) setReady("loading");
                  setCancerId(c.id);
                  setQuiz(null);
                  setView((v) => ({ kind: "front", at: v.at + 1 }));
                }}
              >
                {c.name}
              </button>
            ))}
          </div>
          <p className="sg-system">{cancer.system}</p>
          <Findings cancer={cancer} values={values} set={set} locked={hidden} />
        </div>
        <div className="ax-foot">
          <p className="ax-credit">3D body from BodyParts3D (DBCLS, CC BY-SA 2.1 JP) and the Human Reference Atlas; lymph node groups from Z-Anatomy (CC BY-SA 4.0). Tumours are drawn to scale. Notes are drafts pending clinical review.</p>
        </div>
      </nav>

      <section className="ax-feed ob-stage sg-stage" aria-label="Stage">
        <StagingScene key={`${cancerId}-${retry}`} cancer={cancerId} values={values} view={view} description={title} onReady={onReady} />
        {ready === "loading" && (
          <p className="ax-status" role="status">
            <span className="ax-status-bar" aria-hidden="true" />
            Loading the model
          </p>
        )}
        {ready === "failed" && (
          <p className="ax-status ax-status--err" role="alert">
            The model did not load.{" "}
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
        <div className="ax-cap ob-cap sg-cap">
          {hidden ? (
            <>
              <h1 className="ax-name">Which stage?</h1>
              <p className="ax-meta">
                Read the findings on the left · score {quiz.score} of {quiz.asked}
              </p>
              <div className="sg-answers" role="group" aria-label="Choose the stage">
                {cancer.stages.map((s) => (
                  <button key={s} type="button" className="ax-btn ax-btn--ghost sg-answer" onClick={() => answer(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h1 className="ax-name">{result.stage === "Not staged" ? "Not staged" : `Stage ${result.stage}`}</h1>
              <p className="ax-meta">
                {cancerId === "breast" ? tnm : cancer.system} · {result.rule}
              </p>
              {quiz?.answer != null && (
                <p className={right ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
                  {right ? `Right: stage ${result.stage}.` : `You chose ${quiz.answer}; it is ${result.stage}.`} Score {quiz.score} of {quiz.asked}.
                </p>
              )}
              <div className="ob-controls">
                <button type="button" className="ax-btn ax-btn--primary" onClick={deal}>
                  {quiz ? "Next case" : "Test me"}
                </button>
                <button
                  type="button"
                  className="ax-btn ax-btn--ghost"
                  onClick={() => {
                    setValuesBy((s) => ({ ...s, [cancerId]: { ...cancer.initial } }));
                    setQuiz(null);
                  }}
                >
                  Reset
                </button>
              </div>
            </>
          )}
        </div>
        <div className="ax-rail ob-viewrail" role="group" aria-label="View">
          {(["front", "side", "close"] as const).map((k) => (
            <button key={k} type="button" className="ax-rail-btn" aria-pressed={view.kind === k} onClick={() => setView((v) => ({ kind: k, at: v.at + 1 }))}>
              {k === "front" ? "Front" : k === "side" ? "Side" : cancerId === "breast" ? "Axilla" : "Pelvis"}
            </button>
          ))}
        </div>
      </section>

      <aside className="ax-side ob-side" id="sg-notes" tabIndex={-1} aria-label="Why this stage">
        <div className="axn ob-notes">
          {hidden ? (
            <header>
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">Work out the stage from the findings, then pick it under the drawing. The reasoning appears once you answer.</p>
            </header>
          ) : (
            <>
              <header>
                <h2 className="axn-name">Why stage {result.stage}</h2>
                <p className="axn-meta">{cancer.system}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <h3 className="axn-h">The findings</h3>
                <dl className="axn-dl">
                  {result.parts.map((p) => (
                    <div key={p.label} className="axn-row sg-row">
                      <dt>
                        <span className="sg-code">{p.code}</span>
                        {p.label}
                      </dt>
                      <dd>{p.why}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Treatment outline</h3>
                <ul className="axn-clinical">
                  {result.treatment.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Exam pearls</h3>
                <ul className="axn-clinical">
                  {result.pearls.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
