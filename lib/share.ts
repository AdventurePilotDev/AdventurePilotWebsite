export type BlogShareLinks = {
  url: string;
  x: string;
  facebook: string;
};

/** Build canonical sharing URLs without carrying tracking/query parameters. */
export function blogShareLinks(
  slug: string,
  title: string,
  origin = "https://adventurepilot.dev"
): BlogShareLinks {
  const url = new URL(
    `/blog/${encodeURIComponent(slug)}`,
    origin
  ).toString();
  const x = new URL("https://x.com/intent/post");
  x.searchParams.set("text", title);
  x.searchParams.set("url", url);
  const facebook = new URL("https://www.facebook.com/sharer/sharer.php");
  facebook.searchParams.set("u", url);
  return { url, x: x.toString(), facebook: facebook.toString() };
}
