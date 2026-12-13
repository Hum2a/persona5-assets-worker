import { useState } from "react";
import { copyText } from "../lib/format";

export function CodeBlock({
  label,
  code,
  language = "bash",
}: {
  label: string;
  code: string;
  language?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    const ok = await copyText(code);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="codeblock">
      <div className="codeblock__bar">
        <span>{label}</span>
        <span className="codeblock__lang">{language}</span>
        <button type="button" onClick={onCopy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
      <style>{`
        .codeblock {
          background: #0b0b0b;
          border: 1px solid var(--p5-line);
          overflow: hidden;
          clip-path: polygon(0 0, 100% 0, 100% 92%, 0 100%);
        }
        .codeblock__bar {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.55rem 0.8rem;
          background: #141414;
          border-bottom: 1px solid var(--p5-line);
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          color: var(--p5-muted);
        }
        .codeblock__lang {
          margin-left: auto;
          color: var(--p5-red);
        }
        .codeblock__bar button {
          appearance: none;
          border: 0;
          background: var(--p5-red);
          color: white;
          padding: 0.35rem 0.65rem;
          cursor: pointer;
          font-family: var(--font-headline);
          font-size: 0.7rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          clip-path: polygon(0 12%, 100% 0, 100% 88%, 0 100%);
        }
        .codeblock pre {
          margin: 0;
          padding: 1rem 0.95rem 1.2rem;
          overflow-x: auto;
          font-family: var(--font-mono);
          font-size: 0.8rem;
          line-height: 1.55;
          color: #f0ebe3;
        }
      `}</style>
    </div>
  );
}
