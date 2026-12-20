import { marked } from "marked";

marked.setOptions({ gfm: true, breaks: false });

// Single markdown renderer for preview and published pages, so authors see
// exactly what ships. Content is allowlisted + PR-reviewed (trusted).
export function mdToHtml(md: string): string {
  return marked.parse(md, { async: false }) as string;
}