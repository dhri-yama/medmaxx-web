"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { track } from "../../../lib/analytics";
import { copyText, useStreaks, useToday } from "../../../lib/games/store";
import { DOODLES } from "./Doodles";

// Per-game look: header tile colour, character body, and the accent used by buttons and highlights.
const THEMES: Record<string, { art: keyof typeof DOODLES; head: string; body: string; accent: string; dark?: boolean }> = {
  case: { art: "case", head: "#b9a8f5", body: "#d4e04a", accent: "#d4e04a" },
  connections: { art: "connections", head: "#17141f", body: "#f3c969", accent: "#f3c969", dark: true },
  ballpark: { art: "ballpark", head: "#d4e04a", body: "#8fc4ff", accent: "#8fc4ff" },
  thisorthat: { art: "this-or-that", head: "#2b1a2c", body: "#ff9d8a", accent: "#ff9d8a", dark: true },
  "hot-drug": { art: "hot", head: "#b9a8f5", body: "#ff9d8a", accent: "#b9a8f5" },
};

export function GameShell({
  title,
  kicker,
  blurb,
  streakKeys,
  howTo,
  children,
}: {
  title: string;
  kicker: string;
  blurb: string;
  streakKeys: string[];
  howTo: string[];
  children: React.ReactNode;
}) {
  const today = useToday();
  const { streak, best } = useStreaks(streakKeys, today);
  const gameKey = streakKeys[0];
  useEffect(() => {
    track("game_view", { game: gameKey });
  }, [gameKey]);
  const t = THEMES[gameKey] ?? THEMES.case;
  const Art = DOODLES[t.art];
  return (
    <main
      className="g-page g-game"
      style={{ ["--t-head" as string]: t.head, ["--t-accent" as string]: t.accent }}
      data-dark={t.dark ? "" : undefined}
    >
      <Link href="/games" className="g-back">
        ← All games
      </Link>
      <header className="g-head g-gamehead">
        <Art className="g-gamehead-art" body={t.body} />
        <span className="g-gamehead-kicker">{kicker}</span>
        <h1>{title}</h1>
        <p>{blurb}</p>
        <div className="g-streak" aria-label="Your streak">
          <span>
            <b>{streak}</b> day streak
          </span>
          <span>
            Best <b>{best}</b>
          </span>
        </div>
      </header>
      <details className="g-how">
        <summary>How to play</summary>
        <ul>
          {howTo.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      </details>
      {children}
    </main>
  );
}

export function ShareButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  return (
    <div className="g-share">
      <pre className="g-share-text">{text}</pre>
      <button
        type="button"
        className="g-btn g-btn-primary"
        onClick={async () => {
          setState((await copyText(text)) ? "ok" : "fail");
          window.setTimeout(() => setState("idle"), 2200);
        }}
      >
        {state === "ok" ? "Copied" : state === "fail" ? "Copy failed" : "Copy result"}
      </button>
    </div>
  );
}

/** Pick-from-a-list input: you can only guess things that are on the list. */
export function Picker({
  options,
  taken,
  onPick,
  placeholder,
  disabled,
}: {
  options: readonly string[];
  taken: readonly string[];
  onPick: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return [];
    const free = options.filter((o) => !taken.includes(o));
    const starts = free.filter((o) => o.toLowerCase().startsWith(needle));
    const inside = free.filter(
      (o) => !o.toLowerCase().startsWith(needle) && o.toLowerCase().includes(needle),
    );
    return [...starts, ...inside].slice(0, 7);
  }, [q, options, taken]);

  const choose = (value: string) => {
    onPick(value);
    setQ("");
    setActive(0);
    setOpen(false);
    inputRef.current?.focus();
  };

  return (
    <div className="g-picker">
      <input
        ref={inputRef}
        value={q}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={placeholder}
        aria-autocomplete="list"
        aria-controls={listId}
        aria-expanded={open && matches.length > 0}
        role="combobox"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, matches.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && matches[active]) {
            e.preventDefault();
            choose(matches[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      {open && matches.length > 0 && (
        <ul id={listId} role="listbox" className="g-picker-list">
          {matches.map((m, i) => (
            <li
              key={m}
              role="option"
              aria-selected={i === active}
              className={i === active ? "is-active" : undefined}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(m);
              }}
              onMouseEnter={() => setActive(i)}
            >
              {m}
            </li>
          ))}
        </ul>
      )}
      {open && q.trim() && matches.length === 0 && (
        <div className="g-picker-empty">Not on the list. Pick from the suggestions.</div>
      )}
    </div>
  );
}
