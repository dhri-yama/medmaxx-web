import { analysis, paperKey, subjectName, type ExamKey, type Row } from "./analysis";

// Plain-HTML pages built from the same data as the interactive analysis, one per exam and
// one per subject, so search engines and AI assistants can read the numbers.

export const EXAM_PAGES: { slug: string; key: ExamKey; label: string }[] = [
  { slug: "neet-pg", key: "NEET_PG", label: "NEET PG" },
  { slug: "ini-cet", key: "INI_CET", label: "INI-CET" },
];

export function examBySlug(slug: string) {
  return EXAM_PAGES.find((e) => e.slug === slug);
}

export const subjectSlug = (subjectId: string) => subjectId.replace(/_/g, "-");

export function subjectBySlug(key: ExamKey, slug: string): Row | undefined {
  return analysis.exams[key].subjects.find((s) => subjectSlug(s.subjectId) === slug);
}

/** Papers in date order. */
export function papersOf(key: ExamKey): string[] {
  return [...analysis.exams[key].papers].sort((a, b) => paperKey(a) - paperKey(b));
}

/** Subjects, most questions first. */
export function subjectsByWeight(key: ExamKey): Row[] {
  return [...analysis.exams[key].subjects].sort((a, b) => b.questions - a.questions);
}

/** Topics of one subject (or all), most questions first. */
export function topicsByWeight(key: ExamKey, subjectId?: string): Row[] {
  return analysis.exams[key].topics
    .filter((t) => !subjectId || t.subjectId === subjectId)
    .sort((a, b) => b.questions - a.questions || b.papersAsked - a.papersAsked);
}

/** "2020 to 2025" or "May 2021 to May 2026". */
export function paperRange(key: ExamKey): string {
  const p = papersOf(key);
  return `${p[0]} to ${p[p.length - 1]}`;
}

/** Papers in which this subject or topic had at least one question (same count as the interactive view). */
export function askedIn(row: Row): number {
  return Object.values(row.perPaper).filter((v) => v > 0).length;
}

/** Topics that appeared in the most papers, then by questions. */
export function topicsByPapers(key: ExamKey): Row[] {
  return [...analysis.exams[key].topics].sort(
    (a, b) => askedIn(b) - askedIn(a) || b.questions - a.questions,
  );
}

export const pct = (n: number) => `${n.toFixed(1)}%`;

export { subjectName };
