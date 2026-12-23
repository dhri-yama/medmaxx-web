import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import SiteLinks from "../../components/SiteLinks";
import AbgInterpretation from "../articles/AbgInterpretation";
import HeartMurmurs from "../articles/HeartMurmurs";
import IniCetWeightage from "../articles/IniCetWeightage";
import NeetPgHighYield from "../articles/NeetPgHighYield";
import NeetPgWeightage from "../articles/NeetPgWeightage";
import { INSTAGRAM_URL, SITE_NAME, SITE_URL, absolute, jsonLd, pageMetadata } from "../../../lib/seo";
import { POSTS, longDate, postBySlug } from "../../../lib/blog/posts";

const ARTICLES: Record<string, ReactNode> = {
  "neet-pg-subject-wise-weightage": <NeetPgWeightage />,
  "ini-cet-subject-wise-weightage": <IniCetWeightage />,
  "neet-pg-high-yield-topics": <NeetPgHighYield />,
  "abg-interpretation-practice": <AbgInterpretation />,
  "heart-murmurs-for-neet-pg": <HeartMurmurs />,
};

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return POSTS.filter((p) => ARTICLES[p.slug]).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  if (!post) return {};
  return pageMetadata({
    path: `/blog/${post.slug}`,
    title: `${post.title} · ${SITE_NAME}`,
    description: post.description,
    type: "article",
    publishedTime: post.published,
    modifiedTime: post.updated ?? post.published,
  });
}

export default async function BlogPost({ params }: { params: Promise<Params> }) {
  const post = postBySlug((await params).slug);
  const body = post && ARTICLES[post.slug];
  if (!post || !body) notFound();

  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: absolute(`/blog/${post.slug}`),
    mainEntityOfPage: absolute(`/blog/${post.slug}`),
    datePublished: post.published,
    dateModified: post.updated ?? post.published,
    inLanguage: "en-IN",
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <main className="legal doc">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(article)} />
      <Link className="back" href="/blog">
        ← All articles
      </Link>
      <article>
        <h1>{post.title}</h1>
        <p className="updated">
          {SITE_NAME} · {longDate(post.updated ?? post.published)}
        </p>
        {body}
        {post.medical && (
          <p className="note">
            This article is a study aid and is waiting for review by a doctor. Check values against your
            standard textbook, and if you spot a mistake, tell us on{" "}
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            .
          </p>
        )}
      </article>
      <SiteLinks />
    </main>
  );
}
