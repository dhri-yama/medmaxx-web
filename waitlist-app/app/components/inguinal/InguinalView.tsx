"use client";

// Inguinal canal and groin hernias: peel the abdominal wall layer by layer, watch an
// indirect, direct or femoral hernia form, see the groin from inside as at laparoscopy, and
// answer case questions.

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { CANAL, CASES, HERNIAS, herniaById, LAYERS, type HerniaId } from "../../../lib/inguinal/inguinal";
import InguinalScene, { type GroinView as View } from "./InguinalScene";

type Mode = "canal" | "hernia";

/** Run `set` from 0 to 1 over 3.5 s on animation frames. */
function animate(raf: { current: number }, set: (k: number) => void) {
  let t0 = -1;
  const tick = (t: number) => {
    if (t0 < 0) t0 = t;
    const k = Math.min(1, (t - t0) / 3500);
    set(k);
    if (k < 1) raf.current = requestAnimationFrame(tick);
  };
  raf.current = requestAnimationFrame(tick);
}
type Quiz = { i: number; answer: HerniaId | null; score: number; asked: number };

export default function InguinalView() {
  const [mode, setMode] = useState<Mode>("canal");
  const [peel, setPeel] = useState(0);
  const [herniaId, setHerniaId] = useState<HerniaId>("indirect");
  const [grow, setGrow] = useState(1);
  const [view, setView] = useState<{ kind: View; at: number }>({ kind: "front", at: 0 });
  const [labels, setLabels] = useState(true);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [ready, setReady] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const onReady = useCallback((ok: boolean) => setReady(ok ? "ready" : "failed"), []);
  const raf = useRef(0);
  const tally = useRef({ score: 0, asked: 0 });
  const hernia = herniaById(herniaId);
  const hidden = quiz !== null && quiz.answer === null;

  const stop = () => cancelAnimationFrame(raf.current);
  useEffect(() => stop, []);
  const play = () => {
    stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setGrow(1);
      return;
    }
    animate(raf, setGrow);
  };
  const pickHernia = (id: HerniaId) => {
    setHerniaId(id);
    setMode("hernia");
    // Open the wall far enough to see the hernia's way out.
    setPeel(id === "indirect" ? 1 : id === "direct" ? 3 : 0);
    play();
  };
  const goView = (kind: View) => setView((v) => ({ kind, at: v.at + 1 }));

  const deal = () => {
    const i = (tally.current.asked * 4 + 3) % CASES.length;
    setQuiz({ i, answer: null, ...tally.current });
    setMode("hernia");
    setGrow(0);
  };
  const answer = (id: HerniaId) => {
    if (!quiz) return;
    const right = id === CASES[quiz.i].answer;
    tally.current = { score: tally.current.score + (right ? 1 : 0), asked: tally.current.asked + 1 };
    setQuiz({ ...quiz, answer: id, ...tally.current });
    setHerniaId(CASES[quiz.i].answer);
    setPeel(CASES[quiz.i].answer === "direct" ? 3 : CASES[quiz.i].answer === "indirect" ? 1 : 0);
    play();
  };

  // Deep link: ?hernia=femoral or ?view=inside
  const readLink = useEffectEvent(() => {
    const q = new URLSearchParams(window.location.search);
    const h = q.get("hernia");
    if (h === "indirect" || h === "direct" || h === "femoral") pickHernia(h);
    const v = q.get("view");
    if (v === "inside" || v === "close") goView(v);
  });
  useEffect(() => {
    const id = requestAnimationFrame(() => readLink());
    return () => cancelAnimationFrame(id);
  }, []);

  const showSac = mode === "hernia" && !hidden;
  const layer = LAYERS[peel];
  const name = hidden ? "Which hernia?" : mode === "hernia" ? hernia.name : view.kind === "inside" ? "From inside" : layer.name;
  const meta = hidden
    ? `Case ${quiz.asked + 1} · score ${quiz.score} of ${quiz.asked}`
    : mode === "hernia"
      ? `${hernia.short} · neck ${hernia.neck.toLowerCase()}`
      : view.kind === "inside"
        ? "Laparoscopic view of the right groin, from behind the wall"
        : layer.note;
  const description = `The right inguinal region of a 3D male body. ${showSac ? `${hernia.name} forming: ${hernia.short}.` : `Wall opened to: ${layer.name}.`}`;
  const c = quiz ? CASES[quiz.i] : null;

  return (
    <div className="ax-app ob-app ig-app">
      <a className="ax-skip" href="#ig-notes">
        Skip to the notes
      </a>

      <nav className="ax-browse ob-rail" aria-label="Canal and hernias">
        <div className="axb">
          <section className="axb-sec">
            <h2 className="axb-h">Open the wall</h2>
            <div className="sg-options" role="radiogroup" aria-label="Layers peeled">
              {LAYERS.map((l, i) => (
                <label key={l.id} className="sg-opt">
                  <input
                    type="radio"
                    name="ig-peel"
                    checked={peel === i}
                    disabled={hidden}
                    onChange={() => {
                      setPeel(i);
                      setMode((m) => (m === "hernia" ? m : "canal"));
                    }}
                  />
                  <span>{i === 0 ? "Whole wall" : i === 4 ? "Behind the wall" : `Down to ${l.name.toLowerCase()}`}</span>
                </label>
              ))}
            </div>
          </section>
          <section className="axb-sec">
            <h2 className="axb-h">Hernias</h2>
            <ul className="hr-list" role="list">
              {HERNIAS.map((h) => (
                <li key={h.id}>
                  <button type="button" className="axb-item" aria-pressed={mode === "hernia" && !hidden && h.id === herniaId} disabled={hidden} onClick={() => pickHernia(h.id)}>
                    {h.name.replace(" inguinal hernia", "")}
                  </button>
                </li>
              ))}
              <li>
                <button type="button" className="axb-item" aria-pressed={mode === "canal"} disabled={hidden} onClick={() => setMode("canal")}>
                  No hernia
                </button>
              </li>
            </ul>
          </section>
        </div>
        <div className="ax-foot">
          <p className="ax-credit">Abdominal wall from Z-Anatomy (CC BY-SA 4.0) and BodyParts3D (DBCLS, CC BY-SA 2.1 JP). The rings and triangles are found from the real meshes; the hernial sac is drawn. Notes are drafts pending clinical review.</p>
        </div>
      </nav>

      <section className="ax-feed ob-stage" aria-label="Right groin">
        <InguinalScene key={retry} peel={peel} hernia={showSac ? herniaId : null} grow={grow} view={view} labels={labels} description={description} onReady={onReady} />
        {ready === "loading" && (
          <p className="ax-status" role="status">
            <span className="ax-status-bar" aria-hidden="true" />
            Loading the groin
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
        <div className="ax-cap ob-cap">
          <h1 className="ax-name">{name}</h1>
          <p className="ax-meta">{meta}</p>
          {hidden && c && (
            <>
              <p className="ig-case">{c.text}</p>
              <div className="sg-answers" role="group" aria-label="Choose the hernia">
                {HERNIAS.map((h) => (
                  <button key={h.id} type="button" className="ax-btn ax-btn--ghost sg-answer" onClick={() => answer(h.id)}>
                    {h.name.replace(" inguinal hernia", "").replace(" hernia", "")}
                  </button>
                ))}
              </div>
            </>
          )}
          {quiz?.answer != null && c && (
            <p className={quiz.answer === c.answer ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
              {quiz.answer === c.answer ? "Right. " : `It is ${herniaById(c.answer).name.toLowerCase()}. `}
              {c.why} Score {quiz.score} of {quiz.asked}.
            </p>
          )}
          {!hidden && (
            <div className="ob-controls">
              {mode === "hernia" && (
                <>
                  <button type="button" className="ax-btn ax-btn--ghost" onClick={play}>
                    Form it again
                  </button>
                  <label className="ig-grow">
                    <span className="ax-sr">How far the hernia has come</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(grow * 100)}
                      onChange={(e) => {
                        stop();
                        setGrow(Number(e.target.value) / 100);
                      }}
                      className="sg-range"
                      aria-valuetext={`${Math.round(grow * 100)}% formed`}
                    />
                  </label>
                </>
              )}
              <button type="button" className="ax-btn ax-btn--primary" onClick={deal}>
                {quiz ? "Next case" : "Test me"}
              </button>
              {quiz && (
                <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setQuiz(null)}>
                  Stop test
                </button>
              )}
            </div>
          )}
        </div>

        <div className="ax-rail ob-viewrail" role="group" aria-label="View">
          {(["front", "close", "inside"] as const).map((k) => (
            <button key={k} type="button" className="ax-rail-btn" aria-pressed={view.kind === k} onClick={() => goView(k)}>
              {k === "front" ? "Front" : k === "close" ? "Canal" : "Inside"}
            </button>
          ))}
          <button type="button" className="ax-rail-btn" aria-pressed={labels} onClick={() => setLabels((l) => !l)}>
            Labels
          </button>
        </div>
      </section>

      <aside className="ax-side ob-side" id="ig-notes" tabIndex={-1} aria-label="Notes">
        <div className="axn ob-notes">
          {hidden ? (
            <header>
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">Where is the neck: lateral or medial to the inferior epigastric vessels, above or below the inguinal ligament? Who gets it? Then pick the hernia.</p>
            </header>
          ) : mode === "hernia" ? (
            <>
              <header>
                <h2 className="axn-name">{hernia.name}</h2>
                <p className="axn-meta">{hernia.neck}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <h3 className="axn-h">How it comes out</h3>
                <dl className="axn-dl">
                  {hernia.features.map((f) => (
                    <div key={f.label} className="axn-row">
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">On examination</h3>
                <ul className="axn-clinical">
                  {hernia.exam.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Repair</h3>
                <ul className="axn-clinical">
                  {hernia.repair.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Exam clue</h3>
                <p className="axn-lead">{hernia.pearl}</p>
              </section>
            </>
          ) : (
            <>
              <header>
                <h2 className="axn-name">The inguinal canal</h2>
                <p className="axn-meta">Right side, male body</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <h3 className="axn-h">Walls</h3>
                <dl className="axn-dl">
                  {CANAL.walls.map((f) => (
                    <div key={f.label} className="axn-row">
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="axn-lead">{CANAL.mnemonic}</p>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Rings</h3>
                <dl className="axn-dl">
                  {CANAL.rings.map((f) => (
                    <div key={f.label} className="axn-row">
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Contents</h3>
                <ul className="axn-clinical">
                  {CANAL.contents.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Hesselbach&apos;s triangle</h3>
                <p className="axn-lead">{CANAL.hesselbach}</p>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">What keeps it shut</h3>
                <ul className="axn-clinical">
                  {CANAL.defences.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">From inside (laparoscopy)</h3>
                <ul className="axn-clinical">
                  <li>Triangle of doom: between the deferent duct and the testicular vessels; the external iliac vessels lie in it. No tacks or staples here.</li>
                  <li>Triangle of pain: lateral to the testicular vessels, below the iliopubic tract; the lateral femoral cutaneous and femoral branch of the genitofemoral nerves run here.</li>
                  <li>The deep ring is lateral to the inferior epigastric vessels, Hesselbach&apos;s triangle medial, the femoral ring below the iliopubic tract.</li>
                </ul>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
