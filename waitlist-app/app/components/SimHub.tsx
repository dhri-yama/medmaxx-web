"use client";

// The simulators hub: a row of subject filters over a compact grid. "All" groups the tools under
// their main subject; a subject shows every tool that serves it. The choice is kept in the URL
// (?subject=surgery) so a link can open straight to one subject.

import Link from "next/link";
import { useEffect, useEffectEvent, useState } from "react";
import { SIMULATORS, SUBJECTS, type Simulator, type SubjectId } from "../../lib/simulators/list";

const NAME = Object.fromEntries(SUBJECTS.map((s) => [s.id, s.name])) as Record<SubjectId, string>;
const count = (id: SubjectId) => SIMULATORS.filter((s) => s.subjects.includes(id)).length;

function Card({ s, under }: { s: Simulator; under: SubjectId }) {
  const also = s.subjects.filter((t) => t !== under);
  return (
    <li className="sh-card" data-ready={s.ready}>
      <p className="sh-tags">{also.length ? `Also ${also.map((t) => NAME[t]).join(", ")}` : ""}</p>
      <h3 className="sh-name">
        {s.ready ? (
          <Link href={s.href} className="sh-link">
            {s.name}
          </Link>
        ) : (
          s.name
        )}
      </h3>
      <p className="sh-line">{s.line}</p>
      <p className="sh-foot">
        <span>{s.share}</span>
        <span className="sh-go" aria-hidden="true">
          {s.ready ? "Open →" : "Coming soon"}
        </span>
      </p>
    </li>
  );
}

export default function SimHub() {
  const [subject, setSubject] = useState<SubjectId | null>(null);

  const readLink = useEffectEvent(() => {
    const q = new URLSearchParams(window.location.search).get("subject");
    if (SUBJECTS.some((s) => s.id === q)) setSubject(q as SubjectId);
  });
  useEffect(() => {
    const raf = requestAnimationFrame(() => readLink());
    return () => cancelAnimationFrame(raf);
  }, []);

  const pick = (id: SubjectId | null) => {
    setSubject(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("subject", id);
    else url.searchParams.delete("subject");
    window.history.replaceState(null, "", url);
    // If the bar is pinned (list scrolled), bring the start of the list back into view.
    const bar = document.querySelector<HTMLElement>(".sh-filter");
    const start = bar ? bar.parentElement!.offsetTop + bar.offsetTop - 57 : 0;
    if (bar && window.scrollY > start) window.scrollTo({ top: start, behavior: "instant" });
  };

  const groups = subject
    ? [{ id: subject, items: SIMULATORS.filter((s) => s.subjects.includes(subject)) }]
    : SUBJECTS.map((g) => ({ id: g.id, items: SIMULATORS.filter((s) => s.subjects[0] === g.id) })).filter((g) => g.items.length);

  return (
    <>
      <nav className="sh-filter" aria-label="Filter by subject">
        <ul className="sh-chips" role="list">
          <li>
            <button type="button" className="sh-chip" aria-pressed={subject === null} onClick={() => pick(null)}>
              All <span className="sh-count">{SIMULATORS.length}</span>
            </button>
          </li>
          {SUBJECTS.map((s) => (
            <li key={s.id}>
              <button type="button" className="sh-chip" aria-pressed={subject === s.id} onClick={() => pick(s.id)}>
                {s.name} <span className="sh-count">{count(s.id)}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <p className="ax-sr" role="status">
        {subject ? `${groups[0].items.length} simulators for ${NAME[subject]}` : `All ${SIMULATORS.length} simulators`}
      </p>
      {groups.map((g) => (
        <section key={g.id} className="sh-group" aria-labelledby={`sh-${g.id}`}>
          <h2 className="sh-head" id={`sh-${g.id}`}>
            {NAME[g.id]}
          </h2>
          <ul className="sh-grid" role="list">
            {g.items.map((s) => (
              <Card key={s.href} s={s} under={g.id} />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
