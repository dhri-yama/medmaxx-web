"use client";

import { Fragment, useRef, useState, useSyncExternalStore } from "react";
import {
  EXAMS,
  analysis,
  paperKey,
  paperLabel,
  subjectName,
  type ExamKey,
  type Row,
} from "../../lib/analysis";
import { track } from "../../lib/analytics";
import Glyph from "./anatomy/Glyph";

// Past year analysis, in the Anatomy tab's world: a left rail of filters, the heat table as the
// stage, and one row at a time in the right-hand column. Direction: .impeccable/surfaces/app-analysis-page-tsx.md

type Mode = "subjects" | "topics" | "mylist";
type SortBy = "name" | "avg" | "asked" | "delta" | `p:${string}`;
type Asked = "any" | "half" | "all";
type Kind = "subjects" | "topics";

const TOPICS_PER_SUBJECT = 10;
const FLAT_LIMIT = 40;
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

function trend(n: number): string {
  return n > 0.05 ? "pa-up" : n < -0.05 ? "pa-down" : "";
}

function paperHead(p: string): [string, string] {
  const m = /^(May|Nov)\s(\d{4})$/.exec(p);
  return m ? [m[1], `’${m[2].slice(2)}`] : [p, ""];
}

// The heat ramp runs from a dark lavender-tinted slate to MedMaxx lavender. Each cell's text takes
// whichever of black or white reads better on it.
const LOW = [32, 28, 46];
const HIGH = [185, 168, 245];

function lum([r, g, b]: number[]): number {
  const c = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
}

function heat(v: number, max: number): React.CSSProperties | undefined {
  if (v <= 0) return undefined;
  const t = 0.08 + 0.92 * Math.sqrt(v / max);
  const rgb = LOW.map((lo, i) => Math.round(lo + (HIGH[i] - lo) * t));
  const L = lum(rgb);
  const dark = (L + 0.05) / 0.05 > 1.05 / (L + 0.05); // pure black or white: one always clears 4.5:1
  return { background: `rgb(${rgb.join(" ")})`, color: dark ? "#000" : "#fff" };
}

function toStat(
  row: Row,
  selected: string[],
  id: string,
  name: string,
  kind: Stat["kind"],
): Stat {
  const vals = selected.map((p) => row.perPaper[p] ?? 0);
  const avg = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
  const asked = vals.filter((v) => v > 0).length;
  const latest = vals.length ? vals[vals.length - 1] : 0;
  return {
    row,
    id,
    name,
    subject: row.subjectId,
    kind,
    avg,
    asked,
    delta: latest - avg,
  };
}

function sorter(by: SortBy, dir: 1 | -1) {
  return (a: Stat, b: Stat) => {
    let d: number;
    if (by === "name") d = a.name.localeCompare(b.name);
    else if (by === "avg") d = a.avg - b.avg;
    else if (by === "asked") d = a.asked - b.asked || a.avg - b.avg;
    else if (by === "delta") d = a.delta - b.delta;
    else
      d =
        (a.row.perPaper[by.slice(2)] ?? 0) - (b.row.perPaper[by.slice(2)] ?? 0);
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

/* ---------- a single-choice row list, shared by exam, view and asked-in ---------- */

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
  variant = "list",
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string, React.ReactNode?])[];
  onChange: (v: T) => void;
  variant?: "list" | "seg";
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (e: React.KeyboardEvent, i: number) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
      e.key
    ];
    if (!step) return;
    e.preventDefault();
    const next = (i + step + options.length) % options.length;
    onChange(options[next][0]);
    refs.current[next]?.focus();
  };
  return (
    <div
      className={variant === "seg" ? "pa-seg" : "pa-list"}
      role="radiogroup"
      aria-label={label}
    >
      {options.map(([v, text, extra], i) => (
        <button
          key={v}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          role="radio"
          aria-checked={value === v}
          tabIndex={value === v ? 0 : -1}
          className={variant === "seg" ? "pa-seg-btn" : "pa-item"}
          onClick={() => onChange(v)}
          onKeyDown={(e) => move(e, i)}
        >
          <span className="pa-item-name">{text}</span>
          {extra !== undefined && <span className="pa-count">{extra}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------- the selected row ---------- */

function RowDetail({
  stat,
  papers,
  off,
  examLabel,
  pinned,
  onPin,
  hovering,
  swapKey,
}: {
  stat: Stat;
  papers: string[];
  off: string[];
  examLabel: string;
  pinned: boolean;
  onPin: () => void;
  hovering: boolean;
  swapKey: string;
}) {
  const vals = papers.map((p) => stat.row.perPaper[p] ?? 0);
  const max = Math.max(1, ...vals);
  const live = papers.length - off.length;
  const peakIdx = vals.reduce(
    (best, v, i) => (off.includes(papers[i]) || v <= vals[best] ? best : i),
    0,
  );
  const peak = vals[peakIdx];
  const latest = [...papers].reverse().find((p) => !off.includes(p));
  const delta = Math.abs(stat.delta);

  return (
    <section className="pa-block pa-row" aria-labelledby="pa-row-name">
      <div key={swapKey} className="pa-swap">
        <h2
          id="pa-row-name"
          className="pa-row-name"
          data-len={stat.name.length > 44 ? "xlong" : stat.name.length > 22 ? "long" : undefined}
        >
          {stat.name}
        </h2>
      </div>
      <p className="pa-meta">
        {stat.kind === "topic"
          ? `${subjectName(stat.subject)} · Topic`
          : "Subject"}
        {hovering ? " · Previewing" : ""}
      </p>

      <p className="pa-row-line">
        Averages <strong>{stat.avg.toFixed(1)}%</strong> of <span className="pa-nowrap">{examLabel}</span>, asked
        in{" "}
        <strong className="pa-nowrap">
          {stat.asked} of {live}
        </strong>{" "}
        paper{live === 1 ? "" : "s"}
        {peak > 0 ? (
          <>
            , peaking at <strong>{peak.toFixed(1)}%</strong> in{" "}
            {paperLabel(papers[peakIdx])}.
          </>
        ) : (
          "."
        )}{" "}
        {latest &&
          (delta < 0.05 ? (
            <>{latest} sits right on its average.</>
          ) : (
            <>
              {latest} sits{" "}
              <strong className={trend(stat.delta)}>
                {delta.toFixed(1)} point{delta.toFixed(1) === "1.0" ? "" : "s"}{" "}
                {stat.delta > 0 ? "above" : "below"}
              </strong>{" "}
              its average.
            </>
          ))}
      </p>

      <div
        className="pa-bars"
        role="img"
        aria-label={`${stat.name}: share of ${examLabel} by paper`}
      >
        {papers.map((p, i) => {
          const v = vals[i];
          const dim = off.includes(p);
          const isPeak = i === peakIdx && !dim && v > 0;
          return (
            <div
              className={`pa-bar${dim ? " is-off" : ""}${isPeak ? " is-peak" : ""}`}
              key={p}
            >
              <span className="pa-bar-val">{v ? fmt(v) : "–"}</span>
              <span className="pa-bar-plot">
                <span
                  className="pa-bar-fill"
                  style={{ height: `${(v / max) * 100}%` }}
                />
              </span>
              <span className="pa-bar-lbl">
                {paperHead(p).map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </span>
            </div>
          );
        })}
      </div>

      <div className="pa-actions">
        <button
          type="button"
          className={`ax-btn ${pinned ? "ax-btn--ghost" : "ax-btn--primary"}`}
          aria-pressed={pinned}
          onClick={onPin}
        >
          <Glyph
            name="star"
            size={16}
            className={pinned ? "pa-star is-on" : "pa-star"}
          />
          {pinned ? "Pinned to my list" : "Pin to my list"}
        </button>
      </div>
    </section>
  );
}

/* ---------- coverage: how few subjects or topics does it take? ---------- */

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
  const cum = sorted.reduce<number[]>(
    (acc, x) => [...acc, (acc[acc.length - 1] ?? 0) + (x.avg / total) * 100],
    [],
  );
  const len = sorted.length;
  const k = Math.min(Math.max(1, n), len);
  const at = cum[k - 1] ?? 0;
  const pts = cum
    .map((c, i) => `${((i + 1) / len) * 100},${100 - c}`)
    .join(" ");
  const reach = (target: number) =>
    Math.max(1, cum.findIndex((c) => c >= target) + 1);
  const noun = kind === "subjects" ? "subject" : "topic";

  const fromPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setN(Math.round(((e.clientX - r.left) / r.width) * len));
  };

  return (
    <section className="pa-block pa-cov" aria-labelledby="pa-cov-h">
      <div className="pa-cov-top">
        <h2 id="pa-cov-h" className="pa-h2">
          Coverage
        </h2>
        <Choice
          label="Coverage by"
          variant="seg"
          value={kind}
          onChange={setKind}
          options={[
            ["subjects", "Subjects"],
            ["topics", "Topics"],
          ]}
        />
      </div>

      <p className="pa-cov-line">
        The top <strong>{k}</strong> {noun}
        {k === 1 ? "" : "s"} cover <strong>{at.toFixed(0)}%</strong> of{" "}
        <span className="pa-nowrap">{examLabel}</span>.
      </p>

      <div
        className="pa-curve"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => e.buttons === 1 && fromPointer(e)}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line x1="0" y1="50" x2="100" y2="50" className="pa-curve-grid" />
          <line x1="0" y1="20" x2="100" y2="20" className="pa-curve-grid" />
          <polygon points={`0,100 ${pts} 100,100`} className="pa-curve-area" />
          <polyline points={`0,100 ${pts}`} className="pa-curve-line" />
          <line
            x1={(k / len) * 100}
            y1="0"
            x2={(k / len) * 100}
            y2="100"
            className="pa-curve-marker"
          />
        </svg>
        <span className="pa-curve-tick" style={{ top: "50%" }}>
          50%
        </span>
        <span className="pa-curve-tick" style={{ top: "20%" }}>
          80%
        </span>
        <span
          className="pa-curve-dot"
          style={{ left: `${(k / len) * 100}%`, top: `${100 - at}%` }}
        />
      </div>

      <input
        className="pa-range"
        type="range"
        min={1}
        max={len}
        value={k}
        onChange={(e) => setN(Number(e.target.value))}
        aria-label={`Number of ${noun}s`}
        aria-valuetext={`Top ${k} ${noun}s cover ${at.toFixed(0)} percent`}
      />

      <div className="pa-actions">
        <button
          type="button"
          className="ax-btn ax-btn--ghost"
          onClick={() => setN(reach(50))}
        >
          Reach 50% <span className="pa-btn-num">{reach(50)}</span>
        </button>
        <button
          type="button"
          className="ax-btn ax-btn--ghost"
          onClick={() => setN(reach(80))}
        >
          Reach 80% <span className="pa-btn-num">{reach(80)}</span>
        </button>
        <button
          type="button"
          className="ax-btn ax-btn--primary pa-apply"
          onClick={onApply}
        >
          {applied ? "Show everything" : `Show only these ${k}`}
        </button>
      </div>
    </section>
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
  const [filtersOpen, setFiltersOpen] = useState(false);
  const sideRef = useRef<HTMLElement>(null);

  const pinsRaw = useSyncExternalStore(subscribePins, readPins, noPins);
  const pins: string[] = JSON.parse(pinsRaw);
  const togglePin = (id: string) => {
    if (!pins.includes(id)) track("analysis_pin", { item: id });
    writePins(pins.includes(id) ? pins.filter((x) => x !== id) : [...pins, id]);
  };

  const data = analysis.exams[exam];
  const examLabel = EXAMS.find((e) => e.key === exam)!.label;
  const papers = [...data.papers].sort((a, b) => paperKey(a) - paperKey(b));
  const selected = papers.filter((p) => !off.includes(p));
  const q = query.trim().toLowerCase();
  const minAsked =
    asked === "all"
      ? selected.length
      : asked === "half"
        ? Math.ceil(selected.length / 2)
        : 0;

  const subjectOptions = data.subjects
    .map((s) => s.subjectId)
    .sort((a, b) => subjectName(a).localeCompare(subjectName(b)));
  const topicStats = data.topics.map((t) =>
    toStat(t, selected, t.topicId ?? "", t.topic ?? "", "topic"),
  );
  const subjectStats = data.subjects.map((s) =>
    toStat(s, selected, s.subjectId, subjectName(s.subjectId), "subject"),
  );
  const byId = new Map(
    [...subjectStats, ...topicStats].map((s) => [s.id, s] as const),
  );

  const topIds =
    topN === null
      ? null
      : new Set(
          [...(topN.kind === "subjects" ? subjectStats : topicStats)]
            .sort((a, b) => b.avg - a.avg)
            .slice(0, topN.n)
            .map((s) => s.id),
        );
  const inTop = (s: Stat) =>
    !topIds ||
    topN?.kind !== (s.kind === "subject" ? "subjects" : "topics") ||
    topIds.has(s.id);

  const passes = (s: Stat) =>
    s.asked >= minAsked &&
    (subjectFilter === "all" || s.subject === subjectFilter) &&
    inTop(s);
  const matchesQ = (s: Stat) =>
    !q ||
    s.name.toLowerCase().includes(q) ||
    subjectName(s.subject).toLowerCase().includes(q);

  const sortFn = sorter(sortBy, dir);
  const topicKept = topicStats.filter(
    (t) => t.asked >= minAsked && matchesQ(t),
  );
  const topicsBySubject = new Map(
    Array.from(new Set(topicKept.map((t) => t.subject))).map(
      (id) =>
        [id, topicKept.filter((t) => t.subject === id).sort(sortFn)] as const,
    ),
  );
  const subjectRows = subjectStats
    .filter((s) => {
      if (!passes(s)) return false;
      return (
        !q || s.name.toLowerCase().includes(q) || topicsBySubject.has(s.subject)
      );
    })
    .sort(sortFn);
  const flatTopics = topicStats
    .filter((t) => passes(t) && matchesQ(t))
    .sort(sortFn);
  const pinnedRows = [...subjectStats, ...topicStats]
    .filter((s) => pins.includes(s.id) && matchesQ(s))
    .sort(sortFn);
  const pinnedCoverage = [...subjectStats, ...topicStats]
    .filter(
      (s) =>
        pins.includes(s.id) &&
        (s.kind === "subject" || !pins.includes(s.subject)),
    )
    .reduce((n, s) => n + s.avg, 0);

  const top3 = [...subjectStats].sort((a, b) => b.avg - a.avg).slice(0, 3);
  const top3Share = Math.round(top3.reduce((n, s) => n + s.avg, 0));
  const maxCell = (rows: Stat[]) =>
    Math.max(
      1,
      ...rows.flatMap((r) => selected.map((p) => r.row.perPaper[p] ?? 0)),
    );

  const inspected = byId.get(hoverId ?? focusId ?? "") ?? top3[0];
  const focused = focusId ? byId.get(focusId) : undefined;

  const sortByKey = (key: SortBy) => {
    if (sortBy === key) setDir((d) => (d === 1 ? -1 : 1));
    else {
      setSortBy(key);
      setDir(key === "name" ? 1 : -1);
    }
  };
  const ariaSort = (key: SortBy) =>
    sortBy === key ? (dir === 1 ? "ascending" : "descending") : "none";
  const toggle = (list: string[], set: (v: string[]) => void, v: string) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const changeExam = (key: ExamKey) => {
    if (key === exam) return;
    track("analysis_exam", { exam: key });
    setExam(key);
    setOff([]);
    setOpen([]);
    setMore([]);
    setSubjectFilter("all");
    setTopN(null);
    setFocusId(null);
  };

  const filtersActive =
    q !== "" ||
    subjectFilter !== "all" ||
    asked !== "any" ||
    off.length > 0 ||
    topN !== null;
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

  // Choose a row. On one-column layouts the detail sits above the table, so bring it into view.
  const choose = (id: string, reveal: boolean) => {
    setFocusId(id);
    if (reveal && window.matchMedia("(max-width: 1023px)").matches) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      sideRef.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    }
  };

  /* ---- table pieces (plain render helpers, not components) ---- */

  const sortTh = (
    k: SortBy,
    children: React.ReactNode,
    className: string,
    col?: string,
  ) => (
    <th
      key={k}
      scope="col"
      aria-sort={ariaSort(k)}
      className={`${className}${col && hoverCol === col ? " is-hot" : ""}`}
    >
      <button type="button" className="pa-th-btn" onClick={() => sortByKey(k)}>
        {children}
        <span className="pa-th-arrow" aria-hidden="true">
          {sortBy === k && <Glyph name={dir === 1 ? "up" : "down"} size={12} />}
        </span>
      </button>
    </th>
  );

  const headRow = (nameLabel: string) => (
    <tr>
      {sortTh("name", nameLabel, "pa-th-name")}
      {papers.map((p) => {
        const [a, b] = paperHead(p);
        return sortTh(
          `p:${p}`,
          <span className="pa-ph">
            <span>{a}</span>
            {b && <span>{b}</span>}
          </span>,
          `pa-th-paper${off.includes(p) ? " is-off" : ""}`,
          p,
        );
      })}
      {sortTh("avg", "Avg %", "pa-th-stat")}
      {sortTh("asked", "Asked", "pa-th-stat")}
      {sortTh(
        "delta",
        <span className="pa-ph">
          <span>Latest</span>
          <span>vs avg</span>
        </span>,
        "pa-th-stat",
      )}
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
            className={`pa-cell${on ? "" : " is-off"}${hoverCol === p ? " is-hot" : ""}`}
            style={on ? heat(v, max) : undefined}
            onMouseEnter={() => setHoverCol(p)}
            title={`${s.name} · ${paperLabel(`${examLabel} ${p}`)}: ${v ? v.toFixed(1) + "%" : "not asked"}`}
          >
            {fmt(v)}
          </td>
        );
      })}
      <td className="pa-num pa-strong">{s.avg.toFixed(1)}</td>
      <td className="pa-num">
        {s.asked}/{selected.length}
      </td>
      <td className={`pa-num ${trend(s.delta)}`}>{signed(s.delta)}</td>
    </>
  );

  const rowProps = (s: Stat, base: string) => ({
    className: `${base}${focusId === s.id ? " is-focus" : ""}`,
    onMouseEnter: () => setHoverId(s.id),
    onMouseLeave: () => {
      setHoverId(null);
      setHoverCol(null);
    },
    onClick: (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest("button")) return;
      choose(s.id, true);
    },
  });

  const starBtn = (s: Stat) => (
    <button
      type="button"
      className="pa-star-btn"
      aria-pressed={pins.includes(s.id)}
      aria-label={`${pins.includes(s.id) ? "Unpin" : "Pin"} ${s.name}`}
      onClick={() => togglePin(s.id)}
    >
      <Glyph
        name="star"
        size={16}
        className={pins.includes(s.id) ? "pa-star is-on" : "pa-star"}
      />
    </button>
  );

  const topicRow = (t: Stat, max: number, flat = false) => (
    <tr key={t.id} {...rowProps(t, `pa-tr pa-topic${flat ? " is-flat" : ""}`)}>
      <th scope="row" className="pa-name">
        <div className="pa-namewrap">
          <button
            type="button"
            className="pa-row-btn"
            aria-current={focusId === t.id || undefined}
            onClick={() => choose(t.id, true)}
          >
            <span className="pa-tname">
              {t.name}
              {flat && <span className="pa-sub">{subjectName(t.subject)}</span>}
            </span>
          </button>
          {starBtn(t)}
        </div>
      </th>
      {cells(t, max)}
    </tr>
  );

  const empty = (
    <div className="pa-empty">
      <p>Nothing matches these filters.</p>
      <button type="button" className="ax-btn ax-btn--ghost" onClick={reset}>
        Clear filters
      </button>
    </div>
  );

  const views = [
    ["subjects", "Subjects", subjectRows.length],
    ["topics", "All topics", flatTopics.length],
    ["mylist", "My list", pins.length],
  ] as const;

  const allOn = off.length === 0;
  const last3 = papers.slice(0, Math.max(0, papers.length - 3));
  const isLast3 =
    off.length === last3.length && last3.every((p) => off.includes(p));

  return (
    <div className="pa-app">
      <a className="pa-skip" href="#pa-table">
        Skip to the table
      </a>

      <header className="pa-head">
        <h1 className="pa-title">{examLabel}</h1>
        <p className="pa-summary" aria-live="polite">
          {selected.length === 0 ? (
            "Turn on at least one paper to see the numbers."
          ) : (
            <>
              Across {selected.length} paper{selected.length === 1 ? "" : "s"},{" "}
              {subjectName(top3[0].subject)}, {subjectName(top3[1].subject)} and{" "}
              {subjectName(top3[2].subject)} carry <strong>{top3Share}%</strong>{" "}
              of the questions.
              {topN && (
                <>
                  {" "}
                  Showing the top {topN.n} {topN.kind}.
                </>
              )}
            </>
          )}
          {filtersActive && (
            <>
              {" "}
              <button
                type="button"
                className="ax-link pa-inline-link"
                onClick={reset}
              >
                Clear filters
              </button>
            </>
          )}
        </p>
      </header>

      <aside className="pa-rail" aria-label="Exam, view and filters">
        <Choice
          label="Exam"
          variant="seg"
          value={exam}
          onChange={changeExam}
          options={EXAMS.map((e) => [e.key, e.label] as const)}
        />

        <label className="pa-search">
          <span className="ax-sr">Search subjects or topics</span>
          <Glyph name="search" size={18} />
          <input
            type="search"
            placeholder="Search subjects or topics"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>

        <div>
          <p className="pa-h" id="pa-view-h">
            View
          </p>
          <Choice
            label="View"
            value={mode}
            onChange={setMode}
            options={views}
          />
        </div>

        <button
          type="button"
          className="ax-btn ax-btn--ghost pa-filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="pa-filters"
          onClick={() => setFiltersOpen((o) => !o)}
        >
          <Glyph name="filter" size={16} />
          {filtersOpen ? "Hide filters" : "Filters"}
          {filtersActive && (
            <span className="pa-dot">
              <span className="ax-sr">(some on)</span>
            </span>
          )}
        </button>

        <div className="pa-filters" id="pa-filters" data-open={filtersOpen}>
          <div>
            <p className="pa-h">Asked in</p>
            <Choice
              label="Asked in"
              value={asked}
              onChange={setAsked}
              options={[
                ["any", "Any paper"],
                ["half", "At least half"],
                ["all", "Every paper"],
              ]}
            />
          </div>

          <div role="group" aria-labelledby="pa-papers-h">
            <div className="pa-h-row">
              <p className="pa-h" id="pa-papers-h">
                Papers{" "}
                <span className="pa-count">
                  {selected.length} of {papers.length}
                </span>
              </p>
              <span className="pa-quick">
                <button
                  type="button"
                  className="ax-link"
                  disabled={allOn}
                  onClick={() => setOff([])}
                >
                  All
                </button>
                <button
                  type="button"
                  className="ax-link"
                  disabled={isLast3}
                  onClick={() => setOff(last3)}
                >
                  Last 3
                </button>
              </span>
            </div>
            <ul className="pa-papers">
              {papers.map((p) => (
                <li key={p}>
                  <button
                    type="button"
                    className="pa-item pa-paper"
                    aria-pressed={!off.includes(p)}
                    onClick={() => toggle(off, setOff, p)}
                  >
                    <span className="pa-check">
                      {!off.includes(p) && <Glyph name="check" size={14} />}
                    </span>
                    <span className="pa-item-name">{p}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <label className="pa-select">
            <span className="pa-h">Subject</span>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
            >
              <option value="all">All subjects</option>
              {subjectOptions.map((id) => (
                <option key={id} value={id}>
                  {subjectName(id)}
                </option>
              ))}
            </select>
          </label>
        </div>
      </aside>

      {selected.length > 0 && (
        <aside
          className="pa-side"
          ref={sideRef}
          aria-label="Selected row and coverage"
        >
          <RowDetail
            stat={inspected}
            papers={papers}
            off={off}
            examLabel={examLabel}
            pinned={pins.includes(inspected.id)}
            onPin={() => togglePin(inspected.id)}
            hovering={hoverId !== null && hoverId !== focusId}
            swapKey={focusId ?? exam}
          />
          <Coverage
            kind={covKind}
            setKind={setCovKind}
            list={covKind === "subjects" ? subjectStats : topicStats}
            n={covN[covKind]}
            setN={(n) => setCovN((c) => ({ ...c, [covKind]: n }))}
            examLabel={examLabel}
            applied={
              topN !== null && topN.kind === covKind && topN.n === covN[covKind]
            }
            onApply={applyCoverage}
          />
        </aside>
      )}

      <section
        className="pa-stage"
        id="pa-table"
        tabIndex={-1}
        aria-label={`${views.find((v) => v[0] === mode)![1]} table`}
      >
        <p className="ax-sr" aria-live="polite">
          {focused ? `${focused.name} selected` : ""}
        </p>

        {mode === "subjects" &&
          (subjectRows.length === 0 ? (
            empty
          ) : (
            <div className="pa-scroll">
              <table
                className="pa-table"
                onMouseLeave={() => setHoverCol(null)}
              >
                <thead>{headRow("Subject")}</thead>
                <tbody>
                  {subjectRows.map((s) => {
                    const topics = topicsBySubject.get(s.subject) ?? [];
                    const isOpen =
                      open.includes(s.id) ||
                      (q !== "" &&
                        topics.length > 0 &&
                        !s.name.toLowerCase().includes(q));
                    const shown =
                      more.includes(s.id) || q !== ""
                        ? topics
                        : topics.slice(0, TOPICS_PER_SUBJECT);
                    const tmax = maxCell(topics);
                    return (
                      <Fragment key={s.id}>
                        <tr {...rowProps(s, "pa-tr pa-subj")}>
                          <th scope="row" className="pa-name">
                            <div className="pa-namewrap">
                              <button
                                type="button"
                                className="pa-row-btn"
                                aria-expanded={isOpen}
                                aria-current={focusId === s.id || undefined}
                                onClick={() => {
                                  toggle(open, setOpen, s.id);
                                  choose(s.id, false);
                                }}
                              >
                                <Glyph
                                  name="chevron"
                                  size={14}
                                  className="pa-caret"
                                />
                                <span className="pa-tname">{s.name}</span>
                                <span
                                  className="pa-count"
                                  aria-label={`${topics.length} topics`}
                                >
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
                          <tr className="pa-topic">
                            <td
                              colSpan={papers.length + 4}
                              className="pa-morecell"
                            >
                              <button
                                type="button"
                                className="ax-link"
                                onClick={() => toggle(more, setMore, s.id)}
                              >
                                Show all {topics.length} topics
                              </button>
                            </td>
                          </tr>
                        )}
                        {isOpen && topics.length === 0 && (
                          <tr className="pa-topic">
                            <td
                              colSpan={papers.length + 4}
                              className="pa-morecell"
                            >
                              No topics match the current filters.
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}

        {mode === "topics" &&
          (flatTopics.length === 0 ? (
            empty
          ) : (
            <div className="pa-scroll">
              <table
                className="pa-table"
                onMouseLeave={() => setHoverCol(null)}
              >
                <thead>{headRow(`Topic (${flatTopics.length})`)}</thead>
                <tbody>
                  {flatTopics
                    .slice(0, more.includes("__flat") ? undefined : FLAT_LIMIT)
                    .map((t) => topicRow(t, maxCell(flatTopics), true))}
                </tbody>
              </table>
              {flatTopics.length > FLAT_LIMIT && !more.includes("__flat") && (
                <p className="pa-more">
                  <button
                    type="button"
                    className="ax-link"
                    onClick={() => setMore([...more, "__flat"])}
                  >
                    Show all {flatTopics.length} topics
                  </button>
                </p>
              )}
            </div>
          ))}

        {mode === "mylist" &&
          (pinnedRows.length === 0 ? (
            <div className="pa-empty">
              <p>
                {pins.length
                  ? "None of your pinned rows match the search."
                  : "Your list is empty."}
              </p>
              <p className="pa-muted">
                Use the star beside any subject or topic to pin it. Pins stay in
                this browser, so you can build a study list and come back to it.
              </p>
            </div>
          ) : (
            <div className="pa-scroll">
              <p className="pa-listsum">
                {pins.length} pinned, together about{" "}
                <strong>{pinnedCoverage.toFixed(0)}%</strong> of <span className="pa-nowrap">{examLabel}</span> on
                average.{" "}
                <button
                  type="button"
                  className="ax-link"
                  onClick={() => writePins([])}
                >
                  Clear list
                </button>
              </p>
              <table
                className="pa-table"
                onMouseLeave={() => setHoverCol(null)}
              >
                <thead>{headRow(`Pinned (${pinnedRows.length})`)}</thead>
                <tbody>
                  {pinnedRows.map((s) =>
                    s.kind === "topic" ? (
                      topicRow(s, maxCell(pinnedRows), true)
                    ) : (
                      <tr key={s.id} {...rowProps(s, "pa-tr pa-subj")}>
                        <th scope="row" className="pa-name">
                          <div className="pa-namewrap">
                            <button
                              type="button"
                              className="pa-row-btn"
                              aria-current={focusId === s.id || undefined}
                              onClick={() => choose(s.id, true)}
                            >
                              <span className="pa-tname">{s.name}</span>
                            </button>
                            {starBtn(s)}
                          </div>
                        </th>
                        {cells(s, maxCell(pinnedRows))}
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          ))}

        <p className="pa-note">
          Each cell is that paper’s share of questions in percent; a dash means
          none, and a lighter cell means a bigger share. Choose a subject to
          open its topics, a column heading to sort, or the star to pin a row.
        </p>
      </section>
    </div>
  );
}
