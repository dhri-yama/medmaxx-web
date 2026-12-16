"use client";

// Details of the selected bone or organ: what it is, where it sits, landmarks and clinical points.

import type { Ref } from "react";
import { BODY } from "../../../lib/anatomy/body";
import { SYSTEMS, systemOf } from "../../../lib/anatomy/systems";
import { SYSTEM_LABEL } from "../../../lib/anatomy/types";
import BodyLocator from "./BodyLocator";
import { useAnatomy } from "./state";
import { Icon } from "./Toolbar";

const SKULL_IN_BODY = BODY.find((s) => s.id === "skull")?.parts ?? [];

export default function InfoCard({ headingRef }: { headingRef?: Ref<HTMLHeadingElement> }) {
  const { state, dispatch, structures } = useAnatomy();
  const sel = state.selected;
  const item = sel ? structures[sel.index] : null;
  if (!sel || !item) return null;

  const index = sel.index;
  const n = structures.length;
  const prev = structures[(index - 1 + n) % n];
  const next = structures[(index + 1) % n];
  const go = (step: number) => dispatch({ type: "select", pick: { index: (index + step + n) % n, side: null } });

  const system = SYSTEMS.find((s) => s.id === systemOf(item));
  const skull = state.model === "skull";
  // Paired parts are [right, left]: light just the tapped side when we know it.
  const lit = skull
    ? SKULL_IN_BODY
    : item.paired && sel.side
      ? [item.parts[sel.side === "right" ? 0 : 1]].filter(Boolean)
      : item.parts;
  const where = skull ? "Head" : item.group;
  const labels = SYSTEM_LABEL[item.system];

  return (
    <article className="ax-card" aria-labelledby="ax-card-title">
      <div className="ax-card-top">
        <div className="ax-card-titles">
          <p className="ax-kicker">
            {item.group} · {skull ? "Skull" : system?.name ?? "Body"} · {item.paired ? "Paired" : "Single"}
          </p>
          <h2 id="ax-card-title" ref={headingRef} tabIndex={-1}>
            {item.name}
          </h2>
          {sel.side && <p className="ax-sidechip">{sel.side === "right" ? "Right side" : "Left side"}</p>}
        </div>
        <button type="button" className="ax-btn ax-close" aria-label="Close details" onClick={() => dispatch({ type: "select", pick: null })}>
          <Icon name="close" />
          <kbd aria-hidden="true">Esc</kbd>
        </button>
      </div>

      <div className="ax-card-lead">
        <p className="ax-summary">{item.summary}</p>
        <BodyLocator lit={lit} label={where} />
      </div>

      <div className="ax-actions" role="group" aria-label="Actions">
        <button type="button" className="ax-pill" onClick={() => dispatch({ type: "hide", index })}>
          <Icon name="hide" size={16} />
          Hide
        </button>
        <button type="button" className="ax-pill" onClick={() => dispatch({ type: "isolate", index })}>
          <Icon name="isolate" size={16} />
          Isolate
        </button>
        <button type="button" className="ax-pill" onClick={() => dispatch({ type: "setMode", mode: "quiz-name" })}>
          <Icon name="quiz" size={16} />
          Quiz me
        </button>
      </div>

      {item.opens === "skull" && (
        <button type="button" className="ax-primary" onClick={() => dispatch({ type: "setModel", model: "skull" })}>
          Study the skull bone by bone <span aria-hidden="true">→</span>
        </button>
      )}

      {item.feel && (
        <section className="ax-block">
          <h3>Feel it on yourself</h3>
          <p>{item.feel}</p>
        </section>
      )}
      <section className="ax-block">
        <h3>{labels.joins}</h3>
        <p>{item.joins}</p>
      </section>
      {item.landmarks.length > 0 && (
        <section className="ax-block">
          <h3>{labels.landmarks}</h3>
          <dl className="ax-landmarks">
            {item.landmarks.map((l) => (
              <div key={l.name}>
                <dt>{l.name}</dt>
                <dd>{l.detail}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {item.clinical.length > 0 && (
        <section className="ax-block ax-block--clinical">
          <h3>Clinical</h3>
          <ul className="ax-clinical">
            {item.clinical.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}

      <nav className="ax-step" aria-label="Other structures">
        <button type="button" onClick={() => go(-1)}>
          <Icon name="arrowLeft" size={16} />
          <span>
            <span className="ax-step-dir">Previous</span>
            <span className="ax-step-name">{prev.name}</span>
          </span>
        </button>
        <button type="button" onClick={() => go(1)}>
          <span>
            <span className="ax-step-dir">Next</span>
            <span className="ax-step-name">{next.name}</span>
          </span>
          <Icon name="arrowRight" size={16} />
        </button>
      </nav>
    </article>
  );
}
