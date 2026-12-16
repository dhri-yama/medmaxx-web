"use client";

// The viewer's tools: the toolbar at the top right (hide, isolate, show all, X-ray, labels,
// pull apart, quiz, shortcuts) and the camera controls at the bottom left (views, zoom, reset).

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import type { View } from "../../../lib/anatomy/types";
import { useAnatomy, type LabelMode } from "./state";

/* ------------------------------------------------------------------ icons */

const PATHS = {
  hide: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.2 2.3-2.4 3.5M6.6 6.6C4.4 8 2.8 10.1 2 12c1 2.5 5 7 10 7 1.9 0 3.6-.6 5.1-1.5" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  isolate: (
    <>
      <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12c1-2.5 5-7 10-7s9 4.5 10 7c-1 2.5-5 7-10 7S3 14.5 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  xray: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5v17" />
      <path d="M12 7.5h4.5M12 12h6.5M12 16.5h4.5" />
    </>
  ),
  labels: (
    <>
      <path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1a1 1 0 0 1 .7.3l7.4 7.4a1 1 0 0 1 0 1.4l-8.1 8.1a1 1 0 0 1-1.4 0l-7.4-7.4a1 1 0 0 1-.3-.7z" />
      <circle cx="8" cy="8" r="1.4" />
    </>
  ),
  explode: (
    <>
      <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
      <path d="M4 4l5 5M20 4l-5 5M4 20l5-5M20 20l-5-5" />
    </>
  ),
  quiz: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.4 9.3a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.4-2.6 4" />
      <path d="M12 17.2h.01" />
    </>
  ),
  keyboard: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7.5 14h9" />
    </>
  ),
  more: (
    <>
      <circle cx="5.5" cy="12" r="1.1" />
      <circle cx="12" cy="12" r="1.1" />
      <circle cx="18.5" cy="12" r="1.1" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.3-4.3" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  reset: (
    <>
      <path d="M4 12a8 8 0 1 0 2.4-5.7" />
      <path d="M4 4v4.5h4.5" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  chevronUp: <path d="M6 15l6-6 6 6" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="ax-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false">
      {PATHS[name]}
    </svg>
  );
}

/* ---------------------------------------------------- button with tooltip */

type ToolButtonProps = {
  label: string;
  icon: IconName;
  kbd?: string;
  onClick: () => void;
  pressed?: boolean;
  /** When set, the button is aria-disabled and the tooltip explains why. */
  disabledNote?: string;
  /** Where the tooltip opens. */
  tip?: "below" | "above";
  /** Show the label as text next to the icon. */
  text?: string;
};

export function ToolButton({ label, icon, kbd, onClick, pressed, disabledNote, tip = "below", text }: ToolButtonProps) {
  const noteId = useId();
  const disabled = Boolean(disabledNote);
  return (
    <span className={`ax-tool ax-tool--${tip}`}>
      <button
        type="button"
        className={text ? "ax-btn ax-btn--text" : "ax-btn"}
        aria-label={text ? undefined : label}
        aria-pressed={pressed}
        aria-disabled={disabled || undefined}
        aria-describedby={disabled ? noteId : undefined}
        aria-keyshortcuts={kbd && kbd.length === 1 ? kbd.toUpperCase() : undefined}
        onClick={() => {
          if (!disabled) onClick();
        }}>
        <Icon name={icon} />
        {text && <span>{text}</span>}
      </button>
      <span className="ax-tip" aria-hidden="true">
        <span className="ax-tip-row">
          {label}
          {kbd && <kbd>{kbd}</kbd>}
        </span>
        {disabledNote && (
          <span className="ax-tip-note" id={noteId}>
            {disabledNote}
          </span>
        )}
      </span>
    </span>
  );
}

/* ----------------------------------------------------------- menu button */

export type MenuEntry =
  | { kind: "action"; label: string; kbd?: string; onSelect: () => void; disabled?: boolean }
  | { kind: "radio"; label: string; checked: boolean; onSelect: () => void }
  | { kind: "check"; label: string; kbd?: string; checked: boolean; onSelect: () => void };

export type MenuSection = { label?: string; items: MenuEntry[] };

const ROLE: Record<MenuEntry["kind"], string> = { action: "menuitem", radio: "menuitemradio", check: "menuitemcheckbox" };

/** A button that opens a menu (WAI-ARIA menu button pattern). */
export function MenuButton({
  label,
  icon,
  kbd,
  sections,
  pressed,
}: {
  label: string;
  icon: IconName;
  kbd?: string;
  sections: MenuSection[];
  /** Shows the button lit, e.g. when labels are on. */
  pressed?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const start = useRef<"first" | "last">("first");
  const id = useId();

  const items = () => Array.from(menu.current?.querySelectorAll<HTMLButtonElement>("[role^='menuitem']:not([aria-disabled='true'])") ?? []);

  // On open: focus the first (or last) item; close on a press outside.
  useEffect(() => {
    if (!open) return;
    const list = items();
    (start.current === "last" ? list[list.length - 1] : list[0])?.focus();
    const outside = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const openAt = (at: "first" | "last") => {
    start.current = at;
    setOpen(true);
  };
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };

  const onButtonKey = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      e.stopPropagation();
      openAt(e.key === "ArrowUp" ? "last" : "first");
    }
  };

  const onMenuKey = (e: ReactKeyboardEvent) => {
    const list = items();
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    let next = -1;
    if (e.key === "ArrowDown") next = (at + 1) % list.length;
    else if (e.key === "ArrowUp") next = (at - 1 + list.length) % list.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = list.length - 1;
    else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close(true);
      return;
    } else if (e.key === "Tab") {
      close(false);
      return;
    } else if (e.key.length === 1 && /\S/.test(e.key)) {
      // Type-ahead: jump to the next item starting with that letter.
      const ch = e.key.toLowerCase();
      for (let k = 1; k <= list.length; k++) {
        const cand = list[(at + k) % list.length];
        if (cand.textContent?.trim().toLowerCase().startsWith(ch)) {
          next = (at + k) % list.length;
          break;
        }
      }
      e.stopPropagation();
      if (next < 0) return;
    } else return;
    e.preventDefault();
    e.stopPropagation();
    list[next]?.focus();
  };

  return (
    <span className="ax-tool ax-tool--below ax-menuwrap" data-open={open || undefined}>
      <button
        ref={button}
        type="button"
        className="ax-btn"
        id={`${id}-button`}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        data-lit={pressed || undefined}
        onClick={() => (open ? close(false) : openAt("first"))}
        onKeyDown={onButtonKey}>
        <Icon name={icon} />
      </button>
      {!open && (
        <span className="ax-tip" aria-hidden="true">
          <span className="ax-tip-row">
            {label}
            {kbd && <kbd>{kbd}</kbd>}
          </span>
        </span>
      )}
      {open && (
        <div ref={menu} className="ax-menu" role="menu" id={`${id}-menu`} aria-labelledby={`${id}-button`} onKeyDown={onMenuKey}>
          {sections.map((sec, si) => (
            <div key={si} role="group" aria-label={sec.label} className="ax-menu-group">
              {si > 0 && <div role="separator" className="ax-menu-sep" />}
              {sec.label && (
                <div className="ax-menu-label" aria-hidden="true">
                  {sec.label}
                </div>
              )}
              {sec.items.map((it) => (
                <button
                  key={it.label}
                  type="button"
                  role={ROLE[it.kind]}
                  tabIndex={-1}
                  className="ax-menu-item"
                  aria-checked={it.kind === "action" ? undefined : it.checked}
                  aria-disabled={it.kind === "action" && it.disabled ? true : undefined}
                  onClick={() => {
                    if (it.kind === "action" && it.disabled) return;
                    it.onSelect();
                    close(true);
                  }}>
                  <span className="ax-menu-check" aria-hidden="true">
                    {it.kind !== "action" && it.checked && <Icon name="check" size={16} />}
                  </span>
                  <span className="ax-menu-text">{it.label}</span>
                  {"kbd" in it && it.kbd && <kbd aria-hidden="true">{it.kbd}</kbd>}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </span>
  );
}

/* --------------------------------------------------------------- toolbar */

const LABEL_MODES: { mode: LabelMode; label: string }[] = [
  { mode: "off", label: "Off" },
  { mode: "selected", label: "Selected only" },
  { mode: "all", label: "All" },
];

const SELECT_FIRST = "Select something first";

export default function Toolbar({
  compact,
  quizOn,
  onQuiz,
  onShortcuts,
}: {
  /** Too little room: keep the most-used buttons and move the rest into a "More" menu. */
  compact: boolean;
  /** Whether the quiz panel is showing (the Quiz button is a toggle). */
  quizOn: boolean;
  onQuiz: () => void;
  onShortcuts: () => void;
}) {
  const { state, dispatch } = useAnatomy();
  const sel = state.selected;
  const skull = state.model === "skull";
  const inQuiz = state.mode !== "explore";

  const hide = () => sel && dispatch({ type: "hide", index: sel.index });
  const isolate = () => sel && dispatch({ type: "isolate", index: sel.index });
  const showAll = () => dispatch({ type: "showAll" });
  const xray = () => dispatch({ type: "toggleXray" });
  const explode = () => dispatch({ type: "toggleExplode" });
  const labelItems: MenuEntry[] = LABEL_MODES.map((l) => ({
    kind: "radio",
    label: l.label,
    checked: state.labels === l.mode,
    onSelect: () => dispatch({ type: "setLabels", labels: l.mode }),
  }));
  const noSel = sel ? undefined : inQuiz ? "Not during a quiz" : SELECT_FIRST;

  if (compact) {
    const more: MenuSection[] = [
      { items: [{ kind: "action", label: "Show all", kbd: "A", onSelect: showAll }] },
      { label: "Labels", items: labelItems },
      {
        items: [
          ...(skull ? [{ kind: "check" as const, label: "Pull apart", checked: state.explode, onSelect: explode }] : []),
          { kind: "check" as const, label: "Quiz", checked: quizOn, onSelect: onQuiz },
          { kind: "action" as const, label: "Keyboard shortcuts", kbd: "?", onSelect: onShortcuts },
        ],
      },
    ];
    return (
      <div className="ax-toolbar ax-toolbar--compact" role="toolbar" aria-label="Model tools">
        <ToolButton label="Hide selected" icon="hide" kbd="H" onClick={hide} disabledNote={noSel} />
        <ToolButton label="Isolate selected" icon="isolate" kbd="I" onClick={isolate} disabledNote={noSel} />
        <ToolButton label="X-ray" icon="xray" kbd="X" onClick={xray} pressed={state.xray} />
        <MenuButton label="More tools" icon="more" sections={more} />
      </div>
    );
  }

  return (
    <div className="ax-toolbar" role="toolbar" aria-label="Model tools">
      <div className="ax-toolgroup">
        <ToolButton label="Hide selected" icon="hide" kbd="H" onClick={hide} disabledNote={noSel} />
        <ToolButton label="Isolate selected" icon="isolate" kbd="I" onClick={isolate} disabledNote={noSel} />
        <ToolButton label="Show all" icon="eye" kbd="A" onClick={showAll} />
      </div>
      <div className="ax-toolgroup">
        <ToolButton label="X-ray" icon="xray" kbd="X" onClick={xray} pressed={state.xray} />
        <MenuButton label="Labels" icon="labels" kbd="L" sections={[{ label: "Labels", items: labelItems }]} pressed={state.labels !== "off"} />
      </div>
      {skull && (
        <div className="ax-toolgroup">
          <ToolButton label="Pull apart" icon="explode" onClick={explode} pressed={state.explode} />
        </div>
      )}
      <div className="ax-toolgroup">
        <ToolButton label="Quiz" icon="quiz" onClick={onQuiz} pressed={quizOn} />
        <ToolButton label="Keyboard shortcuts" icon="keyboard" kbd="?" onClick={onShortcuts} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------- camera controls */

export const VIEWS: Record<"body" | "skull", { view: View; label: string }[]> = {
  body: [
    { view: "front", label: "Front" },
    { view: "side", label: "Side" },
    { view: "back", label: "Back" },
  ],
  skull: [
    { view: "front", label: "Front" },
    { view: "side", label: "Side" },
    { view: "back", label: "Back" },
    { view: "base", label: "Base" },
  ],
};

/** Factor applied to the camera distance: below 1 moves closer. */
export const ZOOM_IN = 0.8;
export const ZOOM_OUT = 1.25;

export function ViewControls() {
  const { state, dispatch } = useAnatomy();
  return (
    <div className="ax-camera">
      <div className="ax-seg" role="group" aria-label="Views">
        {VIEWS[state.model].map((v, i) => (
          <span className="ax-tool ax-tool--above" key={v.view}>
            <button
              type="button"
              className="ax-seg-btn"
              aria-keyshortcuts={String(i + 1)}
              onClick={() => dispatch({ type: "camera", request: { kind: "view", view: v.view } })}>
              {v.label}
            </button>
            <span className="ax-tip" aria-hidden="true">
              <span className="ax-tip-row">
                {v.label} view <kbd>{i + 1}</kbd>
              </span>
            </span>
          </span>
        ))}
      </div>
      <div className="ax-seg" role="group" aria-label="Zoom">
        <ToolButton label="Zoom out" icon="minus" kbd="−" tip="above" onClick={() => dispatch({ type: "camera", request: { kind: "zoom", factor: ZOOM_OUT } })} />
        <ToolButton label="Zoom in" icon="plus" kbd="+" tip="above" onClick={() => dispatch({ type: "camera", request: { kind: "zoom", factor: ZOOM_IN } })} />
      </div>
      <ToolButton label="Reset view" icon="reset" tip="above" onClick={() => dispatch({ type: "camera", request: { kind: "reset" } })} />
    </div>
  );
}
