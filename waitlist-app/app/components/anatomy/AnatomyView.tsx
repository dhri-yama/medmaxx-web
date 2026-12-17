"use client";

// The Anatomy tab: a full-screen feed of the body. One structure owns the screen; the
// student steps to the next with the wheel, a swipe or the arrow keys and the camera flies
// to it. Desktop (≥ 1280px): browse rail | feed | notes. 1024–1279px: browse rail | feed,
// with notes and quiz in a panel over the feed's right edge. Phones: the feed fills the
// screen; Browse, Notes and Quiz open as sheets from the glyph rail.
// Direction: .impeccable/surfaces/app-anatomy-page-tsx.md

import {
  Component,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import dynamic from "next/dynamic";
import { entryById, notesFor, partsOf, REGIONS, SYSTEMS, type Region } from "../../../lib/anatomy/catalog";
import Browse, { SYSTEM_SINGULAR, SystemSwitches } from "./Browse";
import Glyph, { type GlyphName } from "./Glyph";
import Notes from "./Notes";
import Quiz from "./Quiz";
import Shortcuts from "./Shortcuts";
import { AnatomyProvider, useAnatomy } from "./state";

// The 3D scene only runs in the browser.
const AnatomyScene = dynamic(() => import("./AnatomyScene"), { ssr: false });

function useMedia(query: string, serverValue: boolean): boolean {
  return useSyncExternalStore(
    (notify) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", notify);
      return () => m.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const LAYER_NAME: Record<string, string> = { ...Object.fromEntries(SYSTEMS.map((s) => [s.id, s.name.toLowerCase()])), female: "female organs" };
const firstSentence = (s?: string) => (s ? (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim() : "");

/* ------------------------------------------------------------ pieces */

function Credit({ onKeys }: { onKeys?: () => void }) {
  return (
    <p className="ax-credit">
      {onKeys && (
        <>
          <button type="button" className="ax-link" onClick={onKeys}>
            Keyboard shortcuts
          </button>
          {" · "}
        </>
      )}
      3D:{" "}
      <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" target="_blank" rel="noreferrer">
        BodyParts3D
      </a>{" "}
      © DBCLS and the{" "}
      <a href="https://humanatlas.io" target="_blank" rel="noreferrer">
        Human Reference Atlas
      </a>{" "}
      (NIH),{" "}
      <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
        CC BY 4.0
      </a>
      ; lymph nodes, middle ear, lacrimal passages and geniculate bodies from{" "}
      <a href="https://www.z-anatomy.com" target="_blank" rel="noreferrer">
        Z-Anatomy
      </a>{" "}
      (CC BY-SA 4.0). Simplified for the web. No limb nerves yet. Notes are drafts pending clinical review.
    </p>
  );
}

/** Position marks on the feed's right edge: a window of the feed around the current one. */
function Ticks() {
  const { state, track: feed } = useAnatomy();
  const at = state.selected ? feed.findIndex((e) => e.id === state.selected!.id) : -1;
  if (feed.length < 2) return null;
  const span = 11;
  const start = Math.max(0, Math.min(feed.length - span, at - Math.floor(span / 2)));
  const marks = feed.slice(start, start + span);
  return (
    <div className="ax-ticks" aria-hidden="true">
      {marks.map((e, i) => (
        <i key={e.id} className={start + i === at ? "on" : undefined} />
      ))}
    </div>
  );
}

function RailButton({
  ref,
  glyph,
  label,
  pressed,
  expanded,
  idle,
  title,
  onClick,
}: {
  ref?: Ref<HTMLButtonElement>;
  glyph: GlyphName;
  label: string;
  pressed?: boolean;
  /** For a button that opens a panel beside it (Layers). */
  expanded?: boolean;
  /** On, but with nothing to act on yet. */
  idle?: boolean;
  title?: string;
  onClick: () => void;
}) {
  return (
    <button
      ref={ref}
      type="button"
      className={idle ? "ax-rail-btn ax-rail-btn--idle" : "ax-rail-btn"}
      aria-pressed={pressed}
      aria-expanded={expanded}
      title={title}
      onClick={onClick}
    >
      <Glyph name={glyph} size={26} />
      <span>{label}</span>
    </button>
  );
}

/** The structure's name over the model, its place in the feed and one line about it. */
function Caption({ onStart, onQuiz }: { onStart: () => void; onQuiz: () => void }) {
  const { state, feed: inView, track: feed, dispatch } = useAnatomy();
  const swipe = useRef<{ y: number; t: number } | null>(null);
  const entry = state.selected ? entryById(state.selected.id) : undefined;
  const at = entry ? feed.findIndex((e) => e.id === entry.id) : -1;
  const regionName = state.region === "all" ? "Whole body" : REGIONS.find((r) => r.id === state.region)!.name;

  // A vertical swipe over the caption steps the feed (the canvas keeps drag-to-turn).
  const onDown = (e: ReactPointerEvent) => {
    if (e.pointerType !== "touch") return;
    swipe.current = { y: e.clientY, t: performance.now() };
  };
  const onUp = (e: ReactPointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s || state.mode !== "explore") return;
    const dy = e.clientY - s.y;
    if (Math.abs(dy) > 40 && performance.now() - s.t < 700) dispatch({ type: "step", dir: dy < 0 ? 1 : -1 });
  };

  if (!entry) {
    return (
      <div className="ax-cap" onPointerDown={onDown} onPointerUp={onUp}>
        <h1 className="ax-name">{regionName}</h1>
        <p className="ax-meta">
          {inView.length} structures in view · {state.sex === "female" ? "female" : "male"} body
        </p>
        <p className="ax-line">Scroll, swipe or press the down arrow to step through them one at a time, or tap any part of the body.</p>
        <div className="ax-cap-actions">
          <button type="button" className="ax-btn ax-btn--primary" onClick={onStart} disabled={!inView.length}>
            Start
          </button>
        </div>
      </div>
    );
  }

  const line = firstSentence(notesFor(entry.id)?.summary);
  const side = state.selected?.side;
  const organ = state.open ? entryById(state.open) : undefined;
  const isOrgan = !!organ && organ.id === entry.id;
  const canOpen = !organ && !!entry.parts?.length && partsOf(entry.id, state.sex).length > 0;
  const loadingParts = !!organ && state.layers[`parts-${organ.id}`] === "loading";
  return (
    <div className="ax-cap" onPointerDown={onDown} onPointerUp={onUp}>
      <div className="ax-cap-swap" key={`${entry.id}:${side}`} data-dir={state.stepDir}>
        {organ && !isOrgan && (
          <button type="button" className="ax-crumb" onClick={() => dispatch({ type: "select", pick: { id: organ.id, side: null } })}>
            <Glyph name="left" size={14} />
            {organ.name}
          </button>
        )}
        <h1 className="ax-name">{entry.name}</h1>
        <p className="ax-meta">
          {isOrgan ? (
            <>
              {feed.length} parts{loadingParts ? " · loading" : ""} · press the down arrow to step through them
            </>
          ) : organ ? (
            <>Part of the {organ.name.toLowerCase()}</>
          ) : (
            <>
              {REGIONS.find((r) => r.id === entry.region)?.name} · {SYSTEM_SINGULAR[entry.system]}
            </>
          )}
          {side ? ` · ${side}` : ""}
          {at >= 0 ? (
            <span className="ax-count">
              {" "}
              · {at + 1} of {feed.length}
            </span>
          ) : null}
        </p>
        {line && <p className="ax-line">{line}</p>}
      </div>
      <div className="ax-cap-actions">
        {canOpen ? (
          <button type="button" className="ax-btn ax-btn--primary" onClick={() => dispatch({ type: "openOrgan", id: entry.id })}>
            Explore its parts
          </button>
        ) : isOrgan ? (
          <button type="button" className="ax-btn ax-btn--primary" onClick={() => dispatch({ type: "step", dir: 1 })} disabled={!feed.length}>
            First part
          </button>
        ) : (
          <button type="button" className="ax-btn ax-btn--primary" onClick={onQuiz}>
            Quiz me
          </button>
        )}
        {organ ? (
          <button type="button" className="ax-btn ax-btn--ghost" onClick={() => dispatch({ type: "openOrgan", id: null })}>
            Close the {organ.name.toLowerCase()}
          </button>
        ) : (
          <button
            type="button"
            className="ax-btn ax-btn--ghost"
            onClick={() => dispatch(state.hidden.length ? { type: "showAll" } : { type: "isolate", id: entry.id })}
          >
            {state.hidden.length ? "Show all" : "Isolate"}
          </button>
        )}
      </div>
    </div>
  );
}

function Peek({ dir }: { dir: 1 | -1 }) {
  const { state, track: feed, dispatch } = useAnatomy();
  if (state.mode !== "explore" || feed.length < 2) return null;
  const at = state.selected ? feed.findIndex((e) => e.id === state.selected!.id) : -1;
  if (at < 0 && dir < 0) return null;
  const next = feed[(at + dir + feed.length) % feed.length];
  return (
    <button type="button" className={dir > 0 ? "ax-peek ax-peek--next" : "ax-peek ax-peek--prev"} onClick={() => dispatch({ type: "step", dir })}>
      <Glyph name={dir > 0 ? "down" : "up"} size={18} />
      <span className="ax-peek-label">{dir > 0 ? "Next" : "Previous"}</span>
      <span className="ax-peek-name">{next.name}</span>
    </button>
  );
}

function LayerStatus() {
  const { state } = useAnatomy();
  const loading = Object.entries(state.layers).filter(([, s]) => s === "loading").map(([l]) => LAYER_NAME[l] ?? l);
  const failed = Object.entries(state.layers).filter(([, s]) => s === "failed").map(([l]) => LAYER_NAME[l] ?? l);
  if (failed.length)
    return (
      <div className="ax-status ax-status--err" role="alert">
        The {failed.join(", ")} did not load.{" "}
        <button type="button" className="ax-link" onClick={() => window.location.reload()}>
          Reload to try again
        </button>
      </div>
    );
  if (!loading.length) return null;
  return (
    <div className="ax-status" role="status">
      <span className="ax-status-bar" aria-hidden="true" />
      Loading {loading.join(", ")}
    </div>
  );
}

/** Layers, beside the rail: which systems are on, and X-ray. Not modal: the body stays live,
 *  so switching muscles off shows the bones at once. Closes on Esc, its close button, the
 *  Layers button again, or a press on the body; focus then goes back to the Layers button. */
function LayersPanel({ onClose, opener }: { onClose: () => void; opener: RefObject<HTMLButtonElement | null> }) {
  const { state, dispatch } = useAnatomy();
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const panel = box.current;
    const button = opener.current;
    panel?.querySelector<HTMLElement>(".axb-system")?.focus({ preventScroll: true });
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panel?.contains(t) || button?.contains(t)) return;
      close.current();
    };
    document.addEventListener("pointerdown", away, true);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      const lost = !document.activeElement || document.activeElement === document.body || panel?.contains(document.activeElement);
      if (lost)
        requestAnimationFrame(() => {
          if (!panel?.isConnected) button?.focus({ preventScroll: true });
        });
    };
  }, [opener]);
  return (
    <div ref={box} className="ax-layers" role="dialog" aria-modal="false" aria-labelledby={id}>
      <div className="ax-sheet-head">
        <h2 className="ax-sheet-title" id={id}>
          Layers
        </h2>
        <button type="button" className="ax-icon-btn" onClick={onClose} aria-label="Close layers">
          <Glyph name="close" size={20} />
        </button>
      </div>
      <div className="ax-layers-body">
        <SystemSwitches />
        <button type="button" className="axb-system ax-layers-xray" aria-pressed={state.xray} onClick={() => dispatch({ type: "toggleXray" })}>
          <Glyph name="xray" size={18} />
          <span className="axb-system-name">X-ray</span>
          <span className="ax-layers-hint">{state.selected ? "fades the rest" : "applies to a selection"}</span>
          <span className="axb-check" aria-hidden="true">
            {state.xray && <Glyph name="check" size={16} />}
          </span>
        </button>
      </div>
    </div>
  );
}

/** Panel over the feed (1024–1279px) or a sheet from the bottom (phones). Not modal: the
 *  body stays live behind it, which "Find it" quizzes need. */
function Sheet({ title, side, onClose, children }: { title: string; side: boolean; onClose: () => void; children: ReactNode }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  // What had focus when the sheet appeared, read once (effects can run twice in development).
  const [opener] = useState(() => (typeof document !== "undefined" && document.activeElement instanceof HTMLElement ? document.activeElement : null));
  useEffect(() => {
    const sheet = box.current;
    sheet?.querySelector<HTMLElement>(".ax-sheet-body h2, .ax-sheet-body input, .ax-sheet-body button")?.focus({ preventScroll: true });
    // On close, hand focus back to what opened the sheet, unless the student already moved on.
    return () => {
      const lost = !document.activeElement || document.activeElement === document.body || sheet?.contains(document.activeElement);
      if (!lost || !opener) return;
      requestAnimationFrame(() => {
        if (!sheet?.isConnected && opener.isConnected) opener.focus({ preventScroll: true });
      });
    };
  }, [opener]);
  return (
    <div ref={box} className={side ? "ax-sheet ax-sheet--side" : "ax-sheet"} role="dialog" aria-modal="false" aria-labelledby={id}>
      <div className="ax-sheet-head">
        <h2 className="ax-sheet-title" id={id}>
          {title}
        </h2>
        <button type="button" className="ax-icon-btn" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`}>
          <Glyph name="close" size={20} />
        </button>
      </div>
      <div className="ax-sheet-body">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------ the shell */

type Panel = "browse" | "notes" | "quiz" | null;

function Shell() {
  const { state, dispatch } = useAnatomy();
  const wide = useMedia("(min-width: 1280px)", true);
  const desktop = useMedia("(min-width: 1024px)", true);
  const [panel, setPanel] = useState<Panel>(null);
  const [keysOpen, setKeysOpen] = useState(false);
  const [layersOpen, setLayersOpen] = useState(false);
  const layersButton = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const notesHeading = useRef<HTMLHeadingElement>(null);
  const feedEl = useRef<HTMLElement>(null);
  // The URL is written back only after the incoming link has been applied (first render skipped).
  const linkApplied = useRef(false);

  const quizOpen = panel === "quiz" || state.mode !== "explore";
  // On wide screens notes and quiz are a column and browse is the left rail: no sheets.
  // 1024–1279px: browse is the left rail; notes and quiz are a panel. Phones: all sheets.
  const sheet: Panel = wide ? null : desktop && panel === "browse" ? null : panel ?? (!desktop && state.mode !== "explore" ? "quiz" : null);

  /* ---- deep links: ?part=biceps-brachii&side=right&sex=female&region=upper-limb ---- */
  const readLink = useEffectEvent(() => {
    const q = new URLSearchParams(window.location.search);
    const sex = q.get("sex");
    if (sex === "female" || sex === "male") dispatch({ type: "setSex", sex });
    const region = q.get("region");
    if (region && REGIONS.some((r) => r.id === region)) dispatch({ type: "setRegion", region: region as Region });
    const part = q.get("part");
    const side = q.get("side");
    if (part && entryById(part)) dispatch({ type: "select", pick: { id: part, side: side === "right" || side === "left" ? side : null } });
    const open = q.get("open");
    if (open && entryById(open)?.parts && (!part || part === open)) dispatch({ type: "openOrgan", id: open });
  });
  useEffect(() => readLink(), []);

  useEffect(() => {
    if (!linkApplied.current) {
      linkApplied.current = true;
      return;
    }
    const url = new URL(window.location.href);
    const set = (k: string, v: string | null) => (v ? url.searchParams.set(k, v) : url.searchParams.delete(k));
    set("part", state.selected?.id ?? null);
    set("side", state.selected?.side ?? null);
    set("sex", state.sex === "female" ? "female" : null);
    set("region", state.region === "all" ? null : state.region);
    set("open", state.open && state.selected?.id === state.open ? state.open : null);
    if (url.href !== window.location.href) window.history.replaceState(null, "", url.href);
  }, [state.selected, state.sex, state.region, state.open]);

  /* ---- the wheel steps the feed; ctrl/⌘ + wheel and pinch still zoom the body ---- */
  const wheel = useRef({ acc: 0, last: 0 });
  const onWheel = useEffectEvent((e: WheelEvent) => {
    if (e.ctrlKey || e.metaKey) return;
    if ((e.target as HTMLElement).closest(".ax-sheet")) return;
    e.preventDefault();
    e.stopPropagation();
    if (state.mode !== "explore") return;
    const w = wheel.current;
    const now = performance.now();
    if (now - w.last < 450) return;
    w.acc += e.deltaY;
    if (Math.abs(w.acc) < 40) return;
    dispatch({ type: "step", dir: w.acc > 0 ? 1 : -1 });
    w.acc = 0;
    w.last = now;
  });
  useEffect(() => {
    const el = feedEl.current;
    if (!el) return;
    const h = (e: WheelEvent) => onWheel(e);
    el.addEventListener("wheel", h, { capture: true, passive: false });
    return () => el.removeEventListener("wheel", h, { capture: true });
  }, []);

  /* ---- actions ---- */
  const openSearch = () => {
    if (!desktop) setPanel("browse");
    requestAnimationFrame(() => search.current?.focus());
  };
  const openNotes = () => {
    if (wide) notesHeading.current?.focus();
    else setPanel("notes");
  };
  const exitQuiz = () => {
    if (state.mode !== "explore") dispatch({ type: "setMode", mode: "explore" });
    setPanel(null);
  };
  const onEscape = () => {
    if (layersOpen) {
      setLayersOpen(false);
      return true;
    }
    if (quizOpen) {
      exitQuiz();
      return true;
    }
    if (panel) {
      setPanel(null);
      return true;
    }
    if (state.mode === "explore" && state.open && state.selected?.id === state.open) {
      dispatch({ type: "openOrgan", id: null });
      return true;
    }
    return false;
  };
  const sel = state.selected;
  const isolated = !!sel && state.hidden.length > 0;
  const layers = () => {
    if (!layersOpen && panel !== "quiz") setPanel(null); // a side sheet would cover it
    setLayersOpen(!layersOpen);
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      dispatch({ type: "announce", text: "Link copied" });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      dispatch({ type: "announce", text: "Could not copy the link. Copy it from the address bar." });
    }
  };

  const panelTitle = sheet === "browse" ? "Browse" : sheet === "quiz" ? "Quiz" : "Notes";

  return (
    <div className="ax-app" data-mode={state.mode} data-side={sel || quizOpen ? "open" : "closed"}>
      <a className="ax-skip" href={desktop ? "#ax-browse" : "#ax-tools"}>
        Skip to {desktop ? "the structure list" : "the tools"}
      </a>

      {desktop && (
        <aside className="ax-browse" aria-label="Browse the body" id="ax-browse" tabIndex={-1}>
          <Browse searchRef={search} />
          <div className="ax-foot">
            <Credit onKeys={() => setKeysOpen(true)} />
          </div>
        </aside>
      )}

      <section className="ax-feed" ref={feedEl} aria-label="Body">
        <SceneBoundary
          fallback={
            <div className="ax-fallback" role="alert">
              <p>This browser could not start the 3D view. Every structure and its notes are still in the list.</p>
            </div>
          }
        >
          <AnatomyScene frameOffset={desktop ? 0.16 : 0.3} />
        </SceneBoundary>
        <LayerStatus />
        <Peek dir={-1} />
        <Ticks />
        <div className="ax-scrim" aria-hidden="true" />
        <Caption onStart={() => dispatch({ type: "step", dir: 1 })} onQuiz={() => setPanel("quiz")} />
        <nav className="ax-rail" aria-label="Structure tools" id="ax-tools" tabIndex={-1}>
          {!desktop && <RailButton glyph="browse" label="Browse" pressed={panel === "browse"} onClick={() => setPanel(panel === "browse" ? null : "browse")} />}
          <RailButton
            glyph="isolate"
            label={isolated ? "Show all" : "Isolate"}
            pressed={isolated}
            onClick={() =>
              isolated ? dispatch({ type: "showAll" }) : sel ? dispatch({ type: "isolate", id: sel.id }) : dispatch({ type: "announce", text: "Pick a structure to isolate it" })
            }
          />
          {wide && (
            <RailButton
              glyph="xray"
              label="X-ray"
              pressed={state.xray}
              idle={state.xray && !sel}
              title={state.xray && !sel ? "X-ray applies when a structure is selected" : undefined}
              onClick={() => dispatch({ type: "toggleXray" })}
            />
          )}
          {desktop && <RailButton ref={layersButton} glyph="layers" label="Layers" expanded={layersOpen} onClick={layers} />}
          {!wide && <RailButton glyph="notes" label="Notes" pressed={panel === "notes"} onClick={() => setPanel(panel === "notes" ? null : "notes")} />}
          <RailButton glyph="quiz" label="Quiz" pressed={quizOpen} onClick={() => (quizOpen ? exitQuiz() : setPanel("quiz"))} />
          <RailButton glyph="share" label={copied ? "Copied" : "Share"} onClick={share} />
        </nav>
        {desktop && layersOpen && !sheet && <LayersPanel onClose={() => setLayersOpen(false)} opener={layersButton} />}
        <Peek dir={1} />

        {sheet && (
          <Sheet key={sheet} title={panelTitle} side={desktop} onClose={() => (sheet === "quiz" ? exitQuiz() : setPanel(null))}>
            {sheet === "browse" ? (
              <>
                <Browse searchRef={search} onPicked={() => setPanel(null)} />
                <Credit />
              </>
            ) : sheet === "quiz" ? (
              <Quiz onExit={exitQuiz} />
            ) : (
              <>
                <Notes ref={notesHeading} onQuiz={() => setPanel("quiz")} xray={!wide} />
                {!desktop && <Credit />}
              </>
            )}
          </Sheet>
        )}
      </section>

      {wide && (
        <aside className="ax-side" aria-label={quizOpen ? "Quiz" : "Notes"}>
          {quizOpen ? <Quiz onExit={exitQuiz} /> : <Notes ref={notesHeading} onQuiz={() => setPanel("quiz")} />}
        </aside>
      )}

      <Shortcuts open={keysOpen} onOpenChange={setKeysOpen} onSearch={openSearch} onNotes={openNotes} onEscape={onEscape} />
      <p className="ax-sr" aria-live="polite" aria-atomic="true">
        {state.announce?.text ?? ""}
      </p>
    </div>
  );
}

export default function AnatomyView() {
  return (
    <AnatomyProvider>
      <Shell />
    </AnatomyProvider>
  );
}
