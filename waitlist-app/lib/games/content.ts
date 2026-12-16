"use client";

import { useEffect, useState } from "react";
import { mod } from "./store";
import type { Entity } from "./types";

/*
 * Where the games get their puzzles.
 *
 * Content and the day-by-day schedule live in the database (db/medmaxx.db,
 * see db/schema.sql). The site is a static export, so `npm run build` first
 * writes each scheduled day to public/games-data/<game>/<date>.json and this
 * file fetches today's one. To move to Supabase, swap fetchDay/fetchManifest/
 * fetchPools for queries on daily_schedule, puzzles and case_diagnoses; the
 * hooks and the games stay the same.
 */

export type GameId = "connections" | "case" | "thisorthat" | "ballpark" | "hot-drug" | "hot-bug" | "crossword";
export type Pools = { drugs: Entity[]; bugs: Entity[]; diagnoses: string[] };
type Manifest = Partial<Record<GameId, string[]>>;
type DayFile<T> = { game: GameId; date: string; items: T[] };

const BASE = "/games-data";
const DAY_MS = 86_400_000;

/** IST day number (lib/games/store dayNumber) to its calendar date, YYYY-MM-DD. */
export const dateOf = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);
const dayOf = (date: string) => Math.floor(Date.parse(date + "T00:00:00Z") / DAY_MS);

const cache = new Map<string, Promise<unknown>>();
function getJSON<T>(path: string): Promise<T> {
  let p = cache.get(path);
  if (!p) {
    p = fetch(BASE + path).then((r) => {
      if (!r.ok) throw new Error(`${r.status} for ${path}`);
      return r.json();
    });
    p.catch(() => cache.delete(path));
    cache.set(path, p);
  }
  return p as Promise<T>;
}

const fetchManifest = () => getJSON<Manifest>("/manifest.json");
const fetchDay = <T,>(game: GameId, date: string) => getJSON<DayFile<T>>(`/${game}/${date}.json`);
const fetchPools = () => getJSON<Pools>("/pools.json");

/**
 * Which scheduled date to show. `back` = 0 is today; `back` = n is the nth
 * scheduled day before it (practice rounds replay earlier days). Past the end
 * of the schedule the days repeat in order, so the games never go blank.
 */
function pickDate(dates: string[], today: number, back: number): string {
  const sorted = [...dates].sort();
  const exact = sorted.indexOf(dateOf(today));
  const at = exact >= 0 ? exact : mod(today - dayOf(sorted[0]), sorted.length);
  return sorted[mod(at - back, sorted.length)];
}

type Loaded<T> = { items: T[] | null; error: boolean };

/** The puzzles scheduled for `game` on day `today` (or `back` scheduled days earlier). */
export function useDailySet<T>(game: GameId, today: number | null, back = 0): Loaded<T> {
  const key = today === null ? null : `${game}|${today}|${back}`;
  const [state, setState] = useState<{ key: string | null } & Loaded<T>>({ key: null, items: null, error: false });

  useEffect(() => {
    if (key === null || today === null) return;
    let live = true;
    fetchManifest()
      .then((m) => {
        const dates = m[game];
        if (!dates?.length) throw new Error(`Nothing scheduled for ${game}`);
        return fetchDay<T>(game, pickDate(dates, today, back));
      })
      .then((d) => live && setState({ key, items: d.items, error: false }))
      .catch(() => live && setState({ key, items: null, error: true }));
    return () => {
      live = false;
    };
  }, [key, game, today, back]);

  return state.key === key ? state : { items: null, error: false };
}

/** Guess lists: every drug, every bug and every diagnosis a player can pick. */
export function usePools(): Pools | null {
  const [pools, setPools] = useState<Pools | null>(null);
  useEffect(() => {
    let live = true;
    fetchPools()
      .then((p) => live && setPools(p))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return pools;
}
