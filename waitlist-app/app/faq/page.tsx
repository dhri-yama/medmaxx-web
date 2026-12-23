import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import SiteLinks from "../components/SiteLinks";
import { FACTS, GAMES, SIMULATORS } from "../../lib/site-facts";
import { INSTAGRAM_URL, SITE_NAME, jsonLd, pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/faq",
  title: `MedMaxx FAQ: price, INI-CET coverage, launch date and data · ${SITE_NAME}`,
  description:
    "Answers to common questions about MedMaxx: what is free, whether it covers INI-CET, which papers the analysis uses and when the app opens.",
});

// Each answer is written twice: as plain text for the FAQPage data, and as the page's own text.
const QA: { q: string; a: string; body?: ReactNode }[] = [
  {
    q: "What is MedMaxx?",
    a: "MedMaxx is an exam-prep app for NEET PG and INI-CET that brings past year questions, flashcards and mock tests into one place. Its website has free study tools: a past year question analysis, 3D anatomy, simulators and daily games.",
  },
  {
    q: "Is MedMaxx free?",
    a: `Yes, everything on the website is free and needs no sign-up: the past year analysis, 3D anatomy, ${SIMULATORS.length} simulators, ${GAMES.length} daily games and the blog. The app will have a paid plan, and people on the waitlist get early-access pricing.`,
  },
  {
    q: "Does MedMaxx cover INI-CET?",
    a: `Yes. The past year analysis covers ${FACTS.iniQuestions} INI-CET questions from ${FACTS.iniPapers} sessions, ${FACTS.iniRange}, as well as ${FACTS.neetQuestions} NEET PG questions from ${FACTS.neetRange}.`,
    body: (
      <>
        Yes. The past year analysis covers {FACTS.iniQuestions} INI-CET questions from {FACTS.iniPapers} sessions,{" "}
        {FACTS.iniRange} (see <Link href="/analysis/ini-cet">INI-CET weightage</Link>), as well as{" "}
        {FACTS.neetQuestions} NEET PG questions from {FACTS.neetRange} (see{" "}
        <Link href="/analysis/neet-pg">NEET PG weightage</Link>).
      </>
    ),
  },
  {
    q: "Which papers does the analysis use?",
    a: `${FACTS.neetPapers} NEET PG papers (${FACTS.neetRange}) and ${FACTS.iniPapers} INI-CET sessions (${FACTS.iniRange}). ${FACTS.iniFull} of the INI-CET sessions are complete papers; the others are partly covered. Every question is tagged to one of ${FACTS.subjects} subjects and one topic.`,
    body: (
      <>
        {FACTS.neetPapers} NEET PG papers ({FACTS.neetRange}) and {FACTS.iniPapers} INI-CET sessions ({FACTS.iniRange}).{" "}
        {FACTS.iniFull} of the INI-CET sessions are complete papers; the others are partly covered. Every question is
        tagged to one of {FACTS.subjects} subjects and one topic. Details are on{" "}
        <Link href="/methodology">how the analysis is made</Link>.
      </>
    ),
  },
  {
    q: "When does the MedMaxx app open?",
    a: `The countdown on the home page shows the planned opening: ${FACTS.launch}. Join the waitlist to hear first and get early-access pricing.`,
  },
  {
    q: "Does MedMaxx work on a phone?",
    a: "Yes. The website works in the browser on phones and laptops, and the app is being built for Android and iOS.",
  },
  {
    q: "Who checks the medical content?",
    a: "Medical notes and articles are marked as drafts until a doctor has reviewed them. If you find a mistake, message MedMaxx on Instagram at @medmaxx88.",
  },
  {
    q: "What does MedMaxx do with my email?",
    a: "The waitlist collects only your email, and MedMaxx uses it only for launch news. It is not sold or shared with advertisers.",
    body: (
      <>
        The waitlist collects only your email, and MedMaxx uses it only for launch news. It is not sold or shared
        with advertisers. The <Link href="/privacy">privacy policy</Link> has the details.
      </>
    ),
  },
  {
    q: "How do I contact MedMaxx?",
    a: "Send a direct message on Instagram at @medmaxx88.",
    body: (
      <>
        Send a direct message on Instagram at{" "}
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
          @medmaxx88
        </a>
        .
      </>
    ),
  },
];

export default function FaqPage() {
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: QA.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <main className="legal doc">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faq)} />
      <Link className="back" href="/">
        ← MedMaxx home
      </Link>
      <h1>Frequently asked questions</h1>
      {QA.map(({ q, a, body }) => (
        <section key={q}>
          <h2>{q}</h2>
          <p>{body ?? a}</p>
        </section>
      ))}
      <SiteLinks />
    </main>
  );
}
