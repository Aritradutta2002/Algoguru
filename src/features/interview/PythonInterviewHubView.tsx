"use client";

import { useCallback, useMemo } from "react";
import {
  Bookmark,
  BookOpen,
  Database,
  Flame,
  Layers,
  Target,
} from "lucide-react";
import {
  InterviewHubShell,
  type HubBreadcrumbItem,
  type HubFooterLink,
} from "@/components/interview/hub/InterviewHubShell";
import {
  buildPreparationSummary,
  buildStudyPlan,
  buildTopicStats,
  deriveStudyFocus,
  pickMostAsked,
  type StudyFocus,
} from "@/components/interview/hub/interviewHubData";
import {
  PYTHON_STUDY_PLAN_WEEKS,
  PYTHON_TOPIC_DESCRIPTIONS,
} from "@/components/interview/hub/trackHubConfigs";
import type { PracticeResourceItem } from "@/components/interview/java-hub/PracticeResources";
import { pythonInterviewTopics } from "@/data/pythonInterviewData";
import {
  PYTHON_QUESTION_BASE_PATH,
  getPythonQuestionDetailPath,
  getPythonQuestionMeta,
} from "@/data/pythonInterviewMetadata";
import { usePythonBookmarks } from "@/hooks/usePythonBookmarks";
import { usePythonUserState } from "@/hooks/usePythonUserState";
import { getAllPythonQuestions } from "@/lib/pythonQuestionIndex";

const MOST_ASKED_HREF = `${PYTHON_QUESTION_BASE_PATH}?filter=most-asked`;
const BOOKMARKED_HREF = `${PYTHON_QUESTION_BASE_PATH}?filter=bookmarked`;

const BREADCRUMBS: readonly HubBreadcrumbItem[] = [
  { label: "Interview Prep", href: "/interview" },
  { label: "Python" },
];

const FOOTER_LINKS: readonly HubFooterLink[] = [
  { id: "python-qa", label: "Python Q&A", href: PYTHON_QUESTION_BASE_PATH },
  { id: "most-asked", label: "Must-Know", href: MOST_ASKED_HREF },
  { id: "data-structure", label: "Data Structures", href: "/interview/python/data-structure" },
  { id: "system-design", label: "System Design", href: "/interview/python/system-design" },
  { id: "sql-structure", label: "SQL Questions", href: "/interview/python/sql-structure" },
];

export default function PythonInterviewHubView() {
  const { doneMap, updatedAtMap, loading, toggleDone } = usePythonUserState();
  const { bookmarkedIds } = usePythonBookmarks();
  const allQuestions = useMemo(() => getAllPythonQuestions(), []);

  const topicStats = useMemo(
    () =>
      buildTopicStats(pythonInterviewTopics, doneMap, {
        describeTopic: (id) => PYTHON_TOPIC_DESCRIPTIONS[id] ?? "",
        getTopicHref: (id) => `${PYTHON_QUESTION_BASE_PATH}?topic=${id}`,
        getQuestionDetailPath: getPythonQuestionDetailPath,
        getQuestionMeta: getPythonQuestionMeta,
      }),
    [doneMap],
  );

  const summary = useMemo(
    () => buildPreparationSummary(topicStats),
    [topicStats],
  );

  const focus: StudyFocus = useMemo(
    () =>
      loading
        ? { kind: "loading" }
        : deriveStudyFocus(topicStats, updatedAtMap, {
            ctaLabel: "Review must-know questions",
            ctaHref: MOST_ASKED_HREF,
          }),
    [loading, topicStats, updatedAtMap],
  );

  const weeks = useMemo(
    () => buildStudyPlan(topicStats, PYTHON_STUDY_PLAN_WEEKS),
    [topicStats],
  );

  const hotQuestions = useMemo(
    () => pickMostAsked(allQuestions, getPythonQuestionDetailPath, 6),
    [allQuestions],
  );

  const resources = useMemo<PracticeResourceItem[]>(
    () => [
      {
        id: "question-bank",
        icon: BookOpen,
        title: "Python question bank",
        description:
          "Every curriculum question with runnable snippets, internals and full answers.",
        meta:
          summary.totalQuestions > 0
            ? `${summary.studiedQuestions} of ${summary.totalQuestions} studied`
            : null,
        href: PYTHON_QUESTION_BASE_PATH,
        action: "Open question bank",
      },
      {
        id: "must-know",
        icon: Flame,
        title: "Must-know revision",
        description:
          "The very-high priority questions, filtered for a fast pre-interview run.",
        meta:
          summary.mustKnowTotal > 0
            ? `${summary.mustKnowTotal} must-know questions`
            : null,
        href: MOST_ASKED_HREF,
        action: "Review must-know questions",
      },
      {
        id: "bookmarks",
        icon: Bookmark,
        title: "Saved bookmarks",
        description:
          "Questions you flagged for deeper review before your next Python round.",
        meta:
          bookmarkedIds.length > 0
            ? `${bookmarkedIds.length} bookmarked`
            : "No bookmarks yet",
        href: BOOKMARKED_HREF,
        action: "Open bookmarked questions",
      },
      {
        id: "data-structure",
        icon: Target,
        title: "Data structures",
        description:
          "The DSA patterns and Pythonic idioms interviewers probe in screening rounds.",
        meta: null,
        href: "/interview/python/data-structure",
        action: "Open data structures",
      },
      {
        id: "system-design",
        icon: Layers,
        title: "System design",
        description:
          "Load balancing, caching, async workers and backend architecture trade-offs.",
        meta: null,
        href: "/interview/python/system-design",
        action: "Open system design",
      },
      {
        id: "sql-structure",
        icon: Database,
        title: "SQL questions",
        description:
          "Joins, subqueries, window functions and query tuning at interview depth.",
        meta: null,
        href: "/interview/python/sql-structure",
        action: "Open SQL questions",
      },
    ],
    [
      summary.totalQuestions,
      summary.studiedQuestions,
      summary.mustKnowTotal,
      bookmarkedIds.length,
    ],
  );

  const handleResetConfirm = useCallback(() => {
    for (const id of Object.keys(doneMap)) {
      if (doneMap[id]) void toggleDone(id);
    }
  }, [doneMap, toggleDone]);

  return (
    <InterviewHubShell
      documentTitle="Python Interview Preparation | AlgoGuru"
      breadcrumbs={BREADCRUMBS}
      eyebrow="Interview prep track"
      title="Python Interview Preparation"
      description="Study the questions Python interviewers ask, in curriculum order, covering data model, generators, decorators, GIL internals and concurrency (3.8–3.13)."
      loading={loading}
      summary={summary}
      fourthStat={{
        label: "Must-know studied",
        value: loading
          ? "—"
          : `${summary.mustKnowStudied} of ${summary.mustKnowTotal}`,
      }}
      focus={focus}
      questionBankHref={PYTHON_QUESTION_BASE_PATH}
      mostAskedHref={MOST_ASKED_HREF}
      topicStats={topicStats}
      hotQuestions={hotQuestions}
      hotQuestionsDescription="The questions raised most often across Python rounds, ordered by interview priority."
      searchPlaceholder="Search topics (e.g. Generators, Decorators, GIL, Asyncio)…"
      resources={resources}
      weeks={weeks}
      resetConfig={{
        title: "Reset Python interview progress?",
        description:
          "This clears how far you are in the Python question bank. It deletes:",
        impactLines: [
          `Completion marks on ${summary.studiedQuestions} studied Python questions, saved in your AlgoGuru account`,
        ],
        reversibility:
          "It cannot be undone, but you can mark questions as studied again at any time. Notes and bookmarks are kept.",
        onConfirm: handleResetConfirm,
      }}
      footerNote="Python interview preparation — study in order, revise by priority."
      footerLinks={FOOTER_LINKS}
    />
  );
}
