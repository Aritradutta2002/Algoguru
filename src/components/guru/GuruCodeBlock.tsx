"use client";
import { Button } from "@/components/ui/button";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, ArrowRight } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useSettings } from "@/contexts/SettingsContext";
import { cn } from "@/lib/utils";

const LANGUAGE_LABEL: Record<string, string> = {
  js: "javascript",
  jsx: "jsx",
  ts: "typescript",
  tsx: "tsx",
  py: "python",
  sh: "shell",
  bash: "bash",
  zsh: "shell",
  yml: "yaml",
  md: "markdown",
  text: "text",
};

/**
 * A fenced code block in a Guru reply.
 *
 * The block is an editor tile: the dark pine `--guru-code` surface in both
 * themes, so the bright VS Code syntax colours always sit on a surface they
 * were designed for. Day mode frames the tile with a dark hairline and a soft
 * shadow so it reads as a figure on paper; night mode keeps its light hairline.
 * The chrome (language chip, insert/copy) uses fixed on-dark colours for the
 * same reason — it must never inherit light-theme tokens.
 */
export const GuruCodeBlock = memo(function GuruCodeBlock({
  code,
  language,
  onInsert,
}: {
  code: string;
  language?: string;
  onInsert?: (code: string) => void;
}) {
  const { theme } = useSettings();
  const [copied, setCopied] = useState(false);
  const [inserted, setInserted] = useState(false);
  const copyTimer = useRef<number | null>(null);
  const insertTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      if (insertTimer.current) window.clearTimeout(insertTimer.current);
    },
    [],
  );

  const rawLanguage = (language || "text").toLowerCase();
  const label = LANGUAGE_LABEL[rawLanguage] ?? rawLanguage;

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard permission denied — leave the affordance in its resting state.
    }
  }, [code]);

  return (
    <div
      data-theme={theme}
      className="my-3 overflow-hidden rounded-xl border border-black/25 bg-guru-code shadow-[0_14px_36px_-24px_rgba(9,26,18,0.6)] dark:border-white/10 dark:shadow-none"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-white/[0.05] px-3 py-1.5">
        <span className="rounded border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-white/65">
          {label}
        </span>
        <div className="flex shrink-0 items-center gap-1">
          {onInsert && (
            <Button variant="bare" size="bare"
              type="button"
              onClick={() => {
                onInsert(code);
                setInserted(true);
                if (insertTimer.current) window.clearTimeout(insertTimer.current);
                insertTimer.current = window.setTimeout(() => setInserted(false), 1800);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
                inserted
                  ? "bg-emerald-400/15 text-emerald-300"
                  : "text-white/65 hover:bg-white/[0.08] hover:text-white",
              )}
              title="Insert into the editor"
            >
              {inserted ? <Check size={12} /> : <ArrowRight size={12} />}
              {inserted ? "Inserted" : "Use in editor"}
            </Button>
          )}
          <Button variant="bare" size="bare"
            type="button"
            onClick={copy}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-colors",
              copied
                ? "bg-emerald-400/15 text-emerald-300"
                : "text-white/65 hover:bg-white/[0.08] hover:text-white",
            )}
            title="Copy code"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      </div>
      <div className="overflow-x-auto" style={{ touchAction: "pan-x" }}>
        <SyntaxHighlighter
          language={label}
          style={vscDarkPlus}
          customStyle={{
            margin: 0,
            border: "none",
            background: "hsl(var(--guru-code))",
            padding: "0.85rem 1rem",
            fontSize: "12.5px",
            lineHeight: "1.65",
            overflow: "visible",
          }}
          codeTagProps={{
            style: {
              background: "transparent",
              fontFamily: '"JetBrains Mono","Fira Code",Consolas,Menlo,monospace',
              fontSize: "12.5px",
              lineHeight: "1.65",
            },
          }}
          wrapLongLines={false}
          PreTag="div"
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
});
