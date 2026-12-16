"use client";

// Full notes for the structure the feed is on: the right column on desktop, a sheet on
// phones. Muscles read origin / insertion / nerve / action; vessels their course; bones
// and organs their landmarks; then relations, surface anatomy and clinical points.

import { forwardRef } from "react";
import { entryById, NOTE_LABELS, notesFor, REGIONS } from "../../../lib/anatomy/catalog";
import { SYSTEM_SINGULAR } from "./Browse";
import Glyph from "./Glyph";
import { useAnatomy } from "./state";

const Notes = forwardRef<HTMLHeadingElement, { onQuiz: () => void; onClose?: () => void; xray?: boolean }>(function Notes({ onQuiz, onClose, xray }, headingRef) {
  const { state, dispatch } = useAnatomy();
  const entry = state.selected ? entryById(state.selected.id) : undefined;

  if (!entry) {
    return (
      <div className="axn axn--empty">
        <h2 className="axn-name" ref={headingRef} tabIndex={-1}>
          Notes
        </h2>
        <p className="axn-lead">Pick a structure to read its attachments, supply, landmarks and the clinical points exams ask about.</p>
        <p className="axn-lead">Step through with the arrow keys, scroll over the body, or tap any part of it.</p>
        {onClose && (
          <button type="button" className="ax-btn ax-btn--ghost axn-close" onClick={onClose}>
            Close
          </button>
        )}
      </div>
    );
  }

  const notes = notesFor(entry.id);
  const labels = NOTE_LABELS[entry.system];
  const region = REGIONS.find((r) => r.id === entry.region)?.name;
  const side = state.selected?.side;
  const hidden = state.hidden.includes(entry.id);

  return (
    <article className="axn" aria-labelledby="axn-name">
      <header className="axn-head">
        <h2 className="axn-name" id="axn-name" ref={headingRef} tabIndex={-1}>
          {entry.name}
        </h2>
        <p className="axn-meta">
          {entry.parent ? `Part of the ${entryById(entry.parent)?.name.toLowerCase()}` : `${region} · ${SYSTEM_SINGULAR[entry.system]}`}
          {entry.paired ? (side ? ` · ${side} side` : " · both sides") : ""}
          {entry.sex !== "both" ? ` · ${entry.sex} body` : ""}
        </p>
        <p className="axn-draft">Draft notes, pending clinical review</p>
      </header>

      {notes ? (
        <>
          <p className="axn-lead">{notes.summary}</p>
          {notes.landmarks.length > 0 && (
            <section className="axn-sec" aria-label={labels.landmarks}>
              <dl className="axn-dl">
                {notes.landmarks.map((l) => (
                  <div key={l.name} className="axn-row">
                    <dt>{l.name}</dt>
                    <dd>{l.detail}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          <section className="axn-sec">
            <h3 className="axn-h">{labels.joins}</h3>
            <p>{notes.joins}</p>
          </section>
          {notes.feel && (
            <section className="axn-sec">
              <h3 className="axn-h">Find it on yourself</h3>
              <p>{notes.feel}</p>
            </section>
          )}
          {notes.clinical.length > 0 && (
            <section className="axn-sec">
              <h3 className="axn-h">Clinical</h3>
              <ul className="axn-clinical">
                {notes.clinical.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        <p className="axn-lead axn-pending">
          Notes for this structure are not written yet. You can still find it, isolate it and quiz yourself on where it sits.
        </p>
      )}

      <div className="axn-actions">
        <button type="button" className="ax-btn ax-btn--ghost" onClick={() => dispatch({ type: hidden ? "show" : "hide", id: entry.id })}>
          <Glyph name={hidden ? "show" : "hide"} size={18} />
          {hidden ? "Show" : "Hide"}
        </button>
        <button type="button" className="ax-btn ax-btn--ghost" onClick={() => dispatch({ type: "isolate", id: entry.id })}>
          <Glyph name="isolate" size={18} />
          Isolate
        </button>
        <button type="button" className="ax-btn ax-btn--primary" onClick={onQuiz}>
          Quiz me
        </button>
        {xray && (
          <button type="button" className="ax-btn ax-btn--ghost axn-xray" aria-pressed={state.xray} onClick={() => dispatch({ type: "toggleXray" })}>
            <Glyph name="xray" size={18} />
            X-ray {state.xray ? "on" : "off"}
          </button>
        )}
      </div>
      {onClose && (
        <button type="button" className="ax-btn ax-btn--ghost axn-close" onClick={onClose}>
          Back to the body
        </button>
      )}
    </article>
  );
});

export default Notes;
