/**
 * Canonical types for the /playground DSA practice workspace.
 *
 * Nothing here invents data: every field is populated from one of the three
 * existing sources (practiceData, practiceSolutions, the contest problem bank)
 * or from the LeetCode edge function at runtime.
 */

export type PlaygroundLanguage = "java" | "python" | "cpp" | "javascript";

export const PLAYGROUND_LANGUAGES: {
  id: PlaygroundLanguage;
  label: string;
  /** Monaco language id. */
  monaco: string;
  extension: string;
  /** Wandbox compiler id, when this language can actually be executed. */
  compiler?: string;
  /** False when the execution provider cannot run this language. */
  executable: boolean;
}[] = [
  { id: "java", label: "Java", monaco: "java", extension: "java", compiler: "openjdk-jdk-21+35", executable: true },
  { id: "python", label: "Python", monaco: "python", extension: "py", compiler: "cpython-3.14.0", executable: true },
  { id: "cpp", label: "C++", monaco: "cpp", extension: "cpp", compiler: "gcc-head", executable: true },
  // JavaScript is offered but marked non-executable: the Wandbox compiler id
  // has not been verified for this deployment, so the picker says so instead
  // of presenting a Run button that cannot work.
  { id: "javascript", label: "JavaScript", monaco: "javascript", extension: "js", executable: false },
];

export interface PlaygroundExample {
  input: string;
  output: string;
  explanation?: string;
}

export interface PlaygroundTestCase {
  id: string;
  input: string;
  expectedOutput?: string;
  /** False for a hidden case. Hidden data must never be rendered. */
  visible: boolean;
}

export type PlaygroundProblemSource = "contest-bank" | "practice-bank" | "leetcode";

export interface PlaygroundProblem {
  /** practiceData id (e.g. "arr-hs-1") or the contest slug. */
  id: string;
  /** URL key used by /playground?problem=<slug>. */
  slug: string;
  number?: number;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topics: string[];
  /** Markdown. Rendered without raw HTML. */
  statement: string;
  examples: PlaygroundExample[];
  constraints: string[];
  hints?: string[];
  starterCode: Partial<Record<PlaygroundLanguage, string>>;
  testCases: PlaygroundTestCase[];
  timeLimitMs?: number;
  memoryLimitMb?: number;
  source: PlaygroundProblemSource;
  /** True only when a runner spec AND expected outputs exist. */
  gradable: boolean;
  /** Link out to the original source, when known. */
  externalUrl?: string;
}

/** Lightweight row for the discovery browser. */
export interface PlaygroundCatalogEntry {
  slug: string;
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topics: string[];
  gradable: boolean;
  hasSolution: boolean;
  externalUrl?: string;
}

export type ProblemStatus = "solved" | "attempted" | "unsolved";

export interface PlaygroundDraft {
  code: string;
  updatedAt: number;
  testCases?: { id: string; input: string; expectedOutput?: string }[];
}
