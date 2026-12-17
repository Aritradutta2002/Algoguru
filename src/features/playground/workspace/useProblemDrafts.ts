/**
 * Per-problem, per-language draft persistence.
 *
 * Local write is synchronous and always happens; the cloud upsert is debounced
 * and best-effort so a failed network write never blocks typing.
 */

import { useCallback, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { PlaygroundDraft, PlaygroundLanguage } from "./types";

const KEY_PREFIX = "algoguru:playground:draft:v1";
const MAX_DRAFT_BYTES = 256 * 1024;
const DEBOUNCE_MS = 500;

export function draftKey(problemId: string, language: PlaygroundLanguage): string {
  return `${KEY_PREFIX}:${problemId}:${language}`;
}

export function loadLocalDraft(
  problemId: string,
  language: PlaygroundLanguage,
): PlaygroundDraft | null {
  try {
    const raw = localStorage.getItem(draftKey(problemId, language));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlaygroundDraft;
    if (!parsed || typeof parsed.code !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalDraft(
  problemId: string,
  language: PlaygroundLanguage,
  draft: PlaygroundDraft,
): boolean {
  try {
    const serialized = JSON.stringify(draft);
    if (serialized.length > MAX_DRAFT_BYTES) return false;
    localStorage.setItem(draftKey(problemId, language), serialized);
    return true;
  } catch {
    return false; // quota or private mode — degrade silently
  }
}

export function clearLocalDraft(problemId: string, language: PlaygroundLanguage): void {
  try {
    localStorage.removeItem(draftKey(problemId, language));
  } catch {
    /* ignore */
  }
}

export function useProblemDrafts(userId: string | null) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Read the cloud mirror for a draft. Used when local storage is empty (a new
   * device) so a signed-in learner gets their work back. Best-effort: any
   * failure falls through to the starter code.
   */
  const loadCloudDraft = useCallback(
    async (
      problemId: string,
      language: PlaygroundLanguage,
    ): Promise<PlaygroundDraft | null> => {
      if (!userId) return null;
      try {
        const { data, error } = await supabase
          .from("playground_problem_drafts")
          .select("code, test_cases, updated_at")
          .eq("user_id", userId)
          .eq("problem_id", problemId)
          .eq("language", language)
          .maybeSingle();
        if (error || !data || typeof data.code !== "string") return null;
        return {
          code: data.code,
          updatedAt: data.updated_at ? Date.parse(data.updated_at) : Date.now(),
          testCases: Array.isArray(data.test_cases)
            ? (data.test_cases as PlaygroundDraft["testCases"])
            : undefined,
        };
      } catch {
        return null;
      }
    },
    [userId],
  );
  const pendingRef = useRef<{
    problemId: string;
    language: PlaygroundLanguage;
    draft: PlaygroundDraft;
  } | null>(null);

  const flush = useCallback(async () => {
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (!pending || !userId) return;

    try {
      await supabase.from("playground_problem_drafts").upsert(
        {
          user_id: userId,
          problem_id: pending.problemId,
          language: pending.language,
          code: pending.draft.code,
          test_cases: pending.draft.testCases ?? [],
          updated_at: new Date(pending.draft.updatedAt).toISOString(),
        },
        { onConflict: "user_id,problem_id,language" },
      );
    } catch {
      /* cloud write is best-effort */
    }
  }, [userId]);

  const saveDraft = useCallback(
    (problemId: string, language: PlaygroundLanguage, draft: PlaygroundDraft) => {
      saveLocalDraft(problemId, language, draft);
      pendingRef.current = { problemId, language, draft };
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        void flush();
      }, DEBOUNCE_MS);
    },
    [flush],
  );

  // Flush on unmount and when the tab is hidden, so work is never lost.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (timerRef.current) clearTimeout(timerRef.current);
      void flush();
    };
  }, [flush]);

  return { saveDraft, loadLocalDraft, loadCloudDraft, clearLocalDraft, flush };
}
