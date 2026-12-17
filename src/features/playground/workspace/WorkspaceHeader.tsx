"use client";

import { ChevronLeft, ChevronRight, List, Keyboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PlaygroundProblem } from "./types";

export interface WorkspaceHeaderProps {
  problem: PlaygroundProblem | null;
  onOpenBrowser: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenShortcuts: () => void;
  canPrev: boolean;
  canNext: boolean;
  /** Whether the problem browser panel is currently open. */
  browserOpen?: boolean;
}

export function WorkspaceHeader({
  problem,
  onOpenBrowser,
  onPrev,
  onNext,
  onOpenShortcuts,
  canPrev,
  canNext,
  browserOpen = false,
}: WorkspaceHeaderProps) {
  return (
    <header className="flex h-11 flex-shrink-0 items-center gap-2 px-2">
      <Button
        type="button"
        variant="bare"
        size="bare"
        onClick={onOpenBrowser}
        aria-expanded={browserOpen}
        aria-controls="playground-problem-browser"
        data-active={browserOpen}
        title="Toggle problem list (Ctrl/Cmd + B)"
        className="lc-btn lc-btn-ghost"
      >
        <List size={14} aria-hidden="true" />
        Problems
      </Button>

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="bare"
          size="bare"
          onClick={onPrev}
          disabled={!canPrev}
          className="lc-icon-btn disabled:opacity-40"
          aria-label="Previous problem"
        >
          <ChevronLeft size={15} />
        </Button>
        <Button
          type="button"
          variant="bare"
          size="bare"
          onClick={onNext}
          disabled={!canNext}
          className="lc-icon-btn disabled:opacity-40"
          aria-label="Next problem"
        >
          <ChevronRight size={15} />
        </Button>
      </div>

      <span className="truncate text-sm font-medium text-muted-foreground">
        {problem ? problem.title : "Select a problem"}
      </span>

      <Button
        type="button"
        variant="bare"
        size="bare"
        onClick={onOpenShortcuts}
        className="lc-icon-btn ml-auto"
        aria-label="Keyboard shortcuts"
        title="Keyboard shortcuts"
      >
        <Keyboard size={15} />
      </Button>
    </header>
  );
}
