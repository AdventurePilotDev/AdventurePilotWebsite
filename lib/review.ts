import { marked } from "marked";

marked.setOptions({ gfm: true, breaks: false });

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Marked does not sanitize link protocols. Keep ordinary relative, HTTP(S),
 * and mail links, but remove javascript:, data:, and control-character variants
 * before the HTML reaches dangerouslySetInnerHTML.
 */
function safeUrl(href: string): string | null {
  if (!href || /[\x00-\x20\x7f\\]/.test(href)) return null;
  try {
    const url = new URL(href, "https://adventurepilot.dev");
    if (["http:", "https:", "mailto:"].includes(url.protocol)) return href;
  } catch {
    // Invalid URLs are not renderable links.
  }
  return null;
}

// Raw HTML in markdown is rendered as literal text instead of passing
// through. Links and images get explicit protocol/attribute handling because
// escaping raw HTML alone does not make their URLs safe.
marked.use({
  renderer: {
    html({ text }: { text: string }) {
      return escapeHtml(text);
    },
    link({ href, title, tokens }) {
      const url = safeUrl(href);
      const content = this.parser.parseInline(tokens);
      if (!url) return content;
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
      return `<a href="${escapeHtml(url)}"${titleAttr}>${content}</a>`;
    },
    image({ href, title, text }) {
      const url = safeUrl(href);
      if (!url) return escapeHtml(text);
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
      return `<img src="${escapeHtml(url)}" alt="${escapeHtml(text)}"${titleAttr}>`;
    },
  },
});

// Single markdown renderer for preview and published pages, so authors see
// exactly what ships.
export function mdToHtml(md: string): string {
  return marked.parse(md, { async: false }) as string;
}
