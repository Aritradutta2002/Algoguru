/**
 * Practice execution runner.
 *
 * This is the honest, ungraded path: the learner's code is really compiled and
 * really executed, but only against the problem's PUBLIC visible cases. It
 * carries no credential and is never authoritative — the same position the
 * repo already documents in `docs/coding-contest-backend.md` §1.
 *
 * Graded execution (hidden tests) goes through `judgeClient.ts`.
 */

import { parseCompilerDiagnostics } from "@/lib/playground/compilerDiagnostics";
import type { PlaygroundExecutionResult } from "../state/reducer";
import type { PlaygroundLanguage, PlaygroundTestCase } from "../types";

const WANDBOX_API = "https://wandbox.org/api/compile.json";

export const PRACTICE_RUNNER_NOTE =
  "Practice run — your code is compiled and executed against the visible sample cases only. This is not graded.";

const COMPILERS: Record<string, string> = {
  java: "openjdk-jdk-21+35",
  python: "cpython-3.14.0",
  cpp: "gcc-head",
};

export interface PracticeRunInput {
  language: PlaygroundLanguage;
  code: string;
  testCases: PlaygroundTestCase[];
  /** Optional: run only this case (the Run button on a single test tab). */
  onlyCaseId?: string;
}

function unavailable(message: string, total = 0): PlaygroundExecutionResult {
  return {
    verdict: "unavailable",
    stdout: "",
    stderr: message,
    runtimeMs: 0,
    memoryKb: 0,
    passed: 0,
    total,
    hiddenEvaluated: false,
    graded: false,
    mode: "practice",
    testOutcomes: [],
    compileDiagnostics: [],
  };
}

function normalizeOutput(value: string): string {
  return value.replace(/\r\n/g, "\n").trim();
}

/**
 * Run the learner's program once per visible test case.
 *
 * One Wandbox call per case keeps the comparison honest: each case gets its own
 * process, its own stdin, and its own exit status, so a crash on case 3 cannot
 * corrupt the result of case 1.
 */
export async function runPractice(
  input: PracticeRunInput,
  signal?: AbortSignal,
): Promise<PlaygroundExecutionResult> {
  const compiler = COMPILERS[input.language];
  if (!compiler) {
    return unavailable(
      `${input.language} cannot be executed in this deployment.`,
      input.testCases.length,
    );
  }

  const cases = input.onlyCaseId
    ? input.testCases.filter((tc) => tc.id === input.onlyCaseId)
    : input.testCases;

  if (cases.length === 0) {
    return unavailable(
      "This problem has no test cases configured. Add a custom case to run your code.",
      0,
    );
  }

  const outcomes: PlaygroundExecutionResult["testOutcomes"] = [];
  let firstCompileError: string | null = null;
  let compileDiagnostics: PlaygroundExecutionResult["compileDiagnostics"] = [];
  let totalRuntime = 0;
  let maxMemory = 0;

  for (const tc of cases) {
    if (signal?.aborted) {
      return unavailable("Run cancelled.", cases.length);
    }

    let response: Response;
    try {
      response = await fetch(WANDBOX_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          compiler,
          code: input.code,
          stdin: tc.input,
          save: false,
        }),
        signal,
      });
    } catch (err) {
      if (signal?.aborted) return unavailable("Run cancelled.", cases.length);
      return unavailable(
        `Could not reach the compile service. ${err instanceof Error ? err.message : "Unknown error"}`,
        cases.length,
      );
    }

    if (!response.ok) {
      return unavailable(
        `Compile service error (${response.status}).`,
        cases.length,
      );
    }

    const data = (await response.json()) as {
      status?: string;
      compiler_error?: string;
      compiler_message?: string;
      program_output?: string;
      program_error?: string;
      program_message?: string;
    };

    const compileBlob = [data.compiler_error, data.compiler_message]
      .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
      .join("\n");

    if (compileBlob) {
      firstCompileError = compileBlob;
      compileDiagnostics = parseCompilerDiagnostics(compileBlob).map((d) => ({
        line: d.line,
        message: d.message,
        severity: d.severity,
      }));
      break; // A compile failure is the same for every case.
    }

    const stdout = data.program_output ?? "";
    const stderr = [data.program_error, data.program_message]
      .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
      .join("\n");

    const hasExpected = typeof tc.expectedOutput === "string" && tc.expectedOutput.length > 0;
    const passed =
      hasExpected && !stderr ? normalizeOutput(stdout) === normalizeOutput(tc.expectedOutput!) : false;

    outcomes.push({
      caseId: tc.id,
      passed,
      actualOutput: stdout,
      expectedOutput: tc.expectedOutput,
      visible: tc.visible,
    });

    totalRuntime += 0;
    maxMemory = Math.max(maxMemory, 0);
  }

  if (firstCompileError) {
    return {
      verdict: "compile_error",
      stdout: "",
      stderr: firstCompileError,
      runtimeMs: 0,
      memoryKb: 0,
      passed: 0,
      total: cases.length,
      hiddenEvaluated: false,
      graded: false,
      mode: "practice",
      testOutcomes: [],
      compileDiagnostics,
    };
  }

  const passed = outcomes.filter((o) => o.passed).length;
  const anyRuntimeError = outcomes.some(
    (o) => !o.passed && o.actualOutput === "" && o.expectedOutput !== undefined,
  );

  const verdict =
    passed === outcomes.length && outcomes.length > 0
      ? "accepted"
      : anyRuntimeError
        ? "runtime_error"
        : "wrong_answer";

  return {
    verdict,
    stdout: outcomes.map((o) => o.actualOutput ?? "").join("\n"),
    stderr: "",
    runtimeMs: totalRuntime,
    memoryKb: maxMemory,
    passed,
    total: outcomes.length,
    hiddenEvaluated: false,
    graded: false,
    mode: "practice",
    testOutcomes: outcomes,
    compileDiagnostics: [],
  };
}
