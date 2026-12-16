"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { track } from "../analytics";

/* ------------------------------------------------------------------ */
/* Daily numbering. Puzzles roll over at midnight IST, same for all.   */
/* ------------------------------------------------------------------ */

const DAY_MS = 86_400_000;
const IST_MS = 5.5 * 3_600_000;

/** Puzzle #1 is 10 Dec 2026. */
export const EPOCH_DAY = Math.floor(Date.UTC(2026, 11, 10) / DAY_MS);

export const dayNumber = (now = Date.now()) => Math.floor((now + IST_MS) / DAY_MS);
export const puzzleNumber = (day: number) => day - EPOCH_DAY + 1;
export const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Deterministic shuffle so everyone sees the same board on the same day. */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  let a = (seed * 2654435761) >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* localStorage as an external store, so SSR renders the empty state    */
/* and the browser fills in what it has saved without a hydration clash */
/* ------------------------------------------------------------------ */

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

const emit = () => listeners.forEach((l) => l());

function readRaw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode or full: the game still works, it just won't be remembered */
  }
  emit();
}

const noopSubscribe = () => () => {};

/** Today's IST day number, or null until the browser has hydrated. */
export function useToday(): number | null {
  return useSyncExternalStore(noopSubscribe, () => dayNumber(), () => null);
}

/**
 * State saved in localStorage under `key`. With `key === null` it is plain
 * in-memory state (used for practice rounds that must not touch the streak).
 * `fallback` must be a stable (module-level) value.
 */
export function useStoredJSON<T>(key: string | null, fallback: T): [T, (next: T) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => (key ? readRaw(key) : null),
    () => null,
  );
  const [local, setLocal] = useState<T>(fallback);

  const value = useMemo<T>(() => {
    if (!key) return local;
    if (raw == null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }, [key, raw, local, fallback]);

  const set = (next: T) => {
    if (!key) setLocal(next);
    else writeRaw(key, JSON.stringify(next));
  };
  return [value, set];
}

/* ------------------------------------------------------------------ */
/* Streaks                                                              */
/* ------------------------------------------------------------------ */

export type Streak = { last: number; streak: number; best: number; played: number };
export const NO_STREAK: Streak = { last: -1, streak: 0, best: 0, played: 0 };

const streakKey = (game: string) => `mm:streak:${game}`;

export function recordDaily(game: string, day: number) {
  track("game_complete", { game });
  let prev = NO_STREAK;
  try {
    const raw = readRaw(streakKey(game));
    if (raw) prev = JSON.parse(raw) as Streak;
  } catch {
    /* start again */
  }
  if (prev.last === day) return;
  const streak = prev.last === day - 1 ? prev.streak + 1 : 1;
  writeRaw(
    streakKey(game),
    JSON.stringify({ last: day, streak, best: Math.max(prev.best, streak), played: prev.played + 1 }),
  );
}

/** Streak as it stands today: a missed day breaks it. */
export function liveStreak(s: Streak, today: number): number {
  return s.last === today || s.last === today - 1 ? s.streak : 0;
}

export function useStreaks(games: string[], today: number | null) {
  const [a] = useStoredJSON<Streak>(streakKey(games[0]), NO_STREAK);
  const [b] = useStoredJSON<Streak>(streakKey(games[1] ?? games[0]), NO_STREAK);
  const all = games.length > 1 ? [a, b] : [a];
  if (today === null) return { streak: 0, best: 0, doneToday: false };
  return {
    streak: Math.max(...all.map((s) => liveStreak(s, today))),
    best: Math.max(...all.map((s) => s.best)),
    doneToday: all.some((s) => s.last === today),
  };
}

/* ------------------------------------------------------------------ */
/* Sharing                                                              */
/* ------------------------------------------------------------------ */

export const SHARE_FOOTER = "medmaxx.in/games";

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}
