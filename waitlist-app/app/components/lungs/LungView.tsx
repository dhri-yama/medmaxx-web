"use client";

// Lung sounds lab: pick a condition, put the stethoscope on any of nine sites, and hear what
// that spot sounds like while the real lungs breathe; read the chest signs that go with it.
// "Test me" plays an unnamed chest to identify.

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { ADDED_NAME, BREATH_NAME, CONDITIONS, conditionById, CYCLE, heardAt, SITES, type Condition, type SiteId } from "../../../lib/lungs/lungs";
import LungScene, { type ChestView } from "./LungScene";
import Phonogram from "./Phonogram";
import { lungClip, type Looper } from "../body/clips";
import { Chest } from "./lungsound";

const GROUPS: Condition["group"][] = ["Normal", "Airways", "Lung tissue", "Pleura"];
type Quiz = { options: string[]; answer: string | null; score: number; asked: number };

function pickOptions(id: string, n: number) {
  const others = CONDITIONS.filter((c) => c.id !== id);
  const out = [id];
  for (let i = 0; out.length < 4; i++) {
    const c = others[(n * 5 + i * 7) % others.length].id;
    if (!out.includes(c)) out.push(c);
  }
  return out.sort((a, b) => ((a.charCodeAt(1) * n) % 7) - ((b.charCodeAt(1) * n) % 7));
}

const wall = () => performance.now() / 1000;

export default function LungView() {
  const [id, setId] = useState("normal");
  const [site, setSite] = useState<SiteId>("rlp");
  const [listening, setListening] = useState(false);
  const [view, setView] = useState<{ kind: ChestView; at: number }>({ kind: "back", at: 0 });
  const [labels, setLabels] = useState(true);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [ready, setReady] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const onReady = useCallback((ok: boolean) => setReady(ok ? "ready" : "failed"), []);
  const chest = useRef<Chest | null>(null);
  const clock = useRef<() => number>(wall);
  const tally = useRef({ score: 0, asked: 0 });
  const deals = useRef(0);
  const condition = conditionById(id);
  const heard = heardAt(condition, site);
  const [source, setSource] = useState<"rec" | "sim">("rec");
  const rec = useMemo(() => (source === "rec" ? lungClip(heard) : null), [source, heard]);
  const looper = useRef<Looper | null>(null);
  const hidden = quiz !== null && quiz.answer === null;

  const goSite = (s: SiteId) => {
    setSite(s);
    const back = SITES.find((x) => x.id === s)!.back;
    setView((v) => (v.kind === (back ? "back" : "front") ? v : { kind: back ? "back" : "front", at: v.at + 1 }));
  };

  // Schedule breaths ahead on the audio clock; restart cleanly when what is heard changes.
  useEffect(() => {
    const c = chest.current;
    if (!listening || !c || rec) {
      clock.current = wall;
      return;
    }
    c.cut();
    const start = c.now + 0.08;
    clock.current = () => Math.max(0, c.now - start);
    let next = 0;
    const tick = () => {
      while (start + next * CYCLE < c.now + 0.6) {
        c.play(start + next * CYCLE, heard);
        next += 1;
      }
    };
    tick();
    const iv = window.setInterval(tick, 150);
    return () => {
      window.clearInterval(iv);
      c.cut();
    };
  }, [listening, heard, rec]);

  // Or loop the closest real recording.
  useEffect(() => {
    const c = chest.current;
    if (!listening || !c || !rec?.clip) return;
    if (!looper.current) looper.current = c.looper();
    const l = looper.current;
    void l.play(rec.clip, rec.level).then((ok) => {
      if (!ok) setSource("sim");
    });
    return () => l.stop();
  }, [listening, rec]);
  useEffect(() => () => chest.current?.close(), []);

  const toggleListen = async () => {
    if (listening) return setListening(false);
    if (!chest.current) chest.current = new Chest();
    await chest.current.resume();
    setListening(true);
  };

  const deal = () => {
    deals.current += 1;
    const n = deals.current;
    const pool = CONDITIONS.filter((c) => c.id !== id && c.id !== "normal");
    const pick = pool[(n * 5 + tally.current.asked * 3) % pool.length];
    setId(pick.id);
    goSite(pick.best);
    setQuiz({ options: pickOptions(pick.id, n), answer: null, ...tally.current });
  };
  const answer = (pick: string) => {
    const right = pick === id;
    tally.current = { score: tally.current.score + (right ? 1 : 0), asked: tally.current.asked + 1 };
    setQuiz((q) => (q ? { ...q, answer: pick, ...tally.current } : q));
  };

  const start = useEffectEvent(() => {
    const q = new URLSearchParams(window.location.search).get("condition");
    if (q && CONDITIONS.some((c) => c.id === q)) {
      setId(q);
      goSite(conditionById(q).best);
    }
  });
  useEffect(() => {
    const raf = requestAnimationFrame(() => start());
    return () => cancelAnimationFrame(raf);
  }, []);

  // 1–9 move the stethoscope.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      const i = Number(e.key) - 1;
      if (Number.isInteger(i) && i >= 0 && i < SITES.length) goSite(SITES[i].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const siteInfo = SITES.find((s) => s.id === site)!;
  const said = `${BREATH_NAME[heard.breath]} breath sounds${heard.longExp ? " with long expiration" : ""}${heard.added.length ? `, ${[...new Set(heard.added)].map((a) => ADDED_NAME[a]).join(", ")}` : ""}`;
  const name = hidden ? "What do you hear?" : condition.name;
  const description = `A 3D chest with the lungs breathing. Stethoscope on: ${siteInfo.name}.${hidden ? "" : ` ${condition.name}: ${said}.`}`;
  const right = quiz?.answer != null && quiz.answer === id;

  return (
    <div className="ax-app ob-app hr-app ln-app">
      <a className="ax-skip" href="#ln-notes">
        Skip to the notes
      </a>

      <nav className="ax-browse ob-rail" aria-label="Conditions">
        <div className="axb">
          {GROUPS.map((g) => (
            <section key={g} className="axb-sec">
              <h2 className="axb-h">{g}</h2>
              <ul className="hr-list" role="list">
                {CONDITIONS.filter((c) => c.group === g).map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      className="axb-item"
                      aria-pressed={!hidden && c.id === id}
                      disabled={hidden}
                      onClick={() => {
                        setId(c.id);
                        setQuiz(null);
                        goSite(c.best);
                      }}
                    >
                      {c.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="ax-foot">
          <p className="ax-credit">Lungs and chest from BodyParts3D (DBCLS, CC BY-SA 2.1 JP). Recordings from SPRSound (Shanghai Jiao Tong University, CC BY 4.0), trimmed and looped; other sounds are synthetic. Use headphones. Notes are drafts pending clinical review.</p>
        </div>
      </nav>

      <section className="ax-feed ob-stage hr-stage" aria-label="Chest">
        <LungScene key={retry} condition={hidden ? null : condition} site={site} view={view} labels={labels} clock={clock} description={description} onReady={onReady} />
        {ready === "loading" && (
          <p className="ax-status" role="status">
            <span className="ax-status-bar" aria-hidden="true" />
            Loading the chest
          </p>
        )}
        {ready === "failed" && (
          <p className="ax-status ax-status--err" role="alert">
            The chest did not load.{" "}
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
            {siteInfo.name}
            {hidden ? ` · score ${quiz.score} of ${quiz.asked}` : ` · ${said}`}
          </p>
          <Phonogram heard={heard} clock={clock} label={hidden ? "Phonogram of the unnamed chest at this site." : `Phonogram: ${said}.`} />
          <div className="ln-sites" role="group" aria-label="Listening site">
            {SITES.map((s, i) => (
              <button key={s.id} type="button" className="ax-btn ax-btn--ghost ln-site" aria-pressed={s.id === site} onClick={() => goSite(s.id)} title={s.name}>
                <span aria-hidden="true">{i + 1}</span>
                <span className="ax-sr">{s.name}</span>
              </button>
            ))}
          </div>
          {hidden ? (
            <div className="sg-answers" role="group" aria-label="Choose the condition">
              {quiz.options.map((o) => (
                <button key={o} type="button" className="ax-btn ax-btn--ghost sg-answer" onClick={() => answer(o)}>
                  {conditionById(o).name}
                </button>
              ))}
            </div>
          ) : (
            quiz?.answer != null && (
              <p className={right ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
                {right ? `Right: ${condition.name}.` : `You chose ${conditionById(quiz.answer).name}; it is ${condition.name}.`} Score {quiz.score} of {quiz.asked}.
              </p>
            )
          )}
          <div className="mu-source">
            <div className="axb-sex mu-source-switch" role="group" aria-label="Sound">
              <button type="button" className="axb-sex-btn" aria-pressed={source === "rec"} onClick={() => setSource("rec")}>
                Recording
              </button>
              <button type="button" className="axb-sex-btn" aria-pressed={source === "sim"} onClick={() => setSource("sim")}>
                Simulated
              </button>
            </div>
            <p className="mu-source-note">
              {source === "sim"
                ? "Simulated sound: matches the breath pattern drawn above."
                : rec === null
                  ? hidden
                    ? "Simulated sound."
                    : "No recording of this sound yet, so you hear the simulated one."
                  : rec.clip === null
                    ? "Nothing to hear at this spot."
                    : `Real recording from a child's chest (SPRSound)${rec.level < 1 ? ", turned down as the breath sounds are diminished here" : ""}. The breath pattern above shows the textbook timing.`}
            </p>
          </div>
          <div className="ob-controls">
            <button type="button" className={listening ? "ax-btn ax-btn--ghost" : "ax-btn ax-btn--primary"} aria-pressed={listening} onClick={toggleListen}>
              {listening ? "Stop listening" : "Listen"}
            </button>
            {!hidden && (
              <button type="button" className="ax-btn ax-btn--ghost" onClick={deal}>
                {quiz ? "Next chest" : "Test me"}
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
          {(["front", "back"] as const).map((k) => (
            <button key={k} type="button" className="ax-rail-btn" aria-pressed={view.kind === k} onClick={() => setView((v) => ({ kind: k, at: v.at + 1 }))}>
              {k === "front" ? "Front" : "Back"}
            </button>
          ))}
          <button type="button" className="ax-rail-btn" aria-pressed={labels} onClick={() => setLabels((l) => !l)}>
            Labels
          </button>
        </div>
      </section>

      <aside className="ax-side ob-side" id="ln-notes" tabIndex={-1} aria-label="Chest signs">
        <div className="axn ob-notes">
          {hidden ? (
            <header>
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">Press Listen and move round the chest with keys 1 to 9. Is the breath sound vesicular, bronchial, quiet or absent? Are there crackles (fine or coarse), a wheeze, stridor or a rub? Where is it loudest?</p>
            </header>
          ) : (
            <>
              <header>
                <h2 className="axn-name">{condition.name}</h2>
                <p className="axn-meta">{condition.group}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <h3 className="axn-h">On examination</h3>
                <dl className="axn-dl">
                  {condition.signs.map((f) => (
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
                  {condition.causes.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Exam clue</h3>
                <p className="axn-lead">{condition.clue}</p>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Reading the phonogram</h3>
                <ul className="axn-clinical">
                  <li>Green: the breath sound&apos;s loudness. Shaded band: inspiration.</li>
                  <li>Yellow spikes: crackles (thin and late are fine; thick and early are coarse).</li>
                  <li>Blue lines: wheeze (several notes: polyphonic). Red: stridor. Violet: rhonchi. Orange hatching: rub.</li>
                </ul>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
