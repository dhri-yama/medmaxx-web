import { analysis } from "./analysis";
import { EXAM_PAGES, subjectSlug } from "./analysis-pages";
import { POSTS } from "./blog/posts";
import { GAMES, SIMULATORS } from "./site-facts";

// Every public page, for the sitemap and llms.txt. Add new pages here.
export const STATIC_ROUTES = [
  "/",
  "/analysis",
  "/anatomy",
  "/simulators",
  "/games",
  "/blog",
  "/about",
  "/faq",
  "/methodology",
  "/privacy",
];

export function allRoutes(): string[] {
  return [
    ...STATIC_ROUTES,
    ...EXAM_PAGES.map((e) => `/analysis/${e.slug}`),
    ...EXAM_PAGES.flatMap((e) =>
      analysis.exams[e.key].subjects.map((s) => `/analysis/${e.slug}/${subjectSlug(s.subjectId)}`),
    ),
    ...SIMULATORS.map((s) => s.href),
    ...GAMES.map((g) => g.href),
    ...POSTS.map((p) => `/blog/${p.slug}`),
  ];
}
