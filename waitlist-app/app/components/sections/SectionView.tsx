"use client";

// Cross-section viewer: cut the Anatomy tab's body at any level, in any plane, and read the
// section like a CT or an atlas plate. The classic levels (C6, sternal angle, transpyloric
// plane…) are found on the model from real landmarks. Click a structure, or pick it from the
// list, to read about it; "Test me" highlights one to name.

import { useCallback, useDeferredValue, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { notesFor, NOTE_LABELS, SYSTEMS, type Sex, type System } from "../../../lib/anatomy/catalog";
import { LEVELS, type Axis, type Level } from "../../../lib/sections/levels";
import { Vector3 } from "three";
import { loadSectionBody, type SectionBody } from "./body";
import { pathOf, slice, type Cut } from "./slice";

const SectionCanvas = dynamic(() => import("./SectionCanvas"), { ssr: false });

const COLOUR: Record<System, string> = Object.fromEntries(SYSTEMS.map((s) => [s.id, s.swatch])) as Record<System, string>;
const PRIORITY: Record<System, number> = { organ: 5, artery: 4, vein: 3.5, bone: 3, nerve: 2.5, lymph: 2, muscle: 1 };
const AXES: { id: Axis; name: string; hint: string }[] = [
  { id: "axial", name: "Axial", hint: "Seen from the feet, like a CT" },
  { id: "sagittal", name: "Sagittal", hint: "Seen from the left side" },
  { id: "coronal", name: "Coronal", hint: "Seen from the front" },
];
const AX = { sagittal: 0, axial: 1, coronal: 2 } as const;

type Quiz = { target: string; options: string[]; answer: string | null; score: number; asked: number };

/** Labels that fit: biggest and most important first, skipping any that would overlap. */
function placeLabels(cuts: Cut[], scale: number, selected: string | null, mode: "key" | "all") {
  const sorted = [...cuts].sort((a, b) => (b.id === selected ? 1 : 0) - (a.id === selected ? 1 : 0) || PRIORITY[b.system] * Math.sqrt(b.area) - PRIORITY[a.system] * Math.sqrt(a.area));
  const boxes: [number, number, number, number][] = [];
  const out: { cut: Cut; x: number; y: number }[] = [];
  const minArea = mode === "all" ? 0 : (14 / scale) ** 2;
  for (const c of sorted) {
    if (c.id !== selected && c.area < minArea) continue;
    if (mode === "key" && c.id !== selected && c.system === "muscle" && c.area < (40 / scale) ** 2) continue;
    const w = (c.name.length * 6.2 + 10) / scale;
    const h = 16 / scale;
    const [x, y] = c.label;
    const b: [number, number, number, number] = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
    if (c.id !== selected && boxes.some((o) => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) continue;
    boxes.push(b);
    out.push({ cut: c, x, y });
  }
  return out;
}

/** A small slice in the crossing plane with a line where the main cut is; drag it to move the cut. */
function Locator({ axis, value, body, onPick }: { axis: Axis; value: number; body: SectionBody; onPick: (v: number) => void }) {
  const rs = body.landmarks.rightSign;
  const c = body.box.getCenter(new Vector3());
  // Axial and coronal cuts are shown on a midline sagittal slice; sagittal cuts on a coronal one.
  const other: Axis = axis === "sagittal" ? "coronal" : "sagittal";
  const cuts = useMemo(() => slice(body.pieces.filter((p) => p.system === "bone" || p.system === "organ"), other, other === "sagittal" ? 0.001 : c.z, rs), [body, other, rs, c.z]);
  const frame = useMemo(() => {
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (const k of cuts) for (const l of k.loops) for (const [x, y] of l) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    const m = 0.05;
    return { x: x0 - m, y: y0 - m, w: x1 - x0 + 2 * m, h: y1 - y0 + 2 * m };
  }, [cuts]);
  const drag = useRef(false);
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    if (axis === "axial") onPick(-p.y);
    else if (axis === "coronal") onPick(-p.x);
    else onPick(-rs * p.x);
  };
  // The cut line in this view's coordinates.
  const line =
    axis === "axial"
      ? { x1: frame.x, x2: frame.x + frame.w, y1: -value, y2: -value }
      : axis === "coronal"
        ? { x1: -value, x2: -value, y1: frame.y, y2: frame.y + frame.h }
        : { x1: -rs * value, x2: -rs * value, y1: frame.y, y2: frame.y + frame.h };
  return (
    <svg
      className="xs-locator"
      viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`}
      aria-hidden="true"
      style={{ cursor: axis === "axial" ? "ns-resize" : "ew-resize" }}
      onPointerDown={(e) => {
        drag.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic pointers */
        }
        pick(e);
      }}
      onPointerMove={(e) => drag.current && pick(e)}
      onPointerUp={() => (drag.current = false)}
    >
      {cuts.map((k) => (
        <path key={k.id} d={pathOf(k.loops)} className={`xs-mini xs-mini--${k.system}`} />
      ))}
      <line {...line} className="xs-plane" />
    </svg>
  );
}

export default function SectionView() {
  const [sex, setSex] = useState<Sex>("male");
  const [body, setBody] = useState<SectionBody | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const [axis, setAxis] = useState<Axis>("axial");
  const [value, setValue] = useState<number | null>(null);
  const [levelId, setLevelId] = useState<string | null>("l1");
  const [selected, setSelected] = useState<string | null>(null);
  const [labels, setLabels] = useState<"key" | "all" | "none">("key");
  const [mode, setMode] = useState<"slice" | "3d">("slice");
  const [shown, setShown] = useState<Set<System>>(() => new Set(SYSTEMS.map((s) => s.id)));
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const tally = useRef({ score: 0, asked: 0 });
  const deals = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const [px, setPx] = useState({ w: 800, h: 600 });

  useEffect(() => {
    let live = true;
    loadSectionBody(sex)
      .then((b) => {
        if (!live) return;
        setBody(b);
        setStatus("ready");
      })
      .catch(() => live && setStatus("failed"));
    return () => {
      live = false;
    };
  }, [sex, retry]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPx({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, [mode]);

  const level = LEVELS.find((l) => l.id === levelId) ?? null;
  const at = body ? (value ?? (level ? level.at(body.landmarks) : 0)) : 0;
  const deferred = useDeferredValue(at);
  const range = body ? [body.box.min.getComponent(AX[axis]) + 0.002, body.box.max.getComponent(AX[axis]) - 0.002] : [0, 1];

  const cuts = useMemo(() => (body ? slice(body.pieces, axis, deferred, body.landmarks.rightSign) : []), [body, axis, deferred]);
  const visible = useMemo(() => cuts.filter((c) => shown.has(c.system)), [cuts, shown]);

  // Frame the section: its own bounds with a margin, so each level fills the view.
  const frame = useMemo(() => {
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (const c of cuts) for (const l of c.loops) for (const [x, y] of l) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    if (!isFinite(x0)) return { x: -0.2, y: -0.2, w: 0.4, h: 0.4 };
    const m = Math.max(x1 - x0, y1 - y0) * 0.08 + 0.01;
    let w = x1 - x0 + 2 * m;
    let h = y1 - y0 + 2 * m;
    const aspect = px.w / Math.max(1, px.h);
    if (w / h < aspect) w = h * aspect;
    else h = w / aspect;
    return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
  }, [cuts, px]);
  const scale = px.w / frame.w;

  const hidden = quiz !== null && quiz.answer === null;
  const placed = useMemo(() => (labels === "none" || hidden ? [] : placeLabels(visible, scale, selected, labels === "all" ? "all" : "key")), [visible, scale, selected, labels, hidden]);

  const chooseLevel = (l: Level) => {
    setAxis(l.axis);
    setLevelId(l.id);
    setValue(null);
    setSelected(null);
    setQuiz(null);
  };
  const setAxisTo = (a: Axis) => {
    if (a === axis) return;
    setAxis(a);
    const first = LEVELS.find((l) => l.axis === a)!;
    setLevelId(first.id);
    setValue(null);
    setSelected(null);
    setQuiz(null);
  };
  const slide = (v: number) => {
    setValue(v);
    setLevelId(null);
    if (quiz) setQuiz(null);
  };

  const askable = useMemo(() => visible.filter((c) => c.area > (22 / scale) ** 2 && (c.system !== "muscle" || c.area > (50 / scale) ** 2)), [visible, scale]);
  const deal = () => {
    if (askable.length < 4) return;
    deals.current += 1;
    const n = deals.current;
    const pool = [...askable].sort((a, b) => ((a.name.length * 31 + n * 17) % 97) - ((b.name.length * 31 + n * 17) % 97));
    const target = pool[n % pool.length];
    const others = pool.filter((c) => c.id !== target.id && c.name !== target.name).slice(0, 3);
    const options = [target, ...others].sort((a, b) => ((a.id.length + n) % 5) - ((b.id.length + n) % 5)).map((c) => c.id);
    setSelected(null);
    setQuiz({ target: target.id, options, answer: null, score: tally.current.score, asked: tally.current.asked });
  };
  const answer = (id: string) => {
    if (!quiz) return;
    const right = id === quiz.target;
    tally.current = { score: tally.current.score + (right ? 1 : 0), asked: tally.current.asked + 1 };
    setQuiz({ ...quiz, answer: id, ...tally.current });
    setSelected(quiz.target);
  };

  // Deep link: ?level=t4
  const readLink = useEffectEvent(() => {
    const l = LEVELS.find((x) => x.id === new URLSearchParams(window.location.search).get("level"));
    if (l) chooseLevel(l);
  });
  useEffect(() => {
    const id = requestAnimationFrame(() => readLink());
    return () => cancelAnimationFrame(id);
  }, []);

  // Arrow keys on the stage move the plane by 5 mm.
  const nudge = useCallback(
    (dir: number) => {
      if (!body) return;
      slide(Math.min(range[1], Math.max(range[0], at + dir * body.cm * 0.5)));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [body, at, range[0], range[1]],
  );

  const sel = selected ? cuts.find((c) => c.id === selected) : null;
  const note = selected ? notesFor(selected) : undefined;
  const cm = body?.cm ?? 1;
  const mmFrom = (v: number) => Math.round((v / cm) * 10);
  const where = axis === "axial" ? `${mmFrom(at - (body?.landmarks.symphysisY ?? 0))} mm above the pubic symphysis` : axis === "sagittal" ? (Math.abs(at) < cm * 0.3 ? "midline" : `${Math.abs(mmFrom(at))} mm to the ${Math.sign(at) === body?.landmarks.rightSign ? "right" : "left"}`) : `${mmFrom(at - (body?.landmarks.heartZ ?? 0))} mm from the heart's centre`;
  const description = `${axis} section ${level ? `at the ${level.name} (${level.mark})` : where}, showing ${visible.length} structures${visible.length ? `: ${[...visible].sort((a, b) => b.area - a.area).slice(0, 8).map((c) => c.name).join(", ")}` : ""}.`;
  const byName = (id: string) => cuts.find((c) => c.id === id)?.name ?? id;
  const right = quiz?.answer != null && quiz.answer === quiz.target;

  return (
    <div className="ax-app ob-app xs-app">
      <a className="ax-skip" href="#xs-notes">
        Skip to the notes
      </a>

      <nav className="ax-browse ob-rail" aria-label="Levels">
        <div className="axb">
          <div className="axb-sex" role="tablist" aria-label="Body">
            {(["male", "female"] as const).map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={sex === s}
                className="axb-sex-btn"
                onClick={() => {
                  if (s === sex) return;
                  setStatus("loading");
                  setSex(s);
                  setSelected(null);
                  setQuiz(null);
                }}
              >
                {s === "male" ? "Male" : "Female"}
              </button>
            ))}
          </div>
          <div className="xs-axes" role="radiogroup" aria-label="Plane">
            {AXES.map((a) => (
              <button key={a.id} type="button" role="radio" aria-checked={axis === a.id} className="xs-axis" onClick={() => setAxisTo(a.id)}>
                <span className="xs-axis-name">{a.name}</span>
                <span className="xs-axis-hint">{a.hint}</span>
              </button>
            ))}
          </div>
          <section className="axb-sec">
            <h2 className="axb-h">Classic levels</h2>
            <ul className="hr-list xs-levels" role="list">
              {LEVELS.filter((l) => l.axis === axis).map((l) => (
                <li key={l.id}>
                  <button type="button" className="axb-item xs-level" aria-pressed={levelId === l.id} onClick={() => chooseLevel(l)}>
                    <span>{l.name}</span>
                    <span className="xs-mark">{l.mark}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          {body && (
            <section className="axb-sec xs-loc-sec">
              <h2 className="axb-h">Where the cut is</h2>
              <Locator axis={axis} value={at} body={body} onPick={slide} />
            </section>
          )}
        </div>
        <div className="ax-foot">
          <p className="ax-credit">Sections are cut from the BodyParts3D model (DBCLS, CC BY-SA 2.1 JP), so skin and fat are not shown. Vertebral levels are estimated from landmarks. Notes are drafts pending clinical review.</p>
        </div>
      </nav>

      <section
        className="ax-feed ob-stage xs-stage"
        aria-label="Cross-section"
        onKeyDown={(e) => {
          if ((e.target as HTMLElement).closest("input, button")) return;
          if (e.key === "ArrowUp" || e.key === "ArrowRight") nudge(1);
          else if (e.key === "ArrowDown" || e.key === "ArrowLeft") nudge(-1);
          else return;
          e.preventDefault();
        }}
      >
        <div className="xs-view" ref={box}>
          {mode === "3d" && body ? (
            <SectionCanvas key={`${axis}-${sex}`} body={body} axis={axis} value={deferred} cuts={visible} selected={hidden ? quiz.target : selected} shown={shown} description={description} />
          ) : (
            <svg className="xs-svg" viewBox={`${frame.x} ${frame.y} ${frame.w} ${frame.h}`} role="img" aria-label={description} tabIndex={0}>
              {visible
                .sort((a, b) => b.area - a.area)
                .map((c) => {
                  const hot = hidden ? c.id === quiz.target : c.id === selected;
                  return (
                    <path
                      key={c.id}
                      d={pathOf(c.loops)}
                      fillRule="nonzero"
                      className={`xs-part xs-part--${c.system}${hot ? " xs-part--hot" : ""}`}
                      style={{ fill: hot ? undefined : COLOUR[c.system] }}
                      onClick={() => !hidden && setSelected(c.id === selected ? null : c.id)}
                    >
                      <title>{hidden ? "?" : c.name}</title>
                    </path>
                  );
                })}
              {placed.map(({ cut, x, y }) => (
                <text key={cut.id} x={x} y={y} className={cut.id === selected ? "xs-label xs-label--hot" : "xs-label"} style={{ fontSize: 11 / scale, strokeWidth: 3 / scale }}>
                  {cut.name}
                </text>
              ))}
              {axis === "axial" && (
                <>
                  <text x={frame.x + 12 / scale} y={frame.y + frame.h / 2} className="xs-side" style={{ fontSize: 12 / scale }}>
                    R
                  </text>
                  <text x={frame.x + frame.w - 22 / scale} y={frame.y + frame.h / 2} className="xs-side" style={{ fontSize: 12 / scale }}>
                    L
                  </text>
                  <text x={frame.x + frame.w / 2} y={frame.y + 18 / scale} className="xs-side" style={{ fontSize: 11 / scale }} textAnchor="middle">
                    Anterior
                  </text>
                </>
              )}
            </svg>
          )}
        </div>
        {status === "loading" && (
          <p className="ax-status" role="status">
            <span className="ax-status-bar" aria-hidden="true" />
            Loading the body
          </p>
        )}
        {status === "failed" && (
          <p className="ax-status ax-status--err" role="alert">
            The body did not load.{" "}
            <button
              type="button"
              className="ax-link"
              onClick={() => {
                setStatus("loading");
                setRetry((r) => r + 1);
              }}
            >
              Try again
            </button>
          </p>
        )}

        <div className="ax-cap xs-cap">
          <h1 className="ax-name">{hidden ? "Name it" : level ? level.name : AXES.find((a) => a.id === axis)!.name + " section"}</h1>
          <p className="ax-meta">
            {level ? `${level.mark} · ` : ""}
            {where} · {visible.length} structures
          </p>
          <label className="xs-slider">
            <span className="ax-sr">Move the plane</span>
            <input type="range" min={range[0]} max={range[1]} step={0.0005} value={at} onChange={(e) => slide(Number(e.target.value))} aria-valuetext={level ? `${level.name}, ${where}` : where} className="sg-range" />
          </label>
          {hidden ? (
            <div className="sg-answers" role="group" aria-label="Name the highlighted structure">
              {quiz.options.map((o) => (
                <button key={o} type="button" className="ax-btn ax-btn--ghost sg-answer hr-answer" onClick={() => answer(o)}>
                  {byName(o)}
                </button>
              ))}
            </div>
          ) : (
            quiz?.answer != null && (
              <p className={right ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
                {right ? `Right: ${byName(quiz.target)}.` : `You chose ${byName(quiz.answer)}; it is ${byName(quiz.target)}.`} Score {quiz.score} of {quiz.asked}.
              </p>
            )
          )}
          <div className="ob-controls">
            {!hidden && (
              <button type="button" className="ax-btn ax-btn--primary" onClick={deal} disabled={askable.length < 4}>
                {quiz ? "Next structure" : "Test me"}
              </button>
            )}
            {quiz && !hidden && (
              <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setQuiz(null)}>
                Stop test
              </button>
            )}
          </div>
        </div>

        <div className="ax-rail ob-viewrail xs-viewrail" role="group" aria-label="View">
          <button type="button" className="ax-rail-btn" aria-pressed={mode === "slice"} onClick={() => setMode("slice")}>
            Slice
          </button>
          <button type="button" className="ax-rail-btn" aria-pressed={mode === "3d"} onClick={() => setMode("3d")}>
            3D cut
          </button>
          <button type="button" className="ax-rail-btn" onClick={() => setLabels((l) => (l === "key" ? "all" : l === "all" ? "none" : "key"))} aria-label={`Labels: ${labels === "key" ? "main" : labels}`}>
            {labels === "key" ? "Labels: main" : labels === "all" ? "Labels: all" : "Labels: off"}
          </button>
        </div>
      </section>

      <aside className="ax-side ob-side" id="xs-notes" tabIndex={-1} aria-label="Section notes">
        <div className="axn ob-notes">
          {hidden ? (
            <header>
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">One structure is lit in lavender. Use its position, shape and neighbours to name it, then pick under the section.</p>
            </header>
          ) : sel ? (
            <>
              <header>
                <h2 className="axn-name">{sel.name}</h2>
                <p className="axn-meta">{SYSTEMS.find((s) => s.id === sel.system)?.name}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              {note ? (
                <>
                  <p className="axn-lead">{note.summary}</p>
                  {note.joins && (
                    <section className="axn-sec">
                      <h3 className="axn-h">{NOTE_LABELS[sel.system].joins}</h3>
                      <p className="axn-lead">{note.joins}</p>
                    </section>
                  )}
                  {note.landmarks?.length > 0 && (
                    <section className="axn-sec">
                      <h3 className="axn-h">{NOTE_LABELS[sel.system].landmarks}</h3>
                      <dl className="axn-dl">
                        {note.landmarks.map((l) => (
                          <div key={l.name} className="axn-row">
                            <dt>{l.name}</dt>
                            <dd>{l.detail}</dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  )}
                  {note.clinical?.length > 0 && (
                    <section className="axn-sec">
                      <h3 className="axn-h">Clinical</h3>
                      <ul className="axn-clinical">
                        {note.clinical.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              ) : (
                <p className="axn-lead">No notes for this structure yet. Open it in the Anatomy tab to see it in 3D.</p>
              )}
              <p className="xs-back">
                <button type="button" className="ax-link" onClick={() => setSelected(null)}>
                  Back to the level
                </button>
              </p>
            </>
          ) : (
            <>
              <header>
                <h2 className="axn-name">{level ? level.name : "Free cut"}</h2>
                <p className="axn-meta">{level ? level.mark : where}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              {level && (
                <>
                  <section className="axn-sec">
                    <h3 className="axn-h">What this plane passes through</h3>
                    <ul className="axn-clinical">
                      {level.passes.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </section>
                  <section className="axn-sec">
                    <h3 className="axn-h">Exam clue</h3>
                    <p className="axn-lead">{level.clue}</p>
                  </section>
                </>
              )}
              <section className="axn-sec">
                <h3 className="axn-h">Show</h3>
                <div className="xs-systems">
                  {SYSTEMS.map((s) => (
                    <label key={s.id} className="bt-check">
                      <input
                        type="checkbox"
                        checked={shown.has(s.id)}
                        onChange={() =>
                          setShown((old) => {
                            const n = new Set(old);
                            if (n.has(s.id)) n.delete(s.id);
                            else n.add(s.id);
                            return n;
                          })
                        }
                      />
                      <span className="xs-swatch" style={{ background: s.swatch }} aria-hidden="true" />
                      {s.name}
                    </label>
                  ))}
                </div>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">In this section</h3>
                <ul className="xs-list" role="list">
                  {[...visible]
                    .sort((a, b) => PRIORITY[b.system] - PRIORITY[a.system] || b.area - a.area)
                    .map((c) => (
                      <li key={c.id}>
                        <button type="button" className="axb-item xs-item" onClick={() => setSelected(c.id)}>
                          <span className="xs-swatch" style={{ background: COLOUR[c.system] }} aria-hidden="true" />
                          {c.name}
                        </button>
                      </li>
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
