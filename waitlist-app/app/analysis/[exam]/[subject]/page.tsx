import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteLinks from "../../../components/SiteLinks";
import { analysis, paperLabel } from "../../../../lib/analysis";
import {
  EXAM_PAGES,
  askedIn,
  examBySlug,
  paperRange,
  papersOf,
  pct,
  subjectBySlug,
  subjectName,
  subjectSlug,
  subjectsByWeight,
  topicsByWeight,
} from "../../../../lib/analysis-pages";
import { SITE_NAME, pageMetadata } from "../../../../lib/seo";

type Params = { exam: string; subject: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return EXAM_PAGES.flatMap((e) =>
    analysis.exams[e.key].subjects.map((s) => ({ exam: e.slug, subject: subjectSlug(s.subjectId) })),
  );
}

function lookup(p: Params) {
  const exam = examBySlug(p.exam);
  const subject = exam && subjectBySlug(exam.key, p.subject);
  return exam && subject ? { exam, subject } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const found = lookup(await params);
  if (!found) return {};
  const { exam, subject } = found;
  const name = subjectName(subject.subjectId);
  return pageMetadata({
    path: `/analysis/${exam.slug}/${subjectSlug(subject.subjectId)}`,
    title: `${name} weightage in ${exam.label}, ${paperRange(exam.key)} · ${SITE_NAME}`,
    description: `${name} had ${subject.questions} of ${analysis.exams[exam.key].totalQuestions.toLocaleString("en-IN")} ${exam.label} questions (${pct(subject.weightage)}) from ${paperRange(exam.key)}. Year by year share and the topics asked most.`,
  });
}

export default async function SubjectWeightagePage({ params }: { params: Promise<Params> }) {
  const found = lookup(await params);
  if (!found) notFound();
  const { exam, subject } = found;
  const data = analysis.exams[exam.key];
  const name = subjectName(subject.subjectId);
  const rank = subjectsByWeight(exam.key).findIndex((s) => s.subjectId === subject.subjectId) + 1;
  const papers = papersOf(exam.key);
  const topics = topicsByWeight(exam.key, subject.subjectId);
  const shown = topics.slice(0, 20);
  const other = EXAM_PAGES.find((e) => e.slug !== exam.slug)!;
  const otherHas = analysis.exams[other.key].subjects.some((s) => s.subjectId === subject.subjectId);
  const values = papers.map((p) => subject.perPaper[p] ?? 0);
  const peak = papers[values.indexOf(Math.max(...values))];
  const examPath = `/analysis/${exam.slug}`;

  return (
    <main className="legal doc">
      <Link className="back" href={examPath}>
        ← All {exam.label} subjects
      </Link>

      <h1>
        {name} weightage in {exam.label}, {paperRange(exam.key)}
      </h1>
      <p className="lede">
        {name} had {subject.questions} of {data.totalQuestions.toLocaleString("en-IN")} {exam.label}{" "}
        questions, or {pct(subject.weightage)}. That makes it number {rank} of {data.subjects.length}{" "}
        subjects. It was asked in {askedIn(subject)} of {papers.length} papers, and its biggest share was
        in {paperLabel(peak)}.
      </p>

      <section>
        <h2>Share of each paper</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Paper</th>
                <th className="num">Share of questions</th>
              </tr>
            </thead>
            <tbody>
              {papers.map((p) => (
                <tr key={p}>
                  <td>{paperLabel(p)}</td>
                  <td className="num">{pct(subject.perPaper[p] ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.fullPapers < data.papers.length && (
          <p>
            {data.papers.length - data.fullPapers} of these papers are only partly covered, so a low
            share there may mean missing questions rather than fewer questions.
          </p>
        )}
      </section>

      <section>
        <h2>
          Top {shown.length} {name} topics
        </h2>
        <p>
          {topics.length} {name} topics appear in the data. These are the ones with the most questions.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th className="num">#</th>
                <th>Topic</th>
                <th className="num">Questions</th>
                <th className="num">Papers</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((t, i) => (
                <tr key={t.topicId}>
                  <td className="num">{i + 1}</td>
                  <td>{t.topic}</td>
                  <td className="num">{t.questions}</td>
                  <td className="num">{askedIn(t)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>More</h2>
        <p>
          {otherHas && (
            <>
              Compare with{" "}
              <Link href={`/analysis/${other.slug}/${subjectSlug(subject.subjectId)}`}>
                {name} in {other.label}
              </Link>
              .{" "}
            </>
          )}
          Filter papers and topics yourself in the <Link href="/analysis">interactive analysis</Link>, or
          read <Link href="/methodology">how it is made</Link>.
        </p>
      </section>
      <SiteLinks />
    </main>
  );
}
