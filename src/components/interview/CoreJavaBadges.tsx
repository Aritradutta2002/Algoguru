"use client";

import { badgeVariants } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Difficulty, InterviewPriority } from "@/data/coreJavaInterviewMetadata";

interface DifficultyBadgeProps {
  difficulty: Difficulty;
  className?: string;
}

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  easy: "bg-success/10 text-success border-success/25",
  medium: "bg-warning/10 text-warning border-warning/25",
  hard: "bg-destructive/10 text-destructive border-destructive/25",
};

export function DifficultyBadge({ difficulty, className }: DifficultyBadgeProps) {
  return (
    <span
      className={cn(
        badgeVariants({ variant: "outline" }),
        "gap-1.5 rounded-[5px] px-2 py-[3px] text-[0.6875rem] leading-none capitalize",
        DIFFICULTY_STYLES[difficulty],
        className,
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
      {difficulty}
    </span>
  );
}

interface PriorityBadgeProps {
  priority: InterviewPriority;
  className?: string;
}

const PRIORITY_STYLES: Record<InterviewPriority, string> = {
  "very-high": "bg-primary/10 text-primary border-primary/25",
  high: "bg-warning/10 text-warning border-warning/25",
  medium: "bg-info/10 text-info border-info/25",
  low: "bg-muted text-muted-foreground border-border/40",
};

const PRIORITY_LABELS: Record<InterviewPriority, string> = {
  "very-high": "Very High Priority",
  high: "High Priority",
  medium: "Medium Priority",
  low: "Low Priority",
};

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  return (
    <span
      className={cn(
        badgeVariants({ variant: "outline" }),
        "gap-1 rounded-[5px] px-2 py-[3px] text-[0.6875rem] leading-none",
        PRIORITY_STYLES[priority],
        className,
      )}
    >
      {(priority === "very-high" || priority === "high") && <span aria-hidden="true">🔥</span>}
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

interface JavaVersionBadgeProps {
  version: string;
  className?: string;
}

export function JavaVersionBadge({ version, className }: JavaVersionBadgeProps) {
  return (
    <span
      className={cn(
        badgeVariants({ variant: "outline" }),
        "rounded-[5px] border-info/25 bg-info/10 px-2 py-[3px] text-[0.6875rem] leading-none text-info",
        className,
      )}
    >
      {version}
    </span>
  );
}
