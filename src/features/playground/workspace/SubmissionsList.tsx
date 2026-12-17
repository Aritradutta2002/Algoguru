"use client";

import { Button } from "@/components/ui/button";
import type { SubmissionRecord } from "./useSubmissions";

const VERDICT_LABEL: Record<string, string> = {
  accepted: "Accepted",
  wrong_answer: "Wrong Answer",
  compile_error: "Compile Error",
  runtime_error: "Runtime Error",
  time_limit_exceeded: "Time Limit Exceeded",
  memory_limit_exceeded: "Memory Limit Exceeded",
  unavailable: "Unavailable",
  rate_limited: "Rate Limited",
};

/** Colour for the verdict text, following the result panel's palette. */
function verdictClass(verdict: string): string {
  if (verdict === "accepted") return "text-success";
  if (
    verdict === "time_limit_exceeded" ||
    verdict === "memory_limit_exceeded" ||
    verdict === "unavailable" ||
    verdict === "rate_limited"
  ) {
    return "text-warning";
  }
  return "text-destructive";
}

export function SubmissionsList({
  submissions,
  onRestore,
}: {
  submissions: SubmissionRecord[];
  onRestore: (code: string) => void;
}) {
  if (submissions.length === 0) {
    return (
      <div className="flex h-full min-h-[160px] items-center justify-center p-6 text-center text-sm text-muted-foreground">
        No submissions yet. Press Submit to record one.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border/60">
      {submissions.map((s) => (
        <li key={s.id}>
          <Button
            type="button"
            variant="bare"
            size="bare"
            onClick={() => onRestore(s.code)}
            title="Restore this code in the editor"
            className="flex h-auto w-full items-center justify-start gap-3 rounded-none px-5 py-3 text-left font-normal hover:bg-foreground/5"
          >
            <span className="min-w-0 flex-1">
              <span
                className={`block text-sm font-medium ${verdictClass(s.verdict)}`}
              >
                {VERDICT_LABEL[s.verdict] ?? s.verdict}
              </span>
              <span className="block text-xs text-muted-foreground">
                {new Date(s.createdAt).toLocaleString()}
                {s.graded ? "" : " · not graded"}
              </span>
            </span>
            <span className="lc-chip">{s.language}</span>
            <span className="w-14 text-right font-mono text-xs text-muted-foreground">
              {s.passed}/{s.total}
            </span>
          </Button>
        </li>
      ))}
    </ul>
  );
}
