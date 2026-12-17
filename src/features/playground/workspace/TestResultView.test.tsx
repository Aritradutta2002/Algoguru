import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TestResultView } from "./TestResultView";
import type { ExecutionState } from "./state/reducer";

function state(overrides: Partial<ExecutionState> = {}): ExecutionState {
  return {
    status: "done",
    mode: "run",
    requestId: "req-1",
    key: "k",
    error: null,
    result: {
      verdict: "accepted",
      stdout: "",
      stderr: "",
      runtimeMs: 12,
      memoryKb: 0,
      passed: 3,
      total: 3,
      hiddenEvaluated: false,
      graded: false,
      mode: "practice",
      testOutcomes: [],
      compileDiagnostics: [],
    },
    ...overrides,
  };
}

describe("TestResultView", () => {
  it("shows an idle prompt before anything runs", () => {
    render(
      <TestResultView
        execution={{ status: "idle", mode: null, requestId: null, key: null, result: null, error: null }}
      />,
    );
    expect(screen.getByText(/Run your code/)).toBeInTheDocument();
  });

  it("labels an ungraded run as not graded", () => {
    render(<TestResultView execution={state()} />);
    expect(screen.getByText(/not graded/i)).toBeInTheDocument();
    expect(screen.getByText(/visible cases only/i)).toBeInTheDocument();
  });

  it("states when the hidden suite was evaluated", () => {
    render(
      <TestResultView
        execution={state({
          result: {
            verdict: "accepted",
            stdout: "",
            stderr: "",
            runtimeMs: 9,
            memoryKb: 0,
            passed: 10,
            total: 10,
            hiddenEvaluated: true,
            graded: true,
            mode: "production",
            testOutcomes: [],
            compileDiagnostics: [],
          },
        })}
      />,
    );
    expect(screen.getByText(/hidden suite evaluated/i)).toBeInTheDocument();
    expect(screen.queryByText(/not graded/i)).not.toBeInTheDocument();
  });

  it("distinguishes a submission from a run", () => {
    render(<TestResultView execution={state({ mode: "submit" })} />);
    expect(screen.getByText(/Submission:/)).toBeInTheDocument();
  });

  it("renders compile diagnostics", () => {
    render(
      <TestResultView
        execution={state({
          result: {
            verdict: "compile_error",
            stdout: "",
            stderr: "",
            runtimeMs: 0,
            memoryKb: 0,
            passed: 0,
            total: 2,
            hiddenEvaluated: false,
            graded: false,
            mode: "practice",
            testOutcomes: [],
            compileDiagnostics: [{ line: 3, message: "';' expected", severity: "error" }],
          },
        })}
      />,
    );
    expect(screen.getByText(/Compilation Error/)).toBeInTheDocument();
    expect(screen.getByText(/line 3/)).toBeInTheDocument();
  });

  it("shows expected vs actual for a failed case", () => {
    render(
      <TestResultView
        execution={state({
          result: {
            verdict: "wrong_answer",
            stdout: "",
            stderr: "",
            runtimeMs: 4,
            memoryKb: 0,
            passed: 0,
            total: 1,
            hiddenEvaluated: false,
            graded: false,
            mode: "practice",
            testOutcomes: [
              { caseId: "c1", passed: false, actualOutput: "0", expectedOutput: "3", visible: true },
            ],
            compileDiagnostics: [],
          },
        })}
      />,
    );
    expect(screen.getByText(/Wrong Answer/)).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("surfaces an execution error", () => {
    render(
      <TestResultView
        execution={{
          status: "error",
          mode: "run",
          requestId: "req-1",
          key: "k",
          result: null,
          error: "Could not reach the compile service.",
        }}
      />,
    );
    expect(screen.getByText(/Execution failed/)).toBeInTheDocument();
    expect(screen.getByText(/Could not reach/)).toBeInTheDocument();
  });
});
