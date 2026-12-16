"use client";

// Global keyboard shortcuts for the Anatomy tab, and the dialog that lists them.
// Arrow keys and +/- are left to the 3D view (it handles them when focused).

import { useEffect, useEffectEvent, useRef } from "react";
import { useAnatomy } from "./state";
import { VIEWS } from "./Toolbar";

function isTyping(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  if (t.isContentEditable) return true;
  const tag = t.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") {
    const type = (t as HTMLInputElement).type;
    return !["button", "checkbox", "radio", "range", "reset", "submit", "color", "file", "image"].includes(type);
  }
  return false;
}

const KEYS: { keys: string[]; action: string; note?: string }[] = [
  { keys: ["/"], action: "Search bones and organs" },
  { keys: ["Esc"], action: "Close, clear the selection, or leave the quiz" },
  { keys: ["H"], action: "Hide the selected structure" },
  { keys: ["I"], action: "Isolate the selected structure" },
  { keys: ["A"], action: "Show everything again" },
  { keys: ["X"], action: "X-ray on or off" },
  { keys: ["L"], action: "Labels: off, selected, all" },
  { keys: ["F"], action: "Frame the selection" },
  { keys: ["1", "2", "3"], action: "Front, side and back views" },
  { keys: ["4"], action: "Base view (skull)" },
  { keys: ["←", "→", "↑", "↓"], action: "Turn the model", note: "when the 3D view has focus" },
  { keys: ["+", "−"], action: "Zoom in and out", note: "when the 3D view has focus" },
  { keys: ["?"], action: "Show this list" },
];

const GESTURES: { gesture: string; action: string }[] = [
  { gesture: "Drag", action: "Turn the model" },
  { gesture: "Pinch, or scroll", action: "Zoom" },
  { gesture: "Two-finger drag, or right-drag", action: "Move the model" },
  { gesture: "Tap or click", action: "Select a bone or organ" },
];

export default function Shortcuts({
  open,
  onOpenChange,
  onSearch,
  onExitQuiz,
  quizOpen,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Focus the search field (and open the sheet on phones). */
  onSearch: () => void;
  /** Leave the quiz (or close the quiz panel). */
  onExitQuiz: () => void;
  /** The quiz panel is showing, even if no quiz is running yet. */
  quizOpen: boolean;
}) {
  const { state, dispatch } = useAnatomy();
  const dialog = useRef<HTMLDialogElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  // Keep the native dialog in step with `open`.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      d.showModal();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.defaultPrevented || e.isComposing) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.shiftKey && e.key !== "?") return;
    if (isTyping(e.target)) return;
    // Any open modal dialog (ours or another) handles its own keys.
    if (document.querySelector("dialog[open]")) return;
    // Menus handle their own keys.
    if (e.target instanceof Element && e.target.closest("[role='menu']")) return;

    const sel = state.selected;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;

    switch (key) {
      case "/":
        onSearch();
        break;
      case "?":
        onOpenChange(true);
        break;
      case "Escape":
        if (sel) dispatch({ type: "select", pick: null });
        else if (state.mode !== "explore" || quizOpen) onExitQuiz();
        else return;
        break;
      case "h":
        if (!sel) return;
        dispatch({ type: "hide", index: sel.index });
        break;
      case "i":
        if (!sel) return;
        dispatch({ type: "isolate", index: sel.index });
        break;
      case "a":
        dispatch({ type: "showAll" });
        break;
      case "x":
        dispatch({ type: "toggleXray" });
        break;
      case "l":
        dispatch({ type: "cycleLabels" });
        break;
      case "f":
        dispatch({ type: "camera", request: { kind: "frame" } });
        break;
      case "1":
      case "2":
      case "3":
      case "4": {
        if (state.mode === "quiz-name") return; // 1-4 answer the question there
        const v = VIEWS[state.model][Number(key) - 1];
        if (!v) return;
        dispatch({ type: "camera", request: { kind: "view", view: v.view } });
        break;
      }
      default:
        return;
    }
    e.preventDefault();
  });

  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <dialog
      ref={dialog}
      className="ax-dialog"
      aria-labelledby="ax-keys-title"
      onClose={() => {
        onOpenChange(false);
        const back = returnTo.current;
        returnTo.current = null;
        if (back?.isConnected) back.focus();
      }}
      onClick={(e) => {
        // A click on the backdrop (the dialog element itself, outside its box) closes it.
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
          if (!inside) e.currentTarget.close();
        }
      }}>
      <div className="ax-dialog-head">
        <h2 id="ax-keys-title">Keyboard shortcuts</h2>
        <form method="dialog">
          <button type="submit" className="ax-btn" aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </form>
      </div>
      <div className="ax-dialog-body">
        <table className="ax-keytable">
          <caption className="ax-sr">Keys and what they do</caption>
          <thead>
            <tr>
              <th scope="col">Key</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {KEYS.map((k) => (
              <tr key={k.action}>
                <td>
                  {k.keys.map((key, i) => (
                    <kbd key={i}>{key}</kbd>
                  ))}
                </td>
                <td>
                  {k.action}
                  {k.note && <span className="ax-keynote"> · {k.note}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 className="ax-dialog-sub">Touch and mouse</h3>
        <table className="ax-keytable">
          <thead className="ax-sr">
            <tr>
              <th scope="col">Gesture</th>
              <th scope="col">Action</th>
            </tr>
          </thead>
          <tbody>
            {GESTURES.map((g) => (
              <tr key={g.gesture}>
                <td className="ax-gesture">{g.gesture}</td>
                <td>{g.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="ax-dialog-foot">Shortcuts are ignored while you type in a field.</p>
      </div>
    </dialog>
  );
}
