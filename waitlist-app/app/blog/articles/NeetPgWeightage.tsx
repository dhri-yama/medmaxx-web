import Link from "next/link";
import { analysis } from "../../../lib/analysis";
import { askedIn, papersOf, pct, subjectName, subjectSlug, subjectsByWeight } from "../../../lib/analysis-pages";

const KEY = "NEET_PG" as const;
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export default function NeetPgWeightage() {
  const data = analysis.exams[KEY];
  const papers = papersOf(KEY);
  const subjects = subjectsByWeight(KEY);
  const sum = (rows: typeof subjects) => rows.reduce((a, s) => a + s.weightage, 0);
  const top3 = subjects.slice(0, 3);
  const top5 = sum(subjects.slice(0, 5));
  const bottom7 = sum(subjects.slice(-7));
  const early = papers.slice(0, 3);
  const late = papers.slice(3);
  const moves = subjects
    .map((s) => ({
      s,
      early: avg(early.map((p) => s.perPaper[p] ?? 0)),
      late: avg(late.map((p) => s.perPaper[p] ?? 0)),
    }))
    .map((m) => ({ ...m, change: m.late - m.early }))
    .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
    .slice(0, 6);
  const obg = subjects.find((s) => s.subjectId === "gynaecology_and_obstetrics")!;
  const obgVals = papers.map((p) => obg.perPaper[p] ?? 0);

  return (
    <>
      <p className="lede">
        {top3.map((s) => subjectName(s.subjectId)).join(", ").replace(/, ([^,]*)$/, " and $1")} carry the
        most NEET PG questions. Together they make up {pct(sum(top3))} of the paper, and the five biggest
        subjects make up {pct(top5)}, about half.
      </p>
      <p>
        These figures are counted, not estimated. We tagged all {data.totalQuestions.toLocaleString("en-IN")}{" "}
        questions from the {papers.length} NEET PG papers from {papers[0]} to {papers[papers.length - 1]} to
        one of {data.subjects.length} subjects and {data.topics.length} topics. You can see{" "}
        <Link href="/methodology">how the analysis is made</Link>.
      </p>

      <section>
        <h2>NEET PG weightage by subject, {papers[0]} to {papers[papers.length - 1]}</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th className="num">#</th>
                <th>Subject</th>
                <th className="num">Questions</th>
                <th className="num">Share</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s, i) => (
                <tr key={s.subjectId}>
                  <td className="num">{i + 1}</td>
                  <td>
                    <Link href={`/analysis/neet-pg/${subjectSlug(s.subjectId)}`}>{subjectName(s.subjectId)}</Link>
                  </td>
                  <td className="num">{s.questions}</td>
                  <td className="num">{pct(s.weightage)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {subjects.every((s) => askedIn(s) === papers.length) && (
          <p>Every subject was asked in all {papers.length} papers, so none of them is safe to skip.</p>
        )}
      </section>

      <section>
        <h2>The share moves a lot from year to year</h2>
        <p>
          A subject&apos;s average hides big swings. Gynaecology &amp; Obstetrics, for example, ranged from{" "}
          {pct(Math.min(...obgVals))} of the paper in {papers[obgVals.indexOf(Math.min(...obgVals))]} to{" "}
          {pct(Math.max(...obgVals))} in {papers[obgVals.indexOf(Math.max(...obgVals))]}. The table compares
          each subject&apos;s average share in {early.join(", ")} with {late.join(", ")}, for the six
          subjects that moved most.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th className="num">{early[0]} to {early[early.length - 1]}</th>
                <th className="num">{late[0]} to {late[late.length - 1]}</th>
                <th className="num">Change</th>
              </tr>
            </thead>
            <tbody>
              {moves.map((m) => (
                <tr key={m.s.subjectId}>
                  <td>{subjectName(m.s.subjectId)}</td>
                  <td className="num">{pct(m.early)}</td>
                  <td className="num">{pct(m.late)}</td>
                  <td className="num">
                    {m.change > 0 ? "+" : "−"}
                    {Math.abs(m.change).toFixed(1)} points
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Three papers per period is a small sample, so read these as hints, not trends.</p>
      </section>

      <section>
        <h2>What this means for your plan</h2>
        <ul>
          <li>
            The five biggest subjects are about half of the marks, so they deserve about half of your time.
          </li>
          <li>
            The seven smallest subjects still add up to {pct(bottom7)} of the paper. Each is short to
            revise, which makes them cheap marks.
          </li>
          <li>
            Because shares swing between years, plan on the average across all {papers.length} papers, not on
            last year&apos;s paper alone.
          </li>
        </ul>
      </section>

      <section>
        <h2>Go deeper</h2>
        <p>
          Each subject in the table links to its own page with the year by year share and its top topics.
          For the topics that came up in every paper, read{" "}
          <Link href="/blog/neet-pg-high-yield-topics">the 25 most repeated NEET PG topics</Link>. To filter
          papers yourself, open the <Link href="/analysis">interactive analysis</Link>. Sitting INI-CET too?
          See <Link href="/blog/ini-cet-subject-wise-weightage">INI-CET subject wise weightage</Link>.
        </p>
      </section>
    </>
  );
}
