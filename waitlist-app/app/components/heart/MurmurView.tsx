"use client";

// Heart sounds and murmurs: put the stethoscope on one of the four listening posts on the 3D
// chest and hear the lesion, with the Wiggers diagram and pressure-volume loop drawn for it.
// Breathing and bedside manoeuvres change the sounds as they would at the bedside.
// "Test me" plays an unnamed murmur to identify.

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { gainAt, LESIONS, lesionById, MOVES, murmursOf, phaseAt, RR, SITES, snaps, type Breath, type Move, type SiteId } from "../../../lib/heart/murmurs";
import { rhythmById, timeline } from "../../../lib/heart/rhythms";
import HeartScene, { type Clock, type HeartView as View } from "./HeartScene";
import MurmurCharts from "./MurmurCharts";
import { hasHeartClip, heartClip, type Looper } from "../body/clips";
import { snapGain, Stethoscope } from "./sound";

const R0 = 0.26;
const QUIZ_POOL = LESIONS.filter((l) => l.id !== "normal");

type Quiz = { options: string[]; answer: string | null; score: number; asked: number };

function shuffle<T>(a: T[], n: number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = (n * 9301 + i * 49297) % (i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

const word = (g: number) => (g > 0.85 ? "loud" : g > 0.5 ? "clear" : g > 0.25 ? "soft" : "faint");

export default function MurmurView() {
  const [id, setId] = useState("as");
  const lesion = lesionById(id);
  const tl = useMemo(() => timeline(rhythmById("nsr")), []);
  const clock = useRef<Clock>({ t: 0, speed: 1, playing: true });
  const [site, setSite] = useState<SiteId>("aortic");
  const [move, setMove] = useState<Move>("rest");
  const [breath, setBreath] = useState<Breath>("out");
  const [listening, setListening] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [view, setView] = useState<{ kind: View; at: number }>({ kind: "front", at: 0 });
  const [labels, setLabels] = useState(true);
  const [ready, setReady] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const [phase, setPhase] = useState("");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const deals = useRef(0);
  const tally = useRef({ score: 0, asked: 0 });
  const steth = useRef<Stethoscope | null>(null);
  const looper = useRef<Looper | null>(null);
  const [source, setSource] = useState<"rec" | "sim">("rec");
  const clip = source === "rec" ? heartClip(id, site) : null;
  const onReady = useCallback((ok: boolean) => setReady(ok ? "ready" : "failed"), []);
  const hidden = quiz !== null && quiz.answer === null;

  // The phase caption follows the cycle, not the rhythm's own words.
  const onPhase = useCallback(() => setPhase(phaseAt(lesionById("normal"), (clock.current.t - R0) % RR)), []);

  // Schedule beats ahead on the audio clock while listening.
  useEffect(() => {
    if (!listening || !playing || clip) return;
    const s = steth.current;
    if (!s) return;
    let last = -1;
    const tick = () => {
      const now = clock.current.t;
      const k0 = Math.ceil((now - R0 - 0.05) / RR);
      for (let k = Math.max(k0, last + 1); R0 + k * RR < now + 0.35; k++) {
        const at = s.now + (R0 + k * RR - now);
        if (at > s.now - 0.02) s.beat(Math.max(at, s.now + 0.005), lesion, site, move, breath);
        last = k;
      }
    };
    tick();
    const iv = window.setInterval(tick, 60);
    return () => window.clearInterval(iv);
  }, [listening, playing, lesion, site, move, breath, clip]);

  // Or loop the real recording from this post.
  useEffect(() => {
    const s = steth.current;
    if (!listening || !playing || !clip || !s) return;
    if (!looper.current) looper.current = s.looper();
    const l = looper.current;
    void l.play(clip, 1).then((ok) => {
      if (!ok) setSource("sim");
    });
    return () => l.stop();
  }, [listening, playing, clip]);

  useEffect(() => () => steth.current?.close(), []);

  const toggleListen = async () => {
    if (listening) {
      setListening(false);
      return;
    }
    if (!steth.current) steth.current = new Stethoscope();
    await steth.current.resume();
    setListening(true);
  };
  const togglePlay = () => {
    clock.current.playing = !clock.current.playing;
    setPlaying(clock.current.playing);
  };

  const deal = () => {
    deals.current += 1;
    const n = deals.current;
    const pool = QUIZ_POOL.filter((l) => l.id !== id);
    const pick = pool[(n * 5 + tally.current.asked * 3) % pool.length];
    setId(pick.id);
    setMove("rest");
    setQuiz({ options: shuffle([pick, ...shuffle(QUIZ_POOL.filter((l) => l.id !== pick.id), n).slice(0, 3)], n + 1).map((l) => l.id), answer: null, score: tally.current.score, asked: tally.current.asked });
  };
  const answer = (pick: string) => {
    const right = pick === id;
    tally.current = { score: tally.current.score + (right ? 1 : 0), asked: tally.current.asked + 1 };
    setQuiz((q) => (q ? { ...q, answer: pick, ...tally.current } : q));
  };

  const start = useEffectEvent(() => {
    const q = new URLSearchParams(window.location.search).get("lesion");
    if (q && LESIONS.some((l) => l.id === q)) {
      setId(q);
      setSite(lesionById(q).best);
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      clock.current.playing = false;
      clock.current.t = R0 + 0.2;
      setPlaying(false);
    }
  });
  useEffect(() => {
    const raf = requestAnimationFrame(() => start());
    return () => cancelAnimationFrame(raf);
  }, []);

  // 1–4 move the stethoscope; space pauses.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      const i = ["1", "2", "3", "4"].indexOf(e.key);
      if (i >= 0) setSite(SITES[i].id);
      if (e.key === " " && !t.closest("button, a")) {
        e.preventDefault();
        clock.current.playing = !clock.current.playing;
        setPlaying(clock.current.playing);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // What is heard at this post, in words (also the charts' text alternative).
  const heard = useMemo(() => {
    const parts: string[] = [];
    for (const s of snaps(lesion, move, breath)) {
      const g = snapGain(s, site);
      if (g > 0.2 && s.kind !== "P2") parts.push(`${s.kind === "click" ? "click" : s.kind === "OS" ? "opening snap" : s.kind} ${word(g)}`);
    }
    const sn = snaps(lesion, move, breath);
    const a2 = sn.find((s) => s.kind === "A2")!;
    const p2 = sn.find((s) => s.kind === "P2");
    if (p2 && p2.at - a2.at > 0.025 && snapGain(p2, site) > 0.3) parts.push(`S2 split ${Math.round((p2.at - a2.at) * 1000)} ms`);
    const g = gainAt(lesion, site, move, breath);
    for (const m of murmursOf(lesion, move)) if (m.loud * g > 0.15) parts.push(`${m.from < 0.36 && m.to <= 0.38 ? "systolic" : m.to > RR - 0.01 && m.from < 0.1 ? "continuous" : m.shape === "cresc" && m.from > 0.5 ? "presystolic" : "diastolic"} murmur ${word(m.loud * g)}`);
    return parts.join(" · ");
  }, [lesion, site, move, breath]);

  const right = quiz?.answer != null && quiz.answer === id;
  const siteInfo = SITES.find((s) => s.id === site)!;
  const sites = useMemo(() => SITES.map((s, i) => ({ id: s.id, text: `${i + 1} ${s.name}`, cm: s.cm, active: s.id === site })), [site]);
  const defect = hidden ? null : lesion.mark;
  const description = `A 3D heart beating inside the chest wall, with the four listening posts marked; the stethoscope is on the ${siteInfo.name.toLowerCase()} area. ${phase}`;

  return (
    <div className="ax-app ob-app hr-app nv-app mu-app">
      <a className="ax-skip" href="#mu-notes">
        Skip to the notes
      </a>

      <nav className="ax-browse ob-rail" aria-label="Lesions">
        <div className="axb">
          <section className="axb-sec">
            <h2 className="axb-h">Sounds and murmurs</h2>
            <ul className="hr-list" role="list">
              {LESIONS.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    className="axb-item"
                    aria-pressed={!hidden && l.id === id}
                    disabled={hidden}
                    onClick={() => {
                      setQuiz(null);
                      setId(l.id);
                      setSite(l.best);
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
          <p className="ax-credit">Heart, ribs and sternum from BodyParts3D (DBCLS, CC BY-SA 2.1 JP). Recordings from the CirCor DigiScope Phonocardiogram Dataset (PhysioNet), which contains information made available under the ODC Attribution License; other sounds are synthesised. Use headphones for the low notes. Pressure curves are teaching models. Notes are drafts pending clinical review.</p>
        </div>
      </nav>

      <section className="ax-feed ob-stage hr-stage mu-stage" aria-label="Chest and heart">
        <HeartScene key={retry} timeline={tl} clock={clock} view={view} solid={false} labels={labels} description={description} onReady={onReady} onPhase={onPhase} chest sites={sites} defect={defect} />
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

        <div className="ax-cap ob-cap mu-cap">
          <h1 className="ax-name">{hidden ? "Which murmur?" : lesion.short}</h1>
          <p className="ax-meta">{hidden ? `Move the stethoscope and listen · score ${quiz.score} of ${quiz.asked}` : lesion.timing}</p>

          <div className="mu-sites" role="group" aria-label="Stethoscope position">
            {SITES.map((s, i) => (
              <button key={s.id} type="button" className="ax-btn ax-btn--ghost mu-chip" aria-pressed={site === s.id} onClick={() => setSite(s.id)} title={s.where}>
                <span className="mu-num" aria-hidden="true">
                  {i + 1}
                </span>
                {s.name}
              </button>
            ))}
          </div>
          <p className="mu-heard" aria-live="polite">
            <strong>{siteInfo.name}:</strong> {heard || "S1 and S2"}
          </p>

          <MurmurCharts
            lesion={lesion}
            site={site}
            move={move}
            breath={breath}
            clock={clock}
            timeline={tl}
            label={`Wiggers diagram: ECG, left ventricular, aortic and left atrial pressure, and the phonocardiogram at the ${siteInfo.name.toLowerCase()} area. ${heard}.`}
            pvLabel={`Pressure-volume loop of the left ventricle: end-diastolic volume ${lesion.p.edv} ml, end-systolic ${lesion.p.esv} ml, peak pressure ${lesion.p.lvPeak} mmHg.`}
          />

          <div className="mu-row">
            <div className="hr-speed" role="group" aria-label="Breathing">
              <button type="button" className="ax-btn ax-btn--ghost hr-speed-btn" aria-pressed={breath === "out"} onClick={() => setBreath("out")}>
                Breathe out
              </button>
              <button type="button" className="ax-btn ax-btn--ghost hr-speed-btn" aria-pressed={breath === "in"} onClick={() => setBreath("in")}>
                Breathe in
              </button>
            </div>
            <div className="hr-speed" role="group" aria-label="Manoeuvre">
              {MOVES.map((m) => (
                <button key={m.id} type="button" className="ax-btn ax-btn--ghost hr-speed-btn" aria-pressed={move === m.id} onClick={() => setMove(m.id)} title={m.what || undefined}>
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          {quiz && !hidden && (
            <p className={right ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
              {right ? `Right: ${lesion.name}.` : `You chose ${lesionById(quiz.answer!).name}; it is ${lesion.name}.`} Score {quiz.score} of {quiz.asked}.
            </p>
          )}
          {hidden && (
            <div className="sg-answers" role="group" aria-label="Choose the murmur">
              {quiz.options.map((o) => (
                <button key={o} type="button" className="ax-btn ax-btn--ghost sg-answer hr-answer" onClick={() => answer(o)}>
                  {lesionById(o).name}
                </button>
              ))}
            </div>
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
                ? "Simulated sound: follows the manoeuvres and breathing exactly."
                : hasHeartClip(id) && !hidden
                  ? `Real recording from the ${siteInfo.name.toLowerCase()} post of a child with this murmur pattern (CirCor DigiScope).${move !== "rest" || breath === "in" ? " Manoeuvres and breathing change the simulated sound only." : ""}`
                  : hidden
                    ? hasHeartClip(id)
                      ? "Real recording."
                      : "Simulated sound."
                    : "No recording of this lesion yet, so you hear the simulated sound."}
            </p>
          </div>
          <div className="ob-controls">
            <button type="button" className={listening ? "ax-btn ax-btn--ghost" : "ax-btn ax-btn--primary"} aria-pressed={listening} onClick={toggleListen}>
              {listening ? "Mute" : "Listen"}
            </button>
            <button type="button" className="ax-btn ax-btn--ghost" onClick={togglePlay} aria-pressed={!playing}>
              {playing ? "Pause" : "Play"}
            </button>
            {!hidden && (
              <button type="button" className={listening ? "ax-btn ax-btn--primary" : "ax-btn ax-btn--ghost"} onClick={deal}>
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
          {(["front", "inside"] as const).map((k) => (
            <button key={k} type="button" className="ax-rail-btn" aria-pressed={view.kind === k} onClick={() => setView((v) => ({ kind: k, at: v.at + 1 }))}>
              {k === "front" ? "Front" : "Angle"}
            </button>
          ))}
          <button type="button" className="ax-rail-btn" aria-pressed={labels} onClick={() => setLabels((l) => !l)}>
            Labels
          </button>
        </div>
      </section>

      <aside className="ax-side ob-side" id="mu-notes" tabIndex={-1} aria-label="Notes">
        <div className="axn ob-notes">
          {hidden ? (
            <header>
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">Press Listen, then move the stethoscope: where is it loudest? Is it in systole (after S1) or diastole (after S2)? Try breathing in, handgrip and Valsalva. Then pick the answer.</p>
              <p className="axn-lead">{lesion.vignette}</p>
            </header>
          ) : (
            <>
              <header>
                <h2 className="axn-name">{lesion.name}</h2>
                <p className="axn-meta">{lesion.timing}</p>
                <p className="axn-draft">Draft notes, pending clinical review</p>
              </header>
              <section className="axn-sec">
                <h3 className="axn-h">At the bedside</h3>
                <dl className="axn-dl">
                  <div className="axn-row">
                    <dt>Loudest</dt>
                    <dd>{SITES.find((s) => s.id === lesion.best)!.where}</dd>
                  </div>
                  {lesion.radiates && (
                    <div className="axn-row">
                      <dt>Radiates</dt>
                      <dd>{lesion.radiates}</dd>
                    </div>
                  )}
                  <div className="axn-row">
                    <dt>Character</dt>
                    <dd>{lesion.character}</dd>
                  </div>
                  <div className="axn-row">
                    <dt>Pulse</dt>
                    <dd>{lesion.pulse}</dd>
                  </div>
                  {Object.keys(lesion.moves).length > 0 && (
                    <div className="axn-row">
                      <dt>Manoeuvres</dt>
                      <dd>
                        {(Object.entries(lesion.moves) as [Move, number][])
                          .map(([m, f]) => `${MOVES.find((x) => x.id === m)!.name}: ${f > 1 ? "louder" : "softer"}`)
                          .join("; ")}
                      </dd>
                    </div>
                  )}
                </dl>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Findings</h3>
                <ul className="axn-clinical">
                  {lesion.findings.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </section>
              {lesion.causes.length > 0 && (
                <section className="axn-sec">
                  <h3 className="axn-h">Causes</h3>
                  <ul className="axn-clinical">
                    {lesion.causes.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                </section>
              )}
              <section className="axn-sec">
                <h3 className="axn-h">Exam clue</h3>
                <p className="axn-lead">{lesion.clue}</p>
              </section>
              <section className="axn-sec">
                <h3 className="axn-h">Reading the charts</h3>
                <ul className="axn-clinical">
                  <li>Wiggers diagram: lavender is the left ventricle, red the aorta, yellow the left atrium. Shading marks a pressure gradient across a narrowed valve.</li>
                  <li>Under it, the phonocardiogram at the chosen post: white lines are heart sounds, blue hatching is the murmur.</li>
                  <li>The loop on the right is the left ventricle&apos;s pressure against its volume; the white dot follows the beat.</li>
                  <li>Keys 1–4 move the stethoscope; space pauses.</li>
                </ul>
              </section>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
