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
  CPP_STUDY_PLAN_WEEKS,
  CPP_TOPIC_DESCRIPTIONS,
} from "@/components/interview/hub/trackHubConfigs";
import type { PracticeResourceItem } from "@/components/interview/java-hub/PracticeResources";
import { cppInterviewTopics } from "@/data/cppInterviewData";
import {
  CPP_QUESTION_BASE_PATH,
  getCppQuestionDetailPath,
  getCppQuestionMeta,
} from "@/data/cppInterviewMetadata";
import { useCppBookmarks } from "@/hooks/useCppBookmarks";
import { useCppUserState } from "@/hooks/useCppUserState";
import { getAllCppQuestions } from "@/lib/cppQuestionIndex";

const MOST_ASKED_HREF = `${CPP_QUESTION_BASE_PATH}?filter=most-asked`;
const BOOKMARKED_HREF = `${CPP_QUESTION_BASE_PATH}?filter=bookmarked`;

const BREADCRUMBS: readonly HubBreadcrumbItem[] = [
  { label: "Interview Prep", href: "/interview" },
  { label: "C++" },
];

const FOOTER_LINKS: readonly HubFooterLink[] = [
  { id: "cpp-qa", label: "C++ Q&A", href: CPP_QUESTION_BASE_PATH },
  { id: "most-asked", label: "Must-Know", href: MOST_ASKED_HREF },
  { id: "data-structure", label: "Data Structures", href: "/interview/cpp/data-structure" },
  { id: "system-design", label: "System Design", href: "/interview/cpp/system-design" },
  { id: "sql-structure", label: "SQL Questions", href: "/interview/cpp/sql-structure" },
];

export default function CppInterviewHubView() {
  const { doneMap, updatedAtMap, loading, toggleDone } = useCppUserState();
  const { bookmarkedIds } = useCppBookmarks();
  const allQuestions = useMemo(() => getAllCppQuestions(), []);

  const topicStats = useMemo(
    () =>
      buildTopicStats(cppInterviewTopics, doneMap, {
        describeTopic: (id) => CPP_TOPIC_DESCRIPTIONS[id] ?? "",
        getTopicHref: (id) => `${CPP_QUESTION_BASE_PATH}?topic=${id}`,
        getQuestionDetailPath: getCppQuestionDetailPath,
        getQuestionMeta: getCppQuestionMeta,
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
    () => buildStudyPlan(topicStats, CPP_STUDY_PLAN_WEEKS),
    [topicStats],
  );

  const hotQuestions = useMemo(
    () => pickMostAsked(allQuestions, getCppQuestionDetailPath, 6),
    [allQuestions],
  );

  const resources = useMemo<PracticeResourceItem[]>(
    () => [
      {
        id: "question-bank",
        icon: BookOpen,
        title: "C++ question bank",
        description:
          "Every curriculum question with code snippets, memory models and full answers.",
        meta:
          summary.totalQuestions > 0
            ? `${summary.studiedQuestions} of ${summary.totalQuestions} studied`
            : null,
        href: CPP_QUESTION_BASE_PATH,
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
          "Questions you flagged for deeper review before your next C++ round.",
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
          "The DSA patterns and STL tradeoffs interviewers probe in screening rounds.",
        meta: null,
        href: "/interview/cpp/data-structure",
        action: "Open data structures",
      },
      {
        id: "system-design",
        icon: Layers,
        title: "System design",
        description:
          "Load balancing, caching, low-latency architecture and design trade-offs.",
        meta: null,
        href: "/interview/cpp/system-design",
        action: "Open system design",
      },
      {
        id: "sql-structure",
        icon: Database,
        title: "SQL questions",
        description:
          "Joins, subqueries, window functions and query tuning at interview depth.",
        meta: null,
        href: "/interview/cpp/sql-structure",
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
      documentTitle="C++ Interview Preparation | AlgoGuru"
      breadcrumbs={BREADCRUMBS}
      eyebrow="Interview prep track"
      title="C++ Interview Preparation"
      description="Study the questions C++ interviewers ask, in curriculum order, from compilation and RAII to templates, concurrency and modern C++ (11–23)."
      loading={loading}
      summary={summary}
      fourthStat={{
        label: "Must-know studied",
        value: loading
          ? "—"
          : `${summary.mustKnowStudied} of ${summary.mustKnowTotal}`,
      }}
      focus={focus}
      questionBankHref={CPP_QUESTION_BASE_PATH}
      mostAskedHref={MOST_ASKED_HREF}
      topicStats={topicStats}
      hotQuestions={hotQuestions}
      hotQuestionsDescription="The questions raised most often across C++ rounds, ordered by interview priority."
      searchPlaceholder="Search topics (e.g. RAII, STL, Templates, Concurrency)…"
      resources={resources}
      weeks={weeks}
      resetConfig={{
        title: "Reset C++ interview progress?",
        description:
          "This clears how far you are in the C++ question bank. It deletes:",
        impactLines: [
          `Completion marks on ${summary.studiedQuestions} studied C++ questions, saved in your AlgoGuru account`,
        ],
        reversibility:
          "It cannot be undone, but you can mark questions as studied again at any time. Notes and bookmarks are kept.",
        onConfirm: handleResetConfirm,
      }}
      footerNote="C++ interview preparation — study in order, revise by priority."
      footerLinks={FOOTER_LINKS}
    />
  );
}
