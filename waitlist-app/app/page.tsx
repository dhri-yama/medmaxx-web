import type { Metadata } from "next";
import Link from "next/link";
import Countdown from "./components/Countdown";
import HandsBackdrop from "./components/HandsBackdrop";
import Reveal from "./components/Reveal";
import WaitlistForm from "./components/WaitlistForm";
import { FACTS, GAMES, SIMULATORS } from "../lib/site-facts";
import { SITE_NAME, SITE_SUMMARY, pageMetadata } from "../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: `${SITE_NAME}: NEET PG and INI-CET prep with PYQs, flashcards and mock tests`,
  description:
    "Practise PYQs, flashcards and mock tests in one place. Free NEET PG and INI-CET tools today: subject wise weightage from past papers, 3D anatomy, simulators and daily medical games.",
});

const FREE = [
  {
    href: "/analysis",
    name: "Past year question analysis",
    what: `Subject and topic weightage from ${FACTS.neetQuestions} NEET PG and ${FACTS.iniQuestions} INI-CET questions.`,
  },
  {
    href: "/simulators",
    name: `${SIMULATORS.length} simulators`,
    what: "ABG, ECG, heart murmurs, lung sounds, burns, nerve injuries, labour and more.",
  },
  { href: "/anatomy", name: "3D anatomy", what: "Peel a male and female body layer by layer, with notes and a quiz." },
  { href: "/games", name: `${GAMES.length} daily games`, what: "New medical puzzles every day for quick revision." },
  { href: "/blog", name: "Study articles", what: "Weightage, high yield topics and guides built from the same data." },
];

export default function Home() {
  return (
    <main className="dot-field">
      <HandsBackdrop />
      <div className="page">
        <Reveal>
          <span className="badge">Early access</span>
        </Reveal>

        <Reveal delay={0.15}>
          <h1 className="headline">
            Practise PYQs, flashcards and mock tests in one place.
          </h1>
          <p className="intro">
            Join the MedMaxx waitlist now and get early-access pricing when we open.
          </p>
        </Reveal>

        <Countdown />

        <Reveal delay={1.2} className="card">
          <h2>Join the waitlist</h2>
          <p>No spam. We only email you about the launch.</p>
          <WaitlistForm />
        </Reveal>

        <a
          className="social"
          href="https://www.instagram.com/medmaxx88/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="MedMaxx on Instagram"
          title="Instagram"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z" />
          </svg>
        </a>

        <p className="fine">
          We only use your email for MedMaxx launch news.{" "}
          <a href="/privacy">Privacy policy</a>
        </p>
      </div>

      <section className="home-about" aria-labelledby="home-about-title">
        <h2 id="home-about-title">What is MedMaxx?</h2>
        <p>{SITE_SUMMARY} The app opens on {FACTS.launch}.</p>
        <ul>
          {FREE.map((f) => (
            <li key={f.href}>
              <Link href={f.href}>
                {f.name}
                <span>{f.what}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p>
          <Link href="/about">About MedMaxx</Link> · <Link href="/faq">FAQ</Link>
        </p>
      </section>
    </main>
  );
}
