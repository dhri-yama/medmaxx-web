"use client";

import { Component, useCallback, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { BONES, SKULL_FACTS, type View } from "../../../lib/anatomy/skull";
import BodyLocator from "./BodyLocator";
import type { Pick } from "./SkullScene";

// The 3D scene only runs in the browser.
const SkullScene = dynamic(() => import("./SkullScene"), { ssr: false });

// If WebGL is unavailable, show a note instead of breaking the page.
class Quiet extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const VIEW_BUTTONS: { name: View; label: string }[] = [
  { name: "front", label: "Front" },
  { name: "side", label: "Side" },
  { name: "back", label: "Back" },
  { name: "base", label: "Base" },
];

const sideLabel = (side: Pick["side"]) => (side ? ` (${side})` : "");

export default function AnatomyView() {
  const [selected, setSelected] = useState<Pick | null>(null);
  const [hover, setHover] = useState<{ pick: Pick; x: number; y: number } | null>(null);
  const [view, setView] = useState<{ name: View | "start"; at: number }>({ name: "start", at: 0 });
  const [explode, setExplode] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  const onHover = useCallback((pick: Pick | null, x: number, y: number) => {
    setHover(pick && pick.bone >= 0 ? { pick, x, y } : null);
  }, []);
  // Choosing a bone (or going back) also clears the hover highlight, since the
  // element under the pointer may disappear without a mouseleave.
  const choose = useCallback((pick: Pick | null) => {
    setSelected(pick && pick.bone >= 0 ? pick : null);
    setHover(null);
  }, []);
  const onReady = useCallback(() => setStatus("ready"), []);
  const onError = useCallback(() => setStatus("failed"), []);

  const bone = selected ? BONES[selected.bone] : null;
  const index = selected?.bone ?? -1;
  const go = (step: number) => choose({ bone: (index + step + BONES.length) % BONES.length, side: null });

  const fallback = <p className="ax-note">The 3D skull needs WebGL, which this browser has turned off.</p>;

  return (
    <>
      <header className="ax-head">
        <span className="badge">Anatomy · Skull</span>
        <h1>Explore the skull</h1>
        <p>Drag to turn it. Tap any bone to see what it is, what passes through it, and what goes wrong with it.</p>
      </header>

      <div className="ax-stage">
        <div className="ax-canvas">
          <Quiet fallback={fallback}>
            <SkullScene
              hover={hover?.pick.bone ?? -1}
              selected={index}
              selectedSide={selected?.side ?? null}
              view={view}
              explode={explode}
              onHover={onHover}
              onPick={choose}
              onReady={onReady}
              onError={onError}
            />
          </Quiet>
          {status === "loading" && <p className="ax-note">Loading the skull…</p>}
          {status === "failed" && <p className="ax-note">The skull could not be loaded. Please reload the page.</p>}
          {hover && hover.x >= 0 && (
            <span className="ax-tip" style={{ left: hover.x, top: hover.y }} aria-hidden="true">
              {BONES[hover.pick.bone].name}
              {sideLabel(hover.pick.side)}
            </span>
          )}
          {bone && selected && (
            <button
              type="button"
              className="ax-picked"
              onClick={() => document.getElementById("ax-notes")?.scrollIntoView({ behavior: "smooth", block: "start" })}>
              {bone.name}
              {sideLabel(selected.side)} · Read about it ↓
            </button>
          )}
          <div className="ax-controls">
            <div className="ax-views" role="group" aria-label="Turn the skull">
              {VIEW_BUTTONS.map((v) => (
                <button key={v.name} type="button" onClick={() => setView({ name: v.name, at: Date.now() })}>
                  {v.label}
                </button>
              ))}
            </div>
            <button type="button" className="ax-toggle" aria-pressed={explode} onClick={() => setExplode((e) => !e)}>
              {explode ? "Put together" : "Pull apart"}
            </button>
          </div>
        </div>

        <aside className="ax-panel" id="ax-notes" aria-live="polite">
          {bone && selected ? (
            <article className="ax-bone" key={bone.id}>
              <button type="button" className="ax-back" onClick={() => choose(null)}>
                ← All bones
              </button>
              <div className="ax-bone-top">
                <div>
                  <p className="ax-kicker">
                    {bone.region === "cranium" ? "Cranium" : "Face"} · {bone.paired ? "Paired" : "Single"}
                  </p>
                  <h2>
                    {bone.name}
                    {selected.side && <span className="ax-side"> {selected.side}</span>}
                  </h2>
                </div>
                <BodyLocator label="Head" />
              </div>
              <p className="ax-summary">{bone.summary}</p>

              {bone.feel && (
                <section>
                  <h3>Feel it on yourself</h3>
                  <p>{bone.feel}</p>
                </section>
              )}
              <section>
                <h3>Meets</h3>
                <p>{bone.joins}</p>
              </section>
              <section>
                <h3>Openings and landmarks</h3>
                <dl className="ax-landmarks">
                  {bone.landmarks.map((l) => (
                    <div key={l.name}>
                      <dt>{l.name}</dt>
                      <dd>{l.detail}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              <section>
                <h3>Clinical</h3>
                <ul className="ax-clinical">
                  {bone.clinical.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </section>

              <nav className="ax-step" aria-label="Other bones">
                <button type="button" onClick={() => go(-1)}>
                  ← {BONES[(index - 1 + BONES.length) % BONES.length].name}
                </button>
                <button type="button" onClick={() => go(1)}>
                  {BONES[(index + 1) % BONES.length].name} →
                </button>
              </nav>
            </article>
          ) : (
            <div className="ax-index">
              <div className="ax-bone-top">
                <p className="ax-summary">
                  The adult skull has {SKULL_FACTS.total} bones: {SKULL_FACTS.cranium} make the cranium around the
                  brain, and {SKULL_FACTS.face} make the face. All but the mandible are locked together by sutures.
                </p>
                <BodyLocator label="Head" />
              </div>
              {(["cranium", "face"] as const).map((region) => (
                <section key={region}>
                  <h3>{region === "cranium" ? `Cranium · ${SKULL_FACTS.cranium}` : `Face · ${SKULL_FACTS.face}`}</h3>
                  <ul className="ax-list">
                    {BONES.map((b, i) =>
                      b.region === region ? (
                        <li key={b.id}>
                          <button
                            type="button"
                            onClick={() => choose({ bone: i, side: null })}
                            onMouseEnter={() => setHover({ pick: { bone: i, side: null }, x: -999, y: -999 })}
                            onMouseLeave={() => setHover(null)}>
                            {b.name}
                            {b.paired && <span>×2</span>}
                          </button>
                        </li>
                      ) : null,
                    )}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </aside>
      </div>

      <p className="ax-credit">
        3D model:{" "}
        <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" target="_blank" rel="noreferrer">
          BodyParts3D
        </a>
        , © The Database Center for Life Science, licensed under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
          CC BY 4.0
        </a>
        ; converted to dots. Draft content, pending clinical review.
      </p>
    </>
  );
}
