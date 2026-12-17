/**
 * Shared, track-agnostic derivation layer for the unified Interview Hubs
 * (`/interview/java`, `/interview/cpp`, `/interview/python`, `/interview/frontend`).
 *
 * Every metric shown on a hub is computed directly from the track's own
 * curriculum topics, per-question metadata, and user progress map.
 */
import type { InterviewQuestion, InterviewTopic } from "@/data/coreJavaInterviewData";

export type HubDifficulty = "easy" | "medium" | "hard";
export type HubPriority = "low" | "medium" | "high" | "very-high";

export interface HubQuestionMeta {
  difficulty?: HubDifficulty;
  priority?: HubPriority;
}

export interface IndexedHubQuestion {
  question: InterviewQuestion;
  topic: InterviewTopic;
  index: number;
  meta: HubQuestionMeta;
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function percentOf(done: number, total: number): number {
  if (!Number.isFinite(done) || total <= 0) return 0;
  return clampPercent((done / total) * 100);
}

export type TopicProgressState = "not-started" | "in-progress" | "complete";

export interface TopicQuestionRef {
  id: string;
  title: string;
  href: string;
  done: boolean;
}

export interface TopicStat {
  id: string;
  number: number;
  title: string;
  description: string;
  questions: TopicQuestionRef[];
  done: number;
  total: number;
  pct: number;
  difficulty: { easy: number; medium: number; hard: number };
  mustKnow: number;
  mustKnowDone: number;
  minutes: number;
  state: TopicProgressState;
  href: string;
}

export interface BuildTopicStatsOptions {
  describeTopic: (topicId: string) => string;
  getTopicHref: (topicId: string) => string;
  getQuestionDetailPath: (question: InterviewQuestion) => string;
  getQuestionMeta: (questionId: string) => HubQuestionMeta;
}

export function buildTopicStats(
  topics: InterviewTopic[],
  doneMap: Readonly<Record<string, boolean>>,
  options: BuildTopicStatsOptions,
): TopicStat[] {
  return topics.map((topic, index) => {
    let done = 0;
    let easy = 0;
    let medium = 0;
    let hard = 0;
    let mustKnow = 0;
    let mustKnowDone = 0;
    let words = 0;

    const questions: TopicQuestionRef[] = topic.questions.map((question) => {
      const meta = options.getQuestionMeta(question.id);
      const isDone = doneMap[question.id] === true;
      if (isDone) done += 1;
      if (meta.difficulty === "easy") easy += 1;
      else if (meta.difficulty === "medium") medium += 1;
      else if (meta.difficulty === "hard") hard += 1;
      if (meta.priority === "very-high") {
        mustKnow += 1;
        if (isDone) mustKnowDone += 1;
      }
      words += question.answer?.split(/\s+/).length ?? 0;

      return {
        id: question.id,
        title: question.question,
        href: options.getQuestionDetailPath(question),
        done: isDone,
      };
    });

    const total = questions.length;
    return {
      id: topic.id,
      number: index + 1,
      title: topic.title,
      description: options.describeTopic(topic.id),
      questions,
      done,
      total,
      pct: percentOf(done, total),
      difficulty: { easy, medium, hard },
      mustKnow,
      mustKnowDone,
      minutes: Math.max(1, Math.round(words / 200)),
      state:
        total > 0 && done >= total
          ? "complete"
          : done > 0
            ? "in-progress"
            : "not-started",
      href: options.getTopicHref(topic.id),
    };
  });
}

export type StudyFocus =
  | { kind: "loading" }
  | {
      kind: "start";
      topic: TopicStat;
      reason: string;
      ctaLabel: string;
      ctaHref: string;
    }
  | {
      kind: "continue";
      topic: TopicStat;
      ctaLabel: string;
      ctaHref: string;
      remaining: number;
    }
  | { kind: "complete"; ctaLabel: string; ctaHref: string };

function lastTouchedAt(
  stat: TopicStat,
  updatedAtMap: Readonly<Record<string, string>>,
): string | null {
  let latest: string | null = null;
  for (const question of stat.questions) {
    const stamp = updatedAtMap[question.id];
    if (stamp && (latest === null || stamp > latest)) latest = stamp;
  }
  return latest;
}

export interface CompleteFocusAction {
  ctaLabel: string;
  ctaHref: string;
}

export function deriveStudyFocus(
  stats: TopicStat[],
  updatedAtMap: Readonly<Record<string, string>> = {},
  completeAction: CompleteFocusAction = {
    ctaLabel: "Review must-know questions",
    ctaHref: "#",
  },
): StudyFocus {
  const incomplete = stats.filter((stat) => stat.state !== "complete");
  if (incomplete.length === 0) {
    return {
      kind: "complete",
      ctaLabel: completeAction.ctaLabel,
      ctaHref: completeAction.ctaHref,
    };
  }

  let current = incomplete[0];
  let currentStamp = lastTouchedAt(current, updatedAtMap);
  for (const stat of incomplete.slice(1)) {
    const stamp = lastTouchedAt(stat, updatedAtMap);
    if (stamp && (currentStamp === null || stamp > currentStamp)) {
      current = stat;
      currentStamp = stamp;
    }
  }

  const hasAnyProgress = stats.some((stat) => stat.done > 0);
  const nextQuestion =
    current.questions.find((question) => !question.done) ?? current.questions[0];
  const ctaHref = nextQuestion?.href ?? current.href;

  if (!hasAnyProgress) {
    const scope = [`${current.total} questions`];
    if (current.mustKnow > 0) scope.push(`${current.mustKnow} must-know`);
    return {
      kind: "start",
      topic: current,
      reason: `Topic ${String(current.number).padStart(2, "0")} of ${String(stats.length).padStart(2, "0")} in the curriculum order, with ${scope.join(" and ")}.`,
      ctaLabel: `Start ${current.title}`,
      ctaHref,
    };
  }

  return {
    kind: "continue",
    topic: current,
    ctaLabel: `Continue ${current.title}`,
    ctaHref,
    remaining: Math.max(0, current.total - current.done),
  };
}

export interface StudyWeekDefinition {
  id: string;
  label: string;
  focus: string;
  topicIds: string[];
  outcome: string;
}

export interface StudyPlanWeek extends StudyWeekDefinition {
  topics: TopicStat[];
  done: number;
  total: number;
  pct: number;
  complete: boolean;
  current: boolean;
}

export function buildStudyPlan(
  stats: TopicStat[],
  weekDefinitions: readonly StudyWeekDefinition[],
): StudyPlanWeek[] {
  const byId = new Map(stats.map((stat) => [stat.id, stat]));
  const weeks = weekDefinitions.map((week) => {
    const topics = week.topicIds
      .map((id) => byId.get(id))
      .filter((stat): stat is TopicStat => stat !== undefined);
    const done = topics.reduce((sum, stat) => sum + stat.done, 0);
    const total = topics.reduce((sum, stat) => sum + stat.total, 0);
    return {
      ...week,
      topics,
      done,
      total,
      pct: percentOf(done, total),
      complete: total > 0 && done >= total,
      current: false,
    };
  });

  const currentWeek = weeks.find((week) => !week.complete);
  if (currentWeek) currentWeek.current = true;
  return weeks;
}

export interface PreparationSummary {
  studiedQuestions: number;
  totalQuestions: number;
  overallPct: number;
  completedTopics: number;
  totalTopics: number;
  mustKnowStudied: number;
  mustKnowTotal: number;
  practiceSolved: number;
  practiceTotal: number;
}

export function buildPreparationSummary(
  stats: TopicStat[],
  practiceSolved = 0,
  practiceTotal = 0,
): PreparationSummary {
  const totalQuestions = stats.reduce((sum, stat) => sum + stat.total, 0);
  const studiedQuestions = stats.reduce((sum, stat) => sum + stat.done, 0);
  const mustKnowTotal = stats.reduce((sum, stat) => sum + stat.mustKnow, 0);
  const mustKnowStudied = stats.reduce((sum, stat) => sum + stat.mustKnowDone, 0);
  return {
    studiedQuestions,
    totalQuestions,
    overallPct: percentOf(studiedQuestions, totalQuestions),
    completedTopics: stats.filter((stat) => stat.state === "complete").length,
    totalTopics: stats.length,
    mustKnowStudied,
    mustKnowTotal,
    practiceSolved: Number.isFinite(practiceSolved)
      ? Math.max(0, Math.round(practiceSolved))
      : 0,
    practiceTotal: Number.isFinite(practiceTotal)
      ? Math.max(0, Math.round(practiceTotal))
      : 0,
  };
}

export interface HotQuestion {
  id: string;
  number: number;
  title: string;
  topicTitle: string;
  href: string;
  difficulty?: HubDifficulty;
  mustKnow: boolean;
}

const PRIORITY_RANK: Record<HubPriority, number> = {
  "very-high": 0,
  high: 1,
  medium: 2,
  low: 3,
};

export function pickMostAsked(
  entries: readonly IndexedHubQuestion[],
  getDetailPath: (question: InterviewQuestion) => string,
  limit = 6,
): HotQuestion[] {
  return [...entries]
    .sort(
      (a, b) =>
        PRIORITY_RANK[a.meta.priority ?? "low"] -
          PRIORITY_RANK[b.meta.priority ?? "low"] || a.index - b.index,
    )
    .slice(0, limit)
    .map((entry) => ({
      id: entry.question.id,
      number: entry.index + 1,
      title: entry.question.question,
      topicTitle: entry.topic.title,
      href: getDetailPath(entry.question),
      difficulty: entry.meta.difficulty,
      mustKnow: entry.meta.priority === "very-high",
    }));
}

export function topicActionLabel(stat: TopicStat): string {
  if (stat.state === "complete") return "Review";
  if (stat.state === "in-progress") return "Continue";
  return "Open topic";
}

export function topicActionName(stat: TopicStat): string {
  if (stat.state === "complete") return `Review: ${stat.title}`;
  if (stat.state === "in-progress") return `Continue: ${stat.title}`;
  return `Open topic: ${stat.title}`;
}
