import type { Metadata } from "next";

// One place for the site's address and name, so titles, canonicals, the sitemap,
// robots.txt, llms.txt and structured data all agree.
export const SITE_URL = "https://www.medmaxx.in";
export const SITE_NAME = "MedMaxx";
export const INSTAGRAM_URL = "https://www.instagram.com/medmaxx88/";

export const SITE_SUMMARY =
  "MedMaxx is an exam-prep app for NEET PG and INI-CET. Its website has free tools: a past year question (PYQ) analysis with subject and topic weightage, 3D anatomy, medical simulators and daily medical games.";

/** Absolute URL for a site path such as "/analysis". */
export function absolute(path: string): string {
  return path === "/" ? SITE_URL + "/" : SITE_URL + path;
}

/**
 * Metadata for one page: title, description, canonical URL and the link preview
 * (Open Graph and Twitter) built from the same text.
 */
export function pageMetadata({
  path,
  title,
  description,
  type = "website",
  publishedTime,
  modifiedTime,
}: {
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_IN",
      type,
      ...(type === "article" ? { publishedTime, modifiedTime } : {}),
    },
    twitter: { card: "summary", title, description },
  };
}

/** JSON-LD as a script tag body, with "<" escaped so text can't close the tag. */
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
