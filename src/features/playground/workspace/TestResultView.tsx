"use client";

import { memo } from "react";
import { CheckCircle2, XCircle, AlertTriangle, Loader2 } from "lucide-react";
import type { ExecutionState } from "./state/reducer";

const VERDICT_LABEL: Record<string, string> = {
  accepted: "Accepted",
  wrong_answer: "Wrong Answer",
  compile_error: "Compilation Error",
  runtime_error: "Runtime Error",
  time_limit_exceeded: "Time Limit Exceeded",
  memory_limit_exceeded: "Memory Limit Exceeded",
  unavailable: "Execution Unavailable",
  rate_limited: "Rate Limited",
};

const VERDICT_CLASS: Record<string, string> = {
  accepted: "lc-status-pass",
  wrong_answer: "lc-status-fail",
  compile_error: "lc-status-fail",
  runtime_error: "lc-status-fail",
  time_limit_exceeded: "lc-status-warn",
  memory_limit_exceeded: "lc-status-warn",
  unavailable: "lc-status-warn",
  rate_limited: "lc-status-warn",
};

function TestResultViewInner({ execution }: { execution: ExecutionState }) {
  if (execution.status === "idle") {
    return (
      <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">
        Run your code to see results.
      </div>
    );
  }

  if (execution.status === "running") {
    return (
      <div className="flex h-full items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
        <Loader2 size={14} className="animate-spin" />
        {execution.mode === "submit" ? "Submitting…" : "Running…"}
      </div>
    );
  }

  if (execution.status === "error") {
    return (
      <div className="p-4">
        <div className="lc-io-card lc-io-card-error">
          <div className="flex items-center gap-2 text-sm font-medium text-destructive">
            <AlertTriangle size={14} />
            Execution failed
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {execution.error}
          </p>
        </div>
      </div>
    );
  }

  const result = execution.result;
  if (!result) return null;

  const label = VERDICT_LABEL[result.verdict] ?? result.verdict;
  const statusClass = VERDICT_CLASS[result.verdict] ?? "lc-status-warn";
  const isSubmit = execution.mode === "submit";

  // The scope line is the honesty mechanism: it states exactly what was run.
  const scope = result.graded
    ? `${result.passed}/${result.total} passed · hidden suite evaluated`
    : `${result.passed}/${result.total} passed · visible cases only · not graded`;

  return (
    <div className="h-full min-h-0 overflow-y-auto" aria-live="polite">
      <div className="border-b border-border/60 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {result.verdict === "accepted" ? (
              <CheckCircle2 size={18} className="text-success" />
            ) : (
              <XCircle size={18} className="text-destructive" />
            )}
            <span className={`text-lg font-semibold ${statusClass}`}>
              {isSubmit ? "Submission" : "Run"}: {label}
            </span>
          </div>
          <span className="text-xs text-muted-foreground">
            {result.runtimeMs > 0 ? `${result.runtimeMs} ms` : ""}
            {result.memoryKb > 0 ? ` · ${Math.round(result.memoryKb / 1024)} MB` : ""}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">{scope}</p>
      </div>

      {result.compileDiagnostics.length > 0 && (
        <div className="border-b border-border/60 p-4">
          <h3 className="lc-section-label mb-2">Compile errors</h3>
          <ul className="space-y-1">
            {result.compileDiagnostics.map((d, i) => (
              <li key={i} className="font-mono text-xs text-destructive">
                line {d.line}: {d.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.stderr && result.verdict !== "compile_error" && (
        <div className="border-b border-border/60 p-4">
          <h3 className="lc-section-label mb-2">Error output</h3>
          <pre className="lc-example-pre text-destructive">{result.stderr}</pre>
        </div>
      )}

      {result.testOutcomes.length > 0 && (
        <div className="p-4">
          <h3 className="lc-section-label mb-2">Test cases</h3>
          <ul className="space-y-2">
            {result.testOutcomes.map((o, i) => (
              <li key={o.caseId} className="lc-io-card">
                <div className="flex items-center gap-2">
                  {o.passed ? (
                    <CheckCircle2 size={13} className="text-success" />
                  ) : (
                    <XCircle size={13} className="text-destructive" />
                  )}
                  <span className="text-xs font-medium">
                    Case {i + 1}
                  </span>
                  <span className="ml-auto text-[11px] text-muted-foreground">
                    {o.passed ? "Passed" : "Failed"}
                  </span>
                </div>
                {!o.passed && (
                  <div className="mt-2 space-y-1 text-xs">
                    <div>
                      <span className="text-muted-foreground">Expected: </span>
                      <code>{o.expectedOutput ?? "—"}</code>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Actual: </span>
                      <code>{o.actualOutput ?? "—"}</code>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export const TestResultView = memo(TestResultViewInner);
TestResultView.displayName = "TestResultView";
