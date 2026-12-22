import type { Metadata } from "next";
import Link from "next/link";
import SiteLinks from "../components/SiteLinks";
import { FACTS, GAMES, SIMULATORS } from "../../lib/site-facts";
import { INSTAGRAM_URL, SITE_NAME, pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: `About MedMaxx: NEET PG and INI-CET prep app and free study tools · ${SITE_NAME}`,
  description:
    "What MedMaxx is, who it is for, what is free today and what the app adds when it opens.",
});

export default function AboutPage() {
  return (
    <main className="legal doc">
      <Link className="back" href="/">
        ← MedMaxx home
      </Link>
      <h1>About MedMaxx</h1>
      <p className="lede">
        MedMaxx is an exam-prep app for doctors preparing for NEET PG and INI-CET. The app brings past year
        questions (PYQs), flashcards and mock tests into one place, and is being built for Android and iOS.
      </p>

      <section>
        <h2>Free today, on this website</h2>
        <p>Everything below works in the browser, on a laptop or a phone, with no sign-up.</p>
        <ul>
          <li>
            <Link href="/analysis">Past year question analysis</Link>: subject and topic weightage counted from{" "}
            {FACTS.neetQuestions} NEET PG questions ({FACTS.neetRange}) and {FACTS.iniQuestions} INI-CET questions
            across {FACTS.iniPapers} sessions ({FACTS.iniRange}).
          </li>
          <li>
            <Link href="/anatomy">3D anatomy</Link>: a male and female body you can peel layer by layer, with
            exam-focused notes and a quiz on each structure.
          </li>
          <li>
            <Link href="/simulators">{SIMULATORS.length} simulators</Link>, including the{" "}
            {SIMULATORS.slice(0, 4)
              .map((s) => s.name)
              .join(", ")}{" "}
            and more.
          </li>
          <li>
            <Link href="/games">{GAMES.length} daily games</Link> with new medical puzzles every day.
          </li>
          <li>
            <Link href="/blog">Study articles</Link> built from the same data.
          </li>
        </ul>
      </section>

      <section>
        <h2>The app</h2>
        <p>
          The MedMaxx app opens on {FACTS.launch}, the date on the home page countdown. People on the{" "}
          <Link href="/">waitlist</Link> get early-access pricing when it opens.
        </p>
      </section>

      <section>
        <h2>How we build it</h2>
        <ul>
          <li>Every number on the site comes from a count of real past papers. See <Link href="/methodology">how the analysis is made</Link>.</li>
          <li>Medical notes and articles are drafts until a doctor has reviewed them, and the pages say so.</li>
          <li>
            The 3D anatomy uses open data from BodyParts3D and the Human Reference Atlas, both under CC BY 4.0,
            credited on the anatomy page.
          </li>
        </ul>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          Message us on Instagram at{" "}
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            @medmaxx88
          </a>
          . Common questions are answered in the <Link href="/faq">FAQ</Link>.
        </p>
      </section>
      <SiteLinks />
    </main>
  );
}
