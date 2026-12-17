"use client";

import { SquareCheckBig, Terminal } from "lucide-react";
import { PaneTabs, type PaneTabItem } from "./PaneTabs";
import { TestCaseEditor } from "./TestCaseEditor";
import { TestResultView } from "./TestResultView";
import type { ExecutionState } from "./state/reducer";
import type { PlaygroundTestCase } from "./types";

export type ResultsPaneTab = "testcase" | "result";

export interface ResultsPaneProps {
  testCases: PlaygroundTestCase[];
  activeTestCaseId: string | null;
  execution: ExecutionState;
  tab: ResultsPaneTab;
  onTabChange: (tab: ResultsPaneTab) => void;
  onSelectCase: (id: string) => void;
  onAddCase: () => void;
  onUpdateCase: (id: string, input: string, expectedOutput?: string) => void;
  onRemoveCase: (id: string) => void;
}

/** Dot colour for the Test Result tab, from the last finished execution. */
function resultTone(execution: ExecutionState): "pass" | "fail" | "warn" | null {
  if (execution.status === "error") return "warn";
  if (execution.status !== "done" || !execution.result) return null;
  return execution.result.verdict === "accepted" ? "pass" : "fail";
}

/** Bottom-right card: test case editor and the result of the last run. */
export function ResultsPane({
  testCases,
  activeTestCaseId,
  execution,
  tab,
  onTabChange,
  onSelectCase,
  onAddCase,
  onUpdateCase,
  onRemoveCase,
}: ResultsPaneProps) {
  const tabs: PaneTabItem<ResultsPaneTab>[] = [
    { id: "testcase", label: "Testcases", icon: SquareCheckBig },
    {
      id: "result",
      label: "Test Result",
      icon: Terminal,
      tone: resultTone(execution),
    },
  ];

  return (
    <section className="lc-card" aria-label="Testcases and results">
      <div className="lc-card-header">
        <PaneTabs
          tabs={tabs}
          active={tab}
          onChange={onTabChange}
          label="Console sections"
          idPrefix="results-pane"
        />
      </div>
      <div
        role="tabpanel"
        id="results-pane-panel"
        aria-labelledby={`results-pane-tab-${tab}`}
        className="min-h-0 flex-1 overflow-hidden"
      >
        {tab === "testcase" ? (
          <TestCaseEditor
            testCases={testCases}
            activeId={activeTestCaseId}
            onSelect={onSelectCase}
            onAdd={onAddCase}
            onUpdate={onUpdateCase}
            onRemove={onRemoveCase}
          />
        ) : (
          <TestResultView execution={execution} />
        )}
      </div>
    </section>
  );
}
