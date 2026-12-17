"use client";

// Liver ultrasound lab: pick a condition and a probe position, sweep, tilt and turn the probe on
// the real 3D body, and read the live picture the beam makes. "Test me" hides the answer.

import dynamic from "next/dynamic";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { PRESETS, US_CONDITIONS, usById, type PresetId, type UsCondition } from "../../../lib/usg/usg";
import { useParts } from "../body/stage";
import { lesionCentres, poseFor, type Adjust } from "./beam";
import UsgScreen from "./UsgScreen";

const UsgScene = dynamic(() => import("./UsgScene"), { ssr: false });

const WANT: Record<string, (k: string) => boolean> = {
  organ: (k) => ["liver:c", "gallbladder:c", "kidney:right", "kidney:left", "spleen:c", "pancreas:c", "stomach:c", "duodenum:c", "diaphragm:c", "lung:right", "lung:left"].includes(k),
  "parts-liver": (k) => k.startsWith("liver-segment") || ["portal-vein-branches:c", "hepatic-veins:c", "intrahepatic-bile-ducts:c"].includes(k),
  vein: (k) => ["inferior-vena-cava:c", "portal-vein:c", "superior-mesenteric-vein:c", "renal-vein:right", "renal-vein:left"].includes(k),
  artery: (k) => ["aorta:c", "celiac-trunk:c", "superior-mesenteric-artery:c", "hepatic-artery:c"].includes(k),
  bone: (k) => ["ribs:right", "ribs:left", "lumbar:c", "thoracic:c", "sternum:c"].includes(k),
  muscle: (k) => /^(rectus-abdominis|external-oblique|internal-oblique|transversus-abdominis):(right|left)$/.test(k),
};

const GROUPS: UsCondition["group"][] = ["Normal", "Gallbladder", "Diffuse liver", "Fluid and ducts", "Focal lesions"];
const ZERO: Adjust = { sweep: 0, tilt: 0, rotate: 0 };

type Quiz = { answerId: string; options: string[]; picked: string | null; score: number; asked: number };

function options(answer: string, round: number) {
  const others = US_CONDITIONS.filter((c) => c.id !== answer && c.id !== "normal");
  const pick = [0, 1, 2].map((k) => others[(round * 5 + k * 3) % others.length].id);
  const all = [...new Set([answer, ...pick])];
  while (all.length < 4) all.push(others[(all.length * 7 + round) % others.length].id);
  const at = round % 4;
  const rest = all.filter((x) => x !== answer).slice(0, 3);
  rest.splice(at, 0, answer);
  return rest;
}

export default function UsgView() {
  const [condId, setCondId] = useState("normal");
  const [preset, setPreset] = useState<PresetId>("subcostal");
  const [adj, setAdj] = useState<Adjust>(ZERO);
  const [depth, setDepth] = useState(16);
  const [gain, setGain] = useState(1);
  const [labels, setLabels] = useState(true);
  const [view, setView] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const tally = useRef({ score: 0, asked: 0 });
  const onReady = useCallback((ok: boolean) => setStatus(ok ? "ready" : "error"), []);
  const parts = useParts(WANT, "usg", onReady);
  const cond = usById(condId);
  const hidden = quiz !== null && quiz.picked === null;
  const presetInfo = PRESETS.find((p) => p.id === preset)!;

  const pose = useMemo(() => {
    if (!parts) return null;
    const liverLesion = cond.lesions.find((l) => l.segment !== "gb");
    const focus = liverLesion ? lesionCentres(parts, [liverLesion])[0] : undefined;
    return poseFor(parts, preset, adj, focus);
  }, [parts, preset, adj, cond]);

  const choose = (c: UsCondition) => {
    setCondId(c.id);
    setPreset(c.best);
    setAdj(ZERO);
    setView((v) => v + 1);
  };
  const place = (p: PresetId) => {
    setPreset(p);
    setAdj(ZERO);
    setView((v) => v + 1);
  };
  const deal = () => {
    const pool = US_CONDITIONS.filter((c) => c.id !== "normal");
    const c = pool[(tally.current.asked * 7 + 3) % pool.length];
    choose(c);
    setQuiz({ answerId: c.id, options: options(c.id, tally.current.asked), picked: null, ...tally.current });
  };
  const answer = (id: string) => {
    if (!quiz) return;
    tally.current = { score: tally.current.score + (id === quiz.answerId ? 1 : 0), asked: tally.current.asked + 1 };
    setQuiz({ ...quiz, picked: id, ...tally.current });
  };

  const readLink = useEffectEvent(() => {
    const q = new URLSearchParams(window.location.search);
    const c = US_CONDITIONS.find((x) => x.id === q.get("condition"));
    if (c) choose(c);
    const p = PRESETS.find((x) => x.id === q.get("view"));
    if (p) place(p.id);
  });
  useEffect(() => {
    const raf = requestAnimationFrame(() => readLink());
    return () => cancelAnimationFrame(raf);
  }, []);

  const title = `${presetInfo.name}${adj.sweep || adj.tilt || adj.rotate ? " (adjusted)" : ""}`;
  const screenText = hidden
    ? `Ultrasound picture, ${presetInfo.name} view. The condition is hidden until you answer.`
    : `Ultrasound picture, ${presetInfo.name} view, ${cond.name}. ${cond.findings.slice(0, 2).join(". ")}.`;
  const sceneText = `3D view: the probe on the ${presetInfo.name.toLowerCase()} position, its fan of sound cutting the real liver, gallbladder and right kidney.`;
  const slider = (key: keyof Adjust, label: string, min: number, max: number, unit: string) => (
    <div className="sg-field">
      <label className="axb-h sg-q" htmlFor={`us-${key}`}>
        {label}{" "}
        <output className="sg-out">
          {adj[key] > 0 ? "+" : ""}
          {adj[key]} {unit}
        </output>
      </label>
      <input id={`us-${key}`} type="range" className="sg-range" min={min} max={max} step={1} value={adj[key]} onChange={(e) => setAdj((a) => ({ ...a, [key]: Number(e.target.value) }))} aria-valuetext={`${adj[key]} ${unit}`} />
    </div>
  );

  return (
    <div className="ax-app ob-app us-app">
      <a className="ax-skip" href="#us-notes">
        Skip to the notes
      </a>
      <nav className="ax-browse ob-rail" aria-label="Conditions and probe">
        <div className="axb">
          {GROUPS.map((g) => (
            <section key={g} className="axb-sec">
              <h2 className="axb-h">{g}</h2>
              <ul className="hr-list" role="list">
                {US_CONDITIONS.filter((c) => c.group === g).map((c) => (
                  <li key={c.id}>
                    <button type="button" className="axb-item" aria-pressed={c.id === condId && !hidden} disabled={hidden} onClick={() => choose(c)}>
                      {hidden ? "?" : c.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="ax-foot">
          <p className="ax-credit">
            The picture is made live by cutting the real 3D organs (BodyParts3D, CC BY-SA 2.1 JP) along the probe&apos;s plane. Lesions and fluid are drawn in. A teaching model, not a real scan. Notes are drafts pending clinical review.
          </p>
        </div>
      </nav>

      <section className="ax-feed ob-stage us-stage" aria-label="Probe and picture">
        <div className="us-split">
          {parts && pose ? <UsgScene parts={parts} pose={pose} depth={depth} cond={cond} view={view} description={sceneText} /> : <div className="ob-canvas us-3d" />}
          <div className="us-monitor">
            {parts && pose ? <UsgScreen parts={parts} pose={pose} cond={cond} depth={depth} gain={gain} labels={labels && !hidden} title={title} description={screenText} /> : <div className="us-screen us-screen--empty" />}
          </div>
        </div>
        {status !== "ready" && (
          <p className="ax-status" role="status">
            {status === "loading" ? "Loading the organs…" : "Couldn't load the 3D organs. Check your connection and reload."}
          </p>
        )}
        <div className="ax-cap ob-cap us-cap">
          <h1 className="ax-name us-name">{hidden ? "What is it?" : cond.name}</h1>
          <p className="ax-meta">
            {presetInfo.name} · depth {depth} cm{hidden ? ` · score ${quiz.score} of ${quiz.asked}` : ""}
          </p>
          {hidden && (
            <div className="sg-answers" role="group" aria-label="Choose the diagnosis">
              {quiz.options.map((id) => (
                <button key={id} type="button" className="ax-btn ax-btn--ghost sg-answer" onClick={() => answer(id)}>
                  {usById(id).name}
                </button>
              ))}
            </div>
          )}
          {quiz?.picked != null && (
            <p className={quiz.picked === quiz.answerId ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
              {quiz.picked === quiz.answerId ? "Right. " : `It is ${usById(quiz.answerId).name.toLowerCase()}. `}
              {usById(quiz.answerId).pearl} Score {quiz.score} of {quiz.asked}.
            </p>
          )}
          <div className="ob-controls">
            {!hidden && (
              <button type="button" className="ax-btn ax-btn--primary" onClick={deal}>
                {quiz ? "Next scan" : "Test me"}
              </button>
            )}
            {quiz && !hidden && (
              <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setQuiz(null)}>
                Stop test
              </button>
            )}
            <button type="button" className="ax-btn ax-btn--ghost" aria-pressed={labels} onClick={() => setLabels((l) => !l)} disabled={hidden}>
              Labels
            </button>
          </div>
        </div>
      </section>

      <aside className="ax-side ob-side" id="us-notes" tabIndex={-1} aria-label="Probe and notes">
        <div className="axn ob-notes">
          <section className="axn-sec us-probe">
            <h2 className="axn-h">Probe position</h2>
            <div className="sg-options us-presets" role="radiogroup" aria-label="Probe position">
              {PRESETS.map((p) => (
                <label key={p.id} className="sg-opt">
                  <input type="radio" name="us-preset" checked={p.id === preset} onChange={() => place(p.id)} />
                  <span>{p.name}</span>
                </label>
              ))}
            </div>
            <p className="axn-lead">{presetInfo.how}</p>
            {slider("sweep", "Sweep", -5, 5, "cm")}
            {slider("tilt", "Tilt", -30, 30, "°")}
            {slider("rotate", "Turn", -90, 90, "°")}
            <div className="sg-field">
              <label className="axb-h sg-q" htmlFor="us-depth">
                Depth <output className="sg-out">{depth} cm</output>
              </label>
              <input id="us-depth" type="range" className="sg-range" min={8} max={22} step={1} value={depth} onChange={(e) => setDepth(Number(e.target.value))} aria-valuetext={`${depth} cm`} />
            </div>
            <div className="sg-field">
              <label className="axb-h sg-q" htmlFor="us-gain">
                Gain <output className="sg-out">{Math.round(gain * 100)}%</output>
              </label>
              <input id="us-gain" type="range" className="sg-range" min={0.5} max={1.8} step={0.05} value={gain} onChange={(e) => setGain(Number(e.target.value))} aria-valuetext={`${Math.round(gain * 100)} percent`} />
            </div>
            <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setAdj(ZERO)}>
              Reset probe
            </button>
          </section>
          {hidden ? (
            <section className="axn-sec">
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">Sweep and tilt through the organ. Look at the brightness of the liver against the kidney, anything black, anything that casts a shadow, and the shape of any lump. Then choose under the picture.</p>
            </section>
          ) : (
            <>
              <header>
                <h2 className="axn-name">{cond.name}</h2>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <h3 className="axn-h">What you see</h3>
                <ul className="axn-clinical">
                  {cond.findings.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Clinical</h3>
                <ul className="axn-clinical">
                  {cond.clinical.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Exam pearl</h3>
                <p className="axn-lead">{cond.pearl}</p>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
