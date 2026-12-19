import { useMemo, useState } from "react";
import { Check, Copy, WrapText } from "lucide-react";
import { highlightLumen } from "../lib/highlight";

const LUMEN = new Set(["lumen", "lm", undefined]);
const LABEL: Record<string, string> = {
  sh: "terminal",
  bash: "terminal",
  powershell: "powershell",
  ps1: "powershell",
};

// A code block with a copy button. `code` is raw source. `animate` fades the
// lines in one after another (used on the landing page). `title` overrides
// the language label in the header.
export function CodeBlock({
  code,
  lang,
  title,
  animate,
  className = "",
}: {
  code: string;
  lang?: string;
  title?: string;
  animate?: boolean;
  className?: string;
}) {
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const isLumen = LUMEN.has(lang);

  // Highlight per line so each line can animate on its own.
  const lines = useMemo(
    () => code.split("\n").map((l) => (isLumen ? highlightLumen(l) : escapeHtml(l)) || " "),
    [code, isLumen],
  );

  function copy() {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div
      className={`group relative my-5 overflow-hidden rounded-lg border border-line bg-code transition-colors duration-300 hover:border-fg-dim/40 ${className}`}
    >
      <div className="flex items-center justify-between border-b border-line-soft px-4 py-2">
        <span className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-wider text-fg-dim">
          <span className="h-2 w-2 rounded-full bg-brand" />
          {title ?? LABEL[lang ?? ""] ?? lang ?? "lumen"}
        </span>
        <button
          type="button"
          aria-label="Wrap lines"
          aria-pressed={wrap}
          title="Wrap lines"
          className="press ml-auto rounded-md p-1.5 text-fg-muted hover:text-fg-strong aria-pressed:bg-surface-2 aria-pressed:text-brand-ink"
          onClick={() => setWrap(!wrap)}
        >
          <WrapText size={15} />
        </button>
        <button
          onClick={copy}
          className={`press flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
            copied ? "bg-brand text-on-brand" : "text-fg-muted hover:bg-surface-2 hover:text-fg-strong"
          }`}
          aria-label="Copy code"
        >
          <span className="relative inline-flex h-[13px] w-[13px] items-center justify-center">
            <Copy
              size={13}
              className={`absolute transition-all duration-300 ${copied ? "rotate-90 scale-0 opacity-0" : "scale-100 opacity-100"}`}
            />
            <Check
              size={13}
              strokeWidth={3}
              className={`absolute transition-all duration-300 ${copied ? "scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`}
            />
          </span>
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className={`overflow-x-auto p-4 text-[0.85rem] leading-relaxed ${wrap ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : ""}`}>
        <code className="font-mono">
          {lines.map((html, i) => (
            <span
              key={`${i}-${code.length}`}
              className={`block ${animate ? "code-line" : ""}`}
              style={animate ? { animationDelay: `${i * 45}ms` } : undefined}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          ))}
        </code>
      </pre>
    </div>
  );
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
