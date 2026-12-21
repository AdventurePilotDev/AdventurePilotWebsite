import { marked } from "marked";

marked.setOptions({ gfm: true, breaks: false });

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Raw HTML in markdown is rendered as literal text instead of passing
// through. Output lands in dangerouslySetInnerHTML (published pages and the
// portal preview), and content reaches the repo via contributor PRs — the
// CSP blocks injected inline scripts/handlers, but sanitizing here means we
// don't rely on the CSP alone. Markdown itself is untouched; angle-bracket
// autolinks (<https://…>) are `link` tokens, not HTML, so they still work.
marked.use({
  renderer: {
    html({ text }: { text: string }) {
      return escapeHtml(text);
    },
  },
});

// Single markdown renderer for preview and published pages, so authors see
// exactly what ships.
export function mdToHtml(md: string): string {
  return marked.parse(md, { async: false }) as string;
}