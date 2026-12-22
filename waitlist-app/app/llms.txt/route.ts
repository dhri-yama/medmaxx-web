import { EXAM_PAGES, pct, subjectName, subjectsByWeight } from "../../lib/analysis-pages";
import { POSTS } from "../../lib/blog/posts";
import { FACTS, GAMES, SIMULATORS } from "../../lib/site-facts";
import { INSTAGRAM_URL, SITE_NAME, SITE_SUMMARY, absolute } from "../../lib/seo";

export const dynamic = "force-static";

// llms.txt (https://llmstxt.org/): a short Markdown guide to the site for AI assistants,
// built from the same data as the pages so the numbers always match.
export function GET() {
  const top = (key: "NEET_PG" | "INI_CET") =>
    subjectsByWeight(key)
      .slice(0, 5)
      .map((s) => `${subjectName(s.subjectId)} ${pct(s.weightage)}`)
      .join(", ");
  const link = (title: string, path: string, note: string) => `- [${title}](${absolute(path)}): ${note}`;

  const body = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_SUMMARY} The app brings past year questions (PYQs), flashcards and mock tests into one place and opens on ${FACTS.launch}. Everything on the website is free and needs no sign-up.`,
    "",
    "Key facts:",
    `- NEET PG analysis: ${FACTS.neetQuestions} questions from ${FACTS.neetPapers} papers (${FACTS.neetRange}). Top subjects by share: ${top("NEET_PG")}.`,
    `- INI-CET analysis: ${FACTS.iniQuestions} questions from ${FACTS.iniPapers} sessions (${FACTS.iniRange}); ${FACTS.iniFull} are complete papers. Top subjects by share: ${top("INI_CET")}.`,
    "- Medical notes and articles are drafts until reviewed by a doctor.",
    `- Contact: Instagram ${INSTAGRAM_URL}`,
    "",
    "## Past year question analysis",
    link("Interactive analysis", "/analysis", "filter NEET PG and INI-CET papers, subjects and topics"),
    ...EXAM_PAGES.map((e) => link(`${e.label} subject wise weightage`, `/analysis/${e.slug}`, `plain tables of every subject and the top 30 topics, with a page per subject`)),
    link("How the analysis is made", "/methodology", "papers included, tagging and what the numbers mean"),
    "",
    "## Articles",
    ...POSTS.map((p) => link(p.title, `/blog/${p.slug}`, p.description)),
    "",
    "## Free simulators",
    ...SIMULATORS.map((s) => link(s.name, s.href, s.what)),
    "",
    "## Daily games",
    ...GAMES.map((g) => link(g.name, g.href, g.what)),
    "",
    "## About",
    link("3D anatomy", "/anatomy", "a male and female 3D body with exam-focused notes and quizzes"),
    link("About MedMaxx", "/about", "what MedMaxx is, what is free and what the app adds"),
    link("FAQ", "/faq", "price, INI-CET coverage, launch date and data"),
    "",
    "## Optional",
    link("Privacy policy", "/privacy", "how waitlist emails are handled"),
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
