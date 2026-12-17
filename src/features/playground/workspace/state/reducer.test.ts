import { describe, expect, it } from "vitest";
import { createInitialState, workspaceReducer } from "./reducer";
import type { PlaygroundProblem } from "../types";

const problem: PlaygroundProblem = {
  id: "arr-hs-1",
  slug: "contains-duplicate",
  title: "Contains Duplicate",
  difficulty: "Easy",
  topics: ["Array"],
  statement: "Given an integer array nums...",
  examples: [],
  constraints: [],
  starterCode: { java: "class Solution {}" },
  testCases: [{ id: "t1", input: "1 2", expectedOutput: "true", visible: true }],
  source: "practice-bank",
  gradable: false,
};

describe("workspaceReducer", () => {
  it("loads a problem and resets execution state", () => {
    let state = createInitialState();
    state = workspaceReducer(state, {
      type: "execution/started",
      requestId: "req-1",
      mode: "run",
      key: "k",
    });
    state = workspaceReducer(state, {
      type: "problem/loaded",
      problem,
      code: "class Solution {}",
      testCases: problem.testCases,
    });

    expect(state.problem?.slug).toBe("contains-duplicate");
    expect(state.code).toBe("class Solution {}");
    expect(state.activeTestCaseId).toBe("t1");
    expect(state.execution.status).toBe("idle");
  });

  it("drops a stale result whose requestId is not current", () => {
    let state = createInitialState();
    state = workspaceReducer(state, {
      type: "execution/started",
      requestId: "req-2",
      mode: "run",
      key: "k",
    });
    state = workspaceReducer(state, {
      type: "execution/finished",
      requestId: "req-1",
      result: {
        verdict: "accepted",
        stdout: "",
        stderr: "",
        runtimeMs: 1,
        memoryKb: 0,
        passed: 1,
        total: 1,
        hiddenEvaluated: false,
        graded: false,
        mode: "practice",
        testOutcomes: [],
        compileDiagnostics: [],
      },
    });

    expect(state.execution.status).toBe("running");
    expect(state.execution.result).toBeNull();
  });

  it("accepts a result that matches the current requestId", () => {
    let state = createInitialState();
    state = workspaceReducer(state, {
      type: "execution/started",
      requestId: "req-1",
      mode: "submit",
      key: "k",
    });
    state = workspaceReducer(state, {
      type: "execution/finished",
      requestId: "req-1",
      result: {
        verdict: "wrong_answer",
        stdout: "",
        stderr: "",
        runtimeMs: 5,
        memoryKb: 0,
        passed: 0,
        total: 1,
        hiddenEvaluated: false,
        graded: false,
        mode: "practice",
        testOutcomes: [],
        compileDiagnostics: [],
      },
    });

    expect(state.execution.status).toBe("done");
    expect(state.execution.result?.verdict).toBe("wrong_answer");
  });

  it("clears execution state when the language changes", () => {
    let state = createInitialState();
    state = workspaceReducer(state, {
      type: "problem/loaded",
      problem,
      code: "class Solution {}",
      testCases: problem.testCases,
    });
    state = workspaceReducer(state, {
      type: "execution/started",
      requestId: "req-1",
      mode: "run",
      key: "k",
    });
    state = workspaceReducer(state, {
      type: "language/changed",
      language: "python",
      code: "class Solution: pass",
    });

    expect(state.language).toBe("python");
    expect(state.code).toBe("class Solution: pass");
    expect(state.execution.status).toBe("idle");
  });

  it("removes a test case and moves the active selection", () => {
    let state = createInitialState();
    state = workspaceReducer(state, {
      type: "problem/loaded",
      problem,
      code: "",
      testCases: [
        { id: "t1", input: "a", visible: true },
        { id: "t2", input: "b", visible: true },
      ],
    });
    state = workspaceReducer(state, { type: "testcase/removed", id: "t1" });

    expect(state.testCases).toHaveLength(1);
    expect(state.activeTestCaseId).toBe("t2");
  });

  it("bumps codeVersion on every code change", () => {
    let state = createInitialState();
    state = workspaceReducer(state, { type: "code/changed", code: "a" });
    state = workspaceReducer(state, { type: "code/changed", code: "ab" });
    expect(state.codeVersion).toBe(2);
  });
});
