/**
 * Graded execution seam.
 *
 * The server-side judge (`playground-execute`) is specified in
 * `docs/coding-contest-backend.md` and is NOT deployed yet. This module is the
 * single place that knows that: it attempts the graded path when the deployment
 * is configured for it, and otherwise falls back to the practice runner with a
 * result that says plainly it was not graded.
 *
 * Nothing here ever pretends a practice run was graded.
 */

import { supabase } from "@/integrations/supabase/client";
import { runPractice } from "./practiceRunner";
import type { PlaygroundExecutionResult, RunMode } from "../state/reducer";
import type { PlaygroundLanguage, PlaygroundTestCase } from "../types";

export interface JudgeRequest {
  problemSlug: string;
  language: PlaygroundLanguage;
  code: string;
  mode: RunMode;
  testCases: PlaygroundTestCase[];
  onlyCaseId?: string;
}

/** True when this deployment is configured to attempt graded execution. */
export function isJudgeConfigured(): boolean {
  return process.env.NEXT_PUBLIC_PLAYGROUND_EXECUTION_MODE === "server";
}

/**
 * Attempt graded execution. Returns null when the judge is not available so the
 * caller can fall back without losing the reason.
 */
async function tryJudge(
  request: JudgeRequest,
  signal?: AbortSignal,
): Promise<PlaygroundExecutionResult | null> {
  if (!isJudgeConfigured()) return null;

  try {
    const { data, error } = await supabase.functions.invoke<PlaygroundExecutionResult>(
      "playground-execute",
      {
        method: "POST",
        body: {
          problemSlug: request.problemSlug,
          language: request.language,
          code: request.code,
          mode: request.mode,
          customInput: request.onlyCaseId
            ? request.testCases.find((tc) => tc.id === request.onlyCaseId)?.input
            : undefined,
        },
        signal,
      },
    );
    if (error || !data) return null;
    return { ...data, graded: true, mode: "production" };
  } catch {
    return null;
  }
}

/**
 * Run or submit. `submit` prefers the graded judge and falls back to the
 * practice runner with `graded: false` — the UI must surface that difference.
 */
export async function execute(
  request: JudgeRequest,
  signal?: AbortSignal,
): Promise<PlaygroundExecutionResult> {
  if (request.mode === "submit") {
    const judged = await tryJudge(request, signal);
    if (judged) return judged;
  }

  return runPractice(
    {
      language: request.language,
      code: request.code,
      testCases: request.testCases,
      onlyCaseId: request.onlyCaseId,
    },
    signal,
  );
}
