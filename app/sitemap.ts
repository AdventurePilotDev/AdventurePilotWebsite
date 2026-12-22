import type { MetadataRoute } from "next";
import { getEntries } from "@/lib/content";

// required with output: "export" — the sitemap is a build-time artifact
export const dynamic = "force-static";

const BASE = "https://adventurepilot.dev";

// /sitemap.xml at build time. /shop is a road-closed placeholder (noindexed)
// and /blog only appears once it has posts; static pages carry no
// lastModified rather than a fake "everything changed today" timestamp.
export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getEntries("blog");
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE}/` },
    { url: `${BASE}/models` },
    { url: `${BASE}/getting-started` },
    { url: `${BASE}/contribute` },
    ...(posts.length > 0 ? [{ url: `${BASE}/blog` }] : []),
  ];
  const entries: MetadataRoute.Sitemap = (
    ["models", "blog"] as const
  ).flatMap((kind) =>
    getEntries(kind).map((e) => ({
      url: `${BASE}/${kind}/${e.slug}`,
      lastModified: e.date ? new Date(`${e.date}T00:00:00Z`) : undefined,
    }))
  );
  return [...staticPages, ...entries];
}