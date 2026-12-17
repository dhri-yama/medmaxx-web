"use client";

// The browse rail: male or female body, search, regions, systems, and every structure in
// view. On desktop it is the left column; on phones it opens as a sheet from the rail.
// It is also the keyboard and screen-reader way into the body: everything the 3D view
// can do starts from here.

import { useId, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { ENTRIES, notesFor, REGIONS, SYSTEMS, type Entry, type Region, type System } from "../../../lib/anatomy/catalog";
import Glyph from "./Glyph";
import { isVisible, useAnatomy, type State } from "./state";

/* ---------- search ---------- */

type Hit = { entry: Entry; why?: string };

/** Lower-case words of a name, for matching "fem art" to "Femoral artery". */
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ");

const LANDMARKS: { entry: Entry; text: string; name: string }[] = ENTRIES.flatMap((e) =>
  (notesFor(e.id)?.landmarks ?? []).map((l) => ({ entry: e, name: l.name, text: words(l.name) })),
);

function search(query: string): Hit[] {
  const q = words(query).trim();
  if (q.length < 2) return [];
  const terms = q.split(/\s+/);
  const has = (text: string) => terms.every((t) => text.includes(t));
  const starts = (text: string) => text.startsWith(terms[0]);
  const byName = ENTRIES.filter((e) => has(words(e.name)))
    .map((e) => ({ e, score: (starts(words(e.name)) ? 0 : 1) + (e.curated ? 0 : 0.5) + e.name.length / 200 }))
    .sort((a, b) => a.score - b.score)
    .map(({ e }) => ({ entry: e }));
  const seen = new Set(byName.map((h) => h.entry.id));
  const byLandmark: Hit[] = [];
  for (const l of LANDMARKS) {
    if (seen.has(l.entry.id) || !has(l.text)) continue;
    seen.add(l.entry.id);
    byLandmark.push({ entry: l.entry, why: l.name });
  }
  return [...byName, ...byLandmark].slice(0, 8);
}

/* ---------- counts ---------- */

function regionCounts(s: State): Map<Region | "all", number> {
  const out = new Map<Region | "all", number>([["all", 0]]);
  for (const e of ENTRIES) {
    if (!isVisible(s, e)) continue;
    out.set(e.region, (out.get(e.region) ?? 0) + 1);
    out.set("all", out.get("all")! + 1);
  }
  return out;
}

function systemCounts(s: State): Map<System, number> {
  const out = new Map<System, number>();
  for (const e of ENTRIES) {
    if (e.parent || (e.sex !== "both" && e.sex !== s.sex)) continue;
    if (s.region !== "all" && e.region !== s.region) continue;
    out.set(e.system, (out.get(e.system) ?? 0) + 1);
  }
  return out;
}

const SYSTEM_SINGULAR: Record<System, string> = { bone: "Bone", muscle: "Muscle", artery: "Artery", vein: "Vein", nerve: "Nerve", lymph: "Lymph node group", organ: "Organ" };
export { SYSTEM_SINGULAR };

/* ---------- systems ---------- */

/** The six system switches, with counts for the current region. The browse rail and the
 *  Layers panel beside the rail both use it. */
export function SystemSwitches() {
  const { state, dispatch } = useAnatomy();
  const systems = useMemo(() => systemCounts(state), [state]);
  return (
    <>
      <ul className="axb-systems">
        {SYSTEMS.map((s) => {
          const status = state.layers[s.id];
          return (
            <li key={s.id}>
              <button
                type="button"
                className="axb-system"
                aria-pressed={state.systems[s.id]}
                onClick={() => dispatch({ type: "toggleSystem", system: s.id })}
              >
                <span className="axb-swatch" style={{ background: s.swatch }} aria-hidden="true" />
                <span className="axb-system-name">{s.name}</span>
                <span className="axb-count">
                  {state.systems[s.id] && status === "loading" ? "Loading" : status === "failed" ? "Failed" : systems.get(s.id) ?? 0}
                </span>
                <span className="axb-check" aria-hidden="true">
                  {state.systems[s.id] && <Glyph name="check" size={16} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {state.systems.nerve && (
        <p className="axb-note">
          The free model has the brain, spinal cord and some cranial nerves, but no peripheral nerves yet.
        </p>
      )}
    </>
  );
}

/* ---------- the rail ---------- */

export default function Browse({ searchRef, onPicked }: { searchRef?: RefObject<HTMLInputElement | null>; onPicked?: () => void }) {
  const { state, dispatch, feed } = useAnatomy();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const hits = useMemo(() => search(query), [query]);
  const regions = useMemo(() => regionCounts(state), [state]);
  const ownSearch = useRef<HTMLInputElement>(null);
  const input = searchRef ?? ownSearch;

  const pick = (e: Entry) => {
    dispatch({ type: "select", pick: { id: e.id, side: null } });
    setQuery("");
    onPicked?.();
  };

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" && hits.length) {
      e.preventDefault();
      setActive((a) => (a + 1) % hits.length);
    } else if (e.key === "ArrowUp" && hits.length) {
      e.preventDefault();
      setActive((a) => (a - 1 + hits.length) % hits.length);
    } else if (e.key === "Enter" && hits[active]) {
      e.preventDefault();
      pick(hits[active].entry);
    } else if (e.key === "Escape" && query) {
      e.stopPropagation();
      setQuery("");
    }
  };

  // The structure list: the feed, grouped by region when the whole body is in view.
  const groups = useMemo(() => {
    const out: { region: Region; items: Entry[] }[] = [];
    for (const e of feed) {
      const last = out[out.length - 1];
      if (last?.region === e.region) last.items.push(e);
      else out.push({ region: e.region, items: [e] });
    }
    return out;
  }, [feed]);

  return (
    <div className="axb">
      <div className="axb-sex" role="radiogroup" aria-label="Body">
        {(["male", "female"] as const).map((sex) => (
          <button
            key={sex}
            type="button"
            role="radio"
            aria-checked={state.sex === sex}
            className="axb-sex-btn"
            onClick={() => dispatch({ type: "setSex", sex })}
          >
            {sex === "male" ? "Male" : "Female"}
          </button>
        ))}
      </div>

      <div className="axb-search">
        <label className="axb-search-field">
          <Glyph name="search" size={18} />
          <span className="ax-sr">Search structures</span>
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-expanded={hits.length > 0}
            aria-controls={listId}
            aria-activedescendant={hits.length ? `${listId}-${active}` : undefined}
            aria-autocomplete="list"
            placeholder="Search, e.g. femoral artery"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onSearchKey}
            autoComplete="off"
            spellCheck={false}
          />
          <kbd className="axb-kbd" aria-hidden="true">
            /
          </kbd>
        </label>
        {hits.length > 0 && (
          <ul className="axb-hits" id={listId} role="listbox" aria-label="Matches">
            {hits.map((h, i) => (
              <li
                key={h.entry.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className="axb-hit"
                onMouseDown={(ev) => ev.preventDefault()}
                onClick={() => pick(h.entry)}
                onMouseEnter={() => setActive(i)}
              >
                <span className="axb-hit-name">{h.entry.name}</span>
                <span className="axb-hit-meta">
                  {h.why ? `${h.why} · ` : ""}
                  {REGIONS.find((r) => r.id === h.entry.region)?.name} · {SYSTEM_SINGULAR[h.entry.system]}
                  {h.entry.sex !== "both" ? ` · ${h.entry.sex}` : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
        {query.trim().length >= 2 && hits.length === 0 && (
          <p className="axb-none" role="status">
            Nothing called “{query.trim()}”. Try a shorter word.
          </p>
        )}
      </div>

      <section className="axb-sec" aria-labelledby={`${listId}-regions`}>
        <h2 className="axb-h" id={`${listId}-regions`}>
          Regions
        </h2>
        <ul className="axb-regions">
          {[{ id: "all" as const, name: "Whole body" }, ...REGIONS].map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className="axb-region"
                aria-pressed={state.region === r.id}
                onClick={() => {
                  dispatch({ type: "setRegion", region: r.id });
                  onPicked?.(); // on phones the sheet steps aside so the camera move is seen
                }}
              >
                <span>{r.name}</span>
                <span className="axb-count">{regions.get(r.id) ?? 0}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="axb-sec" aria-labelledby={`${listId}-systems`}>
        <h2 className="axb-h" id={`${listId}-systems`}>
          Systems
        </h2>
        <SystemSwitches />
      </section>

      <section className="axb-sec axb-list" aria-labelledby={`${listId}-list`}>
        <h2 className="axb-h" id={`${listId}-list`}>
          In view <span className="axb-count">{feed.length}</span>
        </h2>
        {state.hidden.length > 0 && (
          <button type="button" className="axb-showall" onClick={() => dispatch({ type: "showAll" })}>
            Show {state.hidden.length} hidden
          </button>
        )}
        {feed.length === 0 ? (
          <p className="axb-note">Nothing in view. Switch a system on above.</p>
        ) : (
          groups.map((g) => (
            <div key={g.region} className="axb-group">
              {state.region === "all" && <h3 className="axb-group-h">{REGIONS.find((r) => r.id === g.region)?.name}</h3>}
              <ul>
                {g.items.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      className="axb-item"
                      aria-current={state.selected?.id === e.id ? "true" : undefined}
                      onClick={() => pick(e)}
                    >
                      <span className="axb-swatch axb-swatch--sm" style={{ background: SYSTEMS.find((s) => s.id === e.system)!.swatch }} aria-hidden="true" />
                      {e.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
