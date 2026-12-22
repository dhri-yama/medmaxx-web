import type { MetadataRoute } from "next";
import { POSTS } from "../lib/blog/posts";
import { allRoutes } from "../lib/routes";
import { absolute } from "../lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const built = new Date();
  const posts = new Map(POSTS.map((p) => [`/blog/${p.slug}`, p]));
  return allRoutes().map((path) => {
    const post = posts.get(path);
    return {
      url: absolute(path),
      lastModified: post ? new Date((post.updated ?? post.published) + "T00:00:00+05:30") : built,
      priority: path === "/" ? 1 : path.split("/").length > 3 ? 0.5 : 0.8,
    };
  });
}
