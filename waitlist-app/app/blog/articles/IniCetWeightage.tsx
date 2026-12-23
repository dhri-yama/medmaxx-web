import Link from "next/link";
import { analysis } from "../../../lib/analysis";
import { papersOf, pct, subjectName, subjectSlug, subjectsByWeight } from "../../../lib/analysis-pages";

const KEY = "INI_CET" as const;

export default function IniCetWeightage() {
  const data = analysis.exams[KEY];
  const neet = analysis.exams.NEET_PG;
  const papers = papersOf(KEY);
  const subjects = subjectsByWeight(KEY);
  const sum = (rows: typeof subjects) => rows.reduce((a, s) => a + s.weightage, 0);
  const top5 = subjects.slice(0, 5);
  const partial = data.papers.length - data.fullPapers;
  const diff = subjects
    .map((s) => {
      const n = neet.subjects.find((x) => x.subjectId === s.subjectId);
      return { s, ini: s.weightage, neet: n?.weightage ?? 0, gap: s.weightage - (n?.weightage ?? 0) };
    })
    .sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));
  const more = diff.filter((d) => d.gap > 0).slice(0, 3);
  const less = diff.filter((d) => d.gap < 0).slice(0, 3);
  const PRE = [
    "anatomy",
    "physiology",
    "biochemistry",
    "pathology",
    "pharmacology",
    "microbiology",
    "forensic_medicine",
    "social_and_preventive_medicine",
  ];
  const preShare = (rows: { subjectId: string; weightage: number }[]) =>
    rows.filter((s) => PRE.includes(s.subjectId)).reduce((a, s) => a + s.weightage, 0);
  const names = (xs: typeof diff) =>
    xs.map((d) => subjectName(d.s.subjectId)).join(", ").replace(/, ([^,]*)$/, " and $1");

  return (
    <>
      <p className="lede">
        INI-CET spreads its questions more evenly than NEET PG. Its five biggest subjects,{" "}
        {top5.map((s) => subjectName(s.subjectId)).join(", ").replace(/, ([^,]*)$/, " and $1")}, make up{" "}
        {pct(sum(top5))} of the paper. The biggest, {subjectName(subjects[0].subjectId)}, is only{" "}
        {pct(subjects[0].weightage)}.
      </p>
      <p>
        We counted {data.totalQuestions.toLocaleString("en-IN")} questions from {papers.length} INI-CET
        sessions, {papers[0]} to {papers[papers.length - 1]}, and tagged each one to a subject and a topic.{" "}
        {partial > 0 &&
          `${data.fullPapers} of the sessions are complete papers and ${partial} are only partly covered, so treat their per-session numbers with care. `}
        See <Link href="/methodology">how the analysis is made</Link>.
      </p>

      <section>
        <h2>INI-CET weightage by subject</h2>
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
                    <Link href={`/analysis/ini-cet/${subjectSlug(s.subjectId)}`}>{subjectName(s.subjectId)}</Link>
                  </td>
                  <td className="num">{s.questions}</td>
                  <td className="num">{pct(s.weightage)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>How INI-CET differs from NEET PG</h2>
        <p>
          Compared with NEET PG ({neet.papers[0]} to {neet.papers[neet.papers.length - 1]}), INI-CET gives a
          bigger share to {names(more)}, and a smaller share to {names(less)}. These are the subjects where
          the two exams differ most.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th className="num">INI-CET</th>
                <th className="num">NEET PG</th>
                <th className="num">Difference</th>
              </tr>
            </thead>
            <tbody>
              {diff.map((d) => (
                <tr key={d.s.subjectId}>
                  <td>{subjectName(d.s.subjectId)}</td>
                  <td className="num">{pct(d.ini)}</td>
                  <td className="num">{pct(d.neet)}</td>
                  <td className="num">
                    {d.gap > 0 ? "+" : "−"}
                    {Math.abs(d.gap).toFixed(1)} points
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>If you are sitting both exams</h2>
        <ul>
          <li>The big clinical subjects matter in both, so they stay at the top of your plan.</li>
          <li>
            For INI-CET, give more time to {names(more)} than a NEET PG plan would.
          </li>
          <li>
            The eight pre-clinical and para-clinical subjects make up {pct(preShare(data.subjects))} of
            INI-CET against {pct(preShare(neet.subjects))} of NEET PG, so start them early.
          </li>
        </ul>
      </section>

      <section>
        <h2>Go deeper</h2>
        <p>
          Each subject links to its own page with the share in every session and its top topics. The{" "}
          <Link href="/analysis/ini-cet">INI-CET weightage page</Link> also lists the 30 topics with the most
          questions, and the <Link href="/analysis">interactive analysis</Link> lets you filter sessions. For
          NEET PG, read <Link href="/blog/neet-pg-subject-wise-weightage">NEET PG subject wise weightage</Link>.
        </p>
      </section>
    </>
  );
}
