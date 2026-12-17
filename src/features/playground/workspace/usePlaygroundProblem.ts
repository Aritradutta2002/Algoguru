/**
 * Resolve a problem slug to a full `PlaygroundProblem`.
 *
 * Order: local contest bank (has tests + starter) → local practice bank (has
 * statement + solutions) → LeetCode edge function (statement HTML + snippets).
 */

import { useCallback, useState } from "react";
import { fetchLeetCodeProblem } from "@/lib/leetcodeProblem";
import { resolveLocalProblem, getCatalogEntry, normalizeDifficulty } from "./catalog";
import type { PlaygroundProblem } from "./types";

/** LeetCode `content` is HTML. Strip tags to plain text — never inject it. */
function htmlToText(html: string): string {
  return html
    .replace(/<pre[^>]*>/gi, "\n```\n")
    .replace(/<\/pre>/gi, "\n```\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function exampleTestCasesToCases(raw: string | undefined) {
  if (!raw || !raw.trim()) return [];
  return raw
    .split(/\n\s*\n/)
    .map((chunk, i) => ({
      id: `sample-${i + 1}`,
      input: chunk.trim(),
      expectedOutput: undefined,
      visible: true,
    }))
    .filter((c) => c.input.length > 0);
}

export function usePlaygroundProblem() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (slug: string): Promise<PlaygroundProblem | null> => {
    setLoading(true);
    setError(null);
    try {
      const local = resolveLocalProblem(slug);
      if (local) return local;

      const remote = await fetchLeetCodeProblem(slug);
      if (!remote) {
        setError(`Couldn't load “${slug}”. It may not be in the problem bank.`);
        return null;
      }

      const entry = getCatalogEntry(slug);
      return {
        id: entry?.id ?? remote.titleSlug,
        slug: remote.titleSlug,
        number: remote.questionId ? Number(remote.questionId) : undefined,
        title: remote.title,
        difficulty: normalizeDifficulty(remote.difficulty),
        topics: (remote.topicTags ?? []).map((t) => t.name),
        statement: htmlToText(remote.content ?? ""),
        examples: [],
        constraints: [],
        hints: remote.hints,
        starterCode: Object.fromEntries(
          (remote.codeSnippets ?? []).map((s) => [
            s.langSlug === "cpp" ? "cpp" : s.langSlug,
            s.code,
          ]),
        ) as PlaygroundProblem["starterCode"],
        testCases: exampleTestCasesToCases(remote.exampleTestcases),
        source: "leetcode",
        gradable: false,
        externalUrl: remote.link,
      };
    } catch (err) {
      setError(
        `Couldn't load this problem. ${err instanceof Error ? err.message : "Unknown error"}`,
      );
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { load, loading, error };
}
