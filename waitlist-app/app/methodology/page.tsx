import type { Metadata } from "next";
import Link from "next/link";
import SiteLinks from "../components/SiteLinks";
import { analysis } from "../../lib/analysis";
import { FACTS } from "../../lib/site-facts";
import { SITE_NAME, pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/methodology",
  title: `How the NEET PG and INI-CET analysis is made · ${SITE_NAME}`,
  description:
    "How MedMaxx counts past year questions: which papers are included, how questions are tagged, how weightage is worked out and what the data leaves out.",
});

export default function MethodologyPage() {
  const neet = analysis.exams.NEET_PG;
  const ini = analysis.exams.INI_CET;
  return (
    <main className="legal doc">
      <Link className="back" href="/analysis">
        ← Open the analysis
      </Link>
      <h1>How the analysis is made</h1>
      <p className="lede">
        The MedMaxx past year analysis counts real exam questions. It does not estimate or predict.
      </p>

      <section>
        <h2>Which papers</h2>
        <ul>
          <li>
            NEET PG: {neet.papers.length} papers, {neet.papers.join(", ")}, {FACTS.neetQuestions} questions.
          </li>
          <li>
            INI-CET: {ini.papers.length} sessions, {ini.papers.join(", ")}, {FACTS.iniQuestions} questions.{" "}
            {ini.fullPapers} are complete papers and {ini.papers.length - ini.fullPapers} are only partly covered.
          </li>
        </ul>
      </section>

      <section>
        <h2>How questions are tagged</h2>
        <p>
          Every question is tagged to one of {neet.subjects.length} subjects and one topic within it. NEET PG
          has {neet.topics.length} topics in the data and INI-CET has {ini.topics.length}. Some topics are broad
          groups, such as &quot;Other Urology&quot;, so a single topic can hold several kinds of question.
        </p>
      </section>

      <section>
        <h2>What the numbers mean</h2>
        <ul>
          <li>
            <strong>Questions:</strong> how many questions a subject or topic got across all papers.
          </li>
          <li>
            <strong>Share or weightage:</strong> those questions as a percentage of every question in all
            papers of that exam.
          </li>
          <li>
            <strong>Share of a paper:</strong> the percentage of one paper&apos;s questions.
          </li>
          <li>
            <strong>Papers asked in:</strong> how many papers had at least one question on it.
          </li>
        </ul>
      </section>

      <section>
        <h2>What to keep in mind</h2>
        <ul>
          <li>A partly covered INI-CET session can show a low share for a subject because questions are missing.</li>
          <li>Six to ten papers is a small sample, so year to year changes are hints, not trends.</li>
          <li>Past weightage does not promise the next paper will follow it.</li>
        </ul>
      </section>

      <section>
        <h2>Where to see it</h2>
        <p>
          Read the plain tables on <Link href="/analysis/neet-pg">NEET PG weightage</Link> and{" "}
          <Link href="/analysis/ini-cet">INI-CET weightage</Link>, or filter by paper in the{" "}
          <Link href="/analysis">interactive analysis</Link>.
        </p>
      </section>
      <SiteLinks />
    </main>
  );
}
