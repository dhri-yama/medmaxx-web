"use client";

// Nerve injury simulator: choose a classic lesion and see it on the 3D limb: the nerve goes
// grey below the cut, the muscles it supplies turn lavender, the Skin view shades the numb
// area, and the limb bends into the deformity. "Test me" gives a clinical case to place.

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { LESIONS, lesionById, muscleName, type Lesion } from "../../../lib/nerves/lesions";
import NervesScene, { type NerveMode, type NerveView } from "./NervesScene";

const GROUPS: Lesion["group"][] = ["Brachial plexus", "Shoulder and arm", "Forearm and hand", "Hip and thigh", "Leg and foot"];

type Quiz = { options: string[]; answer: string | null; score: number; asked: number };

function shuffle<T>(a: T[], n: number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = (n * 9301 + i * 49297) % (i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** The view that shows a lesion's deformity best. */
const bestView = (l: Lesion): NerveView => (l.deformity.pose ? "close" : "front");
const closeName = (l: Lesion) => (l.limb === "leg" ? "Foot" : l.deformity.pose?.scapula ? "Scapula" : "Hand");

export default function NervesView() {
  const [id, setId] = useState("radial-groove");
  const lesion = lesionById(id);
  const [mode, setMode] = useState<NerveMode>("muscles");
  const [deformed, setDeformed] = useState(true);
  const [view, setView] = useState<{ kind: NerveView; at: number }>({ kind: bestView(lesion), at: 0 });
  const [labels, setLabels] = useState(true);
  const [ready, setReady] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const deals = useRef(0);
  const tally = useRef({ score: 0, asked: 0 });
  const onReady = useCallback((ok: boolean) => setReady(ok ? "ready" : "failed"), []);
  const hidden = quiz !== null && quiz.answer === null;

  const show = (next: Lesion) => {
    setId(next.id);
    setDeformed(true);
    setView((v) => ({ kind: bestView(next), at: v.at + 1 }));
  };
  const choose = (next: string) => {
    show(lesionById(next));
    setQuiz(null);
  };
  const deal = () => {
    deals.current += 1;
    const n = deals.current;
    const pool = LESIONS.filter((l) => l.id !== id);
    const pick = pool[(n * 7 + tally.current.asked * 5) % pool.length];
    // Distractors from the same limb, so the choice turns on the findings.
    const others = shuffle(LESIONS.filter((l) => l.id !== pick.id && l.limb === pick.limb), n).slice(0, 3);
    show(pick);
    setMode("skin");
    setQuiz({ options: shuffle([pick, ...others], n + 1).map((l) => l.id), answer: null, score: tally.current.score, asked: tally.current.asked });
  };
  const answer = (pickId: string) => {
    const right = pickId === id;
    tally.current = { score: tally.current.score + (right ? 1 : 0), asked: tally.current.asked + 1 };
    setQuiz((q) => (q ? { ...q, answer: pickId, ...tally.current } : q));
    setMode("muscles");
  };

  const start = useEffectEvent(() => {
    const p = new URLSearchParams(window.location.search).get("lesion");
    if (p && LESIONS.some((l) => l.id === p)) show(lesionById(p));
  });
  useEffect(() => {
    const raf = requestAnimationFrame(() => start());
    return () => cancelAnimationFrame(raf);
  }, []);

  const right = quiz?.answer != null && quiz.answer === id;
  const description = hidden
    ? `The ${lesion.limb === "arm" ? "right arm" : "right leg"} of a patient with a nerve injury. ${mode === "skin" ? "Numb skin is shaded blue." : "Paralysed muscles are lavender."}`
    : `${lesion.name}: the ${lesion.limb === "arm" ? "right arm" : "right leg"} with the nerve grey below the lesion, ${lesion.paralysed.length} paralysed muscles in lavender${lesion.deformity.pose ? `, and the ${lesion.deformity.name}` : ""}. Numb skin: ${lesion.sensory}`;

  return (
    <div className="ax-app ob-app hr-app nv-app">
      <a className="ax-skip" href="#nv-notes">
        Skip to the notes
      </a>

      <nav className="ax-browse ob-rail" aria-label="Nerve injuries">
        <div className="axb">
          {GROUPS.map((g) => (
            <section key={g} className="axb-sec">
              <h2 className="axb-h">{g}</h2>
              <ul className="hr-list" role="list">
                {LESIONS.filter((l) => l.group === g).map((l) => (
                  <li key={l.id}>
                    <button type="button" className="axb-item" aria-pressed={!hidden && l.id === id} disabled={hidden} onClick={() => choose(l.id)}>
                      {l.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="ax-foot">
          <p className="ax-credit">Bones and muscles from BodyParts3D (DBCLS, CC BY-SA 2.1 JP). Nerves are drawn along their usual course; numb areas are teaching outlines. Notes are drafts pending clinical review.</p>
        </div>
      </nav>

      <section className="ax-feed ob-stage nv-stage" aria-label="Injured limb">
        <NervesScene key={retry} lesion={lesion} mode={mode} deformed={deformed} view={view} labels={labels} hidden={hidden} description={description} onReady={onReady} />
        {ready === "loading" && (
          <p className="ax-status" role="status">
            <span className="ax-status-bar" aria-hidden="true" />
            Loading the limb
          </p>
        )}
        {ready === "failed" && (
          <p className="ax-status ax-status--err" role="alert">
            The limb did not load.{" "}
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

        <div className="ax-cap ob-cap nv-cap">
          <h1 className="ax-name">{hidden ? "Which nerve, and where?" : lesion.name}</h1>
          {hidden ? (
            <p className="nv-case">{lesion.vignette}</p>
          ) : (
            <p className="ax-meta">{lesion.deformity.name}</p>
          )}
          <p className="nv-key" aria-hidden="true">
            {mode === "skin" ? (
              <>
                <span className="nv-swatch nv-swatch--numb" /> Numb skin
              </>
            ) : (
              <>
                <span className="nv-swatch nv-swatch--para" /> Paralysed
                <span className="nv-swatch nv-swatch--weak" /> Weakened
                {!hidden && (
                  <>
                    <span className="nv-swatch nv-swatch--nerve" /> Working nerve
                    <span className="nv-swatch nv-swatch--cut" /> Cut off
                  </>
                )}
              </>
            )}
          </p>
          {hidden ? (
            <div className="sg-answers" role="group" aria-label="Choose the lesion">
              {quiz.options.map((o) => (
                <button key={o} type="button" className="ax-btn ax-btn--ghost sg-answer hr-answer" onClick={() => answer(o)}>
                  {lesionById(o).name}
                </button>
              ))}
            </div>
          ) : (
            quiz?.answer != null && (
              <p className={right ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
                {right ? `Right: ${lesion.name}.` : `You chose ${lesionById(quiz.answer).name}; it is ${lesion.name}.`} Score {quiz.score} of {quiz.asked}.
              </p>
            )
          )}
          <div className="ob-controls">
            <div className="hr-speed" role="group" aria-label="Show">
              <button type="button" className="ax-btn ax-btn--ghost hr-speed-btn" aria-pressed={mode === "muscles"} onClick={() => setMode("muscles")}>
                Muscles
              </button>
              <button type="button" className="ax-btn ax-btn--ghost hr-speed-btn" aria-pressed={mode === "skin"} onClick={() => setMode("skin")}>
                Skin
              </button>
            </div>
            {lesion.deformity.pose && (
              <button type="button" className="ax-btn ax-btn--ghost" aria-pressed={deformed} onClick={() => setDeformed((d) => !d)}>
                {deformed ? "Show at rest" : lesion.deformity.when ?? "Show deformity"}
              </button>
            )}
            {!hidden && (
              <button type="button" className="ax-btn ax-btn--primary" onClick={deal}>
                {quiz ? "Next case" : "Test me"}
              </button>
            )}
            {quiz && !hidden && (
              <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setQuiz(null)}>
                Stop test
              </button>
            )}
          </div>
        </div>

        <div className="ax-rail ob-viewrail" role="group" aria-label="View">
          {(["front", "back", "lesion", "close"] as const).map((k) => (
            <button key={k} type="button" className="ax-rail-btn" aria-pressed={view.kind === k} disabled={k === "lesion" && hidden} onClick={() => setView((v) => ({ kind: k, at: v.at + 1 }))}>
              {k === "front" ? "Front" : k === "back" ? "Back" : k === "lesion" ? "Lesion" : closeName(lesion)}
            </button>
          ))}
          <button type="button" className="ax-rail-btn" aria-pressed={labels} onClick={() => setLabels((l) => !l)}>
            Labels
          </button>
        </div>
      </section>

      <aside className="ax-side ob-side" id="nv-notes" tabIndex={-1} aria-label="Lesion notes">
        <div className="axn ob-notes">
          {hidden ? (
            <header>
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">Read the case, then look at the limb: which muscles have gone (Muscles view), where the skin is numb (Skin view), and how the limb sits. Is the lesion high or low on the nerve? Pick the answer under the case.</p>
            </header>
          ) : (
            <>
              <header>
                <h2 className="axn-name">{lesion.name}</h2>
                <p className="axn-meta">{lesion.group}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <h3 className="axn-h">Site</h3>
                <p className="axn-lead">{lesion.site}</p>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Usual causes</h3>
                <ul className="axn-clinical">
                  {lesion.causes.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">What is lost</h3>
                <ul className="axn-clinical">
                  {lesion.lost.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Muscles paralysed</h3>
                <p className="axn-lead">
                  {lesion.paralysed.map(muscleName).join(", ")}.
                  {lesion.weak?.length ? ` Weakened: ${lesion.weak.map(muscleName).join(", ")}.` : ""}
                </p>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Numb skin</h3>
                <p className="axn-lead">{lesion.sensory}</p>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Deformity</h3>
                <dl className="axn-dl">
                  <div className="axn-row">
                    <dt>{lesion.deformity.name}</dt>
                    <dd>
                      {lesion.deformity.detail}
                      {lesion.deformity.when ? ` Seen when: ${lesion.deformity.when.toLowerCase()}.` : ""}
                    </dd>
                  </div>
                </dl>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Bedside tests</h3>
                <dl className="axn-dl">
                  {lesion.tests.map((t) => (
                    <div key={t.name} className="axn-row">
                      <dt>{t.name}</dt>
                      <dd>{t.detail}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Exam clue</h3>
                <p className="axn-lead">{lesion.clue}</p>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
