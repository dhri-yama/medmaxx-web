"use client";

// ABG lab: set pCO2, HCO3 and the electrolytes (or load a case), watch the dot move on the
// acid–base map, and read the interpretation step by step. "Test me" hides the reading.

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { analyse, CASES, CAUSES, NORMAL, type Case, type Gas, type Primary } from "../../../lib/abg/abg";
import AcidBaseMap from "./AcidBaseMap";

const FIELDS: { id: keyof Gas; label: string; unit: string; min: number; max: number; step: number }[] = [
  { id: "pco2", label: "pCO2", unit: "mmHg", min: 10, max: 100, step: 1 },
  { id: "hco3", label: "HCO3", unit: "mmol/L", min: 3, max: 50, step: 1 },
  { id: "na", label: "Sodium", unit: "mmol/L", min: 115, max: 165, step: 1 },
  { id: "cl", label: "Chloride", unit: "mmol/L", min: 75, max: 125, step: 1 },
  { id: "albumin", label: "Albumin", unit: "g/dL", min: 1.5, max: 5, step: 0.1 },
];
const OSM: { id: keyof Gas; label: string; unit: string; min: number; max: number; step: number }[] = [
  { id: "osm", label: "Measured osmolality", unit: "mOsm/kg", min: 260, max: 380, step: 1 },
  { id: "glucose", label: "Glucose", unit: "mg/dL", min: 40, max: 900, step: 5 },
  { id: "urea", label: "BUN", unit: "mg/dL", min: 5, max: 150, step: 1 },
];
const ANSWERS: (Primary | "mixed")[] = ["metabolic acidosis", "metabolic alkalosis", "respiratory acidosis", "respiratory alkalosis", "mixed"];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

type Quiz = { c: Case; answer: string | null; score: number; asked: number };

function Slider({ f, value, set, locked }: { f: (typeof FIELDS)[number]; value: number; set: (v: number) => void; locked: boolean }) {
  return (
    <div className="sg-field">
      <label className="axb-h sg-q" htmlFor={`abg-${f.id}`}>
        {f.label} <output className="sg-out">{locked ? "?" : `${value} ${f.unit}`}</output>
      </label>
      <input id={`abg-${f.id}`} type="range" min={f.min} max={f.max} step={f.step} value={value} disabled={locked} onChange={(e) => set(Number(e.target.value))} aria-valuetext={`${value} ${f.unit}`} className="sg-range" />
    </div>
  );
}

export default function AbgView() {
  const [gas, setGas] = useState<Gas>(NORMAL);
  const [caseId, setCaseId] = useState<string | null>(null);
  const [osm, setOsm] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const tally = useRef({ score: 0, asked: 0 });
  const hidden = quiz !== null && quiz.answer === null;
  const r = analyse(osm ? { ...gas, osm: gas.osm ?? 290, glucose: gas.glucose ?? 100, urea: gas.urea ?? 14 } : { ...gas, osm: undefined });
  const story = caseId ? CASES.find((c) => c.id === caseId) : null;

  const set = (id: keyof Gas, v: number) => {
    setGas((g) => ({ ...g, [id]: v }));
    setCaseId(null);
  };
  const load = (c: Case) => {
    setGas({ ...c.gas });
    setOsm(c.gas.osm !== undefined);
    setCaseId(c.id);
  };
  const deal = () => {
    const c = CASES[(tally.current.asked * 5 + 2) % CASES.length];
    load(c);
    setQuiz({ c, answer: null, ...tally.current });
  };
  const answer = (a: string) => {
    if (!quiz) return;
    const right = a === quiz.c.answer;
    tally.current = { score: tally.current.score + (right ? 1 : 0), asked: tally.current.asked + 1 };
    setQuiz({ ...quiz, answer: a, ...tally.current });
  };

  const readLink = useEffectEvent(() => {
    const id = new URLSearchParams(window.location.search).get("case");
    const c = CASES.find((x) => x.id === id);
    if (c) load(c);
  });
  useEffect(() => {
    const raf = requestAnimationFrame(() => readLink());
    return () => cancelAnimationFrame(raf);
  }, []);

  const causes = r.causesKey ? CAUSES[r.causesKey] : null;
  const mapLabel = hidden ? "Acid–base map; the gas is hidden until you answer." : `Acid–base map. pCO2 ${gas.pco2} mmHg, HCO3 ${gas.hco3} mmol/L, pH ${r.ph.toFixed(2)}: ${r.headline}.`;

  return (
    <div className="ax-app ob-app abg-app">
      <a className="ax-skip" href="#abg-notes">
        Skip to the interpretation
      </a>

      <nav className="ax-browse ob-rail sg-rail" aria-label="Gas">
        <div className="axb">
          <section className="axb-sec">
            <h2 className="axb-h">The gas</h2>
            <fieldset className="sg-form" disabled={hidden}>
              <legend className="ax-sr">Blood gas values</legend>
              {FIELDS.map((f) => (
                <Slider key={f.id} f={f} value={gas[f.id] as number} set={(v) => set(f.id, v)} locked={false} />
              ))}
              <label className="sg-opt abg-osm">
                <input type="checkbox" checked={osm} onChange={(e) => setOsm(e.target.checked)} />
                <span>Add osmolality, glucose and BUN</span>
              </label>
              {osm && OSM.map((f) => <Slider key={f.id} f={f} value={(gas[f.id] as number | undefined) ?? (f.id === "osm" ? 290 : f.id === "glucose" ? 100 : 14)} set={(v) => set(f.id, v)} locked={false} />)}
            </fieldset>
          </section>
          <section className="axb-sec">
            <h2 className="axb-h">Cases</h2>
            <ul className="hr-list" role="list">
              {CASES.map((c) => (
                <li key={c.id}>
                  <button type="button" className="axb-item" aria-pressed={c.id === caseId && !hidden} disabled={hidden} onClick={() => load(c)}>
                    {c.name}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  className="axb-item"
                  disabled={hidden}
                  onClick={() => {
                    setGas(NORMAL);
                    setOsm(false);
                    setCaseId(null);
                  }}
                >
                  Normal gas
                </button>
              </li>
            </ul>
          </section>
        </div>
        <div className="ax-foot">
          <p className="ax-credit">pH is calculated from pCO2 and HCO3 (Henderson–Hasselbalch), so every gas is consistent. Bands are the expected compensation ±2. Notes are drafts pending clinical review.</p>
        </div>
      </nav>

      <section className="ax-feed ob-stage" aria-label="Acid–base map">
        <div className="ob-canvas abg-canvas">
          <AcidBaseMap gas={gas} ph={r.ph} label={mapLabel} hidePoint={false} />
        </div>
        <div className="ax-scrim" aria-hidden="true" />
        <div className="ax-cap ob-cap">
          <h1 className="ax-name abg-name">{hidden ? "What is it?" : r.headline}</h1>
          <p className="ax-meta">
            pH {r.ph.toFixed(2)} · pCO2 {gas.pco2} · HCO3 {gas.hco3} · anion gap {r.agCorrected.toFixed(0)}
            {hidden ? ` · score ${quiz.score} of ${quiz.asked}` : ""}
          </p>
          {story && <p className="ig-case">{story.story}</p>}
          {hidden && (
            <div className="sg-answers" role="group" aria-label="Choose the disorder">
              {ANSWERS.map((a) => (
                <button key={a} type="button" className="ax-btn ax-btn--ghost sg-answer" onClick={() => answer(a)}>
                  {a === "mixed" ? "Mixed disorder" : cap(a)}
                </button>
              ))}
            </div>
          )}
          {quiz?.answer != null && (
            <p className={quiz.answer === quiz.c.answer ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
              {quiz.answer === quiz.c.answer ? "Right. " : `It is ${quiz.c.answer === "mixed" ? "a mixed disorder" : quiz.c.answer}. `}
              {r.headline}. Score {quiz.score} of {quiz.asked}.
            </p>
          )}
          {!hidden && (
            <div className="ob-controls">
              <button type="button" className="ax-btn ax-btn--primary" onClick={deal}>
                {quiz ? "Next gas" : "Test me"}
              </button>
              {quiz && (
                <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setQuiz(null)}>
                  Stop test
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      <aside className="ax-side ob-side" id="abg-notes" tabIndex={-1} aria-label="Interpretation">
        <div className="axn ob-notes">
          {hidden ? (
            <header>
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">Read it in order: is the pH acid or alkaline? Which of pCO2 and HCO3 explains it? Is the other one compensating as much as it should? Then work out the anion gap. Pick the disorder under the map.</p>
            </header>
          ) : (
            <>
              <header>
                <h2 className="axn-name">Step by step</h2>
                <p className="axn-meta">{r.headline}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <ol className="abg-steps">
                  {r.steps.map((s) => (
                    <li key={s.title} className={`abg-step abg-step--${s.tone ?? "ok"}`}>
                      <h3 className="axn-h">{s.title}</h3>
                      <p className="axn-lead">{s.text}</p>
                    </li>
                  ))}
                </ol>
              </section>
              {causes && (
                <section className="axn-sec">
                  <h3 className="axn-h">Causes of {causes.name.toLowerCase()}</h3>
                  <p className="axn-lead">{causes.mnemonic}</p>
                  <ul className="axn-clinical">
                    {causes.list.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </section>
              )}
              <section className="axn-sec">
                <h3 className="axn-h">Normal values</h3>
                <dl className="axn-dl">
                  <div className="axn-row">
                    <dt>pH</dt>
                    <dd>7.35–7.45</dd>
                  </div>
                  <div className="axn-row">
                    <dt>pCO2</dt>
                    <dd>35–45 mmHg</dd>
                  </div>
                  <div className="axn-row">
                    <dt>HCO3</dt>
                    <dd>22–26 mmol/L</dd>
                  </div>
                  <div className="axn-row">
                    <dt>Anion gap</dt>
                    <dd>8–12 mmol/L (without potassium)</dd>
                  </div>
                </dl>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
