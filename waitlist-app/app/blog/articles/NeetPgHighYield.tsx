import Link from "next/link";
import { analysis } from "../../../lib/analysis";
import { askedIn, papersOf, subjectName, subjectSlug, topicsByPapers } from "../../../lib/analysis-pages";

const KEY = "NEET_PG" as const;

export default function NeetPgHighYield() {
  const data = analysis.exams[KEY];
  const papers = papersOf(KEY);
  const ranked = topicsByPapers(KEY);
  const everyYear = ranked.filter((t) => askedIn(t) === papers.length);
  const top = ranked.slice(0, 25);
  const bySubject = new Map<string, number>();
  for (const t of top) bySubject.set(t.subjectId, (bySubject.get(t.subjectId) ?? 0) + 1);
  const groups = [...bySubject.entries()].sort((a, b) => b[1] - a[1]);

  return (
    <>
      <p className="lede">
        {everyYear.length} of the {data.topics.length} NEET PG topics we track were asked in every paper
        from {papers[0]} to {papers[papers.length - 1]}. The list below ranks topics by how many of the{" "}
        {papers.length} papers asked them, then by how many questions they got.
      </p>
      <p>
        This is a count of the real questions, not a coaching opinion. We tagged all{" "}
        {data.totalQuestions.toLocaleString("en-IN")} questions to a subject and a topic, and some topics are
        broad groups (for example &quot;{top.find((t) => /Other/.test(t.topic ?? ""))?.topic ?? top[0].topic}&quot;), so
        open a topic&apos;s subject page to see the detail. Read <Link href="/methodology">how it is made</Link>.
      </p>

      <section>
        <h2>The 25 most repeated NEET PG topics</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th className="num">#</th>
                <th>Topic</th>
                <th>Subject</th>
                <th className="num">Papers</th>
                <th className="num">Questions</th>
              </tr>
            </thead>
            <tbody>
              {top.map((t, i) => (
                <tr key={t.topicId}>
                  <td className="num">{i + 1}</td>
                  <td>{t.topic}</td>
                  <td>
                    <Link href={`/analysis/neet-pg/${subjectSlug(t.subjectId)}`}>{subjectName(t.subjectId)}</Link>
                  </td>
                  <td className="num">
                    {askedIn(t)} of {papers.length}
                  </td>
                  <td className="num">{t.questions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>Which subjects they come from</h2>
        <ul>
          {groups.map(([id, n]) => (
            <li key={id}>
              {subjectName(id)}: {n} {n === 1 ? "topic" : "topics"}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>How to use this list</h2>
        <ul>
          <li>Revise these topics first in each subject, then widen out.</li>
          <li>
            A topic asked every year is likely to appear again, but the exact question rarely repeats, so
            learn the concept rather than one answer.
          </li>
          <li>
            Pair the list with <Link href="/blog/neet-pg-subject-wise-weightage">subject wise weightage</Link>{" "}
            to decide how much time each subject gets.
          </li>
        </ul>
        <p>
          The full ranking of every topic is in the <Link href="/analysis">interactive analysis</Link>. For
          INI-CET, see the <Link href="/analysis/ini-cet">INI-CET weightage page</Link>.
        </p>
      </section>
    </>
  );
}
