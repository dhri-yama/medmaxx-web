"use client";

// Biochemistry pathway map: pick an enzyme (on the map or in the list), read its cofactors and
// regulation, then block it to see what builds up, what runs short and which disease, drug or
// toxin does that. "Test me" gives a disorder and asks for the enzyme.

import { useMemo, useState } from "react";
import { blockOf, ENZYMES, enzymeById, nodeById, PATHWAYS, type Block, type PathwayId } from "../../../lib/biochem/pathways";
import PathwayMap from "./PathwayMap";

type Quiz = { target: string; which: number; answer: string | null; score: number; asked: number };
const BLOCKABLE = ENZYMES.flatMap((e) => (e.blocks ?? []).map((b, i) => ({ id: e.id, which: i, block: b }))).filter((x) => x.block.kind === "disease" && !x.block.noQuiz);

function names(ids: string[]) {
  return ids.map((id) => nodeById(id)?.name ?? id).join(", ");
}

function BlockCard({ b }: { b: Block }) {
  return (
    <div className="bc-card" data-kind={b.kind}>
      <p className="bc-card-kind">{b.kind === "disease" ? "Disorder" : b.kind === "drug" ? "Drug or effect" : "Toxin"}</p>
      <h3 className="bc-card-name">{b.name}</h3>
      {b.inheritance && <p className="bt-sub">{b.inheritance}</p>}
      <dl className="bc-effects">
        {b.builds.length > 0 && (
          <div>
            <dt>
              <span className="bc-chip bc-chip--up" aria-hidden="true">
                ↑
              </span>
              Builds up
            </dt>
            <dd>{names(b.builds)}</dd>
          </div>
        )}
        {b.lacks.length > 0 && (
          <div>
            <dt>
              <span className="bc-chip bc-chip--down" aria-hidden="true">
                ↓
              </span>
              Runs short
            </dt>
            <dd>{names(b.lacks)}</dd>
          </div>
        )}
      </dl>
      <ul className="axn-clinical">
        {b.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      {b.clue && (
        <p className="bc-clue">
          <b>Exam clue:</b> {b.clue}
        </p>
      )}
      {b.treatment && (
        <p className="bt-sub">
          <b>Treatment:</b> {b.treatment}
        </p>
      )}
    </div>
  );
}

export default function BiochemView() {
  const [selected, setSelected] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [which, setWhich] = useState(0);
  const [hidden, setHidden] = useState<Set<PathwayId>>(new Set());
  const [zoomTo, setZoomTo] = useState<{ id: string; at: number } | null>(null);
  const [query, setQuery] = useState("");
  const [quiz, setQuiz] = useState<Quiz | null>(null);

  const enzyme = selected ? enzymeById(selected) : null;
  const block = enzyme && blocked ? blockOf(enzyme, which) : null;
  const asking = quiz !== null && quiz.answer === null;

  const choose = (id: string, fly = false) => {
    if (asking && quiz) {
      const right = id === quiz.target;
      setQuiz({ ...quiz, answer: id, score: quiz.score + (right ? 1 : 0), asked: quiz.asked + 1 });
      setSelected(quiz.target);
      setWhich(quiz.which);
      setBlocked(true);
      if (fly) setZoomTo((z) => ({ id: quiz.target, at: (z?.at ?? 0) + 1 }));
      return;
    }
    if (id === selected) return;
    setSelected(id);
    setBlocked(false);
    setWhich(0);
    if (fly) setZoomTo((z) => ({ id, at: (z?.at ?? 0) + 1 }));
  };
  const deal = () => {
    const pick = BLOCKABLE[Math.floor(Math.random() * BLOCKABLE.length)];
    setQuiz((q) => ({ target: pick.id, which: pick.which, answer: null, score: q?.score ?? 0, asked: q?.asked ?? 0 }));
    setSelected(null);
    setBlocked(false);
  };

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PATHWAYS.map((p) => ({
      ...p,
      enzymes: ENZYMES.filter(
        (e) =>
          e.pathway === p.id &&
          e.short &&
          (!q || e.name.toLowerCase().includes(q) || e.short.toLowerCase().includes(q) || (e.blocks ?? []).some((b) => b.name.toLowerCase().includes(q))),
      ),
    })).filter((p) => p.enzymes.length);
  }, [query]);

  const quizBlock = quiz ? blockOf(enzymeById(quiz.target)!, quiz.which) : null;
  const right = quiz?.answer != null && quiz.answer === quiz.target;
  const label = `Metabolic map. ${enzyme ? `${enzyme.name} selected${block ? `, blocked: ${block.name}` : ""}.` : "No enzyme selected."}`;

  return (
    <div className="ax-app ob-app bc-app">
      <a className="ax-skip" href="#bc-notes">
        Skip to enzyme notes
      </a>

      <nav className="ax-browse ob-rail bc-rail" aria-label="Enzymes">
        <div className="axb">
          <div className="axb-search">
            <label className="axb-search-field">
              <span className="ax-sr">Search enzymes and disorders</span>
              <input type="search" placeholder="G6PD, McArdle, statin…" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
          </div>
          <section className="axb-sec" aria-labelledby="bc-paths">
            <h2 className="axb-h" id="bc-paths">
              Pathways
            </h2>
            <ul className="bc-paths">
              {PATHWAYS.map((p) => (
                <li key={p.id}>
                  <label className="bt-check bc-path">
                    <input
                      type="checkbox"
                      checked={!hidden.has(p.id)}
                      onChange={() =>
                        setHidden((h) => {
                          const n = new Set(h);
                          if (n.has(p.id)) n.delete(p.id);
                          else n.add(p.id);
                          return n;
                        })
                      }
                    />
                    <span className="bc-path-swatch" style={{ background: p.colour }} aria-hidden="true" />
                    <span>{p.name}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
          {list.map((p) => (
            <section key={p.id} className="axb-sec bc-group" aria-label={p.name}>
              <h2 className="axb-h">{p.name}</h2>
              <ul className="bc-enzymes">
                {p.enzymes.map((e) => (
                  <li key={e.id}>
                    <button type="button" className="axb-item bc-enzyme-btn" aria-current={e.id === selected ? "true" : undefined} onClick={() => choose(e.id, true)}>
                      <span>{e.name}</span>
                      <span className="bc-tags">
                        {e.rateLimiting && <span className="bc-tag">RL</span>}
                        {e.blocks?.length ? <span className="bc-tag bc-tag--dx">{e.blocks.length}</span> : null}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="ax-foot">
          <p className="ax-credit">RL: rate-limiting. Numbered tags: linked disorders, drugs or toxins. Notes are drafts pending review.</p>
        </div>
      </nav>

      <section className="ax-feed ob-stage bc-stage" aria-label="Pathway map">
        <PathwayMap selected={selected} onSelect={(id) => choose(id)} block={block} hidden={hidden} zoomTo={zoomTo} label={label} />
        <div className="ax-cap ob-cap bc-cap">
          {asking && quizBlock ? (
            <>
              <h1 className="ax-name">Which enzyme?</h1>
              <p className="ax-meta">
                Tap the enzyme on the map or in the list · score {quiz.score} of {quiz.asked}
              </p>
              <p className="ax-line">
                {quizBlock.features[0]}
                {quizBlock.features[1] ? `. ${quizBlock.features[1]}` : ""}.
              </p>
              <div className="ob-controls">
                <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setQuiz(null)}>
                  Stop the test
                </button>
              </div>
            </>
          ) : enzyme ? (
            <>
              <h1 className="ax-name bc-name">{enzyme.short || enzyme.name}</h1>
              <p className="ax-meta">
                {enzyme.name} · {nodeById(enzyme.from)?.name} → {nodeById(enzyme.to)?.name} · {enzyme.where}
                {enzyme.rateLimiting ? " · rate-limiting" : ""}
              </p>
              {quiz?.answer != null && (
                <p className={right ? "sg-verdict sg-verdict--ok" : "sg-verdict sg-verdict--no"} role="status">
                  {right ? "Right." : `You picked ${enzymeById(quiz.answer)?.name}; it is ${enzyme.name}.`} {quizBlock?.name}. Score {quiz.score} of {quiz.asked}.
                </p>
              )}
              <div className="ob-controls">
                <button type="button" className="ax-btn ax-btn--primary" aria-pressed={blocked} onClick={() => setBlocked((b) => !b)}>
                  {blocked ? "Unblock" : "Block it"}
                </button>
                {blocked && (enzyme.blocks?.length ?? 0) > 1 && (
                  <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setWhich((w) => (w + 1) % enzyme.blocks!.length)}>
                    Next disorder ({which + 1} of {enzyme.blocks!.length})
                  </button>
                )}
                <button type="button" className="ax-btn ax-btn--ghost" onClick={deal}>
                  {quiz ? "Next question" : "Test me"}
                </button>
              </div>
            </>
          ) : (
            <>
              <h1 className="ax-name">Pathway map</h1>
              <p className="ax-meta">
                {ENZYMES.filter((e) => e.short).length} enzymes · {BLOCKABLE.length} disorders
              </p>
              <p className="ax-line">Tap an enzyme on an arrow, then block it to see what builds up and what runs short. Drag to move; pinch, scroll or use + and − to zoom.</p>
              <div className="ob-controls">
                <button type="button" className="ax-btn ax-btn--primary" onClick={deal}>
                  Test me
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      <aside className="ax-side ob-side" id="bc-notes" tabIndex={-1} aria-label="Enzyme notes">
        <div className="axn ob-notes">
          {asking ? (
            <header>
              <h2 className="axn-name">Your turn</h2>
              <p className="axn-lead">Find the enzyme whose deficiency causes this. The answer and the full picture appear once you choose.</p>
            </header>
          ) : enzyme ? (
            <>
              <header>
                <h2 className="axn-name">{enzyme.name}</h2>
                <p className="axn-meta">
                  {PATHWAYS.find((p) => p.id === enzyme.pathway)?.name} · {enzyme.where}
                </p>
                <p className="axn-draft">Draft notes, pending review</p>
              </header>
              <dl className="axn-dl">
                <div className="axn-row">
                  <dt>Reaction</dt>
                  <dd>
                    {nodeById(enzyme.from)?.name} {enzyme.reversible ? "⇌" : "→"} {nodeById(enzyme.to)?.name}
                  </dd>
                </div>
                {enzyme.cofactors && (
                  <div className="axn-row">
                    <dt>Needs</dt>
                    <dd>{enzyme.cofactors}</dd>
                  </div>
                )}
                {enzyme.regulation && (
                  <div className="axn-row">
                    <dt>Control</dt>
                    <dd>{enzyme.regulation}</dd>
                  </div>
                )}
              </dl>
              <section className="axn-sec">
                <h3 className="axn-h">Key facts</h3>
                <ul className="axn-clinical">
                  {enzyme.facts.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </section>
              <section className="axn-sec" aria-live="polite">
                <h3 className="axn-h">{blocked ? "Blocked" : "When it is blocked"}</h3>
                {blocked && block ? (
                  <BlockCard b={block} />
                ) : enzyme.blocks?.length ? (
                  <ul className="bc-blocks">
                    {enzyme.blocks.map((b, i) => (
                      <li key={b.name}>
                        <button
                          type="button"
                          className="axb-item"
                          onClick={() => {
                            setWhich(i);
                            setBlocked(true);
                          }}
                        >
                          {b.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="bt-sub">No commonly examined deficiency. Block it anyway to see the effect on the map.</p>
                )}
              </section>
            </>
          ) : (
            <header>
              <h2 className="axn-name">How to read the map</h2>
              <p className="axn-lead">Arrows run from substrate to product; double heads are reversible. Lavender pills are enzymes; RL marks the rate-limiting step; a dot means a disorder, drug or toxin is linked.</p>
              <p className="axn-lead">
                A blocked enzyme marks metabolites with <b>↑</b> (builds up) and <b>↓</b> (runs short).
              </p>
            </header>
          )}
        </div>
      </aside>
    </div>
  );
}
