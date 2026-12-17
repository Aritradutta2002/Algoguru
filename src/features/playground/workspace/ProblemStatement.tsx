"use client";

import { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { PlaygroundProblem } from "./types";

/**
 * Problem statement renderer.
 *
 * `rehype-raw` is deliberately NOT used: problem content can come from the
 * LeetCode edge function and is untrusted. Markdown + GFM + KaTeX only.
 */

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="bare"
      size="bare"
      onClick={() => {
        void navigator.clipboard?.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="lc-icon-btn"
      aria-label="Copy example"
      title="Copy example"
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
    </Button>
  );
}

/**
 * One labelled line of an example. A value that spans several lines (stdin
 * style input) starts on its own line so the rows line up under the label.
 */
function ExampleLine({ label, value }: { label: string; value: string }) {
  const multiline = value.includes("\n");
  return (
    <div>
      <strong>{label}:</strong>
      {multiline ? "\n" : " "}
      {value}
    </div>
  );
}

function ProblemStatementInner({ problem }: { problem: PlaygroundProblem }) {
  return (
    <article className="lc-statement">
      <header className="space-y-3">
        <h1 className="font-display text-xl font-semibold leading-snug text-foreground">
          {problem.number != null && (
            <span className="text-muted-foreground">{problem.number}. </span>
          )}
          {problem.title}
        </h1>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`lc-diff-badge lc-difficulty-${problem.difficulty.toLowerCase()}`}
          >
            {problem.difficulty}
          </span>
          {problem.topics.map((t) => (
            <span key={t} className="lc-chip">
              {t}
            </span>
          ))}
        </div>
      </header>

      {problem.statement ? (
        <div className="lc-markdown">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
          >
            {problem.statement}
          </ReactMarkdown>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No written statement is available for this problem yet. Use the
          original source link below.
        </p>
      )}

      {problem.examples.length > 0 && (
        <section className="space-y-5">
          <h2 className="sr-only">Examples</h2>
          {problem.examples.map((ex, i) => (
            <div key={i}>
              <div className="flex items-center justify-between">
                <h3 className="lc-statement-heading">Example {i + 1}:</h3>
                <CopyButton
                  value={`Input: ${ex.input}\nOutput: ${ex.output}${
                    ex.explanation ? `\nExplanation: ${ex.explanation}` : ""
                  }`}
                />
              </div>
              <div className="lc-example-body">
                <ExampleLine label="Input" value={ex.input} />
                <ExampleLine label="Output" value={ex.output} />
                {ex.explanation && (
                  <ExampleLine label="Explanation" value={ex.explanation} />
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {problem.constraints.length > 0 && (
        <section>
          <h2 className="lc-statement-heading">Constraints</h2>
          <ul className="lc-constraint-list">
            {problem.constraints.map((c, i) => (
              <li key={i}>
                <code>{c}</code>
              </li>
            ))}
          </ul>
        </section>
      )}

      {problem.hints && problem.hints.length > 0 && (
        <details className="lc-hints">
          <summary>Hints</summary>
          <ol className="mt-2 space-y-2">
            {problem.hints.map((h, i) => (
              <li key={i} className="text-sm text-muted-foreground">
                {h}
              </li>
            ))}
          </ol>
        </details>
      )}

      {problem.externalUrl && (
        <a
          href={problem.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
        >
          Open original problem
        </a>
      )}
    </article>
  );
}

export const ProblemStatement = memo(ProblemStatementInner);
ProblemStatement.displayName = "ProblemStatement";
