"use client";

// Obstetrics simulator: the labour simulator (mechanism of labour on the 3D female pelvis,
// with the vaginal examination view and the partograph) and the pregnancy timeline (the
// uterus growing week by week, with the baby, antenatal care and what to watch for).
// Same world as the Anatomy tab: void ground, white type, lavender only for what is active.

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { stepEnds, scenarioById, SCENARIOS, poseAt, fifthsFromStation, positionName, type Scenario } from "../../../lib/obstetrics/labour";
import { eventsAt, fundusAt, HORMONES, KIND_NAME, sizeAt, TERM, trimester, type Kind } from "../../../lib/obstetrics/pregnancy";
import { ExamView, Partograph, partographStatus } from "./Charts";
import LabourScene, { type LabourView } from "./LabourScene";
import PregnancyScene, { type PregnancyView } from "./PregnancyScene";

type Mode = "labour" | "pregnancy";
const PLAY_SECONDS = 28; // one scenario from start to finish
const fmtStation = (s: number) => (s > 5.5 ? "born" : `${s >= 0 ? "+" : "−"}${Math.abs(Math.round(s))}`);
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------ labour */

function useLabour(initial: string) {
  const [scenarioId, setScenarioId] = useState(initial);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const scenario = scenarioById(scenarioId);
  const pose = poseAt(scenario, t);
  const ends = useMemo(() => stepEnds(scenario), [scenario]);
  const stepIndex = Math.max(0, scenario.steps.findIndex((s) => s.id === pose.step));

  // Playback: advance t in real time; stop at the end.
  const last = useRef(0);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    last.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - last.current) / 1000;
      last.current = now;
      let done = false;
      setT((v) => {
        const n = Math.min(1, v + dt / PLAY_SECONDS);
        if (n >= 1) done = true;
        return n;
      });
      if (done) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const goStep = (i: number) => {
    const k = Math.min(Math.max(i, 0), scenario.steps.length - 1);
    setPlaying(false);
    setT(ends[k].t);
  };
  const choose = (id: string) => {
    setScenarioId(id);
    setPlaying(false);
    setT(0);
  };
  const play = () => {
    if (reducedMotion()) {
      // No animation: step forward one movement at a time instead.
      goStep(stepIndex + (t >= ends[stepIndex].t - 1e-3 ? 1 : 0));
      return;
    }
    if (t >= 1) setT(0);
    setPlaying((p) => !p);
  };
  return { scenario, pose, t, setT, playing, setPlaying, play, goStep, stepIndex, choose, ends };
}

function LabourPanel({ scenario, stepIndex, pose }: { scenario: Scenario; stepIndex: number; pose: ReturnType<typeof poseAt> }) {
  const step = scenario.steps[stepIndex];
  const last = stepIndex === scenario.steps.length - 1;
  return (
    <div className="axn ob-notes">
      <header>
        <h2 className="axn-name">{step.name}</h2>
        <p className="axn-meta">
          {scenario.name} · step {stepIndex + 1} of {scenario.steps.length}
        </p>
        <p className="axn-draft">Draft notes, pending clinical review</p>
      </header>
      <p className="axn-lead">{step.line}</p>
      <section className="axn-sec" aria-label="Vaginal examination">
        <h3 className="axn-h">On vaginal examination</h3>
        <ExamView pose={pose} />
      </section>
      <section className="axn-sec" aria-label="Partograph">
        <h3 className="axn-h">Partograph</h3>
        <Partograph scenario={scenario} pose={pose} />
      </section>
      {step.facts.length > 0 && (
        <section className="axn-sec">
          <h3 className="axn-h">Key facts</h3>
          <dl className="axn-dl">
            {step.facts.map((f) => (
              <div key={f.name} className="axn-row">
                <dt>{f.name}</dt>
                <dd>{f.detail}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {step.clinical.length > 0 && (
        <section className="axn-sec">
          <h3 className="axn-h">Clinical</h3>
          <ul className="axn-clinical">
            {step.clinical.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}
      {last && (
        <section className="axn-sec">
          <h3 className="axn-h">Outcome</h3>
          <p className="ob-outcome">{scenario.outcome}</p>
        </section>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ pregnancy */

const KEY_WEEKS = [
  { week: 6, label: "Heartbeat on scan" },
  { week: 12, label: "End of first trimester" },
  { week: 20, label: "Anomaly scan, quickening" },
  { week: 24, label: "Fundus at the umbilicus" },
  { week: 28, label: "Third trimester, anti-D" },
  { week: 36, label: "Fundus at the xiphisternum" },
  { week: 40, label: "Term" },
];

function HormoneChart({ week }: { week: number }) {
  const W = 340;
  const H = 150;
  const P = { l: 8, r: 8, t: 10, b: 22 };
  const x = (w: number) => P.l + (w / TERM) * (W - P.l - P.r);
  const y = (v: number) => H - P.b - v * (H - P.t - P.b);
  return (
    <figure className="ob-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="ob-horm-title">
        <title id="ob-horm-title">Relative hormone levels across pregnancy, with week {week} marked</title>
        {[0, 10, 20, 30, 40].map((w) => (
          <g key={w}>
            <line x1={x(w)} x2={x(w)} y1={P.t} y2={H - P.b} className="ob-grid" />
            <text x={x(w)} y={H - 6} className="ob-axis" textAnchor="middle">
              {w}
            </text>
          </g>
        ))}
        {HORMONES.map((h) => (
          <polyline
            key={h.id}
            fill="none"
            stroke={h.colour}
            strokeWidth={2}
            points={Array.from({ length: 81 }, (_, i) => `${x(i / 2)},${y(h.at(i / 2))}`).join(" ")}
          />
        ))}
        <line x1={x(week)} x2={x(week)} y1={P.t} y2={H - P.b} className="ob-cursor" />
      </svg>
      <figcaption className="ob-hormones">
        {HORMONES.map((h) => (
          <div key={h.id} className="ob-hormone">
            <span className="ob-swatch" style={{ background: h.colour }} aria-hidden="true" />
            <span>
              <b>{h.name}.</b> {h.note}
            </span>
          </div>
        ))}
      </figcaption>
    </figure>
  );
}

function PregnancyPanel({ week }: { week: number }) {
  const events = eventsAt(week);
  const groups: Kind[] = ["fetus", "care", "risk"];
  return (
    <div className="axn ob-notes">
      <header>
        <h2 className="axn-name">Week {week}</h2>
        <p className="axn-meta">
          {["First", "Second", "Third"][trimester(week) - 1]} trimester · {fundusAt(week).text.toLowerCase()}
        </p>
        <p className="axn-draft">Draft notes, pending clinical review</p>
      </header>
      {groups.map((g) => {
        const list = events.filter((e) => e.kind === g && !(e.id === "visits" && events.length > 3));
        if (!list.length) return null;
        return (
          <section key={g} className="axn-sec">
            <h3 className="axn-h">{KIND_NAME[g]}</h3>
            <dl className="axn-dl">
              {list.map((e) => (
                <div key={e.id} className="axn-row" data-kind={e.kind}>
                  <dt>
                    {e.title}
                    <span className="ob-weeks">{e.from === e.to ? `${e.from} wk` : `${e.from}–${e.to} wk`}</span>
                  </dt>
                  <dd>{e.detail}</dd>
                </div>
              ))}
            </dl>
          </section>
        );
      })}
      <section className="axn-sec">
        <h3 className="axn-h">Hormones</h3>
        <HormoneChart week={week} />
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ the page */

export default function ObstetricsView() {
  const [mode, setMode] = useState<Mode>("labour");
  const labour = useLabour("normal");
  const [week, setWeek] = useState(24);
  const [ready, setReady] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const [labourView, setLabourView] = useState<{ kind: LabourView; at: number }>({ kind: "side", at: 0 });
  const [pregView, setPregView] = useState<{ kind: PregnancyView; at: number }>({ kind: "side", at: 0 });
  const [labels, setLabels] = useState(true);
  const onReady = useCallback((ok: boolean) => setReady(ok ? "ready" : "failed"), []);

  // Deep links: ?mode=pregnancy&week=20, ?scenario=op-long
  const linked = useRef(false);
  const readLink = useEffectEvent(() => {
    linked.current = true;
    const q = new URLSearchParams(window.location.search);
    if (q.get("mode") === "pregnancy") setMode("pregnancy");
    const w = Number(q.get("week"));
    if (w >= 4 && w <= TERM) setWeek(Math.round(w));
    const s = q.get("scenario");
    if (s && SCENARIOS.some((x) => x.id === s)) labour.choose(s);
  });
  useEffect(() => {
    const id = requestAnimationFrame(() => readLink());
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (!linked.current) return; // don't overwrite the link before it has been read
    const url = new URL(window.location.href);
    url.searchParams.set("mode", mode);
    if (mode === "pregnancy") {
      url.searchParams.set("week", String(week));
      url.searchParams.delete("scenario");
    } else {
      url.searchParams.set("scenario", labour.scenario.id);
      url.searchParams.delete("week");
    }
    if (url.href !== window.location.href) window.history.replaceState(null, "", url.href);
  }, [mode, week, labour.scenario.id]);

  const switchMode = (m: Mode) => {
    if (m === mode) return;
    labour.setPlaying(false);
    setReady("loading");
    setMode(m);
  };

  // Announce step changes, not every frame.
  const step = labour.scenario.steps[labour.stepIndex];
  const pos = positionName(labour.pose.occiput);
  // What the live region says: the step or the week (changes rarely, not every frame).
  const say = mode === "labour" ? `${step.name}. ${step.line}` : `Week ${week}. ${fundusAt(week).text}.`;

  const status = partographStatus(labour.pose.hours, labour.pose.dilatation);
  const labourDescription = `Female pelvis with the fetal head. ${step.name}: station ${fmtStation(labour.pose.station)}, ${pos.long}.`;
  const size = sizeAt(week);
  const pregDescription = `Female skeleton at ${week} weeks of pregnancy. ${fundusAt(week).text}.`;

  const onKey = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("input, textarea, select")) return;
    if (mode === "labour") {
      if (e.key === " ") {
        e.preventDefault();
        labour.play();
      } else if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        labour.goStep(labour.stepIndex + 1);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        labour.goStep(labour.stepIndex - 1);
      }
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setWeek((w) => Math.min(TERM, Math.max(4, w + (e.key === "ArrowDown" ? 1 : -1))));
    }
  };

  return (
    <div className="ax-app ob-app" data-mode={mode} onKeyDown={onKey}>
      <a className="ax-skip" href="#ob-notes">
        Skip to notes
      </a>

      {/* ---------------- left rail ---------------- */}
      <nav className="ax-browse ob-rail" aria-label="Obstetrics simulator">
        <div className="axb">
          <div className="axb-sex" role="tablist" aria-label="Simulator">
            {(["labour", "pregnancy"] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} className="axb-sex-btn" onClick={() => switchMode(m)}>
                {m === "labour" ? "Labour" : "Pregnancy"}
              </button>
            ))}
          </div>

          {mode === "labour" ? (
            <>
              <section className="axb-sec" aria-labelledby="ob-scen">
                <h2 className="axb-h" id="ob-scen">
                  Scenarios
                </h2>
                <ul className="axb-regions">
                  {SCENARIOS.map((s) => (
                    <li key={s.id}>
                      <button type="button" className="axb-region ob-choice" aria-current={s.id === labour.scenario.id ? "true" : undefined} onClick={() => labour.choose(s.id)}>
                        <span className="ob-choice-name">{s.name}</span>
                        <span className="ob-choice-blurb">{s.blurb}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="axb-sec" aria-labelledby="ob-steps">
                <h2 className="axb-h" id="ob-steps">
                  Steps <span className="axb-count">{labour.scenario.steps.length}</span>
                </h2>
                <ol className="ob-steps">
                  {labour.scenario.steps.map((s, i) => (
                    <li key={s.id}>
                      <button type="button" className="axb-item ob-step" aria-current={i === labour.stepIndex ? "step" : undefined} onClick={() => labour.goStep(i)}>
                        <span className="ob-step-n">{i + 1}</span>
                        {s.name}
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            </>
          ) : (
            <section className="axb-sec" aria-labelledby="ob-weeks">
              <h2 className="axb-h" id="ob-weeks">
                Key weeks
              </h2>
              <ul className="axb-regions">
                {KEY_WEEKS.map((k) => (
                  <li key={k.week}>
                    <button type="button" className="axb-region ob-choice" aria-current={k.week === week ? "true" : undefined} onClick={() => setWeek(k.week)}>
                      <span className="ob-choice-name">Week {k.week}</span>
                      <span className="ob-choice-blurb">{k.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="ax-foot">
          <p className="ax-credit">
            3D: BodyParts3D © DBCLS and the Human Reference Atlas (NIH), CC BY 4.0. The placenta is the Human Reference Atlas full-term model; the fetal head, baby and pregnant uterus are drawn, not to scale.
            Notes are drafts pending clinical review.
          </p>
        </div>
      </nav>

      {/* ---------------- stage ---------------- */}
      <section className="ax-feed ob-stage" aria-label={mode === "labour" ? "Labour simulator" : "Pregnancy timeline"}>
        {mode === "labour" ? (
          <LabourScene key={`l${retry}`} pose={labour.pose} view={labourView} labels={labels} onReady={onReady} description={labourDescription} />
        ) : (
          <PregnancyScene key={`p${retry}`} week={week} view={pregView} onReady={onReady} description={pregDescription} />
        )}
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

        {mode === "labour" ? (
          <div className="ax-cap ob-cap">
            <div className="ax-cap-swap" key={`${labour.scenario.id}:${step.id}`}>
              <h1 className="ax-name">{step.name}</h1>
              <p className="ax-meta">
                Station <span className="ax-count">{fmtStation(labour.pose.station)}</span> · {labour.pose.station > 5.5 ? "head born" : pos.short} ·{" "}
                <span className="ax-count">{labour.pose.dilatation.toFixed(0)} cm</span> · {labour.pose.hours.toFixed(1)} h · {fifthsFromStation(labour.pose.station)}/5 palpable
              </p>
              <p className="ax-line">{step.line}</p>
            </div>
            <div className="ob-controls">
              <button type="button" className="ax-btn ax-btn--primary ob-play" onClick={labour.play} aria-label={labour.playing ? "Pause" : labour.t >= 1 ? "Replay" : "Play"}>
                {labour.playing ? "Pause" : labour.t >= 1 ? "Replay" : "Play"}
              </button>
              <button type="button" className="ax-btn ax-btn--ghost" onClick={() => labour.goStep(labour.stepIndex - 1)} disabled={labour.stepIndex === 0}>
                Previous
              </button>
              <button type="button" className="ax-btn ax-btn--ghost" onClick={() => labour.goStep(labour.stepIndex + 1)} disabled={labour.stepIndex === labour.scenario.steps.length - 1}>
                Next step
              </button>
            </div>
            <div className="ob-scrub">
              <input
                type="range"
                min={0}
                max={1000}
                value={Math.round(labour.t * 1000)}
                onChange={(e) => {
                  labour.setPlaying(false);
                  labour.setT(Number(e.target.value) / 1000);
                }}
                aria-label="Labour timeline"
                aria-valuetext={`${step.name}, station ${fmtStation(labour.pose.station)}, ${labour.pose.hours.toFixed(1)} hours`}
              />
              <div className="ob-ticks" aria-hidden="true">
                {labour.ends.map((e, i) => (
                  <i key={e.id} style={{ left: `${e.t * 100}%` }} className={i === labour.stepIndex ? "on" : undefined} />
                ))}
              </div>
            </div>
            {status === "action" && <p className="ob-flag">Past the action line</p>}
          </div>
        ) : (
          <div className="ax-cap ob-cap">
            <div className="ax-cap-swap" key={`w${Math.floor(week / 4)}`}>
              <h1 className="ax-name">Week {week}</h1>
              <p className="ax-meta">
                {["First", "Second", "Third"][trimester(week) - 1]} trimester · baby about{" "}
                <span className="ax-count">{size.length < 2 ? `${(size.length * 10).toFixed(0)} mm` : `${size.length.toFixed(0)} cm`}</span>
                {size.weight >= 1 ? (
                  <>
                    , <span className="ax-count">{size.weight >= 1000 ? `${(size.weight / 1000).toFixed(1)} kg` : `${Math.round(size.weight)} g`}</span>
                  </>
                ) : null}
              </p>
              <p className="ax-line">Fundus: {fundusAt(week).text.toLowerCase()}.</p>
            </div>
            <div className="ob-controls">
              <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setWeek((w) => Math.max(4, w - 1))} disabled={week <= 4}>
                Previous week
              </button>
              <button type="button" className="ax-btn ax-btn--primary" onClick={() => setWeek((w) => Math.min(TERM, w + 1))} disabled={week >= TERM}>
                Next week
              </button>
            </div>
            <div className="ob-scrub">
              <input
                type="range"
                min={4}
                max={TERM}
                value={week}
                onChange={(e) => setWeek(Number(e.target.value))}
                aria-label="Week of pregnancy"
                aria-valuetext={`Week ${week}`}
              />
              <div className="ob-ticks ob-ticks--weeks" aria-hidden="true">
                {[12, 28].map((w) => (
                  <i key={w} style={{ left: `${((w - 4) / (TERM - 4)) * 100}%` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* view rail */}
        <div className="ax-rail ob-viewrail" role="group" aria-label="View">
          {mode === "labour"
            ? (["side", "oblique", "front"] as const).map((v) => (
                <button key={v} type="button" className="ax-rail-btn" aria-pressed={labourView.kind === v} onClick={() => setLabourView({ kind: v, at: Date.now() })}>
                  {v === "oblique" ? "Angle" : v === "side" ? "Section" : "Front"}
                </button>
              ))
            : (["side", "front"] as const).map((v) => (
                <button key={v} type="button" className="ax-rail-btn" aria-pressed={pregView.kind === v} onClick={() => setPregView({ kind: v, at: Date.now() })}>
                  {v === "side" ? "Side" : "Front"}
                </button>
              ))}
          {mode === "labour" && (
            <button type="button" className="ax-rail-btn" aria-pressed={labels} onClick={() => setLabels((l) => !l)}>
              Labels
            </button>
          )}
        </div>
      </section>

      {/* ---------------- notes ---------------- */}
      <aside className="ax-side ob-side" id="ob-notes" tabIndex={-1} aria-label="Notes">
        {mode === "labour" ? <LabourPanel scenario={labour.scenario} stepIndex={labour.stepIndex} pose={labour.pose} /> : <PregnancyPanel week={week} />}
      </aside>

      <p className="ax-sr" aria-live="polite" aria-atomic="true">
        {say}
      </p>
    </div>
  );
}
