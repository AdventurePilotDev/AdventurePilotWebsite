import { getEntrySlugs } from "@/lib/content";

export { default, alt, size, contentType } from "./opengraph-image";

export const dynamic = "force-static";

export function generateStaticParams() {
  const slugs = getEntrySlugs("blog");
  return slugs.length > 0
    ? slugs.map((slug) => ({ slug }))
    : [{ slug: "placeholder" }];
}
