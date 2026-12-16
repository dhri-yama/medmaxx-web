"use client";

// Global keyboard shortcuts for the Anatomy tab, and the sheet that lists them.

import { useEffect, useEffectEvent, useRef } from "react";
import Glyph from "./Glyph";
import { useAnatomy } from "./state";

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

const KEYS: { keys: string[]; action: string }[] = [
  { keys: ["↓", "J"], action: "Next structure" },
  { keys: ["↑", "K"], action: "Previous structure" },
  { keys: ["←", "→"], action: "Turn the body (3D view focused)" },
  { keys: ["+", "−"], action: "Zoom (3D view focused)" },
  { keys: ["/"], action: "Search" },
  { keys: ["N"], action: "Open the notes" },
  { keys: ["H"], action: "Hide the structure" },
  { keys: ["I"], action: "Isolate the structure" },
  { keys: ["A"], action: "Show everything" },
  { keys: ["X"], action: "X-ray on or off" },
  { keys: ["L"], action: "Labels: off, selected, all" },
  { keys: ["F"], action: "Frame the structure" },
  { keys: ["Esc"], action: "Close, or clear the selection" },
  { keys: ["?"], action: "This list" },
];

export default function Shortcuts({
  open,
  onOpenChange,
  onSearch,
  onNotes,
  onEscape,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSearch: () => void;
  onNotes: () => void;
  /** Esc with nothing of ours open: close a sheet or the quiz; return true if it did. */
  onEscape: () => boolean;
}) {
  const { state, dispatch } = useAnatomy();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || open) return;
    if (isTyping(e.target)) return;
    const sel = state.selected;
    const explore = state.mode === "explore";
    const inScene = e.target instanceof HTMLElement && !!e.target.closest(".axs-root");
    const inList = e.target instanceof HTMLElement && !!e.target.closest("[role=listbox], [role=radiogroup]");
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const run = (f: () => void) => {
      e.preventDefault();
      f();
    };
    switch (key) {
      case "ArrowDown":
      case "j":
        if (explore && !inList && !(e.shiftKey && inScene)) run(() => dispatch({ type: "step", dir: 1 }));
        return;
      case "ArrowUp":
      case "k":
        if (explore && !inList && !(e.shiftKey && inScene)) run(() => dispatch({ type: "step", dir: -1 }));
        return;
      case "/":
        return run(onSearch);
      case "?":
        return run(() => onOpenChange(true));
      case "n":
        return explore ? run(onNotes) : undefined;
      case "Escape":
        if (onEscape()) return run(() => {});
        if (sel && explore) run(() => dispatch({ type: "select", pick: null }));
        return;
      case "h":
        return sel && explore ? run(() => dispatch({ type: "toggleHidden", id: sel.id })) : undefined;
      case "i":
        return sel && explore ? run(() => dispatch({ type: "isolate", id: sel.id })) : undefined;
      case "a":
        return run(() => dispatch({ type: "showAll" }));
      case "x":
        return run(() => dispatch({ type: "toggleXray" }));
      case "l":
        return run(() => dispatch({ type: "cycleLabels" }));
      case "f":
        return run(() => dispatch({ type: "camera", request: { kind: "frame" } }));
    }
  });

  useEffect(() => {
    const h = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  return (
    <dialog
      ref={dialog}
      className="ax-keys"
      aria-labelledby="ax-keys-title"
      onClose={() => onOpenChange(false)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <div className="ax-keys-body">
        <div className="ax-keys-head">
          <h2 id="ax-keys-title">Keyboard</h2>
          <button type="button" className="ax-icon-btn" onClick={() => onOpenChange(false)} aria-label="Close">
            <Glyph name="close" size={20} />
          </button>
        </div>
        <dl className="ax-keys-list">
          {KEYS.map((k) => (
            <div key={k.action} className="ax-keys-row">
              <dt>
                {k.keys.map((x) => (
                  <kbd key={x}>{x}</kbd>
                ))}
              </dt>
              <dd>{k.action}</dd>
            </div>
          ))}
        </dl>
        <p className="ax-keys-foot">
          Drag to turn, pinch or hold Ctrl or ⌘ and scroll to zoom, right-drag to move. Scroll over the body to step
          through structures.
        </p>
      </div>
    </dialog>
  );
}
