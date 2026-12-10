import raw from "../data/exam-analysis.json";

export type ExamKey = "NEET_PG" | "INI_CET";

export type Row = {
  subjectId: string;
  topicId?: string;
  topic?: string;
  questions: number;
  weightage: number;
  papersAsked: number;
  perPaper: Record<string, number>;
};

export type ExamData = {
  papers: string[];
  fullPapers: number;
  totalQuestions: number;
  subjects: Row[];
  topics: Row[];
};

export type Repeat = {
  first: string;
  again: string;
  subjectId: string;
  topicId?: string;
  stem: string;
  answer: string;
};

export const analysis = raw as unknown as {
  exams: Record<ExamKey, ExamData>;
  repeats: Repeat[];
};

export const EXAMS: { key: ExamKey; label: string }[] = [
  { key: "NEET_PG", label: "NEET PG" },
  { key: "INI_CET", label: "INI-CET" },
];

const NAMES: Record<string, string> = {
  ent: "ENT",
  gynaecology_and_obstetrics: "Gynaecology & Obstetrics",
  social_and_preventive_medicine: "Social & Preventive Medicine",
  skin: "Dermatology",
};

export function subjectName(id: string): string {
  return (
    NAMES[id] ??
    id
      .split("_")
      .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
      .join(" ")
  );
}

// Stable colour per subject, independent of which exam is showing.
const ALL_SUBJECTS = Array.from(
  new Set(Object.values(analysis.exams).flatMap((e) => e.subjects.map((s) => s.subjectId))),
).sort();

export function subjectColor(id: string): string {
  const i = Math.max(0, ALL_SUBJECTS.indexOf(id));
  const hue = Math.round((i * 360) / ALL_SUBJECTS.length + 12) % 360;
  return `hsl(${hue} 62% 62%)`;
}

/** "INI_CET May 2021" -> "INI-CET May 2021". */
export function paperLabel(label: string): string {
  return label.replace("INI_CET", "INI-CET").replace("NEET_PG", "NEET PG");
}

/** Sort key: year, then May before Nov. */
export function paperKey(label: string): number {
  const year = Number(/\d{4}/.exec(label)?.[0] ?? 0);
  return year * 2 + (label.includes("Nov") ? 1 : 0);
}

/** "May 2021" -> "May '21", "2023" stays. */
export function shortPaper(label: string): string {
  return label.replace(/(\d{2})(\d{2})$/, "'$2");
}

export function pct(n: number): string {
  return `${n >= 10 ? Math.round(n) : n.toFixed(1)}%`;
}
