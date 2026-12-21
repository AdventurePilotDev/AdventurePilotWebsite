"use client";

import { useRef, useState } from "react";

const EMOJIS = [
  "😀","😂","😍","🤔","😎","😅","👍","","👏","","🔥","✨",
  "⚡","️","🛑","🚦","🚗","🛻","🏁","🏎️","📍","✅","❌","⚠️","️",
];

export default function MarkdownField({
  label,
  value,
  onChange,
  rows = 4,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  required?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);

  function apply(
    mutate: (v: string, s: number, e: number) => [string, number, number]
  ) {
    const el = ref.current;
    if (!el) return;
    const [next, s, e] = mutate(el.value, el.selectionStart, el.selectionEnd);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s, e);
    });
  }

  const wrap = (pre: string, post = pre) =>
    apply((v, s, e) => {
      const sel = v.slice(s, e) || "text";
      return [
        v.slice(0, s) + pre + sel + post + v.slice(e),
        s + pre.length,
        s + pre.length + sel.length,
      ];
    });

  const linePrefix = (pre: string) =>
    apply((v, s) => {
      const lineStart = v.lastIndexOf("\n", s - 1) + 1;
      return [
        v.slice(0, lineStart) + pre + v.slice(lineStart),
        s + pre.length,
        s + pre.length,
      ];
    });

  const insert = (text: string) =>
    apply((v, s) => [v.slice(0, s) + text + v.slice(s), s + text.length, s + text.length]);

  return (
    <div className="md-field">
      <span className="md-field-label">{label}</span>
      <div className="md-toolbar">
        <button type="button" className="btn-chip" title="Bold" onClick={() => wrap("**")}>
          B
        </button>
        <button type="button" className="btn-chip" title="Italic" onClick={() => wrap("*")}>
          I
        </button>
        <button type="button" className="btn-chip" title="Heading" onClick={() => linePrefix("## ")}>
          H2
        </button>
        <button type="button" className="btn-chip" title="Bullet list" onClick={() => linePrefix("- ")}>
          •
        </button>
        <button type="button" className="btn-chip" title="Numbered list" onClick={() => linePrefix("1. ")}>
          1.
        </button>
        <button type="button" className="btn-chip" title="Quote" onClick={() => linePrefix("> ")}>
          &gt;
        </button>
        <button type="button" className="btn-chip" title="Link" onClick={() => wrap("[", "](url)")}>
          🔗
        </button>
        <div className="emoji-wrap">
          <button
            type="button"
            className="btn-chip"
            title="Emoji"
            onClick={() => setEmojiOpen((o) => !o)}
          >
            😀
          </button>
          {emojiOpen && (
            <div className="emoji-pop">
              {EMOJIS.map((e) => (
                <button
                  type="button"
                  key={e}
                  onClick={() => {
                    insert(e);
                    setEmojiOpen(false);
                  }}
                >
                  {e}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        required={required}
      />
    </div>
  );
}