"use client";

import { FileText, History } from "lucide-react";
import { PaneTabs, type PaneTabItem } from "./PaneTabs";
import { ProblemStatement } from "./ProblemStatement";
import { SubmissionsList } from "./SubmissionsList";
import type { PlaygroundProblem } from "./types";
import type { SubmissionRecord } from "./useSubmissions";

export type ProblemPaneTab = "description" | "submissions";

export interface ProblemPaneProps {
  problem: PlaygroundProblem;
  tab: ProblemPaneTab;
  onTabChange: (tab: ProblemPaneTab) => void;
  submissions: SubmissionRecord[];
  onRestoreSubmission: (code: string) => void;
}

/** Left card: the statement, with the learner's submissions one tab away. */
export function ProblemPane({
  problem,
  tab,
  onTabChange,
  submissions,
  onRestoreSubmission,
}: ProblemPaneProps) {
  const tabs: PaneTabItem<ProblemPaneTab>[] = [
    { id: "description", label: "Description", icon: FileText },
    {
      id: "submissions",
      label: "Submissions",
      icon: History,
      count: submissions.length,
    },
  ];

  return (
    <section className="lc-card" aria-label="Problem">
      <div className="lc-card-header">
        <PaneTabs
          tabs={tabs}
          active={tab}
          onChange={onTabChange}
          label="Problem sections"
          idPrefix="problem-pane"
        />
      </div>
      <div
        role="tabpanel"
        id="problem-pane-panel"
        aria-labelledby={`problem-pane-tab-${tab}`}
        className="min-h-0 flex-1 overflow-y-auto"
      >
        {tab === "description" ? (
          <div className="p-5">
            <ProblemStatement problem={problem} />
          </div>
        ) : (
          <SubmissionsList
            submissions={submissions}
            onRestore={onRestoreSubmission}
          />
        )}
      </div>
    </section>
  );
}
