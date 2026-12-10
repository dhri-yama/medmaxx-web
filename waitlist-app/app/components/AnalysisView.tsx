"use client";

import { Fragment, useState, useSyncExternalStore } from "react";
import {
  EXAMS,
  analysis,
  paperKey,
  paperLabel,
  subjectName,
  type ExamKey,
  type Row,
} from "../../lib/analysis";

type Mode = "subjects" | "topics" | "mylist" | "repeats";
type SortBy = "name" | "avg" | "asked" | "delta" | `p:${string}`;
type Asked = "any" | "half" | "all";
type Kind = "subjects" | "topics";

const TOPICS_PER_SUBJECT = 10;
const PIN_KEY = "medmaxx-analysis-pins-v1";

type Stat = {
  row: Row;
  id: string;
  name: string;
  subject: string;
  kind: "subject" | "topic";
  avg: number;
  asked: number;
  delta: number;
};

/* ---------- small helpers ---------- */

function fmt(n: number): string {
  return n === 0 ? "–" : n >= 10 ? n.toFixed(0) : n.toFixed(1);
}

function signed(n: number): string {
  if (Math.abs(n) < 0.05) return "0.0";
  return `${n > 0 ? "+" : "−"}${Math.abs(n).toFixed(1)}`;
}

function paperHead(p: string): [string, string] {
  const m = /^(May|Nov)\s(\d{4})$/.exec(p);
  return m ? [m[1], `’${m[2].slice(2)}`] : [p, ""];
}

function heat(v: number, max: number): string {
  if (v <= 0) return "transparent";
  const a = 0.1 + 0.6 * Math.sqrt(v / max);
  return `rgb(63 193 171 / ${a.toFixed(2)})`;
}

function toStat(row: Row, selected: string[], id: string, name: string, kind: Stat["kind"]): Stat {
  const vals = selected.map((p) => row.perPaper[p] ?? 0);
  const avg = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
  const asked = vals.filter((v) => v > 0).length;
  const latest = vals.length ? vals[vals.length - 1] : 0;
  return { row, id, name, subject: row.subjectId, kind, avg, asked, delta: latest - avg };
}

function sorter(by: SortBy, dir: 1 | -1) {
  return (a: Stat, b: Stat) => {
    let d: number;
    if (by === "name") d = a.name.localeCompare(b.name);
    else if (by === "avg") d = a.avg - b.avg;
    else if (by === "asked") d = a.asked - b.asked || a.avg - b.avg;
    else if (by === "delta") d = a.delta - b.delta;
    else d = (a.row.perPaper[by.slice(2)] ?? 0) - (b.row.perPaper[by.slice(2)] ?? 0);
    return d * dir || b.avg - a.avg;
  };
}

/* ---------- pinned items, kept in this browser ---------- */

function subscribePins(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener("medmaxx-pins", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("medmaxx-pins", cb);
  };
}
const readPins = () => localStorage.getItem(PIN_KEY) ?? "[]";
const noPins = () => "[]";

function writePins(ids: string[]) {
  try {
    localStorage.setItem(PIN_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event("medmaxx-pins"));
  } catch {
    /* storage blocked: pins just won't persist */
  }
}

/* ---------- inspector: one row, paper by paper ---------- */

function Inspector({
  stat,
  papers,
  off,
  examLabel,
  pinned,
  onPin,
  hovering,
}: {
  stat: Stat;
  papers: string[];
  off: string[];
  examLabel: string;
  pinned: boolean;
  onPin: () => void;
  hovering: boolean;
}) {
  const vals = papers.map((p) => stat.row.perPaper[p] ?? 0);
  const max = Math.max(1, ...vals);
  const peakIdx = vals.reduce((best, v, i) => (off.includes(papers[i]) || v <= vals[best] ? best : i), 0);
  const peak = vals[peakIdx];
  return (
    <section className="card inspector" aria-label="Selected row">
      <div className="card-top">
        <div>
          <h2>{stat.name}</h2>
          <p className="card-sub">
            {stat.kind === "topic" ? `${subjectName(stat.subject)} · topic` : "Subject"} ·{" "}
            {hovering ? "previewing" : "selected"}
          </p>
        </div>
        <button className="pin-btn" aria-pressed={pinned} onClick={onPin}>
          <Star filled={pinned} />
          {pinned ? "Pinned" : "Pin"}
        </button>
      </div>

      <dl className="facts">
        <div>
          <dt>Avg share</dt>
          <dd>{stat.avg.toFixed(1)}%</dd>
        </div>
        <div>
          <dt>Asked in</dt>
          <dd>
            {stat.asked}/{papers.length - off.length}
          </dd>
        </div>
        <div>
          <dt>Peak</dt>
          <dd>{peak > 0 ? `${peak.toFixed(1)}%` : "–"}</dd>
        </div>
        <div>
          <dt>Latest vs avg</dt>
          <dd className={stat.delta > 0.05 ? "up" : stat.delta < -0.05 ? "down" : ""}>{signed(stat.delta)}</dd>
        </div>
      </dl>

      <div className="bars" role="img" aria-label={`${stat.name}: share of ${examLabel} by paper`}>
        {papers.map((p, i) => {
          const v = vals[i];
          const dim = off.includes(p);
          return (
            <div className={`bar${dim ? " dim" : ""}${i === peakIdx && !dim && v > 0 ? " peak" : ""}`} key={p}>
              <span className="bar-val">{v ? fmt(v) : "–"}</span>
              <span className="bar-plot">
                <span className="bar-fill" style={{ height: `${(v / max) * 100}%` }} />
              </span>
              <span className="bar-lbl">{paperHead(p).join(" ")}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- coverage: how few subjects/topics does it take? ---------- */

function Coverage({
  kind,
  setKind,
  list,
  n,
  setN,
  examLabel,
  applied,
  onApply,
}: {
  kind: Kind;
  setKind: (k: Kind) => void;
  list: Stat[];
  n: number;
  setN: (n: number) => void;
  examLabel: string;
  applied: boolean;
  onApply: () => void;
}) {
  const sorted = [...list].sort((a, b) => b.avg - a.avg);
  const total = sorted.reduce((s, x) => s + x.avg, 0) || 1;
  const cum = sorted.reduce<number[]>((acc, x) => [...acc, (acc[acc.length - 1] ?? 0) + (x.avg / total) * 100], []);
  const len = sorted.length;
  const k = Math.min(Math.max(1, n), len);
  const at = cum[k - 1] ?? 0;
  const pts = cum.map((c, i) => `${((i + 1) / len) * 100},${100 - c}`).join(" ");
  const reach = (target: number) => Math.max(1, cum.findIndex((c) => c >= target) + 1);
  const noun = kind === "subjects" ? "subject" : "topic";

  const fromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setN(Math.round(((e.clientX - r.left) / r.width) * len));
  };

  return (
    <section className="card coverage" aria-label="Coverage planner">
      <div className="card-top">
        <div>
          <h2>Coverage</h2>
          <p className="card-sub">How much of the exam the biggest few cover</p>
        </div>
        <div className="seg small" role="tablist" aria-label="Coverage by">
          {(["subjects", "topics"] as const).map((v) => (
            <button key={v} role="tab" aria-selected={kind === v} onClick={() => setKind(v)}>
              {v === "subjects" ? "Subjects" : "Topics"}
            </button>
          ))}
        </div>
      </div>

      <p className="cov-line">
        Top <strong>{k}</strong> {noun}
        {k === 1 ? "" : "s"} cover <strong>{at.toFixed(0)}%</strong> of {examLabel}
      </p>

      <div
        className="curve"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => e.buttons === 1 && fromPointer(e)}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" y1="50" x2="100" y2="50" className="grid" />
          <line x1="0" y1="20" x2="100" y2="20" className="grid" />
          <polygon points={`0,100 ${pts} 100,100`} className="area" />
          <polyline points={`0,100 ${pts}`} className="line" />
          <line x1={(k / len) * 100} y1="0" x2={(k / len) * 100} y2="100" className="marker" />
        </svg>
        <span className="tick" style={{ top: "50%" }}>
          50%
        </span>
        <span className="tick" style={{ top: "20%" }}>
          80%
        </span>
        <span className="dot" style={{ left: `${(k / len) * 100}%`, top: `${100 - at}%` }} />
      </div>

      <input
        className="range"
        type="range"
        min={1}
        max={len}
        value={k}
        onChange={(e) => setN(Number(e.target.value))}
        aria-label={`Number of ${noun}s`}
        aria-valuetext={`Top ${k} ${noun}s cover ${at.toFixed(0)} percent`}
      />

      <div className="cov-actions">
        <button className="chip" onClick={() => setN(reach(50))}>
          Reach 50% · {reach(50)}
        </button>
        <button className="chip" onClick={() => setN(reach(80))}>
          Reach 80% · {reach(80)}
        </button>
        <button className="btn" onClick={onApply}>
          {applied ? "Show everything" : `Show only these ${k} in the table`}
        </button>
      </div>
    </section>
  );
}

function Star({ filled }: { filled: boolean }) {
  return (
    <svg className="star" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="m10 2.6 2.3 4.7 5.2.8-3.8 3.6.9 5.1L10 14.3 5.4 16.8l.9-5.1L2.5 8.1l5.2-.8z"
        fill={filled ? "currentColor" : "none"}
      />
    </svg>
  );
}

/* ---------- the page ---------- */

export default function AnalysisView() {
  const [exam, setExam] = useState<ExamKey>("NEET_PG");
  const [mode, setMode] = useState<Mode>("subjects");
  const [query, setQuery] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [asked, setAsked] = useState<Asked>("any");
  const [off, setOff] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortBy>("avg");
  const [dir, setDir] = useState<1 | -1>(-1);
  const [open, setOpen] = useState<string[]>([]);
  const [more, setMore] = useState<string[]>([]);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [hoverCol, setHoverCol] = useState<string | null>(null);
  const [covKind, setCovKind] = useState<Kind>("subjects");
  const [covN, setCovN] = useState({ subjects: 5, topics: 25 });
  const [topN, setTopN] = useState<{ kind: Kind; n: number } | null>(null);

  const pinsRaw = useSyncExternalStore(subscribePins, readPins, noPins);
  const pins: string[] = JSON.parse(pinsRaw);
  const togglePin = (id: string) => writePins(pins.includes(id) ? pins.filter((x) => x !== id) : [...pins, id]);

  const data = analysis.exams[exam];
  const examLabel = EXAMS.find((e) => e.key === exam)!.label;
  const papers = [...data.papers].sort((a, b) => paperKey(a) - paperKey(b));
  const selected = papers.filter((p) => !off.includes(p));
  const q = query.trim().toLowerCase();
  const minAsked = asked === "all" ? selected.length : asked === "half" ? Math.ceil(selected.length / 2) : 0;

  const subjectOptions = data.subjects
    .map((s) => s.subjectId)
    .sort((a, b) => subjectName(a).localeCompare(subjectName(b)));
  const topicStats = data.topics.map((t) => toStat(t, selected, t.topicId ?? "", t.topic ?? "", "topic"));
  const subjectStats = data.subjects.map((s) =>
    toStat(s, selected, s.subjectId, subjectName(s.subjectId), "subject"),
  );
  const byId = new Map([...subjectStats, ...topicStats].map((s) => [s.id, s] as const));

  const topIds =
    topN === null
      ? null
      : new Set(
          [...(topN.kind === "subjects" ? subjectStats : topicStats)]
            .sort((a, b) => b.avg - a.avg)
            .slice(0, topN.n)
            .map((s) => s.id),
        );
  const inTop = (s: Stat) => !topIds || topN?.kind !== (s.kind === "subject" ? "subjects" : "topics") || topIds.has(s.id);

  const passes = (s: Stat) =>
    s.asked >= minAsked && (subjectFilter === "all" || s.subject === subjectFilter) && inTop(s);
  const matchesQ = (s: Stat) =>
    !q || s.name.toLowerCase().includes(q) || subjectName(s.subject).toLowerCase().includes(q);

  const sortFn = sorter(sortBy, dir);
  const topicKept = topicStats.filter((t) => t.asked >= minAsked && matchesQ(t));
  const topicsBySubject = new Map(
    Array.from(new Set(topicKept.map((t) => t.subject))).map(
      (id) => [id, topicKept.filter((t) => t.subject === id).sort(sortFn)] as const,
    ),
  );
  const subjectRows = subjectStats
    .filter((s) => {
      if (!(s.asked >= minAsked && (subjectFilter === "all" || s.subject === subjectFilter) && inTop(s))) return false;
      return !q || s.name.toLowerCase().includes(q) || topicsBySubject.has(s.subject);
    })
    .sort(sortFn);
  const flatTopics = topicStats.filter((t) => passes(t) && matchesQ(t)).sort(sortFn);
  const pinnedRows = [...subjectStats, ...topicStats]
    .filter((s) => pins.includes(s.id) && matchesQ(s))
    .sort(sortFn);
  const pinnedCoverage = [...subjectStats, ...topicStats]
    .filter((s) => pins.includes(s.id) && (s.kind === "subject" || !pins.includes(s.subject)))
    .reduce((n, s) => n + s.avg, 0);

  const repeats = analysis.repeats
    .filter((r) => r.first.startsWith(exam) || r.again.startsWith(exam))
    .filter((r) => subjectFilter === "all" || r.subjectId === subjectFilter)
    .filter(
      (r) =>
        !q ||
        r.stem.toLowerCase().includes(q) ||
        r.answer.toLowerCase().includes(q) ||
        subjectName(r.subjectId).toLowerCase().includes(q),
    )
    .map((r) => {
      const [from, to] = paperKey(r.again) < paperKey(r.first) ? [r.again, r.first] : [r.first, r.again];
      return { ...r, from, to };
    })
    .sort((a, b) => paperKey(b.to) - paperKey(a.to));

  const top3 = [...subjectStats].sort((a, b) => b.avg - a.avg).slice(0, 3);
  const top3Share = Math.round(top3.reduce((n, s) => n + s.avg, 0));
  const maxCell = (rows: Stat[]) => Math.max(1, ...rows.flatMap((r) => selected.map((p) => r.row.perPaper[p] ?? 0)));

  const inspected = byId.get(hoverId ?? focusId ?? "") ?? top3[0];

  const sortByKey = (key: SortBy) => {
    if (sortBy === key) setDir((d) => (d === 1 ? -1 : 1));
    else {
      setSortBy(key);
      setDir(key === "name" ? 1 : -1);
    }
  };
  const ariaSort = (key: SortBy) => (sortBy === key ? (dir === 1 ? "ascending" : "descending") : "none");
  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const changeExam = (key: ExamKey) => {
    setExam(key);
    setOff([]);
    setOpen([]);
    setMore([]);
    setSubjectFilter("all");
    setTopN(null);
    setFocusId(null);
  };

  const filtersActive = q || subjectFilter !== "all" || asked !== "any" || off.length > 0 || topN !== null;
  const reset = () => {
    setQuery("");
    setSubjectFilter("all");
    setAsked("any");
    setOff([]);
    setTopN(null);
  };

  const applyCoverage = () => {
    if (topN) setTopN(null);
    else {
      setTopN({ kind: covKind, n: covN[covKind] });
      setMode(covKind);
      setSortBy("avg");
      setDir(-1);
    }
  };

  /* ---- table pieces (plain render helpers, not components) ---- */

  const sortTh = (k: SortBy, children: React.ReactNode, className?: string, col?: string) => (
    <th
      key={k}
      scope="col"
      aria-sort={ariaSort(k)}
      className={`${className ?? ""}${col && hoverCol === col ? " col-hot" : ""}`}
    >
      <button className="th-btn" onClick={() => sortByKey(k)}>
        {children}
        <span className="th-arrow" aria-hidden="true">
          {sortBy === k ? (dir === 1 ? "↑" : "↓") : ""}
        </span>
      </button>
    </th>
  );

  const headRow = (nameLabel: string) => (
    <tr>
      {sortTh("name", nameLabel, "th-name")}
      {papers.map((p) => {
        const [a, b] = paperHead(p);
        return sortTh(
          `p:${p}`,
          <span className="ph">
            <span>{a}</span>
            {b && <span>{b}</span>}
          </span>,
          `th-paper${off.includes(p) ? " th-off" : ""}`,
          p,
        );
      })}
      {sortTh("avg", "Avg %", "th-stat")}
      {sortTh("asked", "Asked", "th-stat")}
      {sortTh("delta", "Latest vs avg", "th-stat")}
    </tr>
  );

  const cells = (s: Stat, max: number) => (
    <>
      {papers.map((p) => {
        const v = s.row.perPaper[p] ?? 0;
        const on = !off.includes(p);
        return (
          <td
            key={p}
            className={`cell${on ? "" : " cell-off"}${hoverCol === p ? " col-hot" : ""}`}
            style={on ? { background: heat(v, max) } : undefined}
            onMouseEnter={() => setHoverCol(p)}
            title={`${s.name} · ${paperLabel(`${examLabel} ${p}`)}: ${v ? v.toFixed(1) + "%" : "not asked"}`}
          >
            {fmt(v)}
          </td>
        );
      })}
      <td className="num strong">{s.avg.toFixed(1)}</td>
      <td className="num">
        {s.asked}/{selected.length}
      </td>
      <td className={`num delta ${s.delta > 0.05 ? "up" : s.delta < -0.05 ? "down" : ""}`}>{signed(s.delta)}</td>
    </>
  );

  const rowHandlers = (s: Stat) => ({
    onMouseEnter: () => setHoverId(s.id),
    onMouseLeave: () => {
      setHoverId(null);
      setHoverCol(null);
    },
    onClick: (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      setFocusId(s.id);
    },
  });
  const rowClass = (s: Stat, base: string) => `${base}${focusId === s.id ? " is-focus" : ""}`;

  const starBtn = (s: Stat) => (
    <button
      className="star-btn"
      aria-pressed={pins.includes(s.id)}
      aria-label={`${pins.includes(s.id) ? "Unpin" : "Pin"} ${s.name}`}
      onClick={() => togglePin(s.id)}
    >
      <Star filled={pins.includes(s.id)} />
    </button>
  );

  const topicRow = (t: Stat, max: number, flat = false) => (
    <tr className={rowClass(t, `topic${flat ? " flat" : ""}`)} key={t.id} {...rowHandlers(t)}>
      <th scope="row" className="name">
        <div className="namewrap">
          <span className="tname">
            {t.name}
            {flat && <span className="sub">{subjectName(t.subject)}</span>}
          </span>
          {starBtn(t)}
        </div>
      </th>
      {cells(t, max)}
    </tr>
  );

  const empty = (
    <div className="empty">
      <p>Nothing matches these filters.</p>
      <button className="link" onClick={reset}>
        Clear filters
      </button>
    </div>
  );

  const tabs = [
    ["subjects", "Subjects"],
    ["topics", "All topics"],
    ["mylist", `My list${pins.length ? ` (${pins.length})` : ""}`],
    ["repeats", "Repeated questions"],
  ] as const;

  return (
    <div className="an-wrap">
      <header className="an-head">
        <h1>Past year analysis</h1>
        <p>
          Which subjects and topics each exam leans on, paper by paper. Hover any row to inspect it, drag the coverage
          curve to see how little can cover how much, and pin what you want to study.
        </p>
      </header>

      <div className="toolbar">
        <div className="seg" role="tablist" aria-label="Exam">
          {EXAMS.map((e) => (
            <button key={e.key} role="tab" aria-selected={exam === e.key} onClick={() => changeExam(e.key)}>
              {e.label}
            </button>
          ))}
        </div>

        <label className="field search">
          <span className="sr">Search</span>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="9" cy="9" r="5.5" />
            <path d="M13.5 13.5 17 17" />
          </svg>
          <input
            type="search"
            placeholder={mode === "repeats" ? "Search questions" : "Search subjects or topics"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <label className="field select">
          <span className="lbl">Subject</span>
          <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
            <option value="all">All subjects</option>
            {subjectOptions.map((id) => (
              <option key={id} value={id}>
                {subjectName(id)}
              </option>
            ))}
          </select>
        </label>

        {mode !== "repeats" && (
          <label className="field select">
            <span className="lbl">Asked in</span>
            <select value={asked} onChange={(e) => setAsked(e.target.value as Asked)}>
              <option value="any">Any paper</option>
              <option value="half">At least half</option>
              <option value="all">Every paper</option>
            </select>
          </label>
        )}
      </div>

      {mode !== "repeats" && (
        <div className="papers" role="group" aria-label="Papers included">
          <span className="lbl">Papers</span>
          <div className="chips">
            {papers.map((p) => (
              <button key={p} className="chip" aria-pressed={!off.includes(p)} onClick={() => toggle(off, setOff, p)}>
                {p}
              </button>
            ))}
          </div>
          <div className="quick">
            <button className="link" onClick={() => setOff([])}>
              All
            </button>
            <button className="link" onClick={() => setOff(papers.slice(0, Math.max(0, papers.length - 3)))}>
              Last 3
            </button>
          </div>
        </div>
      )}

      {selected.length > 0 && mode !== "repeats" && (
        <div className="panels">
          <Coverage
            kind={covKind}
            setKind={setCovKind}
            list={covKind === "subjects" ? subjectStats : topicStats}
            n={covN[covKind]}
            setN={(n) => setCovN((c) => ({ ...c, [covKind]: n }))}
            examLabel={examLabel}
            applied={topN !== null && topN.kind === covKind && topN.n === covN[covKind]}
            onApply={applyCoverage}
          />
          <Inspector
            stat={inspected}
            papers={papers}
            off={off}
            examLabel={examLabel}
            pinned={pins.includes(inspected.id)}
            onPin={() => togglePin(inspected.id)}
            hovering={hoverId !== null}
          />
        </div>
      )}

      <div className="summary" aria-live="polite">
        {mode === "repeats" ? (
          <p>
            <strong>{repeats.length}</strong> question{repeats.length === 1 ? "" : "s"} asked once, then again in a
            later {examLabel} paper.
          </p>
        ) : selected.length === 0 ? (
          <p>Select at least one paper to see the numbers.</p>
        ) : (
          <p>
            Across {selected.length} paper{selected.length === 1 ? "" : "s"}, {subjectName(top3[0].subject)},{" "}
            {subjectName(top3[1].subject)} and {subjectName(top3[2].subject)} carry <strong>{top3Share}%</strong> of{" "}
            {examLabel}.
            {topN && (
              <>
                {" "}
                Showing the top {topN.n} {topN.kind}.
              </>
            )}
            {filtersActive && (
              <>
                {" "}
                <button className="link" onClick={reset}>
                  Clear filters
                </button>
              </>
            )}
          </p>
        )}
      </div>

      <div className="tabs" role="tablist" aria-label="View">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={mode === k} onClick={() => setMode(k)}>
            {label}
          </button>
        ))}
      </div>

      {mode === "subjects" && (
        <div className="tablewrap">
          {subjectRows.length === 0 ? (
            empty
          ) : (
            <table className="heat" onMouseLeave={() => setHoverCol(null)}>
              <thead>{headRow("Subject")}</thead>
              <tbody>
                {subjectRows.map((s) => {
                  const topics = topicsBySubject.get(s.subject) ?? [];
                  const isOpen =
                    open.includes(s.id) || (q !== "" && topics.length > 0 && !s.name.toLowerCase().includes(q));
                  const shown = more.includes(s.id) || q !== "" ? topics : topics.slice(0, TOPICS_PER_SUBJECT);
                  const tmax = maxCell(topics);
                  return (
                    <Fragment key={s.id}>
                      <tr className={rowClass(s, "subj")} {...rowHandlers(s)}>
                        <th scope="row" className="name">
                          <div className="namewrap">
                            <button
                              className="row-btn"
                              aria-expanded={isOpen}
                              onClick={() => {
                                toggle(open, setOpen, s.id);
                                setFocusId(s.id);
                              }}
                            >
                              <svg className="caret" viewBox="0 0 12 12" aria-hidden="true">
                                <path d="M4 2.5 8 6 4 9.5" />
                              </svg>
                              <span>{s.name}</span>
                              <span className="count" title="Topics in this subject">
                                {topics.length}
                              </span>
                            </button>
                            {starBtn(s)}
                          </div>
                        </th>
                        {cells(s, maxCell(subjectRows))}
                      </tr>
                      {isOpen && shown.map((t) => topicRow(t, tmax))}
                      {isOpen && topics.length > shown.length && (
                        <tr className="topic">
                          <td colSpan={papers.length + 4} className="morecell">
                            <button className="link" onClick={() => toggle(more, setMore, s.id)}>
                              Show all {topics.length} topics
                            </button>
                          </td>
                        </tr>
                      )}
                      {isOpen && topics.length === 0 && (
                        <tr className="topic">
                          <td colSpan={papers.length + 4} className="morecell muted">
                            No topics match the current filters.
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
          <p className="note">
            Cells show each paper’s share of questions (%); a dash means none. Darker means a bigger share. Click a
            subject to open its topics, a column heading to sort, or the star to pin it.
          </p>
        </div>
      )}

      {mode === "topics" && (
        <div className="tablewrap">
          {flatTopics.length === 0 ? (
            empty
          ) : (
            <table className="heat" onMouseLeave={() => setHoverCol(null)}>
              <thead>{headRow(`Topic (${flatTopics.length})`)}</thead>
              <tbody>
                {flatTopics
                  .slice(0, more.includes("__flat") ? undefined : 40)
                  .map((t) => topicRow(t, maxCell(flatTopics), true))}
              </tbody>
            </table>
          )}
          {flatTopics.length > 40 && !more.includes("__flat") && (
            <button className="link block" onClick={() => setMore([...more, "__flat"])}>
              Show all {flatTopics.length} topics
            </button>
          )}
        </div>
      )}

      {mode === "mylist" && (
        <div className="tablewrap">
          {pinnedRows.length === 0 ? (
            <div className="empty">
              <p>{pins.length ? "None of your pinned items match the search." : "Your list is empty."}</p>
              <p className="muted small">
                Click the star beside any subject or topic to pin it. Pins stay in this browser, so you can build a
                study list and come back to it.
              </p>
            </div>
          ) : (
            <>
              <p className="listsum">
                {pins.length} pinned. Together they account for about <strong>{pinnedCoverage.toFixed(0)}%</strong> of{" "}
                {examLabel} on average.
                <button className="link" onClick={() => writePins([])}>
                  Clear list
                </button>
              </p>
              <table className="heat" onMouseLeave={() => setHoverCol(null)}>
                <thead>{headRow(`Pinned (${pinnedRows.length})`)}</thead>
                <tbody>
                  {pinnedRows.map((s) =>
                    s.kind === "topic" ? (
                      topicRow(s, maxCell(pinnedRows), true)
                    ) : (
                      <tr className={rowClass(s, "subj")} key={s.id} {...rowHandlers(s)}>
                        <th scope="row" className="name">
                          <div className="namewrap">
                            <span className="tname strongname">{s.name}</span>
                            {starBtn(s)}
                          </div>
                        </th>
                        {cells(s, maxCell(pinnedRows))}
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </>
          )}
        </div>
      )}

      {mode === "repeats" && (
        <ul className="repeats">
          {repeats.length === 0 && <li className="empty">{empty}</li>}
          {repeats.map((r, i) => (
            <li key={i}>
              <p className="rep-stem">{r.stem}</p>
              <p className="rep-ans">{r.answer}</p>
              <p className="rep-meta">
                {subjectName(r.subjectId)} · {paperLabel(r.from)} then {paperLabel(r.to)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
