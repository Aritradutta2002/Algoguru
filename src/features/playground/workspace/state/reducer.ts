/**
 * Pure reducer for the playground workspace. No React, no I/O — everything
 * here is testable in isolation.
 */

import type {
  PlaygroundLanguage,
  PlaygroundProblem,
  PlaygroundTestCase,
} from "../types";

export type RunMode = "run" | "submit";

export interface ExecutionState {
  status: "idle" | "running" | "done" | "error";
  mode: RunMode | null;
  /** Identifies the request that produced the current result. */
  requestId: string | null;
  /** The problem/language/code the result belongs to. */
  key: string | null;
  result: PlaygroundExecutionResult | null;
  error: string | null;
}

export interface PlaygroundExecutionResult {
  verdict: string;
  stdout: string;
  stderr: string;
  runtimeMs: number;
  memoryKb: number;
  passed: number;
  total: number;
  hiddenEvaluated: boolean;
  graded: boolean;
  mode: "practice" | "production";
  testOutcomes: {
    caseId: string;
    passed: boolean;
    actualOutput?: string;
    expectedOutput?: string;
    visible: boolean;
  }[];
  compileDiagnostics: { line: number; message: string; severity: string }[];
}

export interface WorkspaceState {
  problem: PlaygroundProblem | null;
  problemLoading: boolean;
  problemError: string | null;
  language: PlaygroundLanguage;
  code: string;
  testCases: PlaygroundTestCase[];
  activeTestCaseId: string | null;
  execution: ExecutionState;
  /** Bumped whenever the code changes, so results can be keyed to a version. */
  codeVersion: number;
}

export type WorkspaceAction =
  | { type: "problem/loading"; slug: string }
  | { type: "problem/loaded"; problem: PlaygroundProblem; code: string; testCases: PlaygroundTestCase[] }
  | { type: "problem/error"; message: string }
  | { type: "code/changed"; code: string }
  | { type: "language/changed"; language: PlaygroundLanguage; code: string }
  | { type: "testcase/selected"; id: string }
  | { type: "testcase/added"; testCase: PlaygroundTestCase }
  | { type: "testcase/updated"; id: string; input: string; expectedOutput?: string }
  | { type: "testcase/removed"; id: string }
  | { type: "execution/started"; requestId: string; mode: RunMode; key: string }
  | { type: "execution/finished"; requestId: string; result: PlaygroundExecutionResult }
  | { type: "execution/failed"; requestId: string; message: string }
  | { type: "execution/cancelled" };

export const initialExecutionState: ExecutionState = {
  status: "idle",
  mode: null,
  requestId: null,
  key: null,
  result: null,
  error: null,
};

export function createInitialState(): WorkspaceState {
  return {
    problem: null,
    problemLoading: false,
    problemError: null,
    language: "java",
    code: "",
    testCases: [],
    activeTestCaseId: null,
    execution: initialExecutionState,
    codeVersion: 0,
  };
}

export function workspaceReducer(state: WorkspaceState, action: WorkspaceAction): WorkspaceState {
  switch (action.type) {
    case "problem/loading":
      return {
        ...state,
        problemLoading: true,
        problemError: null,
        // A new problem invalidates any in-flight or displayed result.
        execution: initialExecutionState,
      };

    case "problem/loaded":
      return {
        ...state,
        problem: action.problem,
        problemLoading: false,
        problemError: null,
        code: action.code,
        testCases: action.testCases,
        activeTestCaseId: action.testCases[0]?.id ?? null,
        execution: initialExecutionState,
        codeVersion: state.codeVersion + 1,
      };

    case "problem/error":
      return {
        ...state,
        problemLoading: false,
        problemError: action.message,
        problem: null,
        execution: initialExecutionState,
      };

    case "code/changed":
      return { ...state, code: action.code, codeVersion: state.codeVersion + 1 };

    case "language/changed":
      return {
        ...state,
        language: action.language,
        code: action.code,
        execution: initialExecutionState,
        codeVersion: state.codeVersion + 1,
      };

    case "testcase/selected":
      return { ...state, activeTestCaseId: action.id };

    case "testcase/added":
      return {
        ...state,
        testCases: [...state.testCases, action.testCase],
        activeTestCaseId: action.testCase.id,
      };

    case "testcase/updated":
      return {
        ...state,
        testCases: state.testCases.map((tc) =>
          tc.id === action.id
            ? { ...tc, input: action.input, expectedOutput: action.expectedOutput }
            : tc,
        ),
      };

    case "testcase/removed": {
      const next = state.testCases.filter((tc) => tc.id !== action.id);
      return {
        ...state,
        testCases: next,
        activeTestCaseId:
          state.activeTestCaseId === action.id
            ? (next[0]?.id ?? null)
            : state.activeTestCaseId,
      };
    }

    case "execution/started":
      return {
        ...state,
        execution: {
          status: "running",
          mode: action.mode,
          requestId: action.requestId,
          key: action.key,
          result: null,
          error: null,
        },
      };

    case "execution/finished":
      // Stale results are dropped: only the request we are waiting on lands.
      if (state.execution.requestId !== action.requestId) return state;
      return {
        ...state,
        execution: {
          ...state.execution,
          status: "done",
          result: action.result,
          error: null,
        },
      };

    case "execution/failed":
      if (state.execution.requestId !== action.requestId) return state;
      return {
        ...state,
        execution: {
          ...state.execution,
          status: "error",
          error: action.message,
        },
      };

    case "execution/cancelled":
      return { ...state, execution: initialExecutionState };

    default:
      return state;
  }
}
