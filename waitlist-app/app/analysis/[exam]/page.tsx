import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteLinks from "../../components/SiteLinks";
import { analysis } from "../../../lib/analysis";
import {
  EXAM_PAGES,
  askedIn,
  examBySlug,
  paperRange,
  papersOf,
  pct,
  subjectName,
  subjectSlug,
  subjectsByWeight,
  topicsByWeight,
} from "../../../lib/analysis-pages";
import { SITE_NAME, SITE_URL, absolute, jsonLd, pageMetadata } from "../../../lib/seo";

type Params = { exam: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return EXAM_PAGES.map((e) => ({ exam: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const exam = examBySlug((await params).exam);
  if (!exam) return {};
  const data = analysis.exams[exam.key];
  const top = subjectsByWeight(exam.key).slice(0, 3).map((s) => subjectName(s.subjectId));
  return pageMetadata({
    path: `/analysis/${exam.slug}`,
    title: `${exam.label} subject wise weightage, ${paperRange(exam.key)} · ${SITE_NAME}`,
    description: `How many ${exam.label} questions each subject and topic got, counted from ${data.totalQuestions.toLocaleString("en-IN")} questions in ${data.papers.length} papers (${paperRange(exam.key)}). ${top.join(", ")} lead.`,
  });
}

export default async function ExamWeightagePage({ params }: { params: Promise<Params> }) {
  const exam = examBySlug((await params).exam);
  if (!exam) notFound();
  const data = analysis.exams[exam.key];
  const papers = papersOf(exam.key);
  const subjects = subjectsByWeight(exam.key);
  const topics = topicsByWeight(exam.key).slice(0, 30);
  const other = EXAM_PAGES.find((e) => e.slug !== exam.slug)!;
  const partial = data.papers.length - data.fullPapers;
  const total = data.totalQuestions.toLocaleString("en-IN");
  const path = `/analysis/${exam.slug}`;

  const dataset = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${exam.label} subject and topic weightage, ${paperRange(exam.key)}`,
    description: `Share of ${exam.label} questions by subject and topic, counted from ${total} questions in ${data.papers.length} papers from ${paperRange(exam.key)}. Each question is tagged to one of ${data.subjects.length} subjects and ${data.topics.length} topics.`,
    url: absolute(path),
    temporalCoverage: paperRange(exam.key).replace(" to ", "/"),
    isAccessibleForFree: true,
    inLanguage: "en-IN",
    creator: { "@id": `${SITE_URL}/#organization` },
    variableMeasured: ["questions per subject", "share of questions", "papers asked in"],
  };

  return (
    <main className="legal doc">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(dataset)} />
      <Link className="back" href="/analysis">
        ← Open the interactive analysis
      </Link>

      <h1>
        {exam.label} subject wise weightage, {paperRange(exam.key)}
      </h1>
      <p className="lede">
        {subjectName(subjects[0].subjectId)} had the most {exam.label} questions, at{" "}
        {pct(subjects[0].weightage)} of all questions. These numbers are counted from {total} real
        questions in {data.papers.length} {exam.label} papers, each tagged to one of{" "}
        {data.subjects.length} subjects and {data.topics.length} topics.
      </p>
      {partial > 0 && (
        <p>
          {data.fullPapers} of the {data.papers.length} papers are complete. The other {partial}{" "}
          cover only part of the paper, so their per-paper shares are less reliable.
        </p>
      )}
      <p>
        Papers covered: {papers.join(", ")}. See <Link href="/methodology">how the analysis is made</Link>{" "}
        or compare with <Link href={`/analysis/${other.slug}`}>{other.label} weightage</Link>.
      </p>

      <section>
        <h2>Questions by subject</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th className="num">#</th>
                <th>Subject</th>
                <th className="num">Questions</th>
                <th className="num">Share</th>
                <th className="num">Papers asked in</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s, i) => (
                <tr key={s.subjectId}>
                  <td className="num">{i + 1}</td>
                  <td>
                    <Link href={`${path}/${subjectSlug(s.subjectId)}`}>{subjectName(s.subjectId)}</Link>
                  </td>
                  <td className="num">{s.questions}</td>
                  <td className="num">{pct(s.weightage)}</td>
                  <td className="num">
                    {askedIn(s)} of {data.papers.length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>The 30 topics with the most questions</h2>
        <p>Across all {data.papers.length} papers, ranked by number of questions.</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th className="num">#</th>
                <th>Topic</th>
                <th>Subject</th>
                <th className="num">Questions</th>
                <th className="num">Papers</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((t, i) => (
                <tr key={t.topicId}>
                  <td className="num">{i + 1}</td>
                  <td>{t.topic}</td>
                  <td>{subjectName(t.subjectId)}</td>
                  <td className="num">{t.questions}</td>
                  <td className="num">{askedIn(t)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>Go deeper</h2>
        <p>
          The <Link href="/analysis">interactive analysis</Link> lets you switch papers on and off, see
          every topic and build your own list. Each subject above has its own page with its year by
          year share and top topics.
        </p>
      </section>
      <SiteLinks />
    </main>
  );
}
