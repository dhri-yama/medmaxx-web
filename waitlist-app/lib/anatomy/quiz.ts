// Quiz logic for the Anatomy tab: question order, wrong answers, marking and scoring.
// Pure functions, no React. Structures are referred to by their index in the model's list.

import { systemOf } from "./systems";
import type { Structure } from "./types";

export type QuizMode = "find" | "name";
export const ROUND_LENGTH = 10;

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

export type RoundOptions = {
  /** Questions in the round (default 10). Capped at the number of structures available. */
  length?: number;
  rand?: () => number;
  /** Indexes to leave out (e.g. structures that can't be shown). */
  exclude?: readonly number[];
};

/** The structures asked about in one round, in order. No structure appears twice. */
export function makeRound(structures: readonly Structure[], opts: RoundOptions = {}): number[] {
  const { length = ROUND_LENGTH, rand = Math.random, exclude = [] } = opts;
  const skip = new Set(exclude);
  const pool = structures.map((_, i) => i).filter((i) => !skip.has(i));
  return shuffle(pool, rand).slice(0, Math.max(0, Math.min(length, pool.length)));
}

/**
 * Plausible wrong answers for `target`: other structures from the same group first,
 * then the same body system, then anything else. Never the target, never two with the same name.
 */
export function distractors(
  structures: readonly Structure[],
  target: number,
  n = 3,
  rand: () => number = Math.random,
): number[] {
  const t = structures[target];
  if (!t) return [];
  const sys = systemOf(t);
  const tiers: number[][] = [[], [], []];
  structures.forEach((s, i) => {
    if (i === target) return;
    if (s.group === t.group) tiers[0].push(i);
    else if (systemOf(s) === sys) tiers[1].push(i);
    else tiers[2].push(i);
  });
  const seen = new Set([t.name.toLowerCase()]);
  const out: number[] = [];
  for (const tier of tiers) {
    for (const i of shuffle(tier, rand)) {
      if (out.length >= n) return out;
      const key = structures[i].name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(i);
    }
  }
  return out;
}

/** The four choices for a "Name it" question: the target plus distractors, shuffled. */
export function options(structures: readonly Structure[], target: number, n = 4, rand: () => number = Math.random): number[] {
  return shuffle([target, ...distractors(structures, target, n - 1, rand)], rand);
}

/** Was the pick right? Paired structures share one index, so either side counts. */
export function isCorrect(target: number, pick: number | { index: number } | null | undefined): boolean {
  if (pick == null) return false;
  return (typeof pick === "number" ? pick : pick.index) === target;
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

/** One short high-yield line about a structure: its first clinical point, else its first landmark. */
export function quickFact(s: Structure): string | null {
  const clinical = s.clinical.find((c) => !/^open the /i.test(c));
  if (clinical) return clinical;
  const lm = s.landmarks[0];
  return lm ? `${lm.name}: ${lm.detail}` : null;
}

/** Where to keep best scores: one number per model and mode. */
export const BEST_KEY = "mm:anatomy-quiz";
export type Bests = Record<string, number>;
export const bestId = (model: string, mode: QuizMode) => `${model}:${mode}`;
