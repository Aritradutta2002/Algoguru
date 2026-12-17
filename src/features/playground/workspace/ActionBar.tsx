"use client";

import { ChevronDown, ChevronUp, Loader2, Play, Send, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ExecutionState } from "./state/reducer";

export interface ActionBarProps {
  execution: ExecutionState;
  /** Whether the selected language can be executed in this deployment. */
  executable: boolean;
  onRun: () => void;
  onSubmit: () => void;
  /** Omit to hide the console toggle (mobile has a Results tab instead). */
  consoleOpen?: boolean;
  onToggleConsole?: () => void;
}

/**
 * Footer under the editor and console cards. Stays visible when the console
 * is collapsed so Run and Submit are always one click away.
 */
export function ActionBar({
  execution,
  executable,
  onRun,
  onSubmit,
  consoleOpen = true,
  onToggleConsole,
}: ActionBarProps) {
  const busy = execution.status === "running";

  return (
    <div className="lc-actionbar">
      {onToggleConsole ? (
        <Button
          type="button"
          variant="bare"
          size="bare"
          onClick={onToggleConsole}
          aria-expanded={consoleOpen}
          aria-controls="results-pane-panel"
          title="Toggle console (Ctrl/Cmd + J)"
          className="lc-btn lc-btn-ghost"
        >
          <Terminal size={14} aria-hidden="true" />
          Console
          {consoleOpen ? (
            <ChevronDown size={14} aria-hidden="true" />
          ) : (
            <ChevronUp size={14} aria-hidden="true" />
          )}
        </Button>
      ) : (
        <span />
      )}

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="bare"
          size="bare"
          onClick={onRun}
          disabled={busy || !executable}
          className="lc-btn lc-btn-run"
          title={
            executable
              ? "Run against the selected case (Ctrl/Cmd + Enter)"
              : "This language cannot be executed here"
          }
        >
          {busy && execution.mode === "run" ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            <Play size={14} aria-hidden="true" />
          )}
          Run
        </Button>
        <Button
          type="button"
          variant="bare"
          size="bare"
          onClick={onSubmit}
          disabled={busy || !executable}
          className="lc-btn lc-btn-submit"
          title={
            executable
              ? "Evaluate against the full configured suite (Ctrl/Cmd + Shift + Enter)"
              : "This language cannot be executed here"
          }
        >
          {busy && execution.mode === "submit" ? (
            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
          ) : (
            <Send size={14} aria-hidden="true" />
          )}
          Submit
        </Button>
      </div>
    </div>
  );
}
