import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { runPractice } from "./practiceRunner";
import type { PlaygroundTestCase } from "../types";

const cases: PlaygroundTestCase[] = [
  { id: "c1", input: "1 2", expectedOutput: "3", visible: true },
  { id: "c2", input: "4 5", expectedOutput: "9", visible: true },
];

function mockFetch(handler: (body: any) => any) {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (_url, init) => {
    const body = JSON.parse(String((init as RequestInit).body));
    return {
      ok: true,
      json: async () => handler(body),
    } as Response;
  });
}

describe("runPractice", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reports accepted when every visible case matches", async () => {
    mockFetch((body) => ({
      status: "0",
      program_output: body.stdin === "1 2" ? "3\n" : "9\n",
    }));

    const result = await runPractice({
      language: "python",
      code: "print(sum(map(int, input().split())))",
      testCases: cases,
    });

    expect(result.verdict).toBe("accepted");
    expect(result.passed).toBe(2);
    expect(result.total).toBe(2);
    expect(result.graded).toBe(false);
    expect(result.hiddenEvaluated).toBe(false);
    expect(result.mode).toBe("practice");
  });

  it("reports wrong_answer when output differs", async () => {
    mockFetch(() => ({ status: "0", program_output: "0\n" }));

    const result = await runPractice({
      language: "python",
      code: "print(0)",
      testCases: cases,
    });

    expect(result.verdict).toBe("wrong_answer");
    expect(result.passed).toBe(0);
    expect(result.testOutcomes[0].actualOutput).toBe("0\n");
    expect(result.testOutcomes[0].expectedOutput).toBe("3");
  });

  it("reports compile_error and stops after the first failing compile", async () => {
    const spy = mockFetch(() => ({
      status: "1",
      compiler_error: "Main.java:3: error: ';' expected",
    }));

    const result = await runPractice({
      language: "java",
      code: "class Solution {",
      testCases: cases,
    });

    expect(result.verdict).toBe("compile_error");
    expect(result.compileDiagnostics.length).toBeGreaterThan(0);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("reports unavailable for a language that cannot execute", async () => {
    const result = await runPractice({
      language: "javascript",
      code: "console.log(1)",
      testCases: cases,
    });

    expect(result.verdict).toBe("unavailable");
    expect(result.stderr).toContain("cannot be executed");
  });

  it("reports unavailable when there are no test cases", async () => {
    const result = await runPractice({
      language: "python",
      code: "print(1)",
      testCases: [],
    });

    expect(result.verdict).toBe("unavailable");
    expect(result.total).toBe(0);
  });

  it("runs only the selected case when onlyCaseId is given", async () => {
    const spy = mockFetch(() => ({ status: "0", program_output: "3\n" }));

    const result = await runPractice({
      language: "python",
      code: "print(3)",
      testCases: cases,
      onlyCaseId: "c1",
    });

    expect(spy).toHaveBeenCalledTimes(1);
    expect(result.total).toBe(1);
  });

  it("surfaces a service failure instead of hanging", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 503,
    } as Response);

    const result = await runPractice({
      language: "python",
      code: "print(1)",
      testCases: cases,
    });

    expect(result.verdict).toBe("unavailable");
    expect(result.stderr).toContain("503");
  });
});
