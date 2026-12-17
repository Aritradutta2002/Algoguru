/**
 * Problem catalog for the playground discovery browser.
 *
 * Built entirely from data that already exists in the repo:
 *   - `practiceData`          → 399 problems, topic/subtopic structure
 *   - `practiceSolutions`     → 41 problems with full written solutions
 *   - `PUBLIC_JAVA_PROBLEMS`  → 24 problems with visible test cases + starter code
 *
 * No new problem database is introduced. A problem is `gradable` only when a
 * contest-bank entry (runner spec + expected outputs) exists for it.
 */

import { practiceData } from "@/data/practiceData";
import { allPracticeSolutions } from "@/data/practiceSolutions";
import { PUBLIC_JAVA_PROBLEMS } from "@/lib/codingContest/javaProblemBank";
import type { PlaygroundCatalogEntry, PlaygroundProblem } from "./types";

export function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function leetcodeSlugFromLink(link: string | undefined): string | null {
  if (!link) return null;
  const m = link.match(/leetcode\.com\/problems\/([^/]+)/);
  return m?.[1] ?? null;
}

const solutionIds = new Set(allPracticeSolutions.map((s) => s.problemId));

/**
 * The contest bank and the practice bank use different names for the same
 * category ("Arrays" vs "Array", "Stacks & Queues" vs "Stack"). Collapse them
 * so the topic filter shows one chip per real DSA category.
 */
const TOPIC_ALIASES: Record<string, string> = {
  Arrays: "Array",
  "Linked Lists": "Linked List",
  "Stacks & Queues": "Stack",
  "Sorting & Searching": "Sorting",
  Collections: "HashMap",
};

function canonicalTopic(topic: string): string {
  return TOPIC_ALIASES[topic] ?? topic;
}

/** Contest-bank slugs are the only gradable problems. */
const contestBySlug = new Map(PUBLIC_JAVA_PROBLEMS.map((p) => [p.slug, p]));

function buildCatalog(): PlaygroundCatalogEntry[] {
  const entries: PlaygroundCatalogEntry[] = [];
  const seen = new Set<string>();

  // Contest bank first — these win the slug and are gradable.
  for (const p of PUBLIC_JAVA_PROBLEMS) {
    if (seen.has(p.slug)) continue;
    seen.add(p.slug);
    entries.push({
      slug: p.slug,
      id: p.id,
      title: p.title,
      difficulty: normalizeDifficulty(p.difficulty),
      topics: p.topics.map(canonicalTopic),
      gradable: true,
      hasSolution: false,
      externalUrl: `https://leetcode.com/problems/${p.slug}/`,
    });
  }

  for (const topic of practiceData) {
    for (const subtopic of topic.subtopics) {
      for (const problem of subtopic.problems) {
        const slug =
          leetcodeSlugFromLink(problem.leetcodeLink) ?? slugifyTitle(problem.title);
        if (!slug || seen.has(slug)) continue;
        seen.add(slug);
        entries.push({
          slug,
          id: problem.id,
          title: problem.title,
          difficulty: problem.difficulty,
          // The topic is the stable DSA category; the subtopic title is a
          // pattern name and would flood the filter with 93 near-duplicates.
          topics: [canonicalTopic(topic.title)],
          gradable: contestBySlug.has(slug),
          hasSolution: solutionIds.has(problem.id),
          externalUrl: problem.leetcodeLink,
        });
      }
    }
  }

  return entries;
}

export const PLAYGROUND_CATALOG: PlaygroundCatalogEntry[] = buildCatalog();

const catalogBySlug = new Map(PLAYGROUND_CATALOG.map((e) => [e.slug, e]));

export function getCatalogEntry(slug: string): PlaygroundCatalogEntry | undefined {
  return catalogBySlug.get(slug);
}

export function normalizeDifficulty(d: string): "Easy" | "Medium" | "Hard" {
  const lower = d.toLowerCase();
  if (lower === "easy") return "Easy";
  if (lower === "hard") return "Hard";
  return "Medium";
}

/** All distinct topic labels, for the discovery filter. */
export function listCatalogTopics(): string[] {
  const set = new Set<string>();
  for (const e of PLAYGROUND_CATALOG) for (const t of e.topics) set.add(t);
  return [...set].sort((a, b) => a.localeCompare(b));
}

/**
 * Resolve a slug to a full problem. Contest-bank problems carry test cases and
 * starter code; practice-bank problems carry a statement and (sometimes) a
 * written solution. Anything not in either bank returns null here and the
 * caller falls back to the LeetCode edge function.
 */
export function resolveLocalProblem(slug: string): PlaygroundProblem | null {
  const contest = contestBySlug.get(slug);
  if (contest) {
    return {
      id: contest.id,
      slug: contest.slug,
      title: contest.title,
      difficulty: normalizeDifficulty(contest.difficulty),
      topics: contest.topics,
      statement: buildContestStatement(contest),
      examples: contest.examples.map((e) => ({
        input: e.input,
        output: e.output,
        explanation: e.explanation,
      })),
      constraints: contest.constraints,
      starterCode: { java: contest.starterCode },
      testCases: contest.visibleTestCases.map((c) => ({
        id: c.id,
        input: c.input,
        expectedOutput: c.expectedOutput,
        visible: true,
      })),
      timeLimitMs: contest.timeLimitMs,
      memoryLimitMb: contest.memoryLimitMb,
      source: "contest-bank",
      gradable: true,
      externalUrl: `https://leetcode.com/problems/${contest.slug}/`,
    };
  }

  const entry = catalogBySlug.get(slug);
  if (!entry) return null;

  const solution = allPracticeSolutions.find((s) => s.problemId === entry.id);
  const statement = solution
    ? [solution.description, "", ...solution.approach.map((a) => `- ${a}`)].join("\n")
    : "";

  return {
    id: entry.id,
    slug: entry.slug,
    title: entry.title,
    difficulty: entry.difficulty,
    topics: entry.topics,
    statement,
    examples: [],
    constraints: [],
    starterCode: solution
      ? { java: solution.solutions.java, cpp: solution.solutions.cpp, python: solution.solutions.python }
      : {},
    testCases: [],
    source: "practice-bank",
    gradable: false,
    externalUrl: entry.externalUrl,
  };
}

function buildContestStatement(p: (typeof PUBLIC_JAVA_PROBLEMS)[number]): string {
  const lines = [p.description, ""];
  if (p.inputFormat) lines.push(`**Input:** ${p.inputFormat}`, "");
  if (p.outputFormat) lines.push(`**Output:** ${p.outputFormat}`, "");
  return lines.join("\n").trim();
}
