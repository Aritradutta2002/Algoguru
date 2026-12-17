/**
 * Run/Submit state machine.
 *
 * Race conditions handled explicitly:
 *  - every execution mints a requestId; results for an older id are dropped;
 *  - an AbortController cancels the in-flight request when the problem,
 *    language, or code version changes;
 *  - results are keyed by { problemId, language, codeVersion } so a result
 *    computed for problem A can never render under problem B.
 */

import { useCallback, useRef } from "react";
import { execute } from "./execution/judgeClient";
import type { PlaygroundExecutionResult, RunMode } from "./state/reducer";
import type { PlaygroundLanguage, PlaygroundTestCase } from "./types";

export interface UseCodeExecutionArgs {
  problemSlug: string | null;
  language: PlaygroundLanguage;
  code: string;
  codeVersion: number;
  testCases: PlaygroundTestCase[];
  onStart: (requestId: string, mode: RunMode, key: string) => void;
  onFinish: (requestId: string, result: PlaygroundExecutionResult) => void;
  onFail: (requestId: string, message: string) => void;
  onCancel: () => void;
}

export function useCodeExecution(args: UseCodeExecutionArgs) {
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    args.onCancel();
  }, [args]);

  const run = useCallback(
    async (mode: RunMode, onlyCaseId?: string) => {
      if (!args.problemSlug) return;

      // Cancel any in-flight run before starting a new one.
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const requestId = `req-${++requestIdRef.current}`;
      const key = `${args.problemSlug}:${args.language}:${args.codeVersion}`;

      args.onStart(requestId, mode, key);

      try {
        const result = await execute(
          {
            problemSlug: args.problemSlug,
            language: args.language,
            code: args.code,
            mode,
            testCases: args.testCases,
            onlyCaseId,
          },
          controller.signal,
        );

        if (controller.signal.aborted) return;
        args.onFinish(requestId, result);
      } catch (err) {
        if (controller.signal.aborted) return;
        args.onFail(
          requestId,
          err instanceof Error ? err.message : "Execution failed.",
        );
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [args],
  );

  return { run, cancel };
}
