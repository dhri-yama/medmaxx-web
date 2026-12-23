// The blog's posts: one entry each, newest first. The article bodies live in
// app/blog/articles/ and are matched by slug in app/blog/[slug]/page.tsx.

export type PostMeta = {
  slug: string;
  title: string;
  description: string;
  published: string; // YYYY-MM-DD
  updated?: string;
  medical?: boolean; // clinical content: shows the study aid note
};

export const POSTS: PostMeta[] = [
  {
    slug: "neet-pg-subject-wise-weightage",
    title: "NEET PG subject wise weightage 2020 to 2025, counted from 1,494 questions",
    description:
      "Which subjects carry the most marks in NEET PG, from a count of every question in six papers (2020 to 2025), and what that means for your study plan.",
    published: "2026-12-22",
  },
  {
    slug: "ini-cet-subject-wise-weightage",
    title: "INI-CET subject wise weightage across 10 sessions, May 2021 to May 2026",
    description:
      "Subject by subject share of INI-CET questions from 1,651 questions in 10 sessions, and how the INI-CET mix differs from NEET PG.",
    published: "2026-12-22",
  },
  {
    slug: "neet-pg-high-yield-topics",
    title: "The 25 most repeated NEET PG topics, 2020 to 2025",
    description:
      "The NEET PG topics that came up in the most papers from 2020 to 2025, ranked from the questions themselves rather than from opinion.",
    published: "2026-12-22",
  },
  {
    slug: "abg-interpretation-practice",
    title: "ABG interpretation in 5 steps, with practice cases",
    description:
      "A five step method to read an arterial blood gas: pH, the primary disorder, compensation, anion gap and delta ratio, with two worked examples and free practice cases.",
    published: "2026-12-22",
    medical: true,
  },
  {
    slug: "heart-murmurs-for-neet-pg",
    title: "Heart murmurs for NEET PG: timing, where to listen and how manoeuvres change them",
    description:
      "The eight murmurs NEET PG and INI-CET ask about most, with their timing, best listening area, radiation and response to breathing, handgrip and Valsalva, and real heart sound recordings to practise on.",
    published: "2026-12-22",
    medical: true,
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);

/** "22 December 2026" */
export const longDate = (iso: string) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
