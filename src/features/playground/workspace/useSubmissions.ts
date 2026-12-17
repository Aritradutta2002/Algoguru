/**
 * Submission history.
 *
 * Written only on Submit (never on Run). Local-first: a submission is appended
 * to localStorage immediately so it survives a reload even when the cloud write
 * fails. The cloud table mirrors the same shape.
 */

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { PlaygroundExecutionResult } from "./state/reducer";
import type { PlaygroundLanguage } from "./types";

export interface SubmissionRecord {
  id: string;
  problemId: string;
  problemSlug: string;
  language: PlaygroundLanguage;
  code: string;
  verdict: string;
  passed: number;
  total: number;
  runtimeMs: number;
  graded: boolean;
  createdAt: number;
}

const KEY_PREFIX = "algoguru:playground:submissions:v1";
const MAX_RECORDS = 50;

function storageKey(userId: string | null): string {
  return userId ? `${KEY_PREFIX}:${userId}` : KEY_PREFIX;
}

export function loadSubmissions(userId: string | null): SubmissionRecord[] {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SubmissionRecord[]) : [];
  } catch {
    return [];
  }
}

function persist(userId: string | null, records: SubmissionRecord[]): void {
  try {
    localStorage.setItem(
      storageKey(userId),
      JSON.stringify(records.slice(0, MAX_RECORDS)),
    );
  } catch {
    /* quota — history is a nicety */
  }
}

export function useSubmissions(userId: string | null) {
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);

  useEffect(() => {
    setSubmissions(loadSubmissions(userId));
  }, [userId]);

  const record = useCallback(
    (
      problemId: string,
      problemSlug: string,
      language: PlaygroundLanguage,
      code: string,
      result: PlaygroundExecutionResult,
    ) => {
      const entry: SubmissionRecord = {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        problemId,
        problemSlug,
        language,
        code,
        verdict: result.verdict,
        passed: result.passed,
        total: result.total,
        runtimeMs: result.runtimeMs,
        graded: result.graded,
        createdAt: Date.now(),
      };

      setSubmissions((prev) => {
        const next = [entry, ...prev].slice(0, MAX_RECORDS);
        persist(userId, next);
        return next;
      });

      if (userId) {
        void supabase
          .from("playground_submissions")
          .insert({
            user_id: userId,
            problem_id: problemId,
            language,
            code,
            verdict: result.verdict,
            passed: result.passed,
            total: result.total,
            runtime_ms: result.runtimeMs,
            hidden_evaluated: result.hiddenEvaluated,
          })
          .then(
            () => undefined,
            () => undefined, // cloud history is best-effort
          );
      }
    },
    [userId],
  );

  return { submissions, record };
}
