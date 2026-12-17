"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { PlaygroundTestCase } from "./types";

export interface TestCaseEditorProps {
  testCases: PlaygroundTestCase[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onUpdate: (id: string, input: string, expectedOutput?: string) => void;
  onRemove: (id: string) => void;
}

/** Rows for a field: grows with its content, within sensible bounds. */
function rowsFor(value: string, min: number, max: number): number {
  const lines = value.split("\n").length;
  return Math.min(max, Math.max(min, lines));
}

export function TestCaseEditor({
  testCases,
  activeId,
  onSelect,
  onAdd,
  onUpdate,
  onRemove,
}: TestCaseEditorProps) {
  const active = testCases.find((tc) => tc.id === activeId) ?? testCases[0];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div
        role="tablist"
        aria-label="Test cases"
        className="flex flex-shrink-0 items-center gap-1 overflow-x-auto px-3 pt-3"
      >
        {testCases.map((tc, i) => (
          <Button
            key={tc.id}
            type="button"
            variant="bare"
            size="bare"
            role="tab"
            onClick={() => onSelect(tc.id)}
            aria-selected={tc.id === active?.id}
            className="lc-case-chip"
          >
            Case {i + 1}
          </Button>
        ))}
        <Button
          type="button"
          variant="bare"
          size="bare"
          onClick={onAdd}
          className="lc-icon-btn !h-7 !w-7"
          aria-label="Add test case"
          title="Add test case"
        >
          <Plus size={14} />
        </Button>
      </div>

      {active ? (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3">
          <div className="space-y-1.5">
            <label htmlFor={`tc-input-${active.id}`} className="lc-io-label block">
              Input
            </label>
            <Textarea
              id={`tc-input-${active.id}`}
              value={active.input}
              onChange={(e) =>
                onUpdate(active.id, e.target.value, active.expectedOutput)
              }
              rows={rowsFor(active.input, 2, 8)}
              spellCheck={false}
              className="lc-field min-h-0 resize-none font-mono text-[13px] leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor={`tc-expected-${active.id}`} className="lc-io-label block">
              Expected output
            </label>
            <Textarea
              id={`tc-expected-${active.id}`}
              value={active.expectedOutput ?? ""}
              onChange={(e) =>
                onUpdate(active.id, active.input, e.target.value)
              }
              rows={rowsFor(active.expectedOutput ?? "", 2, 6)}
              spellCheck={false}
              placeholder="Leave blank to run without comparison"
              className="lc-field min-h-0 resize-none font-mono text-[13px] leading-relaxed"
            />
          </div>

          {testCases.length > 1 && (
            <Button
              type="button"
              variant="bare"
              size="bare"
              onClick={() => onRemove(active.id)}
              className="inline-flex items-center gap-1.5 text-xs font-normal text-muted-foreground hover:text-destructive"
            >
              <Trash2 size={12} />
              Remove this case
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center p-6 text-sm text-muted-foreground">
          No test cases yet.
        </div>
      )}
    </div>
  );
}
