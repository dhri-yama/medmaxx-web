import type { Metadata } from "next";
import Link from "next/link";
import SiteLinks from "../components/SiteLinks";
import { POSTS, longDate } from "../../lib/blog/posts";
import { SITE_NAME, SITE_URL, absolute, jsonLd, pageMetadata } from "../../lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/blog",
  title: `NEET PG and INI-CET blog: weightage, high yield topics and study guides · ${SITE_NAME}`,
  description:
    "Data-led NEET PG and INI-CET articles: subject wise weightage, the most repeated topics, ABG interpretation, heart murmurs and more.",
});

export default function BlogIndex() {
  const list = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${SITE_NAME} blog`,
    url: absolute("/blog"),
    publisher: { "@id": `${SITE_URL}/#organization` },
    blogPost: POSTS.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: absolute(`/blog/${p.slug}`),
      datePublished: p.published,
    })),
  };

  return (
    <main className="legal doc">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(list)} />
      <Link className="back" href="/">
        ← MedMaxx home
      </Link>
      <h1>MedMaxx blog</h1>
      <p className="lede">
        Study guides for NEET PG and INI-CET, built from our count of past papers and the free MedMaxx tools.
      </p>
      <ul className="cards">
        {POSTS.map((p) => (
          <li key={p.slug}>
            <Link href={`/blog/${p.slug}`}>
              {p.title}
              <span>
                {longDate(p.published)} · {p.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <SiteLinks />
    </main>
  );
}
