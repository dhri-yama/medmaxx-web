"use client";

// Left rail / "Explore" sheet tab of the Anatomy tab: model switch, search, system chips and
// the structure list with per-structure eye toggles. Reads and writes the shared store only.

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { BODY_GROUPS } from "../../../lib/anatomy/body";
import { SYSTEMS, systemOf, systemsIn, type SystemId } from "../../../lib/anatomy/systems";
import type { Structure } from "../../../lib/anatomy/types";
import { MODEL_STRUCTURES, isVisible, useAnatomy, type ModelName } from "./state";
import "./navigator.css";

type Props = { onChoose?: (index: number) => void };

const MODELS: { id: ModelName; label: string }[] = [
  { id: "body", label: "Whole body" },
  { id: "skull", label: "Skull" },
];

const GROUPS: Record<ModelName, string[]> = { body: BODY_GROUPS, skull: ["Cranium", "Face"] };

const SYSTEM_BY_ID = Object.fromEntries(SYSTEMS.map((s) => [s.id, s])) as Record<SystemId, (typeof SYSTEMS)[number]>;

const MODEL_NOTE: Record<ModelName, string> = {
  body: `${MODEL_STRUCTURES.body.length} structures · adult male reference`,
  skull: `${MODEL_STRUCTURES.skull.reduce((n, s) => n + (s.paired ? 2 : 1), 0)} bones`,
};

/* ------------------------------------------------------------------ icons */

function Icon({ children, size = 16 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}
const EyeIcon = () => (
  <Icon>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);
const EyeOffIcon = () => (
  <Icon>
    <path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17.8 17.8 0 0 1-2.6 3.5" />
    <path d="M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.8-1.3" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    <path d="m3 3 18 18" />
  </Icon>
);
const SearchIcon = () => (
  <Icon size={18}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icon>
);
const XIcon = () => (
  <Icon>
    <path d="M18 6 6 18M6 6l12 12" />
  </Icon>
);
const ChevronIcon = () => (
  <Icon>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);

/* ------------------------------------------------------------------ search */

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

type Hit = { index: number; score: number; secondary: string; landmark?: string; model: ModelName };

/** 0 = matches at a word start, 1 = matches inside a word, -1 = no match. */
function matchRank(text: string, q: string): number {
  const t = fold(text);
  let from = 0;
  let found = -1;
  while (true) {
    const at = t.indexOf(q, from);
    if (at < 0) return found;
    if (at === 0 || /[^a-z0-9]/.test(t[at - 1])) return 0;
    found = 1;
    from = at + 1;
  }
}

function search(structures: Structure[], model: ModelName, raw: string): Hit[] {
  const q = fold(raw.trim());
  if (!q) return [];
  const hits: Hit[] = [];
  structures.forEach((st, index) => {
    const sys = SYSTEM_BY_ID[systemOf(st)].name;
    const base = model === "body" ? `${st.group} · ${sys}` : st.group;
    // Field weight: name beats group beats system beats landmark.
    const fields: { text: string; weight: number; landmark?: string; secondary?: string }[] = [
      { text: st.name, weight: 0 },
      { text: st.group, weight: 1 },
      { text: sys, weight: 2, secondary: model === "body" ? `${sys} · ${st.group}` : undefined },
      ...st.landmarks.map((l) => ({ text: l.name, weight: 3, landmark: l.name })),
    ];
    let best: Hit | null = null;
    for (const f of fields) {
      const r = matchRank(f.text, q);
      if (r < 0) continue;
      const score = r * 10 + f.weight;
      if (!best || score < best.score) best = { index, score, secondary: f.secondary ?? base, landmark: f.landmark, model };
    }
    if (best) hits.push(best);
  });
  hits.sort((a, b) => a.score - b.score || structures[a.index].name.localeCompare(structures[b.index].name));
  return hits.slice(0, 8);
}

/** Hits in the current model first, then up to 4 from the other model (e.g. skull foramina from the body view). */
function searchAll(model: ModelName, raw: string): Hit[] {
  const other: ModelName = model === "body" ? "skull" : "body";
  const here = search(MODEL_STRUCTURES[model], model, raw);
  const there = search(MODEL_STRUCTURES[other], other, raw)
    .filter((h) => !here.some((x) => MODEL_STRUCTURES[model][x.index].name === MODEL_STRUCTURES[other][h.index].name))
    .slice(0, 4)
    .map((h) => ({ ...h, secondary: other === "skull" ? `Skull view · ${h.secondary}` : `Whole body · ${h.secondary}` }));
  return [...here, ...there].slice(0, 10);
}

function Search({ onPick }: { onPick: (index: number) => void }) {
  const { state, dispatch } = useAnatomy();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const optId = (i: number) => `${listId}-opt-${i}`;

  const hits = useMemo(() => searchAll(state.model, query), [state.model, query]);
  const expanded = open && query.trim() !== "";
  const activeIdx = active < hits.length ? active : -1;

  const choose = (hit: Hit) => {
    setQuery("");
    setOpen(false);
    setActive(-1);
    dispatch({ type: "hover", pick: null });
    if (hit.model === state.model) onPick(hit.index);
    else dispatch({ type: "openIn", model: hit.model, pick: { index: hit.index, side: null } });
  };

  const preview = (i: number) => {
    const hit = hits[i];
    dispatch({ type: "hover", pick: hit && hit.model === state.model ? { index: hit.index, side: null } : null });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!query.trim()) return;
      setOpen(true);
      if (!hits.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      const next = !expanded || activeIdx < 0 ? (step > 0 ? 0 : hits.length - 1) : (activeIdx + step + hits.length) % hits.length;
      setActive(next);
      preview(next);
    } else if (e.key === "Enter") {
      if (!expanded) return;
      const hit = hits[activeIdx >= 0 ? activeIdx : 0];
      if (hit) {
        e.preventDefault();
        choose(hit);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (query || open) {
        e.stopPropagation();
        setQuery("");
        setOpen(false);
        setActive(-1);
        dispatch({ type: "hover", pick: null });
      } else {
        e.currentTarget.blur();
      }
    }
  };

  const placeholder = state.model === "skull" ? "Search bones, foramina…" : "Search bones, organs, foramina…";

  return (
    <div className="axn-search">
      <label htmlFor="ax-search" className="axn-sr">
        Search structures
      </label>
      <div className="axn-search-field">
        <span className="axn-search-icon">
          <SearchIcon />
        </span>
        <input
          id="ax-search"
          className="axn-search-input"
          type="text"
          role="combobox"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={expanded && activeIdx >= 0 ? optId(activeIdx) : undefined}
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            setActive(-1);
          }}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button
            type="button"
            className="axn-search-clear"
            aria-label="Clear search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setQuery("");
              setActive(-1);
              document.getElementById("ax-search")?.focus();
            }}
          >
            <XIcon />
          </button>
        )}
      </div>
      <div className="axn-popup" hidden={!expanded}>
        <ul id={listId} role="listbox" aria-label="Search results" className="axn-results">
          {hits.map((h, i) => {
            const st = MODEL_STRUCTURES[h.model][h.index];
            return (
              <li
                key={`${h.model}-${h.index}`}
                id={optId(i)}
                role="option"
                aria-selected={i === activeIdx}
                className="axn-result"
                data-active={i === activeIdx || undefined}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => {
                  setActive(i);
                  preview(i);
                }}
                onMouseLeave={() => dispatch({ type: "hover", pick: null })}
                onClick={() => choose(h)}
              >
                <span className="axn-result-name">
                  {st.name}
                  {h.landmark && <span className="axn-result-landmark"> — {h.landmark}</span>}
                </span>
                <span className="axn-result-meta">{h.secondary}</span>
              </li>
            );
          })}
          {expanded && hits.length === 0 && (
            <li role="option" aria-selected={false} aria-disabled="true" className="axn-result axn-result-empty">
              No matches for “{query.trim()}”
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ model switch */

function ModelSwitch() {
  const { state, dispatch } = useAnatomy();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const cur = MODELS.findIndex((m) => m.id === state.model);
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (cur + 1) % MODELS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (cur - 1 + MODELS.length) % MODELS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = MODELS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    dispatch({ type: "setModel", model: MODELS[next].id });
    refs.current[next]?.focus();
  };

  return (
    <div className="axn-model">
      <div role="radiogroup" aria-label="Model" className="axn-segment" onKeyDown={onKeyDown}>
        {MODELS.map((m, i) => {
          const on = state.model === m.id;
          return (
            <button
              key={m.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              className="axn-segment-opt"
              onClick={() => dispatch({ type: "setModel", model: m.id })}
            >
              {m.label}
            </button>
          );
        })}
      </div>
      <p className="axn-model-note">{MODEL_NOTE[state.model]}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ system chips */

function ShowAll() {
  const { dispatch } = useAnatomy();
  return (
    <button type="button" className="axn-textbtn" onClick={() => dispatch({ type: "showAll" })}>
      Show all
    </button>
  );
}

function SystemChips({ anyOff }: { anyOff: boolean }) {
  const { state, dispatch, structures } = useAnatomy();
  const present = useMemo(() => systemsIn(structures), [structures]);
  const counts = useMemo(() => {
    const c = {} as Record<SystemId, number>;
    for (const st of structures) c[systemOf(st)] = (c[systemOf(st)] ?? 0) + 1;
    return c;
  }, [structures]);

  return (
    <section className="axn-section" aria-labelledby="axn-systems-h">
      <div className="axn-section-head">
        <h2 id="axn-systems-h" className="axn-label">
          Systems
        </h2>
        {anyOff && <ShowAll />}
      </div>
      <div className="axn-chips">
        {present.map((id) => {
          const sys = SYSTEM_BY_ID[id];
          const on = state.systems[id];
          return (
            <button
              key={id}
              type="button"
              className="axn-chip"
              aria-pressed={on}
              onClick={() => dispatch({ type: "toggleSystem", system: id })}
            >
              <span className="axn-dot" style={{ background: sys.swatch }} aria-hidden="true" />
              <span className="axn-chip-name">{sys.name}</span>
              <span className="axn-chip-count">
                <span className="axn-sr">, </span>
                {counts[id]}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ structure list */

function StructureList({ onPick }: { onPick: (index: number) => void }) {
  const { state, dispatch, structures } = useAnatomy();
  const listRef = useRef<HTMLDivElement>(null);
  // Group -> the selected index at the moment it was collapsed. A group re-opens by itself
  // when something else inside it gets selected (e.g. from the 3D view).
  const [collapsed, setCollapsed] = useState<Map<string, number | null>>(() => new Map());
  const selected = state.selected?.index ?? null;
  const baseId = useId();

  const groups = useMemo(
    () =>
      GROUPS[state.model]
        .map((g) => ({ name: g, items: structures.map((s, i) => ({ s, i })).filter(({ s }) => s.group === g) }))
        .filter((g) => g.items.length > 0),
    [state.model, structures],
  );

  const isCollapsed = (g: (typeof groups)[number]) => {
    if (!collapsed.has(g.name)) return false;
    const inGroup = selected !== null && g.items.some(({ i }) => i === selected);
    return !inGroup || collapsed.get(g.name) === selected;
  };

  useEffect(() => {
    if (selected === null) return;
    const row = listRef.current?.querySelector<HTMLElement>(`[data-axn-index="${selected}"]`);
    if (!row) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [selected, state.model]);

  const setShown = (st: Structure, index: number, shown: boolean) => {
    const sys = systemOf(st);
    if (state.model === "body" && !state.systems[sys] && !shown) {
      // Turning this one on while its system is off: switch the system on but keep the
      // rest of that system out of view.
      dispatch({ type: "reveal", index });
      return;
    }
    dispatch({ type: "toggleHidden", index });
  };

  return (
    <div className="axn-list" ref={listRef}>
      {groups.map((g) => {
        const shut = isCollapsed(g);
        const panelId = `${baseId}-${g.name.replace(/\W+/g, "-")}`;
        return (
          <section key={g.name} className="axn-group">
            <h3 className="axn-group-h">
              <button
                type="button"
                className="axn-group-toggle"
                aria-expanded={!shut}
                aria-controls={panelId}
                onClick={() =>
                  setCollapsed((m) => {
                    const n = new Map(m);
                    if (shut) n.delete(g.name);
                    else n.set(g.name, selected);
                    return n;
                  })
                }
              >
                <span className="axn-label">{g.name}</span>
                <span className="axn-group-count">
                  <span className="axn-sr">, </span>
                  {g.items.length}
                </span>
                <span className="axn-chevron">
                  <ChevronIcon />
                </span>
              </button>
            </h3>
            <ul id={panelId} className="axn-rows" hidden={shut}>
              {g.items.map(({ s, i }) => {
                const sys = SYSTEM_BY_ID[systemOf(s)];
                const shown = isVisible(state, i);
                const current = selected === i;
                return (
                  <li
                    key={s.id}
                    className="axn-row"
                    data-axn-index={i}
                    data-current={current || undefined}
                    data-off={!shown || undefined}
                    onMouseEnter={() => dispatch({ type: "hover", pick: { index: i, side: null } })}
                    onMouseLeave={() => dispatch({ type: "hover", pick: null })}
                    onFocus={() => dispatch({ type: "hover", pick: { index: i, side: null } })}
                    onBlur={() => dispatch({ type: "hover", pick: null })}
                  >
                    <button
                      type="button"
                      className="axn-row-main"
                      aria-current={current ? "true" : undefined}
                      onClick={() => onPick(i)}
                    >
                      {state.model === "body" && (
                        <span className="axn-dot axn-dot-muted" style={{ background: sys.swatch }} aria-hidden="true" />
                      )}
                      <span className="axn-row-name">{s.name}</span>
                      {s.paired && (
                        <span className="axn-badge">
                          <span aria-hidden="true">×2</span>
                          <span className="axn-sr">, paired</span>
                        </span>
                      )}
                      {!shown && <span className="axn-sr">, hidden</span>}
                    </button>
                    <button
                      type="button"
                      className="axn-eye"
                      aria-pressed={shown}
                      aria-label={`${shown ? "Hide" : "Show"} ${s.name}`}
                      onClick={() => setShown(s, i, shown)}
                    >
                      {shown ? <EyeIcon /> : <EyeOffIcon />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ navigator */

export default function Navigator({ onChoose }: Props) {
  const { state, dispatch } = useAnatomy();
  const anyOff = state.hidden.length > 0 || (state.model === "body" && Object.values(state.systems).some((on) => !on));
  const quizFind = state.mode === "quiz-find";

  const pick = (index: number) => {
    dispatch({ type: "select", pick: { index, side: null } });
    onChoose?.(index);
  };

  return (
    <nav className="axn" aria-label="Structures">
      <div className="axn-top">
        <ModelSwitch />
        {!quizFind && <Search key={state.model} onPick={pick} />}
        {state.model === "body" && <SystemChips anyOff={anyOff} />}
      </div>
      {quizFind ? (
        <p className="axn-quiznote">List hidden during the quiz</p>
      ) : (
        <>
          <div className="axn-list-head">
            <h2 className="axn-label">{state.model === "skull" ? "Bones" : "Structures"}</h2>
            {state.model === "skull" && anyOff && <ShowAll />}
          </div>
          <StructureList key={state.model} onPick={pick} />
        </>
      )}
    </nav>
  );
}
