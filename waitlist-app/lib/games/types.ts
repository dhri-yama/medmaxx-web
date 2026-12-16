// Shapes of the puzzle payloads stored in the database (puzzles.payload),
// plus the scoring helpers that go with them.
// DRAFT content: every puzzle needs a doctor's review before launch.

/* MedConnections: 4 groups of 4. level 0 easiest ... 3 hardest (yellow, green, blue, purple). */
export type Group = { name: string; level: 0 | 1 | 2 | 3; items: [string, string, string, string] };
export type Puzzle = { subject: string; groups: [Group, Group, Group, Group] };

/* Daily Case: clues run vague -> classic; the last is the buzzword or confirmatory finding. */
export type FollowUp = {
  q: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: string;
};
export type Case = {
  id: string;
  subject: string;
  /** Canonical diagnosis; must be in the case_diagnoses table. */
  answer: string;
  /** Other diagnoses that also count as correct. */
  also?: string[];
  /** Exactly six, revealed one per wrong guess. */
  clues: [string, string, string, string, string, string];
  followups: FollowUp[];
  /** High-yield facts shown after the round. */
  facts: string[];
  ref: string;
};

/* This or That: `shared` findings fit BOTH diagnoses; `differentiator` separates them. */
export type Pair = {
  subject: string;
  options: [string, string];
  /** Index into `options` of the correct diagnosis. */
  answer: 0 | 1;
  shared: string[];
  differentiator: string;
  /** Why the answer is right and what points to the other option. */
  why: string;
};

/* Ballpark: the standard textbook figure. `note` says where books differ. */
export type Question = { q: string; unit: string; answer: number; note: string };

/** Points for a guess. Exact = 100, 5x off or worse = 0. */
export function pointsFor(guess: number, answer: number): number {
  const ratio = Math.max(guess / answer, answer / guess);
  return Math.round(Math.max(0, 1 - Math.log(ratio) / Math.log(5)) * 100);
}
export const timesOff = (guess: number, answer: number) => Math.max(guess / answer, answer / guess);

/* Mini crossword: three 5-letter across words (rows 1, 3, 5) joined by two
   5-letter down words (first and last columns). `clues` has one per word. */
export type Crossword = {
  across: [string, string, string];
  down: [string, string];
  clues: Record<string, string>;
};

/* Hot or Cold: each drug or bug sits in a three-level family (l1 > l2 > l3) with tags. */
export type Entity = {
  name: string;
  l1: string;
  l2: string;
  l3: string;
  tags: string[];
};

export const DRUG_LEVELS = ["Area", "Class", "Subclass"] as const;
export const BUG_LEVELS = ["Kingdom", "Group", "Genus / family"] as const;

export type Temp = "Burning" | "Hot" | "Warm" | "Cool" | "Cold";

export type Feedback = {
  guess: Entity;
  score: number;
  temp: Temp;
  match: [boolean, boolean, boolean];
  shared: string[];
  correct: boolean;
};

/** How close a guess is to the target: family levels count most, shared tags add the rest. */
export function compare(guess: Entity, target: Entity): Feedback {
  const m1 = guess.l1 === target.l1;
  const m2 = m1 && guess.l2 === target.l2;
  const m3 = m2 && !!guess.l3 && guess.l3 === target.l3;
  const shared = guess.tags.filter((t) => target.tags.includes(t));
  const tagPart = target.tags.length ? (30 * shared.length) / target.tags.length : 0;
  const score = Math.min(100, (m1 ? 15 : 0) + (m2 ? 30 : 0) + (m3 ? 25 : 0) + tagPart);
  const correct = guess.name === target.name;
  const temp: Temp =
    correct || score >= 85 ? "Burning" : score >= 60 ? "Hot" : score >= 35 ? "Warm" : score >= 15 ? "Cool" : "Cold";
  return { guess, score: correct ? 100 : Math.min(99, score), temp, match: [m1, m2, m3], shared, correct };
}
