// Quiz logic for the Anatomy tab: question order, wrong answers, marking, hints and scoring.
// Pure functions, no React. Structures are catalog entries, referred to by their string id.

import { notesFor, REGIONS, SYSTEMS, type Entry, type Region, type System } from "./catalog";

export type QuizMode = "find" | "name";
export const ROUND_LENGTH = 10;
/** Fewest structures a round can be drawn from (a "Name it" question needs four names). */
export const MIN_POOL = 4;

/** Small seeded random number generator (mulberry32), for repeatable rounds in tests. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const named = (e: Entry) => e.name.trim().length > 0;
const hasNotes = (id: string) => !!notesFor(id)?.summary;

/** Entries a round may ask about: any with a name, one per name. */
export function askable(pool: readonly Entry[]): Entry[] {
  const seen = new Set<string>();
  return pool.filter((e) => {
    const key = e.name.trim().toLowerCase();
    if (!named(e) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export type RoundOptions = {
  /** Questions in the round (default 10). Capped at the number of structures available. */
  length?: number;
  rand?: () => number;
  /** Ids to leave out. */
  exclude?: readonly string[];
  /** Does this structure have notes? Defaults to the catalog's notes. */
  noted?: (id: string) => boolean;
};

/**
 * The structures asked about in one round, as ids, in order. No structure (or name) twice.
 * Curated structures and ones with notes are asked first; the rest fill the round.
 */
export function makeRound(pool: readonly Entry[], opts: RoundOptions = {}): string[] {
  const { length = ROUND_LENGTH, rand = Math.random, exclude = [], noted = hasNotes } = opts;
  const skip = new Set(exclude);
  const usable = askable(pool).filter((e) => !skip.has(e.id));
  const preferred: string[] = [];
  const rest: string[] = [];
  for (const e of usable) (e.curated || noted(e.id) ? preferred : rest).push(e.id);
  const n = Math.max(0, Math.min(length, usable.length));
  const picked = [...shuffle(preferred, rand), ...shuffle(rest, rand)].slice(0, n);
  return shuffle(picked, rand);
}

/**
 * Plausible wrong answers for `targetId`, as ids: sibling parts of the same organ first, then
 * same region and system, then the same system, then the same region, then anything. Never the target, never two with the same name.
 */
export function distractors(pool: readonly Entry[], targetId: string, n = 3, rand: () => number = Math.random): string[] {
  const t = pool.find((e) => e.id === targetId);
  if (!t) return [];
  // An organ's part is set against its sibling parts first; parts ("Body", "Fat") are never
  // wrong answers for anything outside their organ.
  const tiers: Entry[][] = [[], [], [], [], []];
  for (const e of pool) {
    if (e.id === t.id || !named(e)) continue;
    if (e.parent && e.parent !== t.parent) continue;
    const sys = e.system === t.system;
    const reg = e.region === t.region;
    tiers[t.parent && e.parent === t.parent ? 0 : sys && reg ? 1 : sys ? 2 : reg ? 3 : 4].push(e);
  }
  const seen = new Set([t.name.trim().toLowerCase()]);
  const out: string[] = [];
  for (const tier of tiers) {
    for (const e of shuffle(tier, rand)) {
      if (out.length >= n) return out;
      const key = e.name.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(e.id);
    }
  }
  return out;
}

/** The choices for a "Name it" question: the target plus distractors, shuffled. */
export function options(pool: readonly Entry[], targetId: string, n = 4, rand: () => number = Math.random): string[] {
  return shuffle([targetId, ...distractors(pool, targetId, n - 1, rand)], rand);
}

/** Was the pick right? Paired structures share one id, so either side counts. */
export function isCorrect(targetId: string, pick: string | { id: string } | null | undefined): boolean {
  if (pick == null) return false;
  return (typeof pick === "string" ? pick : pick.id) === targetId;
}

export type Score = {
  points: number;
  streak: number;
  bestStreak: number;
  answered: number;
  correct: number;
};

export const NO_SCORE: Score = { points: 0, streak: 0, bestStreak: 0, answered: 0, correct: 0 };

/** Points for a right answer: 1, or 0.5 if the hint was used. */
export const pointsFor = (hinted: boolean) => (hinted ? 0.5 : 1);

/** Score after one more answer. A skip counts as wrong. */
export function scoreAnswer(prev: Score, correct: boolean, hinted = false): Score {
  const streak = correct ? prev.streak + 1 : 0;
  return {
    points: prev.points + (correct ? pointsFor(hinted) : 0),
    streak,
    bestStreak: Math.max(prev.bestStreak, streak),
    answered: prev.answered + 1,
    correct: prev.correct + (correct ? 1 : 0),
  };
}

/** Points as shown to people: "7" or "7.5". */
export const formatPoints = (p: number) => (Number.isInteger(p) ? String(p) : p.toFixed(1));

export const regionName = (r: Region | "all") => (r === "all" ? "Whole body" : (REGIONS.find((x) => x.id === r)?.name ?? r));
export const systemName = (s: System) => SYSTEMS.find((x) => x.id === s)?.name ?? s;

/** What a round covers, e.g. "Upper limb · Muscles" or "Whole body · Bones, Muscles". */
export function coverage(region: Region | "all", systems: Record<System, boolean>): string {
  const on = SYSTEMS.filter((s) => systems[s.id]);
  const sys = on.length === 0 ? "no systems" : on.length === SYSTEMS.length ? "every system" : on.map((s) => s.name).join(", ");
  return `${regionName(region)} · ${sys}`;
}

/** First sentence of the structure's notes, for the line under each answer. */
export function noteLine(id: string): string | null {
  const s = notesFor(id)?.summary?.trim();
  if (!s) return null;
  const m = s.match(/^.+?[.!?](?=\s|$)/);
  return m ? m[0] : s;
}

/**
 * A "Find it" hint: whatever narrows the search within this round's pool. The region if the
 * pool spans several, the system if it spans several, and always how high it sits.
 */
export function hintFor(target: Entry, pool: readonly Entry[]): string {
  const regions = new Set(pool.map((e) => e.region));
  const systems = new Set(pool.map((e) => e.system));
  const parts: string[] = [];
  if (regions.size > 1) parts.push(`in the ${regionName(target.region).toLowerCase()}`);
  if (systems.size > 1) parts.push(`one of the ${systemName(target.system).toLowerCase()}`);
  const ys = pool.map((e) => e.centre[1]);
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  if (hi - lo > 1e-6) {
    const f = (target.centre[1] - lo) / (hi - lo);
    parts.push(f > 2 / 3 ? "high up" : f < 1 / 3 ? "low down" : "about halfway up");
  }
  if (Math.abs(target.centre[0]) < 0.03 && !target.paired) parts.push("in the midline");
  if (target.paired) parts.push("on both sides");
  return parts.length ? `It's ${parts.join(", ")}.` : `It's ${target.paired ? "paired" : "unpaired"}.`;
}

/** Where to keep best scores: one number per region and mode. */
export const BEST_KEY = "mm:anatomy-quiz:v2";
export type Bests = Record<string, number>;
export const bestId = (region: Region | "all", mode: QuizMode) => `${region}:${mode}`;
