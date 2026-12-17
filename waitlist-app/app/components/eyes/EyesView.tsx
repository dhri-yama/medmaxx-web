"use client";

// Eye movements and the visual pathway. Movements: pick a palsy, move the gaze with the pad
// (or run the H test) and watch both 3D eyes; the panel shows the double vision the patient
// sees. Pathway: pick a lesion on the pathway seen from above and read the field defect and the
// pupil reflexes. "Test me" gives a case to place in either mode.

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { MOVES, moveById, MUSCLE_NAME, PATHS, pathById, solveEye, type Gaze, type Muscle, type PathLesion } from "../../../lib/eyes/eyes";
import EyesScene, { type EyesMode, type EyesView as View } from "./EyesScene";

const PAD: { gaze: Gaze; label: string; glyph: string }[] = [
  { gaze: { yaw: -30, pitch: 25 }, label: "Up and to the patient's right", glyph: "↖" },
  { gaze: { yaw: 0, pitch: 25 }, label: "Up", glyph: "↑" },
  { gaze: { yaw: 30, pitch: 25 }, label: "Up and to the patient's left", glyph: "↗" },
  { gaze: { yaw: -30, pitch: 0 }, label: "To the patient's right", glyph: "←" },
  { gaze: { yaw: 0, pitch: 0 }, label: "Straight ahead", glyph: "•" },
  { gaze: { yaw: 30, pitch: 0 }, label: "To the patient's left", glyph: "→" },
  { gaze: { yaw: -30, pitch: -25 }, label: "Down and to the patient's right", glyph: "↙" },
  { gaze: { yaw: 0, pitch: -25 }, label: "Down", glyph: "↓" },
  { gaze: { yaw: 30, pitch: -25 }, label: "Down and to the patient's left", glyph: "↘" },
];
// The H test: right, up-right, down-right, back across, left, up-left, down-left.
const H_TEST = [4, 3, 0, 6, 3, 4, 5, 2, 8, 5, 4];

type Quiz = { options: string[]; answer: string | null; score: number; asked: number };

function shuffle<T>(a: T[], n: number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = (n * 9301 + i * 49297) % (i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** What the patient sees: the target through each eye. The left eye fixes; the right may not. */
function Diplopia({ lesionId, gaze }: { lesionId: string; gaze: Gaze }) {
  const lesion = moveById(lesionId);
  const r = solveEye(lesion.effect, "right", gaze);
  const l = solveEye({ strength: {}, biasH: 0, biasV: 0, torsion: 0, ptosis: 0, pupil: "normal" }, "left", gaze);
  const dx = r.yaw - l.yaw;
  const dy = r.pitch - l.pitch;
  const apart = Math.hypot(dx, dy) > 1.5;
  const shut = lesion.effect.ptosis > 0.8;
  const k = 2.6;
  const W = 220;
  const H = 120;
  const cx = W / 2;
  const cy = H / 2;
  // A right eye turned towards the patient's left (dx > 0) throws its image to the right.
  const fx = cx + dx * k;
  const fy = cy + dy * k;
  const tilt = -lesion.effect.torsion;
  const text = shut
    ? "The lid covers the right eye: no double vision until it is lifted."
    : !apart
      ? "One image."
      : `Two images, ${Math.round(Math.hypot(dx, dy))}° apart: the right eye's image lies ${[dx > 1.5 ? "to the right" : dx < -1.5 ? "to the left" : "", dy > 1.5 ? "lower" : dy < -1.5 ? "higher" : ""].filter(Boolean).join(" and ")}.`;
  return (
    <figure className="ey-dip">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`What the patient sees. ${text}`}>
        <rect x="0.5" y="0.5" width={W - 1} height={H - 1} rx="3" className="ey-dip-frame" />
        <g transform={`translate(${cx} ${cy})`} className="ey-dip-true">
          <line x1="-10" y1="0" x2="10" y2="0" />
          <line x1="0" y1="-10" x2="0" y2="10" />
        </g>
        {apart && !shut && (
          <g transform={`translate(${fx} ${fy}) rotate(${tilt})`} className="ey-dip-false">
            <line x1="-10" y1="0" x2="10" y2="0" />
            <line x1="0" y1="-10" x2="0" y2="10" />
          </g>
        )}
      </svg>
      <figcaption className="ey-dip-cap">{text}</figcaption>
    </figure>
  );
}

/** Both visual fields as the patient sees them: dark where the eye cannot see. */
function Fields({ lesion }: { lesion: PathLesion }) {
  const left = useRef<HTMLCanvasElement>(null);
  const right = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    for (const [ref, blind] of [
      [left, lesion.blind.left],
      [right, lesion.blind.right],
    ] as const) {
      const c = ref.current;
      if (!c) continue;
      const ctx = c.getContext("2d");
      if (!ctx) continue;
      const n = c.width;
      const img = ctx.createImageData(n, n);
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const x = (i / (n - 1)) * 2 - 1;
          const y = 1 - (j / (n - 1)) * 2;
          const d = Math.hypot(x, y);
          const o = (j * n + i) * 4;
          if (d > 1) continue;
          const dark = blind(x, y);
          const edge = d > 0.97;
          const [r, g, b] = edge ? [200, 200, 210] : dark ? [22, 22, 28] : [226, 221, 245];
          img.data[o] = r;
          img.data[o + 1] = g;
          img.data[o + 2] = b;
          img.data[o + 3] = 255;
        }
      ctx.putImageData(img, 0, 0);
    }
  }, [lesion]);
  return (
    <div className="ey-fields" role="img" aria-label={`Visual fields: ${lesion.defect}. Dark areas are not seen.`}>
      <figure>
        <canvas ref={left} width={120} height={120} />
        <figcaption>Left eye</figcaption>
      </figure>
      <figure>
        <canvas ref={right} width={120} height={120} />
        <figcaption>Right eye</figcaption>
      </figure>
    </div>
  );
}

export default function EyesView() {
  const [mode, setMode] = useState<EyesMode>("moves");
  const [moveId, setMoveId] = useState("cn3");
  const [pathId, setPathId] = useState("chiasm");
  const move = moveById(moveId);
  const path = pathById(pathId);
  const [pad, setPad] = useState(4);
  const gaze = PAD[pad].gaze;
  const [view, setView] = useState<{ kind: View; at: number }>({ kind: "face", at: 0 });
  const [labels, setLabels] = useState(true);
  const [ready, setReady] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const [hTest, setHTest] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const deals = useRef(0);
  const tally = useRef({ score: 0, asked: 0 });
  const onReady = useCallback((ok: boolean) => setReady(ok ? "ready" : "failed"), []);
  const hidden = quiz !== null && quiz.answer === null;

  const switchMode = (m: EyesMode) => {
    setMode(m);
    setQuiz(null);
    setHTest(false);
    setView((v) => ({ kind: m === "path" ? "above" : "face", at: v.at + 1 }));
  };

  // The H test steps through the pad every 1.1 s.
  useEffect(() => {
    if (!hTest) return;
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      if (i >= H_TEST.length) {
        setHTest(false);
        return;
      }
      setPad(H_TEST[i]);
    }, 1100);
    return () => window.clearInterval(id);
  }, [hTest]);

  const deal = () => {
    deals.current += 1;
    const n = deals.current;
    if (mode === "moves") {
      const pool = MOVES.filter((m) => m.id !== "normal");
      const pick = pool[(n * 5 + tally.current.asked * 3) % pool.length];
      setMoveId(pick.id);
      setPad(4);
      setQuiz({ options: shuffle([pick, ...shuffle(pool.filter((m) => m.id !== pick.id), n).slice(0, 3)], n + 1).map((m) => m.id), answer: null, score: tally.current.score, asked: tally.current.asked });
    } else {
      const pick = PATHS[(n * 3 + tally.current.asked * 5) % PATHS.length];
      setPathId(pick.id);
      setQuiz({ options: shuffle([pick, ...shuffle(PATHS.filter((p) => p.id !== pick.id), n).slice(0, 3)], n + 1).map((p) => p.id), answer: null, score: tally.current.score, asked: tally.current.asked });
    }
  };
  const current = mode === "moves" ? moveId : pathId;
  const answer = (pick: string) => {
    const right = pick === current;
    tally.current = { score: tally.current.score + (right ? 1 : 0), asked: tally.current.asked + 1 };
    setQuiz((q) => (q ? { ...q, answer: pick, ...tally.current } : q));
  };
  const nameOf = (id: string) => (mode === "moves" ? moveById(id).name : pathById(id).name);

  const start = useEffectEvent(() => {
    const q = new URLSearchParams(window.location.search);
    const p = q.get("lesion");
    if (p && PATHS.some((x) => x.id === p)) {
      setMode("path");
      setPathId(p);
      setView({ kind: "above", at: 1 });
    } else if (p && MOVES.some((x) => x.id === p)) setMoveId(p);
  });
  useEffect(() => {
    const raf = requestAnimationFrame(() => start());
    return () => cancelAnimationFrame(raf);
  }, []);

  // Arrow keys move the gaze on the pad.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (mode !== "moves") return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      const step: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      const s = step[e.key];
      if (!s) return;
      e.preventDefault();
      setHTest(false);
      setPad((p) => {
        const c = Math.min(2, Math.max(0, (p % 3) + s[0]));
        const r = Math.min(2, Math.max(0, Math.floor(p / 3) + s[1]));
        return r * 3 + c;
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  const right = quiz?.answer != null && quiz.answer === current;
  const r = solveEye(move.effect, "right", gaze);
  const description =
    mode === "moves"
      ? `Both eyes in 3D, asked to look ${PAD[pad].label.toLowerCase()}. ${hidden ? "" : move.name + ". "}The right eye points ${Math.round(Math.abs(r.yaw))}° ${r.yaw > 0 ? "left" : "right"} and ${Math.round(Math.abs(r.pitch))}° ${r.pitch >= 0 ? "up" : "down"}.`
      : `The visual pathway from above: optic nerves, chiasm, tracts, lateral geniculate bodies, radiations and the visual cortex. ${hidden ? "" : `Lesion: ${path.name}, giving ${path.defect}.`}`;
  const list = mode === "moves" ? MOVES : PATHS;

  return (
    <div className="ax-app ob-app hr-app nv-app ey-app">
      <a className="ax-skip" href="#ey-notes">
        Skip to the notes
      </a>

      <nav className="ax-browse ob-rail" aria-label={mode === "moves" ? "Eye movement disorders" : "Visual pathway lesions"}>
        <div className="axb">
          <div className="axb-sex ey-modes" role="group" aria-label="Topic">
            <button type="button" className="axb-sex-btn" aria-pressed={mode === "moves"} onClick={() => switchMode("moves")}>
              Movements
            </button>
            <button type="button" className="axb-sex-btn" aria-pressed={mode === "path"} onClick={() => switchMode("path")}>
              Pathway
            </button>
          </div>
          <section className="axb-sec">
            <h2 className="axb-h">{mode === "moves" ? "Palsies and gaze" : "Lesion sites"}</h2>
            <ul className="hr-list" role="list">
              {list.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    className="axb-item"
                    aria-pressed={!hidden && l.id === current}
                    disabled={hidden}
                    onClick={() => {
                      setQuiz(null);
                      if (mode === "moves") setMoveId(l.id);
                      else setPathId(l.id);
                    }}
                  >
                    {l.name}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="ax-foot">
          <p className="ax-credit">Eyes, eye muscles, optic nerves, chiasm, tracts and brain from BodyParts3D (DBCLS, CC BY-SA 2.1 JP); lateral geniculate bodies from Z-Anatomy (CC BY-SA 4.0). The optic radiations are drawn in their usual course. Lesions are shown on the right for palsies. Notes are drafts pending clinical review.</p>
        </div>
      </nav>

      <section className="ax-feed ob-stage ey-stage" aria-label={mode === "moves" ? "Eyes" : "Visual pathway"}>
        <EyesScene key={retry} mode={mode} move={move} path={path} gaze={gaze} view={view} labels={labels} hidden={hidden} description={description} onReady={onReady} />
        {ready === "loading" && (
          <p className="ax-status" role="status">
            <span className="ax-status-bar" aria-hidden="true" />
            Loading the eyes
          </p>
        )}
        {ready === "failed" && (
          <p className="ax-status ax-status--err" role="alert">
            The eyes did not load.{" "}
            <button
              type="button"
              className="ax-link"
              onClick={() => {
                setReady("loading");
                setRetry((x) => x + 1);
              }}
            >
              Try again
            </button>
          </p>
        )}
        <div className="ax-scrim" aria-hidden="true" />

        <div className="ax-cap ob-cap ey-cap">
          <h1 className={mode === "path" && !hidden ? "ax-name ey-name-sm" : "ax-name"}>{hidden ? (mode === "moves" ? "Which lesion?" : "Where is the lesion?") : mode === "moves" ? move.short : path.defect}</h1>
          {hidden ? (
            <p className="nv-case">{mode === "moves" ? move.vignette : path.vignette}</p>
          ) : (
            <p className="ax-meta">{mode === "moves" ? move.nerve : path.name}</p>
          )}

          {mode === "moves" ? (
            <div className="ey-row">
              <div className="ey-pad" role="group" aria-label="Where the patient looks">
                {PAD.map((p, i) => (
                  <button
                    key={p.label}
                    type="button"
                    className="ey-pad-btn"
                    aria-label={p.label}
                    aria-pressed={pad === i}
                    onClick={() => {
                      setHTest(false);
                      setPad(i);
                    }}
                  >
                    <span aria-hidden="true">{p.glyph}</span>
                  </button>
                ))}
              </div>
              <Diplopia lesionId={moveId} gaze={gaze} />
            </div>
          ) : (
            <Fields lesion={path} />
          )}

          {quiz && !hidden ? (
            <p className={right ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
              {right ? `Right: ${nameOf(current)}.` : `You chose ${nameOf(quiz.answer!)}; it is ${nameOf(current)}.`} Score {quiz.score} of {quiz.asked}.
            </p>
          ) : null}
          {hidden && (
            <div className="sg-answers" role="group" aria-label="Choose the answer">
              {quiz.options.map((o) => (
                <button key={o} type="button" className="ax-btn ax-btn--ghost sg-answer hr-answer" onClick={() => answer(o)}>
                  {nameOf(o)}
                </button>
              ))}
            </div>
          )}
          <div className="ob-controls">
            {mode === "moves" && (
              <button type="button" className="ax-btn ax-btn--ghost" aria-pressed={hTest} onClick={() => (hTest ? setHTest(false) : (setPad(H_TEST[0]), setHTest(true)))}>
                {hTest ? "Stop H test" : "Run H test"}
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
          {(mode === "moves" ? (["face", "above", "side"] as const) : (["above", "face", "side"] as const)).map((k) => (
            <button key={k} type="button" className="ax-rail-btn" aria-pressed={view.kind === k} onClick={() => setView((v) => ({ kind: k, at: v.at + 1 }))}>
              {k === "face" ? (mode === "moves" ? "Face" : "Front") : k === "above" ? "Above" : "Side"}
            </button>
          ))}
          <button type="button" className="ax-rail-btn" aria-pressed={labels} onClick={() => setLabels((l) => !l)}>
            Labels
          </button>
        </div>
      </section>

      <aside className="ax-side ob-side" id="ey-notes" tabIndex={-1} aria-label="Notes">
        <div className="axn ob-notes">
          {hidden ? (
            <header>
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">
                {mode === "moves"
                  ? "Read the case, then move the gaze with the pad: which way can the right eye not go? Look at the lid and the pupil, and at the double-vision panel. Then pick the answer."
                  : "Read the case and look at the fields: one eye or both? Which half or quarter? Is the centre spared? Then pick where the lesion is."}
              </p>
            </header>
          ) : mode === "moves" ? (
            <>
              <header>
                <h2 className="axn-name">{move.name}</h2>
                <p className="axn-meta">{move.nerve}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <h3 className="axn-h">{move.id === "normal" ? "How it works" : "Findings"}</h3>
                <ul className="axn-clinical">
                  {move.findings.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              {Object.keys(move.effect.strength).length > 0 && (
                <section className="axn-sec">
                  <h3 className="axn-h">Muscles lost</h3>
                  <p className="axn-lead">{(Object.keys(move.effect.strength) as Muscle[]).map((m) => MUSCLE_NAME[m]).join(", ")}{move.effect.ptosis > 0.8 ? ", levator palpebrae superioris" : ""}.</p>
                </section>
              )}
              {move.causes.length > 0 && (
                <section className="axn-sec">
                  <h3 className="axn-h">Causes</h3>
                  <ul className="axn-clinical">
                    {move.causes.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </section>
              )}
              <section className="axn-sec">
                <h3 className="axn-h">Bedside tests</h3>
                <dl className="axn-dl">
                  {move.tests.map((t) => (
                    <div key={t.name} className="axn-row">
                      <dt>{t.name}</dt>
                      <dd>{t.detail}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Exam clue</h3>
                <p className="axn-lead">{move.clue}</p>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Reading the 3D eyes</h3>
                <ul className="axn-clinical">
                  <li>Orange muscles are pulling the eyes towards the target (the yoke pair); lavender ones are paralysed.</li>
                  <li>The panel shows what the patient sees: the white cross through the left eye, the lavender cross through the right.</li>
                  <li>Arrow keys move the gaze; Run H test sweeps through the nine positions.</li>
                </ul>
              </section>
            </>
          ) : (
            <>
              <header>
                <h2 className="axn-name">{path.name}</h2>
                <p className="axn-meta">{path.defect}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <h3 className="axn-h">Pupils</h3>
                <dl className="axn-dl">
                  {path.pupils.map((t) => (
                    <div key={t.name} className="axn-row">
                      <dt>{t.name}</dt>
                      <dd>{t.detail}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Causes</h3>
                <ul className="axn-clinical">
                  {path.causes.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Exam clue</h3>
                <p className="axn-lead">{path.clue}</p>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Reading the fields</h3>
                <ul className="axn-clinical">
                  <li>Each circle is one eye&apos;s field as the patient sees it: their left on the left. Dark areas are not seen.</li>
                  <li>In the 3D pathway, grey fibres are cut and amber ones partly involved. Nasal fibres cross at the chiasm, so each tract carries the opposite half field.</li>
                </ul>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
