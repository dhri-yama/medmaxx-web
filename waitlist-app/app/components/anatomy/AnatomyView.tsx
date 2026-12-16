"use client";

// The Anatomy tab's shell: lays out the navigator, the 3D viewer and the details sheet,
// and wires up the toolbar, keyboard shortcuts, deep links, focus and announcements.
// Desktop (≥ 1024px): three columns. Smaller screens: the viewer fills the screen and a
// bottom sheet (peek / half / full) holds Explore, Info and Quiz tabs.
// See docs/anatomy-redesign.md.

import {
  Component,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { BODY } from "../../../lib/anatomy/body";
import { SKULL_FACTS } from "../../../lib/anatomy/skull";
import InfoCard from "./InfoCard";
import Navigator from "./Navigator";
import Quiz from "./Quiz";
import Shortcuts from "./Shortcuts";
import Toolbar, { Icon, ViewControls } from "./Toolbar";
import { AnatomyProvider, MODEL_STRUCTURES, useAnatomy, type ModelName, type Side } from "./state";

// The 3D scene only runs in the browser.
const AnatomyScene = dynamic(() => import("./AnatomyScene"), { ssr: false });

/* ------------------------------------------------------------------ hooks */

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

/* --------------------------------------------------------- WebGL fallback */

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/* ---------------------------------------------------------------- pieces */

const MODEL_TITLE: Record<ModelName, string> = { body: "Whole body", skull: "Skull" };
const BONE_COUNT = BODY.filter((s) => s.system === "bone").length;
const ORGAN_COUNT = BODY.filter((s) => s.system === "organ").length;

type Tab = "explore" | "info" | "quiz";
type Snap = "peek" | "half" | "full";
const TABS: { id: Tab; label: string }[] = [
  { id: "explore", label: "Explore" },
  { id: "info", label: "Info" },
  { id: "quiz", label: "Quiz" },
];

function Credit() {
  return (
    <p className="ax-credit">
      3D models:{" "}
      <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" target="_blank" rel="noreferrer">
        BodyParts3D
      </a>
      , © The Database Center for Life Science,{" "}
      <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
        CC BY 4.0
      </a>
      ; simplified for the web. Adult male reference anatomy. Draft content, pending clinical review.
    </p>
  );
}

function GetStarted({ touch, onQuiz, onShortcuts }: { touch: boolean; onQuiz: () => void; onShortcuts: () => void }) {
  const { state } = useAnatomy();
  const body = state.model === "body";
  const tap = touch ? "Tap" : "Click";
  return (
    <div className="ax-start">
      <p className="ax-kicker">Get started</p>
      <h2>{body ? "Explore the whole body" : "Explore the skull"}</h2>
      <p className="ax-start-lead">
        {body
          ? `${BONE_COUNT} bones and bone groups and ${ORGAN_COUNT} organs from a real adult reference body, each with exam notes.`
          : `The adult skull has ${SKULL_FACTS.total} bones: ${SKULL_FACTS.cranium} in the cranium around the brain and ${SKULL_FACTS.face} in the face. Pull it apart to see each one.`}
      </p>
      <ul className="ax-tips">
        <li>
          <span className="ax-tip-icon" aria-hidden="true">
            <Icon name="search" />
          </span>
          <span>
            <strong>Find anything.</strong> {tap} a {body ? "bone or organ" : "bone"} on the model, or search the list
            {touch ? "." : (
              <>
                {" "}
                with <kbd>/</kbd>.
              </>
            )}
          </span>
        </li>
        <li>
          <span className="ax-tip-icon" aria-hidden="true">
            <Icon name="reset" />
          </span>
          <span>
            <strong>Turn it.</strong> {touch ? "Drag to turn, pinch to zoom." : "Drag to turn, scroll to zoom."}
            {!touch && (
              <>
                {" "}
                <kbd>1</kbd>–<kbd>{body ? 3 : 4}</kbd> jump to a view, <kbd>F</kbd> frames the selection.
              </>
            )}
          </span>
        </li>
        <li>
          <span className="ax-tip-icon" aria-hidden="true">
            <Icon name="isolate" />
          </span>
          <span>
            <strong>Peel it back.</strong> Hide, isolate or X-ray what is in the way
            {touch ? "." : (
              <>
                : <kbd>H</kbd> <kbd>I</kbd> <kbd>X</kbd>, and <kbd>A</kbd> brings everything back.
              </>
            )}
          </span>
        </li>
        <li>
          <span className="ax-tip-icon" aria-hidden="true">
            <Icon name="quiz" />
          </span>
          <span>
            <strong>Test yourself.</strong> Find it on the model, or name what is highlighted.
          </span>
        </li>
      </ul>
      <div className="ax-start-actions">
        <button type="button" className="ax-primary" onClick={onQuiz}>
          Take a quiz
        </button>
        <button type="button" className="ax-secondary" onClick={onShortcuts}>
          <Icon name="keyboard" size={16} />
          Keyboard shortcuts
        </button>
      </div>
    </div>
  );
}

function EmptyInfo({ onExplore }: { onExplore: () => void }) {
  const { state } = useAnatomy();
  return (
    <div className="ax-empty">
      <h2>Tap a {state.model === "body" ? "bone or organ" : "bone"}</h2>
      <p>Its notes appear here: where it sits, landmarks, and what to remember for the exam.</p>
      <button type="button" className="ax-secondary" onClick={onExplore}>
        Or pick one from the list
      </button>
    </div>
  );
}

/* --------------------------------------------------------------- the shell */

function Shell() {
  const { state, dispatch } = useAnatomy();
  const desktop = useMedia("(min-width: 1024px)", true);
  const touch = useMedia("(pointer: coarse)", false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("explore");
  const [snap, setSnap] = useState<Snap>("peek");
  const [dragH, setDragH] = useState<number | null>(null);
  const [interacted, setInteracted] = useState(false);
  const [compact, setCompact] = useState(false);
  const [focusReq, setFocusReq] = useState<{ id: string; at: number } | null>(null);
  const [headingReq, setHeadingReq] = useState(0);

  const root = useRef<HTMLDivElement>(null);
  const viewer = useRef<HTMLElement>(null);
  const side = useRef<HTMLElement>(null);
  const sideScroll = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const prevSelected = useRef(state.selected);
  const link = useRef<{ model: ModelName; part: string | null; side: Side } | null>(null);
  const drag = useRef<{ startY: number; startH: number; lastY: number; lastT: number; v: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const raise = () => setSnap((s) => (s === "peek" ? "half" : s));

  // On phones, a new selection opens Info and a quiz opens the Quiz tab (adjusting state while
  // rendering, so the sheet is already right when focus moves).
  const [seen, setSeen] = useState({ selected: state.selected, mode: state.mode });
  if (seen.selected !== state.selected || seen.mode !== state.mode) {
    setSeen({ selected: state.selected, mode: state.mode });
    if (!desktop) {
      if (state.mode !== "explore" && seen.mode === "explore") {
        setTab("quiz");
        raise();
      } else if (state.selected && state.selected !== seen.selected) {
        setTab("info");
        raise();
      }
    }
  }

  const quizShowing = state.mode !== "explore" || (desktop ? quizOpen : tab === "quiz");

  /* ---- site nav height → CSS variable ---- */
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".nav");
    const el = root.current;
    if (!nav || !el) return;
    const set = () => el.style.setProperty("--ax-nav", `${Math.round(nav.getBoundingClientRect().height)}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(nav);
    return () => ro.disconnect();
  }, []);

  /* ---- toolbar collapses when the viewer is narrow ---- */
  useEffect(() => {
    const el = viewer.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCompact(e.contentRect.width < 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---- focus requests (search, skip link target) after the sheet has opened ---- */
  useEffect(() => {
    if (focusReq) document.getElementById(focusReq.id)?.focus();
  }, [focusReq]);

  /* ---- chosen from the list: focus the card's heading ---- */
  useEffect(() => {
    if (headingReq) heading.current?.focus();
  }, [headingReq]);

  /* ---- card closed: put focus back where it was ---- */
  useEffect(() => {
    const before = prevSelected.current;
    prevSelected.current = state.selected;
    if (state.selected && before?.index !== state.selected.index) sideScroll.current?.scrollTo({ top: 0 });
    if (!before || state.selected) return;
    const active = document.activeElement;
    const lost = !active || active === document.body || !active.isConnected || side.current?.contains(active);
    const back = returnFocus.current;
    returnFocus.current = null;
    if (!lost) return;
    if (back?.isConnected && back.getClientRects().length) back.focus();
    else viewer.current?.focus();
  }, [state.selected]);

  /* ---- deep links: ?model=body|skull&part=<id>&side=right|left ---- */
  const readLink = useEffectEvent(() => {
    const q = new URLSearchParams(window.location.search);
    const m = q.get("model");
    const model: ModelName = m === "skull" || m === "body" ? m : state.model;
    const part = q.get("part");
    const s = q.get("side");
    if (!m && !part) return;
    link.current = { model, part, side: s === "right" || s === "left" ? s : null };
    if (model !== state.model) dispatch({ type: "setModel", model });
  });
  useEffect(() => {
    readLink();
  }, []);

  useEffect(() => {
    const want = link.current;
    if (!want || want.model !== state.model) return;
    link.current = null;
    const list = MODEL_STRUCTURES[state.model];
    const index = want.part ? list.findIndex((s) => s.id === want.part) : -1;
    if (index >= 0) {
      const side = list[index].paired ? want.side : null;
      dispatch({ type: "select", pick: { index, side } });
    }
  }, [state.model, dispatch]);

  /* ---- keep the URL in step (no new history entries) ---- */
  useEffect(() => {
    if (link.current) return; // still applying the incoming link
    const url = new URL(window.location.href);
    const q = url.searchParams;
    const item = state.selected ? MODEL_STRUCTURES[state.model][state.selected.index] : null;
    if (state.model === "body" && !item) q.delete("model");
    else q.set("model", state.model);
    if (item) q.set("part", item.id);
    else q.delete("part");
    if (item && state.selected?.side) q.set("side", state.selected.side);
    else q.delete("side");
    if (url.href !== window.location.href) window.history.replaceState(null, "", url.href);
  }, [state.model, state.selected]);

  /* ---- actions ---- */

  const openQuiz = () => {
    setQuizOpen(true);
    if (!desktop) {
      setTab("quiz");
      raise();
    }
  };
  /** Leave any running quiz and close the quiz panel. */
  const exitQuiz = () => {
    if (state.mode !== "explore") dispatch({ type: "setMode", mode: "explore" });
    setQuizOpen(false);
    if (!desktop && tab === "quiz") setTab("explore");
  };
  /** The Quiz component has already left its mode; just close the panel. */
  const onQuizExit = () => {
    setQuizOpen(false);
    if (!desktop) setTab("explore");
  };
  const focusSearch = () => {
    if (!desktop) {
      setTab("explore");
      setSnap("full");
    }
    setFocusReq({ id: "ax-search", at: Date.now() });
  };
  const onChoose = () => {
    const a = document.activeElement;
    returnFocus.current = a instanceof HTMLElement && a !== document.body ? a : null;
    setHeadingReq((n) => n + 1);
  };
  const skipToList = (e: ReactMouseEvent) => {
    e.preventDefault();
    if (!desktop) {
      setTab("explore");
      raise();
    }
    setFocusReq({ id: "ax-nav", at: Date.now() });
  };

  /* ---- bottom sheet: drag with snapping, or press the handle ---- */

  const snapHeights = () => {
    const vh = window.innerHeight;
    const el = sheet.current;
    const safe = el ? parseFloat(getComputedStyle(el).paddingBottom) || 0 : 0;
    const nav = root.current ? parseFloat(getComputedStyle(root.current).getPropertyValue("--ax-nav")) || 57 : 57;
    return { peek: 88 + safe, half: vh * 0.5, full: Math.min(vh * 0.88, vh - nav - 8) };
  };

  const onHandleDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || !sheet.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const h = sheet.current.getBoundingClientRect().height;
    drag.current = { startY: e.clientY, startH: h, lastY: e.clientY, lastT: e.timeStamp, v: 0, moved: false };
  };
  const onHandleMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.abs(dy) < 6) return;
    d.moved = true;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v = (e.clientY - d.lastY) / dt;
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;
    const { peek, full } = snapHeights();
    setDragH(Math.max(peek - 24, Math.min(full, d.startH - dy)));
  };
  const onHandleUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    suppressClick.current = true;
    const hs = snapHeights();
    const now = d.startH - (e.clientY - d.startY);
    const aim = now - d.v * 180; // a flick carries on in its direction
    const best = (Object.keys(hs) as Snap[]).reduce((a, b) => (Math.abs(hs[b] - aim) < Math.abs(hs[a] - aim) ? b : a));
    setSnap(best);
    setDragH(null);
  };
  const onHandleCancel = () => {
    drag.current = null;
    setDragH(null);
  };
  const onHandleClick = () => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    setSnap((s) => (s === "peek" ? "half" : s === "half" ? "full" : "peek"));
  };
  const onHandleKey = (e: ReactKeyboardEvent) => {
    const order: Snap[] = ["peek", "half", "full"];
    const i = order.indexOf(snap);
    if (e.key === "ArrowUp" && i < 2) setSnap(order[i + 1]);
    else if (e.key === "ArrowDown" && i > 0) setSnap(order[i - 1]);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  const onTabKey = (e: ReactKeyboardEvent) => {
    const i = TABS.findIndex((t) => t.id === tab);
    let j = -1;
    if (e.key === "ArrowRight") j = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") j = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = TABS.length - 1;
    if (j < 0) return;
    e.preventDefault();
    e.stopPropagation();
    setTab(TABS[j].id);
    raise();
    document.getElementById(`ax-tab-${TABS[j].id}`)?.focus();
  };

  /* ---- what the right sheet / Info and Quiz tabs show ---- */

  const item = state.selected ? MODEL_STRUCTURES[state.model][state.selected.index] : null;
  let details: ReactNode;
  if (desktop) {
    details = quizShowing ? (
      <Quiz onExit={onQuizExit} />
    ) : item ? (
      <InfoCard headingRef={heading} />
    ) : (
      <GetStarted touch={touch} onQuiz={openQuiz} onShortcuts={() => setDialogOpen(true)} />
    );
  } else {
    // Keep a running round mounted (just hidden) while the student peeks at another tab.
    const quizPanel =
      state.mode !== "explore" || tab === "quiz" ? (
        <div hidden={tab !== "quiz"}>
          <Quiz onExit={onQuizExit} />
        </div>
      ) : null;
    details =
      tab === "quiz" ? (
        quizPanel
      ) : item ? (
        <InfoCard headingRef={heading} />
      ) : (
        <EmptyInfo
          onExplore={() => {
            setTab("explore");
            setFocusReq({ id: "ax-nav", at: Date.now() });
          }}
        />
      );
    if (tab !== "quiz" && quizPanel) details = (
      <>
        {details}
        {quizPanel}
      </>
    );
  }

  /* ---- viewer overlays ---- */

  const pct = Math.round(Math.max(0, Math.min(1, state.progress)) * 100);
  const loadingText = `Loading the ${state.model === "body" ? "body" : "skull"}…`;
  const hintShown = !interacted && !state.selected && state.status !== "failed";
  const hint = touch ? "Drag to turn · pinch to zoom · tap to select" : "Drag to turn · scroll to zoom · click to select";
  const noWebGL = (
    <div className="ax-overlay ax-overlay--note" role="alert">
      <p className="ax-overlay-title">The 3D view needs WebGL</p>
      <p>This browser has it turned off. You can still browse every structure in the list and take the Name it quiz.</p>
    </div>
  );

  const sheetBody = !desktop && snap === "peek" && dragH === null;
  const sheetLabel = snap === "full" ? "Collapse panel" : "Expand panel";

  return (
    <div ref={root} className="ax-app" data-layout={desktop ? "desktop" : "sheet"} data-snap={desktop ? undefined : snap}>
      <a href="#ax-nav" className="ax-skip" onClick={skipToList}>
        Skip to the list of bones and organs
      </a>

      <div className="ax-work">
        <section
          ref={viewer}
          className="ax-viewer"
          aria-label="3D viewer"
          tabIndex={-1}
          onPointerDownCapture={() => setInteracted(true)}
          onWheelCapture={() => setInteracted(true)}
          onKeyDownCapture={(e) => {
            if (e.key.startsWith("Arrow") || e.key === "+" || e.key === "-") setInteracted(true);
          }}>
          <div className="ax-stage">
            <SceneBoundary fallback={noWebGL}>
              <AnatomyScene />
            </SceneBoundary>
          </div>

          {state.status === "loading" && (
            <div className="ax-overlay">
              <p className="ax-overlay-title" id="ax-loading-label">
                {loadingText}
              </p>
              <div
                className="ax-progress"
                role="progressbar"
                aria-labelledby="ax-loading-label"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pct}
                aria-valuetext={`${pct}%`}>
                <span style={{ transform: `scaleX(${pct / 100})` }} />
              </div>
              <p className="ax-progress-pct" aria-hidden="true">
                {pct}%
              </p>
            </div>
          )}
          {state.status === "failed" && (
            <div className="ax-overlay ax-overlay--note" role="alert">
              <p className="ax-overlay-title">The model could not be loaded</p>
              <p>Check your connection and try again. The list and the Name it quiz still work.</p>
              <button type="button" className="ax-secondary" onClick={() => window.location.reload()}>
                Reload
              </button>
            </div>
          )}

          <div className="ax-viewer-top">
            <div className="ax-heading">
              <h1 className="ax-title">
                <span className="ax-sr">Anatomy: </span>
                {MODEL_TITLE[state.model]}
              </h1>
              <p className="ax-hint" data-hidden={!hintShown || undefined}>
                {hint}
              </p>
            </div>
            <div className="ax-viewer-tools">
              {!desktop && (
                <span className="ax-tool ax-tool--below">
                  <button type="button" className="ax-btn" aria-label="Search bones and organs" onClick={focusSearch}>
                    <Icon name="search" />
                  </button>
                </span>
              )}
              <Toolbar
                compact={compact || !desktop}
                quizOn={quizShowing}
                onQuiz={() => (quizShowing ? exitQuiz() : openQuiz())}
                onShortcuts={() => setDialogOpen(true)}
              />
            </div>
          </div>

          <div className="ax-viewer-bottom">
            <ViewControls />
          </div>
        </section>

        <div
          ref={sheet}
          className="ax-sheet"
          data-dragging={dragH !== null || undefined}
          style={!desktop && dragH !== null ? { height: dragH } : undefined}>
          {!desktop && (
            <div className="ax-sheet-head">
              <button
                type="button"
                className="ax-handle"
                aria-label={sheetLabel}
                aria-expanded={snap !== "peek"}
                aria-controls="ax-sheet-body"
                onPointerDown={onHandleDown}
                onPointerMove={onHandleMove}
                onPointerUp={onHandleUp}
                onPointerCancel={onHandleCancel}
                onClick={onHandleClick}
                onKeyDown={onHandleKey}>
                <span className="ax-grip" aria-hidden="true" />
              </button>
              {snap === "peek" && item && state.selected ? (
                <button
                  type="button"
                  className="ax-peek-sel"
                  onClick={() => {
                    setTab("info");
                    setSnap("half");
                  }}>
                  <span className="ax-peek-name">
                    {item.name}
                    {state.selected.side && <span className="ax-side-inline"> · {state.selected.side}</span>}
                  </span>
                  <span className="ax-peek-more">
                    Details <Icon name="chevronUp" size={16} />
                  </span>
                </button>
              ) : (
                <div className="ax-tabs" role="tablist" aria-label="Panel" onKeyDown={onTabKey}>
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      id={`ax-tab-${t.id}`}
                      aria-selected={tab === t.id}
                      aria-controls={t.id === "explore" ? "ax-nav" : "ax-details"}
                      tabIndex={tab === t.id ? 0 : -1}
                      onClick={() => {
                        setTab(t.id);
                        if (t.id === "quiz") setQuizOpen(true);
                        raise();
                      }}>
                      {t.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="ax-sheet-body" id="ax-sheet-body" inert={sheetBody}>
            <section
              id="ax-nav"
              className="ax-rail"
              tabIndex={-1}
              hidden={!desktop && tab !== "explore"}
              {...(desktop ? { "aria-label": "Bones and organs" } : { role: "tabpanel", "aria-labelledby": "ax-tab-explore" })}>
              <Navigator onChoose={onChoose} />
            </section>

            <section
              ref={side}
              id="ax-details"
              className="ax-side"
              tabIndex={-1}
              hidden={!desktop && tab === "explore"}
              {...(desktop ? { "aria-label": "Details" } : { role: "tabpanel", "aria-labelledby": `ax-tab-${tab}` })}>
              <div ref={sideScroll} className="ax-side-scroll">
                {details}
                <Credit />
              </div>
            </section>
          </div>
        </div>
      </div>

      <div className="ax-sr" aria-live="polite" aria-atomic="true">
        {state.announce && <span key={state.announce.at}>{state.announce.text}</span>}
      </div>

      <Shortcuts open={dialogOpen} onOpenChange={setDialogOpen} onSearch={focusSearch} onExitQuiz={exitQuiz} quizOpen={quizShowing} />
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
